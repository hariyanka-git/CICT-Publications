"""Shared machinery for the legacy (pre-Unicode) Tamil font encodings.

Each encoding is a table from font code points to Unicode Tamil. Legacy fonts
store text in *visual* order: the vowel signs ெ ே ை, drawn to the left of
their consonant, come before it in the byte stream, and ொ ோ ௌ are split into
a left part and a right part. `convert()` maps the glyphs, then puts the
signs back in logical (Unicode) order.
"""

import re
import unicodedata

PREFIX_SIGNS = "ெேை"
CONSONANT = "[க-ஹ]"
# a consonant with its pulli or the ஸ்ரீ / க்ஷ ligatures counts as one unit
UNIT = f"(?:க்ஷ|ஸ்ரீ|{CONSONANT})"

_REORDER = re.compile(f"([{PREFIX_SIGNS}])({UNIT})")
_SPLIT_VOWELS = [
    ("ொ", "ொ"),  # ெ + ா
    ("ோ", "ோ"),  # ே + ா
    ("ௌ", "ௌ"),  # ெ + ௗ
]


def map_glyphs(text, table, pairs=None):
    """Map each font code point through `table`; `pairs` (two-glyph sequences) first."""
    if pairs:
        for src, dst in pairs.items():
            text = text.replace(src, dst)
    return "".join(table.get(ch, ch) for ch in text)


def reorder(text):
    """Visual order → logical order: a prefix sign moves after its consonant."""
    # a sign typed twice before one consonant (seen in damaged text) counts once
    text = re.sub(f"([{PREFIX_SIGNS}])\\1+", r"\1", text)
    text = _REORDER.sub(r"\2\1", text)
    for split, whole in _SPLIT_VOWELS:
        text = text.replace(split, whole)
    return unicodedata.normalize("NFC", text)


TAMIL = re.compile("[஀-௿]")


def leftovers(text, allowed=""):
    """Characters that are neither Tamil, ASCII nor common punctuation: unmapped glyphs."""
    ok = set(" \n\t“”‘’–—•·…©®°½¼¾×€₹") | set(allowed)
    return [ch for ch in text if not (TAMIL.match(ch) or ord(ch) < 128 or ch in ok)]


def bad_sequences(text):
    """Tamil that cannot be well formed: a vowel sign starting a word, or two signs in a row."""
    starts = re.findall(r"(?:^|[\s(“\"'\-–,.:;])([ா-்])", text)
    doubles = re.findall(r"[ா-ௌ][ா-்]", text)
    return starts + doubles
