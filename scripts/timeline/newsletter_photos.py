"""Save the Timeline room's archival photos from the institute's own records.

cict.in has no photos from before 2022, so the earlier milestones use the
photographs printed in the Chemmozhi newsletters (public/News Letters 1-18/)
and, for 2026, the Digital Archives poster published on cict.in.

    python scripts/timeline/newsletter_photos.py [<root>] [<digital-archives-poster.pdf>]

Vol. 1–5 are scans, so their photos are cropped from the page (fractions of
its width and height); later volumes carry their photos as embedded images,
which are extracted whole. Everything is saved as JPEG under <root>
(default public/timeline), at most 1400 px wide.
"""

import sys
from pathlib import Path

import pymupdf

PDF = "public/News Letters 1-18/Tamil-News-Letter-{}.pdf"
MAX_W = 1400

# (volume, page index, crop box as fractions, output)
CROPS = [
    (1, 24, (0.08, 0.08, 0.92, 0.33), "2008/inauguration-2007.jpg"),
    (2, 3, (0.10, 0.66, 0.90, 0.98), "2008/palar-house.jpg"),
    (5, 59, (0.00, 0.00, 1.00, 0.50), "2012/parpola-award-2010.jpg"),
    (5, 63, (0.66, 0.66, 0.98, 0.84), "2012/parpola-lecture-2010.jpg"),
]
# (volume, page index, image number on the page, output)
EMBEDDED = [
    (9, 32, 3, "2012/presidential-awards-2008-09.jpg"),
    (9, 32, 0, "2012/presidential-awards-young-scholar.jpg"),
    (8, 42, 1, "2012/antiquity-consultation.jpg"),
    (9, 16, 0, "2012/recitation-albums.jpg"),
    (14, 8, 0, "2018/governing-body-2017.jpg"),
    (14, 26, 0, "2018/presidential-awards-2014-15.jpg"),
    (14, 33, 0, "2018/cilappatikaram-edition.jpg"),
    (14, 33, 2, "2018/tolkappiyam-edition.jpg"),
    (14, 31, 0, "2018/newsletters-release-2020.jpg"),
]


def save(pix, dest):
    if pix.n - pix.alpha > 3:
        pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
    if pix.alpha:
        pix = pymupdf.Pixmap(pix, 0)
    if pix.width > MAX_W:
        # re-render through a one-page document to scale it down
        doc = pymupdf.open(stream=pix.tobytes("png"))
        s = MAX_W / pix.width
        pix = doc[0].get_pixmap(matrix=pymupdf.Matrix(s, s), alpha=False)
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(pix.tobytes("jpeg", jpg_quality=84))
    print("ok", dest, pix.width, "x", pix.height)


def main():
    root = Path(sys.argv[1] if len(sys.argv) > 1 else "public/timeline")
    for vol, page, (x0, y0, x1, y1), out in CROPS:
        pg = pymupdf.open(PDF.format(vol))[page]
        r = pg.rect
        clip = pymupdf.Rect(r.x0 + x0 * r.width, r.y0 + y0 * r.height, r.x0 + x1 * r.width, r.y0 + y1 * r.height)
        save(pg.get_pixmap(dpi=150, clip=clip), root / out)
    for vol, page, k, out in EMBEDDED:
        doc = pymupdf.open(PDF.format(vol))
        xref = doc[page].get_images(full=True)[k][0]
        save(pymupdf.Pixmap(doc, xref), root / out)
    if len(sys.argv) > 2:  # the Digital Archives poster (cict.in, June 2026)
        pg = pymupdf.open(sys.argv[2])[0]
        s = MAX_W / pg.rect.width
        save(pg.get_pixmap(matrix=pymupdf.Matrix(s, s), alpha=False), root / "2026/digital-archives-poster.jpg")


if __name__ == "__main__":
    main()
