"""Machine-translates the site into every language in src/data/languages.js.

Reads the master files src/locales/en.json and src/locales/ta.json
({ "ui": {...}, "content": {...} }) and writes one file per language to
public/locales/<code>.json, which the site fetches when a visitor picks that
language, plus public/locales/index.json (what each file covers).

  * English is the source; a string the site has only in Tamil is translated
    from Tamil. en.json and ta.json themselves are copied as they are.
  * Resumable: a language's existing translations are kept, and only strings
    that are new (or whose English changed) are sent. Progress is saved as it
    goes, so an interrupted run picks up where it stopped.
  * Strings are sent in batches, one per line, with backoff on rate limits.
    Brand and classical names, {placeholders}, links and line breaks are
    swapped for markers before sending and put back after.
  * Tries deep-translator's GoogleTranslator first (batches under its 5,000-
    character limit). Where that is unavailable (rate-limited: its scraping
    endpoint answers 429 from some networks; or a language it does not list,
    such as Santali or Cantonese) it calls Google's own endpoints: the
    dictionary endpoint (clients5, one answer per string), then translate_a.
  * Languages Google cannot translate (Bodo, Kashmiri: mt: null in the
    registry) get a file marked supported: false, and the site shows English.

usage: python scripts/generate_translations.py [--only hi,fr] [--workers 3] [--verbose] [--probe]
       (npm run i18n:extract first, after any change to the site's text)
"""

import argparse
import hashlib
import json
import os
import random
import re
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone

try:
    sys.stdout.reconfigure(encoding="utf-8", line_buffering=True)
except Exception:
    pass

try:
    from deep_translator import GoogleTranslator
    from deep_translator.exceptions import LanguageNotSupportedException
except ImportError:  # install it on first use
    subprocess.check_call([sys.executable, "-m", "pip", "install", "--quiet", "deep-translator"])
    from deep_translator import GoogleTranslator
    from deep_translator.exceptions import LanguageNotSupportedException

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "src", "locales")
OUT = os.path.join(ROOT, "public", "locales")
REGISTRY = os.path.join(ROOT, "src", "data", "languages.js")
CACHE = os.path.join(ROOT, "scripts", ".translation-cache")

BATCH_CHARS = 12000  # per request (POSTed, so not bound by URL length)
SAVE_EVERY = 4  # batches between saves
VERBOSE = '--verbose' in sys.argv

# kept exactly as written, in every language
PROTECT = [
    r"\{[A-Za-z0-9_]+\}",  # {placeholders} in interface strings
    r"https?://\S+",
    r"[\w.+-]+@[\w-]+\.[\w.]+",
    r"\bCICT\b",
    r"\bTh?iruva[lḷ][lḷ]uvar\b",
    r"\bTolk[aā]ppiyam\b",
    r"\bTh?irukku[rṟ]a[lḷ]\b",
]
PROTECT_RE = re.compile("|".join(f"(?:{p})" for p in PROTECT))
MARK_RE = re.compile(r"⟦\s*(\d+)\s*⟧")


def read_registry():
    langs = []
    pat = re.compile(r"\{ code: '([^']+)', name: '([^']+)'.*?group: '(\w+)'.*?mt: (?:'([^']+)'|null) \}")
    with open(REGISTRY, encoding="utf-8") as f:
        for line in f:
            m = pat.search(line)
            if m and m.group(3) != "default":
                langs.append({"code": m.group(1), "name": m.group(2), "mt": m.group(4)})
    return langs


def load_json(path, default=None):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return default


def save_json(path, data):
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"), sort_keys=True)
    # Windows: a server or scanner reading the file blocks the swap for a moment
    for attempt in range(20):
        try:
            os.replace(tmp, path)
            return
        except PermissionError:
            if attempt == 19:
                raise
            time.sleep(0.5)


def fingerprint(text):
    return hashlib.md5(text.encode("utf-8")).hexdigest()[:10]


# --- talking to the translator ---------------------------------------------

class RateLimited(Exception):
    pass


class Unsupported(Exception):
    pass


_dt_ok = True  # deep-translator still answering
_dt_lock = threading.Lock()


class Mismatch(Exception):
    """The answer did not come back one translation per line."""


class Skip(Exception):
    """This backend cannot take this request (deep-translator's 5,000-character limit)."""


def _post(url, fields):
    body = urllib.parse.urlencode(fields).encode("utf-8")
    req = urllib.request.Request(url, data=body, headers={"User-Agent": "Mozilla/5.0", "Content-Type": "application/x-www-form-urlencoded;charset=utf-8"})
    try:
        with urllib.request.urlopen(req, timeout=90) as r:
            return json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        if e.code == 400:
            raise Unsupported(f"{e.code}")
        if e.code in (429, 503):
            raise RateLimited(str(e))
        raise


def _deep_many(lines, sl, tl):
    """deep-translator's GoogleTranslator: the lines joined, one per line."""
    global _dt_ok
    if len("\n".join(lines)) > 4999:
        raise Skip()
    try:
        out = GoogleTranslator(source=sl, target=tl).translate("\n".join(lines))
    except LanguageNotSupportedException:
        raise Unsupported(tl)
    except Exception as e:  # rate limits, page changes: the other backends take over
        with _dt_lock:
            if _dt_ok:
                print(f"  deep-translator unavailable ({type(e).__name__}); using Google's endpoints directly", flush=True)
            _dt_ok = False
        raise Unsupported(tl)
    out = (out or "").split("\n")
    if len(lines) == 1:
        return ["\n".join(out)]
    if len(out) != len(lines):
        raise Mismatch()
    return out


def _dict_many(lines, sl, tl):
    """Google's dictionary endpoint: one answer per q, so nothing to split."""
    url = "https://clients5.google.com/translate_a/t?" + urllib.parse.urlencode({"client": "dict-chrome-ex", "sl": sl, "tl": tl})
    data = _post(url, [("q", line) for line in lines])
    if isinstance(data, str):
        data = [data]
    out = [x if isinstance(x, str) else x[0] for x in data]
    if len(out) != len(lines):
        raise Mismatch()
    # Under load it answers 200 with some answers blank. A few blanks: keep the rest
    # (the blanks stay untranslated, and the next run sends them again). Mostly
    # blank: treat it as a rate limit.
    blanks = sum(1 for o, line in zip(out, lines) if not o.strip() and line.strip())
    # (one string alone answered blank is a string it will not translate, not a limit)
    if blanks and len(lines) > 1 and blanks * 2 >= len(lines):
        raise RateLimited("blank answers")
    return out


def _gtx_many(lines, sl, tl):
    """Google's translate_a endpoint: the lines joined, one per line."""
    url = "https://translate.googleapis.com/translate_a/single?" + urllib.parse.urlencode({"client": "gtx", "sl": sl, "tl": tl, "dt": "t"})
    data = _post(url, [("q", "\n".join(lines))])
    out = "".join(seg[0] for seg in (data[0] or []) if seg and seg[0]).split("\n")
    if len(lines) == 1:
        out = ["\n".join(out)]
    if len(out) != len(lines):
        raise Mismatch()
    if any(not o.strip() and line.strip() for o, line in zip(out, lines)):
        raise RateLimited("blank answers")
    return out


BACKENDS = [("deep-translator", _deep_many), ("dict", _dict_many), ("gtx", _gtx_many)]
_resting = {}  # backend -> time its rate limit should have passed
_refused = set()  # (backend, language) it does not translate
_pace_lock = threading.Lock()
_next_slot = 0.0  # when the next request may go, for all workers together
MIN_INTERVAL = 0.6  # seconds between requests, across all workers


def _wait_turn():
    global _next_slot
    with _pace_lock:
        now = time.time()
        slot = max(now, _next_slot)
        _next_slot = slot + MIN_INTERVAL
    if slot > now:
        time.sleep(slot - now)


def _pause_all(seconds):
    """When every backend is rate-limited, every worker waits."""
    global _next_slot
    with _pace_lock:
        _next_slot = max(_next_slot, time.time() + seconds)


def translate_many(lines, sl, tl):
    """One request for a list of single-line strings, from the first backend that
    answers; rate-limited backends rest, with growing waits."""
    delay = 10.0
    for attempt in range(14):
        _wait_turn()
        live = [(n, fn) for n, fn in BACKENDS if (n, tl) not in _refused and not (n == "deep-translator" and not _dt_ok)]
        if not live:
            raise Unsupported(tl)
        for name, fn in live:
            if _resting.get(name, 0) > time.time():
                continue
            try:
                return fn(lines, sl, tl)
            except RateLimited:
                _resting[name] = time.time() + delay
                print(f"  [{tl}] {name} rate-limited; resting it {delay:.0f}s", flush=True)
            except Unsupported:
                _refused.add((name, tl))
            except Skip:
                continue
            except Mismatch:
                raise
            except (urllib.error.URLError, TimeoutError, ConnectionError, ValueError, IndexError, TypeError) as e:
                print(f"  [{tl}] {name}: {type(e).__name__}", flush=True)
        # every backend resting: wait for the first to come back
        soonest = min([_resting.get(n, 0) for n, _ in live] + [time.time() + delay])
        _pause_all(max(5.0, soonest - time.time()) * (0.9 + random.random() / 5))
        delay = min(delay * 2, 120)
    raise RateLimited(f"{tl}: gave up after repeated rate limits")


def translate_text(text, sl, tl):
    return translate_many([text], sl, tl)[0]


def translate_lines(lines, sl, tl):
    """Translates a batch; splits it if the answer does not come back line for line."""
    if not lines:
        return []
    try:
        return translate_many(lines, sl, tl)
    except Mismatch:
        if len(lines) == 1:
            raise
        mid = len(lines) // 2
        return translate_lines(lines[:mid], sl, tl) + translate_lines(lines[mid:], sl, tl)


# --- batching ---------------------------------------------------------------

def protect(text):
    """Swaps protected pieces and line breaks for numbered markers."""
    pieces = []

    def mark(piece):
        pieces.append(piece)
        return f"⟦{len(pieces) - 1}⟧"

    out = PROTECT_RE.sub(lambda m: mark(m.group(0)), text).replace("\r\n", "\n")
    if "\n" in out:
        out = re.sub(r"\n", lambda m: mark("\n"), out)
    return out, pieces


def restore(text, pieces):
    seen = set()

    def back(m):
        i = int(m.group(1))
        if i < len(pieces):
            seen.add(i)
            return pieces[i]
        return m.group(0)

    out = MARK_RE.sub(back, text)
    return out.strip(), len(seen) == len(pieces)


def batches(items):
    """items: [(key, protected line)] -> lists of them, each under BATCH_CHARS."""
    batch, size = [], 0
    for item in items:
        n = len(item[1]) + 1
        if batch and size + n > BATCH_CHARS:
            yield batch
            batch, size = [], 0
        batch.append(item)
        size += n
    if batch:
        yield batch


# --- one language -----------------------------------------------------------

def sources(en, ta):
    """{(section, key): (text, source language)} over both master files."""
    out = {}
    for section in ("ui", "content"):
        for k, v in en.get(section, {}).items():
            out[(section, k)] = (v, "en")
        for k, v in ta.get(section, {}).items():
            out.setdefault((section, k), (v, "ta"))
    return out


def build_language(lang, en, ta, src, total):
    code, mt = lang["code"], lang["mt"]
    path = os.path.join(OUT, f"{code}.json")
    old = load_json(path, {}) or {}
    # (section/key) -> fingerprint of the text each translation was made from, kept
    # beside this script rather than in the file visitors download
    cache = os.path.join(CACHE, f"{code}.json")
    prints = load_json(cache, None) or old.get("_meta", {}).get("source", {})
    data = {"ui": {}, "content": {}}
    fresh = {}

    # what we already have and still need
    todo = []
    for (section, key), (text, sl) in src.items():
        fp = fingerprint(text)
        own = en if code == "en" else ta if code == "ta" else None
        if own is not None and key in own.get(section, {}):
            data[section][key] = own[section][key]  # the site's own text
            continue
        prev = old.get(section, {}).get(key)
        if prev is not None and prints.get(f"{section}/{key}") == fp:
            data[section][key] = prev
            fresh[f"{section}/{key}"] = fp
            continue
        todo.append((section, key, text, sl, fp))

    def save(supported=True):
        done = sum(len(v) for v in (data["ui"], data["content"]))
        data["_meta"] = {
            "code": code,
            "name": lang["name"],
            "machine": code not in ("en", "ta"),
            "supported": supported,
            "generated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "coverage": round(done / total, 4) if total else 1,
        }
        save_json(cache, fresh)
        save_json(path, data)
        return data["_meta"]["coverage"]

    if not todo:
        return code, save(), 0, "up to date"
    if mt is None:
        return code, save(supported=False), 0, "no machine translation available; English is shown"

    sent = 0
    try:
        for sl in ("en", "ta"):
            group = [t for t in todo if t[3] == sl]
            if not group:
                continue
            prepared = []
            for section, key, text, _, fp in group:
                line, pieces = protect(text)
                prepared.append(((section, key, text, pieces, fp), line))
            for n, batch in enumerate(batches(prepared), 1):
                started = time.time()
                outs = translate_lines([line for _, line in batch], "en" if sl == "en" else "ta", mt)
                retried = 0
                for ((section, key, text, pieces, fp), line), out in zip(batch, outs):
                    result, complete = restore(out, pieces)
                    if not complete:  # a marker went missing: send the string as it is
                        retried += 1
                        result = translate_text(text, sl, mt).strip()
                        if section == "ui" and any(p.startswith("{") and p not in result for p in pieces):
                            continue  # a placeholder was lost: leave it to the English
                    if result:
                        data[section][key] = result
                        fresh[f"{section}/{key}"] = fp
                sent += 1
                if VERBOSE:
                    print(f"  [{code}] {sl} batch {n}: {len(batch)} strings, {sum(len(l) for _, l in batch)} chars, {time.time() - started:.1f}s, {retried} resent", flush=True)
                if n % SAVE_EVERY == 0:
                    save()
    except Unsupported:
        return code, save(supported=False), sent, "not supported by the translator; English is shown"
    return code, save(), sent, "done"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", help="comma-separated language codes")
    ap.add_argument("--workers", type=int, default=3)
    ap.add_argument("--probe", action="store_true", help="check each language code with one short request")
    ap.add_argument("--verbose", action="store_true", help="log every batch")
    args = ap.parse_args()

    langs = read_registry()
    if args.only:
        want = set(args.only.split(","))
        langs = [l for l in langs if l["code"] in want]

    if args.probe:
        for l in langs:
            if not l["mt"]:
                print(f"{l['code']:7} -   (no code)")
                continue
            try:
                print(f"{l['code']:7} ok  {translate_text('The library is open to every reader.', 'en', l['mt'])}")
            except Exception as e:
                print(f"{l['code']:7} ERR {type(e).__name__}")
        return

    en = load_json(os.path.join(SRC, "en.json"))
    ta = load_json(os.path.join(SRC, "ta.json"))
    if not en or not ta:
        sys.exit("src/locales/en.json and ta.json are needed (node scripts/extract-locales.mjs)")
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(CACHE, exist_ok=True)
    src = sources(en, ta)
    print(f"{len(src)} strings ({sum(len(t) for t, _ in src.values())} characters) into {len(langs)} languages, {args.workers} at a time", flush=True)

    started = time.time()
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        jobs = {pool.submit(build_language, l, en, ta, src, len(src)): l for l in langs}
        for i, job in enumerate(as_completed(jobs), 1):
            l = jobs[job]
            try:
                code, coverage, sent, note = job.result()
                print(f"[{i}/{len(langs)}] {code:6} {coverage:7.1%}  {sent:4} requests  {note}", flush=True)
            except Exception as e:
                print(f"[{i}/{len(langs)}] {l['code']:6} FAILED {type(e).__name__}: {e} (run again to resume)", flush=True)

    # what each file covers, for the language menu
    index = {}
    for l in read_registry():
        meta = (load_json(os.path.join(OUT, f"{l['code']}.json"), {}) or {}).get("_meta")
        if meta:
            index[l["code"]] = {"coverage": meta["coverage"], "machine": meta["machine"], "supported": meta["supported"], "generated": meta["generated"]}
    save_json(os.path.join(OUT, "index.json"), index)
    print(f"finished in {(time.time() - started) / 60:.1f} min; public/locales/index.json lists {len(index)} languages", flush=True)


if __name__ == "__main__":
    main()
