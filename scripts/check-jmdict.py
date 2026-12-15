"""Check the word lists against the newest JMdict. The JMdict license requires regular updates.

The Dictionary workflow runs this monthly. To run it by hand:

1. Download and extract jmdict-eng-<version>.json.tgz from
   https://github.com/scriptin/jmdict-simplified/releases/latest
2. python scripts/check-jmdict.py jmdict-eng-<version>.json
3. Fix anything it reports, then update JMDICT_VERSION in app/credits/page.tsx
   to the date it prints.

Exits with status 1 if a word has left the dictionary.
"""

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WORD = re.compile(r"^  (?:textWord|photoWord|blobWord)\('([^']+)'", re.M)


def as_hiragana(text):
    return "".join(chr(ord(c) - 0x60) if 0x30A1 <= ord(c) <= 0x30F6 else c for c in text)


dictionary = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
readings = {as_hiragana(kana["text"]) for entry in dictionary["words"] for kana in entry["kana"]}

words, missing = 0, []
for name in ("hiragana", "katakana"):
    for word in WORD.findall((ROOT / "app" / "vocabulary" / f"{name}.ts").read_text(encoding="utf-8")):
        words += 1
        if as_hiragana(word) not in readings:
            missing.append(word)

print(f"JMdict {dictionary['dictDate']}: checked {words} words, {len(missing)} missing")
for word in missing:
    print(f"  {word}")
sys.exit(1 if missing else 0)
