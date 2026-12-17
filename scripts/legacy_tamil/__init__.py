"""Converters from the legacy Tamil font encodings found in the Chemmozhi
newsletters to Unicode, chosen by the PDF font's name:

    TAM-…                  → tam.convert     (Tamil Nadu government TAM encoding)
    SHREE-TAM…, CIDFont+F… → shree.convert   (Shree-Lipi)
    LT-TM-…                → lttm.convert    (Bamini family)
    TAMIL-UNI…             → unicode_fix     (Unicode, glyphs out of order)
    anything else          → unchanged       (Latin text: Arial, Times …)
"""

import re

from . import lttm, shree, tam
from .common import reorder


def unicode_fix(text):
    """Unicode text exported glyph by glyph: doubled signs, stray Latin glyph names."""
    text = re.sub("([ாெேை])\\1+", r"\1", text)
    # glyph fragments the export left as Latin letters between Tamil letters
    text = re.sub("(?<=[஀-௿])\\s?[a-zA-Z\\]](?=[஀-௿\\s])", "", text)
    return reorder(text)


def encoding_of(font, latin_fonts=()):
    if font in latin_fonts:
        return None
    if "TAMIL-UNI" in font:
        return "unicode"
    if "TAM-" in font and "SHREE" not in font:
        return "tam"
    if "SHREE-TAM" in font or font.startswith("CIDFont+F"):
        return "shree"
    if "LT-TM" in font:
        return "lttm"
    return None


CONVERTERS = {"tam": tam.convert, "shree": shree.convert, "lttm": lttm.convert, "unicode": unicode_fix}


def convert(text, font, latin_fonts=()):
    enc = encoding_of(font, latin_fonts)
    return CONVERTERS[enc](text) if enc else text
