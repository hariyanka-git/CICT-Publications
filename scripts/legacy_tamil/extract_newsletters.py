"""Extracts the text of the Chemmozhi newsletters (public/News Letters 1-18/)
as Unicode Tamil, decoding each span by its font's legacy encoding.

    python -m scripts.legacy_tamil.extract_newsletters OUT_DIR [--vols 6-17]
        writes OUT_DIR/vol-NN.txt, page by page
    python -m scripts.legacy_tamil.extract_newsletters --validate
        checks the converters against anchor text known to be in the issues
    python -m scripts.legacy_tamil.extract_newsletters --inventory ENC [--vols …]
        lists every glyph of an encoding with words it appears in (to check the tables)

Volumes 1–5 are page scans with no text layer; they are read from page images.
"""

import argparse
import collections
import pathlib
import re
import sys

import pymupdf

from . import CONVERTERS, convert, encoding_of
from .common import bad_sequences, leftovers

ROOT = pathlib.Path(__file__).resolve().parents[2]
PDFS = ROOT / "public" / "News Letters 1-18"
# subset fonts that carry Latin text (e-mail, web address) in an otherwise SHREE issue
LATIN_FONTS = {16: {"CIDFont+F7"}}

# anchor text known to be in the issues: (encoding, font text, expected Unicode)
ANCHORS = [
    ("tam", "ªê‹ªñ£Nˆ îIö£Œ¾ ñˆFò GÁõù‹", "செம்மொழித் தமிழாய்வு மத்திய நிறுவனம்"),
    ("tam", "F¼õœÀõ˜ Ý‡´ 2054 ¬î - ñ£˜èN (2023 êùõK - Fê‹ð˜)", "திருவள்ளுவர் ஆண்டு 2054 தை - மார்கழி (2023 சனவரி - திசம்பர்)"),
    ("tam", "(î¡ù£†C GÁõù‹, è™M Ü¬ñ„êè‹, Þ‰Fò Üó²)", "(தன்னாட்சி நிறுவனம், கல்வி அமைச்சகம், இந்திய அரசு)"),
    ("tam", "«ðó£CKò˜ Þó£. ê‰Fó«êèó¡", "பேராசிரியர் இரா. சந்திரசேகரன்"),
    ("tam", "ªð£¼œ Gó™ õ£›ˆ¶¬ó ºî¡¬ñ ÝCKò˜ à¬ó", "பொருள் நிரல் வாழ்த்துரை முதன்மை ஆசிரியர் உரை"),
    ("tam", "ªê‹ªñ£Nˆ îI¬ö «ñ‹ð´ˆ¶‹", "செம்மொழித் தமிழை மேம்படுத்தும்"),
    ("tam", "Þ‰F è¡ùì‹ êñvA¼î‹ ªî½ƒ° ñ¬ôò£÷‹ ªð÷ˆî", "இந்தி கன்னடம் சமஸ்கிருதம் தெலுங்கு மலையாளம் பௌத்த"),
    ("tam", "ÝŒ¾ Ë™èœ, ªñ£Nªðò˜Š¹ Ë™èœ", "ஆய்வு நூல்கள், மொழிபெயர்ப்பு நூல்கள்"),
    ("tam", "«ï£‚è‹ îQ‚ èõù‹", "நோக்கம் தனிக் கவனம்"),
    ("shree", "ö\\®ö©õÈz uªÇõ´Ä ©zv¯ {ÖÁÚ®", "செம்மொழித் தமிழாய்வு மத்திய நிறுவனம்"),
    ("shree", "v¸ÁÒÐÁº Bsk 2041 Bi & ©õºPÈ (2010 `ø» & v\\®£º)", "திருவள்ளுவர் ஆண்டு 2041 ஆடி – மார்கழி (2010 சூலை – திசம்பர்)"),
    ("shree", "(ußÚõm] {ÖÁÚ®, PÀÂ Aø©a\\P®, C¢v¯ Aµ_)", "(தன்னாட்சி நிறுவனம், கல்வி அமைச்சகம், இந்திய அரசு)"),
    ("shree", "öuõÀPõ¨¤¯ ö©õÈ°¯À ©µ¦ÁÈ", "தொல்காப்பிய மொழியியல் மரபுவழி"),
    ("shree", "\\[P C»UQ¯zvØSa ÷\\µ|õmk¨ ¦»ÁºPÎß £[PÎ¨¦", "சங்க இலக்கியத்திற்குச் சேரநாட்டுப் புலவர்களின் பங்களிப்பு"),
    ("lttm", "br«bkhÊ¤ jÄHhŒî k¤âa ÃWtd«", "செம்மொழித் தமிழாய்வு மத்திய நிறுவனம்"),
    ("lttm", "âUtŸSt® M©L 2044 ij-kh®fÊ (2013 rdtÇ-âr«g®)", "திருவள்ளுவர் ஆண்டு 2044 தை-மார்கழி (2013 சனவரி-திசம்பர்)"),
    ("lttm", "(j‹dh£á ÃWtd«, fšÉ mik¢rf«, ïªâa muR)", "(தன்னாட்சி நிறுவனம், கல்வி அமைச்சகம், இந்திய அரசு)"),
    ("lttm", "Kj‹ik MáÇa® MáÇa®fŸ juî cŸçL bjhÊšE£g« totik¥ò", "முதன்மை ஆசிரியர் ஆசிரியர்கள் தரவு உள்ளீடு தொழில்நுட்பம் வடிவமைப்பு"),
    ("lttm", "ïa§F« j‹dh£á ÃWtd", "இயங்கும் தன்னாட்சி நிறுவன"),
]


def volumes(spec):
    a, _, b = spec.partition("-")
    return range(int(a), int(b or a) + 1)


def spans(n):
    """(page number, font, text, line key) for every span of volume n, in reading order."""
    doc = pymupdf.open(PDFS / f"Tamil-News-Letter-{n}.pdf")
    for pno, page in enumerate(doc, 1):
        for b, block in enumerate(page.get_text("dict", sort=True)["blocks"]):
            for l, line in enumerate(block.get("lines", [])):
                for span in line["spans"]:
                    if span["text"].strip():
                        yield pno, span["font"], span["text"], (pno, b, l)


def extract(n):
    pages = collections.defaultdict(list)
    line_key, line = None, []
    for pno, font, text, key in spans(n):
        if key != line_key and line:
            pages[line_key[0]].append("".join(line))
            line = []
        line_key = key
        line.append(convert(text, font, LATIN_FONTS.get(n, ())))
    if line:
        pages[line_key[0]].append("".join(line))
    return pages


def validate():
    failures = 0
    for enc, src, expected in ANCHORS:
        got = CONVERTERS[enc](src)
        ok = got == expected
        failures += not ok
        print(f"{'✓' if ok else '✖'} {enc:6s} {got}" + ("" if ok else f"\n           expected {expected}"))
    print(f"\n{len(ANCHORS) - failures}/{len(ANCHORS)} anchors decode exactly")
    return failures == 0


def inventory(enc, vols):
    """Every glyph of `enc` with its count and decoded words containing it."""
    count = collections.Counter()
    words = collections.defaultdict(set)
    for n in vols:
        for _, font, text, _ in spans(n):
            if encoding_of(font, LATIN_FONTS.get(n, ())) != enc:
                continue
            for raw in text.split():
                for ch in set(raw):
                    count[ch] += 1
                    if len(words[ch]) < 6:
                        words[ch].add(CONVERTERS[enc](raw))
    for ch, c in sorted(count.items(), key=lambda kv: -kv[1]):
        print(f"{ch!r:8} U+{ord(ch):04X} {c:6d}  → {' | '.join(sorted(words[ch]))}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("out", nargs="?")
    ap.add_argument("--vols", default="6-18")
    ap.add_argument("--validate", action="store_true")
    ap.add_argument("--inventory")
    args = ap.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    if args.validate:
        sys.exit(0 if validate() else 1)
    if args.inventory:
        return inventory(args.inventory, volumes(args.vols))
    out = pathlib.Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    for n in volumes(args.vols):
        pages = extract(n)
        body = "\n\n".join(f"=== page {p} ===\n" + "\n".join(lines) for p, lines in sorted(pages.items()))
        (out / f"vol-{n:02d}.txt").write_text(body, encoding="utf-8")
        text = "\n".join("\n".join(l) for l in pages.values())
        print(f"vol {n:2d}: {len(pages):3d} pages, {len(text):6d} chars, unmapped glyphs {len(leftovers(text)):4d}, ill-formed {len(bad_sequences(text)):4d}")


if __name__ == "__main__":
    main()
