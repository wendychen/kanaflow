"""Rebuild the kana display fonts. Run after changing any text that uses `font-serif`.

    pip install fonttools==4.55.3 brotli==1.1.0
    python scripts/subset-fonts.py 'NotoSerifJP[wght].ttf'

Source font: https://github.com/google/fonts/tree/main/ofl/notoserifjp
"""

import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

HIRAGANA = set(range(0x3041, 0x3097))
KATAKANA = set(range(0x30A1, 0x30FD))
# Every non-hiragana character in a semibold serif heading: Latin, plus the kanji in the brand.
HEADINGS = set(range(0x20, 0x7F)) | set(map(ord, "森ー’“”"))
OUTPUT = Path(__file__).resolve().parent.parent / "app" / "fonts"

for weight, characters in ((400, HIRAGANA | KATAKANA), (600, HIRAGANA | HEADINGS)):
    font = TTFont(sys.argv[1], lazy=False)
    options = subset.Options()
    options.hinting = False
    options.layout_features = []
    options.drop_tables += ["vhea", "vmtx", "VVAR", "BASE", "VORG"]
    options.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=characters)
    subsetter.subset(font)
    font = instancer.instantiateVariableFont(font, {"wght": weight})
    font.flavor = "woff2"
    font.save(OUTPUT / f"kana-mincho-{weight}.woff2")
