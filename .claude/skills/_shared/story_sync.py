"""오늘의 글 ↔ 오늘의 실수 sync (2026-12-05).

The 📖 오늘의 글 paragraph in progress/daily/<date>.md must use every ✏️ fix of that day, each inside **bold**.
Used by website/build_data.py (links each bold phrase to its fix) and korean-mentor/check.py (warns about fixes
the paragraph is missing). Matching is fuzzy, so the fix may sit inside a longer bold phrase.
"""
import re
from difflib import SequenceMatcher


def norm(s):
    return re.sub(r"[^0-9A-Za-z가-힣]", "", re.sub(r"<[^>]+>|\*\*", "", s or ""))


def core(better):
    """The part of a Better cell to look for: first alternative, no (notes)."""
    b = re.sub(r"\([^)]*\)", "", (better or "").split(" / ")[0])
    return norm(b)


def covered(fix, phrase, need=0.8):
    a, b = core(fix), norm(phrase)
    if not a or not b:
        return False
    m = SequenceMatcher(None, a, b, autojunk=False)
    return sum(x.size for x in m.get_matching_blocks()) / len(a) >= need


def story(txt):
    """→ (ko paragraph with **bold**, en) or None."""
    m = re.search(r"(?ms)^## 📖 오늘의 글\s*\n(.*?)(?=^## |\Z)", txt)
    if not m:
        return None
    lines = [l.strip() for l in m.group(1).strip().splitlines() if l.strip()]
    en = " ".join(l[3:].strip() for l in lines if l.startswith("EN:"))
    ko = " ".join(l for l in lines if not l.startswith("EN:"))
    return ko, en


def bolds(ko):
    return re.findall(r"\*\*(.+?)\*\*", ko)


def missing(fixes, ko):
    """Better cells of ✏️ rows that no bold phrase covers."""
    bs = bolds(ko)
    return [f for f in fixes if not any(covered(f, b) for b in bs)]
