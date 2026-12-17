"""Crawl https://cict.in (the site lives under /cict2023/) for the Timeline room.

Saves, for every page reached within the site:
  <out>/pages/<n>.txt   the page's visible text (scripts and styles removed)
  <out>/index.json      [{n, url, title, images: [{src, alt}], links}]

Only the standard library is used, so it runs under `python -I`.

    python -I scripts/timeline/crawl_cict.py <out-dir> [--max 400]

Images are not downloaded here: scripts/timeline/fetch_images.py downloads
the ones chosen for the timeline (listed in scripts/timeline/images.json).
"""

import json
import re
import sys
import time
import urllib.parse
import urllib.request
from html.parser import HTMLParser
from pathlib import Path

START = "https://cict.in/cict2023/"
ALLOWED = ("cict.in", "www.cict.in")
UA = "Mozilla/5.0 (compatible; heritage-archive-research)"
SKIP_EXT = re.compile(r"\.(pdf|jpe?g|png|gif|webp|svg|mp4|mp3|zip|docx?|xlsx?|pptx?)(\?|$)", re.I)


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.text, self.links, self.images, self.title = [], [], [], ""
        self._skip = 0
        self._in_title = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ("script", "style", "noscript"):
            self._skip += 1
        elif tag == "title":
            self._in_title = True
        elif tag == "a" and a.get("href"):
            self.links.append(a["href"])
        elif tag == "img":
            src = a.get("src") or a.get("data-src") or a.get("data-lazy-src")
            if src:
                self.images.append({"src": src, "alt": (a.get("alt") or "").strip()})
        if tag in ("p", "br", "div", "li", "h1", "h2", "h3", "h4", "h5", "tr", "section"):
            self.text.append("\n")

    def handle_endtag(self, tag):
        if tag in ("script", "style", "noscript") and self._skip:
            self._skip -= 1
        elif tag == "title":
            self._in_title = False

    def handle_data(self, data):
        if self._in_title:
            self.title += data
        if not self._skip:
            self.text.append(data)


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=40) as res:
        kind = res.headers.get("Content-Type", "")
        if "html" not in kind:
            return None, res.geturl()
        return res.read().decode("utf-8", "replace"), res.geturl()


def normal(base, href):
    url = urllib.parse.urljoin(base, href.strip())
    url, _ = urllib.parse.urldefrag(url)
    p = urllib.parse.urlparse(url)
    if p.scheme not in ("http", "https") or p.netloc not in ALLOWED:
        return None
    if not p.path.startswith("/cict2023") or SKIP_EXT.search(p.path):
        return None
    if re.search(r"/(feed|wp-json|xmlrpc|wp-login|wp-admin|comment-page|replytocom)", url):
        return None
    return urllib.parse.urlunparse(("https", "cict.in", p.path, "", p.query, ""))


def main():
    out = Path(sys.argv[1])
    limit = int(sys.argv[sys.argv.index("--max") + 1]) if "--max" in sys.argv else 400
    (out / "pages").mkdir(parents=True, exist_ok=True)
    queue, seen, index = [START], {START}, []
    while queue and len(index) < limit:
        url = queue.pop(0)
        try:
            html, final = fetch(url)
        except Exception as e:  # keep going past broken pages
            print("ERR", url, e, file=sys.stderr)
            continue
        if html is None:
            continue
        page = Page()
        page.feed(html)
        n = len(index)
        text = re.sub(r"[ \t\r\f\v]+", " ", "".join(page.text))
        text = re.sub(r"\n\s*\n+", "\n", text).strip()
        (out / "pages" / f"{n}.txt").write_text(f"URL: {final}\nTITLE: {page.title.strip()}\n\n{text}", encoding="utf-8")
        images = [{"src": urllib.parse.urljoin(final, i["src"]), "alt": i["alt"]} for i in page.images]
        links = []
        for href in page.links:
            nxt = normal(final, href)
            if nxt:
                links.append(nxt)
                if nxt not in seen:
                    seen.add(nxt)
                    queue.append(nxt)
        index.append({"n": n, "url": final, "title": page.title.strip(), "images": images, "links": sorted(set(links))})
        print(n, final, len(images), "images", flush=True)
        time.sleep(0.4)  # be gentle with the institute's server
    (out / "index.json").write_text(json.dumps(index, ensure_ascii=False, indent=1), encoding="utf-8")
    print("pages:", len(index), "queued but not fetched:", len(queue))


if __name__ == "__main__":
    main()
