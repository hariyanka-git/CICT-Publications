"""Download the timeline's photos from cict.in into public/timeline/<year>/.

    python scripts/timeline/fetch_images.py scripts/timeline/images.json [<root>]

images.json lists [{"url": ..., "out": "2023/kashi-braille.jpg"}, ...]. Each
photo is saved under <root> (default public/timeline). WordPress serves sized
copies (name-992x642.jpeg); the full-size original is tried first and the sized
copy used if it is missing. Photos wider than 1400 px are scaled down and every
photo is saved as JPEG, with PyMuPDF (already used by scripts/legacy_tamil);
without it the file is kept as downloaded. Files already on disk are skipped.
"""

import json
import re
import sys
import time
import urllib.request
from pathlib import Path

UA = "Mozilla/5.0 (compatible; heritage-archive-research)"
MAX_W = 1400

try:
    import pymupdf
except ImportError:  # still works, just without resizing
    pymupdf = None


def as_jpeg(data):
    doc = pymupdf.open(stream=data)
    page = doc[0]
    scale = min(1.0, MAX_W / page.rect.width)
    pix = page.get_pixmap(matrix=pymupdf.Matrix(scale, scale), alpha=False)
    return pix.tobytes("jpeg", jpg_quality=82)


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as res:
        if "image" not in res.headers.get("Content-Type", ""):
            raise ValueError("not an image")
        return res.read()


def main():
    items = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8-sig"))
    root = Path(sys.argv[2] if len(sys.argv) > 2 else "public/timeline")
    for item in items:
        dest = root / item["out"]
        if dest.exists():
            continue
        dest.parent.mkdir(parents=True, exist_ok=True)
        original = re.sub(r"-\d+x\d+(\.\w+)$", r"\1", item["url"])
        data = None
        for url in dict.fromkeys([original, item["url"]]):
            try:
                data = get(url)
                break
            except Exception as e:
                print("  miss", url, e)
        if data is None:
            print("FAILED", item["out"])
            continue
        if pymupdf is not None:
            data = as_jpeg(data)
        dest.write_bytes(data)
        print("ok", item["out"], len(data) // 1024, "KB")
        time.sleep(0.3)


if __name__ == "__main__":
    main()
