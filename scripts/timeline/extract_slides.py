"""List the photo slides on cict.in's home pages, each with its caption.

The home pages (Tamil and English) show the institute's events in a slider
whose images load lazily (data-depicter-src), so a plain crawl misses them.
This splits a saved home page into its slides and prints, for each one, the
caption text and the photos it shows (decorative backgrounds left out).

    python -I scripts/timeline/extract_slides.py <out.json> <home.html> [<home2.html> ...]
"""

import html
import json
import re
import sys

SECTION = re.compile(r'<(?:div|section)[^>]*class="depicter-section [^"]*"')
SRC = re.compile(r'data-depicter-src="([^"]+)"')
TEXT = re.compile(r'data-type="text"[^>]*>(.*?)</(?:p|h\d|div)>', re.S)
DECOR = re.compile(r"(slidebg|logo|icon|/bg|frame|border)", re.I)


def clean(s):
    s = re.sub(r"<br\s*/?>", "\n", s)
    s = re.sub(r"<[^>]+>", "", s)
    return re.sub(r"[ \t]+", " ", html.unescape(s)).strip()


def slides(page):
    starts = [m.start() for m in SECTION.finditer(page)] + [len(page)]
    for a, b in zip(starts, starts[1:]):
        chunk = page[a:b]
        photos = [u for u in dict.fromkeys(SRC.findall(chunk)) if not DECOR.search(u)]
        caption = "\n".join(t for t in (clean(x) for x in TEXT.findall(chunk)) if t)
        if photos:
            yield {"caption": caption, "photos": photos}


def main():
    out = []
    for path in sys.argv[2:]:
        with open(path, encoding="utf-8") as f:
            for s in slides(f.read()):
                s["page"] = path.rsplit("\\", 1)[-1].rsplit("/", 1)[-1]
                out.append(s)
    with open(sys.argv[1], "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    print(len(out), "slides")


if __name__ == "__main__":
    main()
