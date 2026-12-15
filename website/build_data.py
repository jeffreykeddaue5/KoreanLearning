#!/usr/bin/env python3
"""Build website/data/study.js from the study files. Run from the repo root: python3 -I website/build_data.py

Reads weeks/ (newest plan), progress/ (grammar, mistakes, log), Grammar/README.md, Listening/, Speaking/log.md
and Anki (through .claude/skills/_shared/anki.py, works with Anki open or closed). Also keeps one snapshot per
week in progress/stats.json, so the site can show trends.
"""
import importlib.util
import json
import re
import time
from datetime import date, datetime
from pathlib import Path

ROOT = Path.cwd()
OUT = ROOT / "website/data/study.js"
TYPES = {"시제": "tense", "조사": "particles", "어휘": "word choice", "어순": "word order", "문법": "grammar"}


def section(text, name):
    m = re.search(r"^## " + re.escape(name) + r".*?\n(.*?)(?=^## |\Z)", text, re.S | re.M)
    return m.group(1).strip() if m else ""


def bullets(text):
    return [re.sub(r"^(- |\d+\. )", "", l).strip() for l in text.splitlines() if re.match(r"^(- |\d+\. )", l)]


def md_inline(s):
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    return re.sub(r"`(.+?)`", r"\1", s)


# ---------- week plan ----------
def week():
    plans = sorted((ROOT / "weeks").glob("????-??-??.md"))
    if not plans:
        return None
    p = plans[-1]
    t = p.read_text()
    head = t.splitlines()[0]
    lesson = re.search(r"Lesson (\d+)", head)
    wk = re.search(r"week (\d+)", head)
    nxt = re.search(r"\*\*Next lesson:\*\* \w+ (\d{4}-\d\d-\d\d), (\d\d:\d\d)", t)
    new = []
    for b in bullets(section(t, "New grammar")):
        m = re.match(r"#(\d+) (.+?) — (.+?)(?: \((\w+)\))?$", b)
        if m:
            new.append({"n": int(m[1]), "form": m[2], "meaning": m[3], "from": m[4] or ""})
        else:
            new.append({"text": b})
    sched = []
    for line in section(t, "Schedule").splitlines():
        m = re.match(r"\| (\w{3}) (\d\d-\d\d) \| (.*) \|", line)
        if m:
            blocks = []
            for b in m[3].split("·"):
                b = b.strip()
                state = "done" if "☑" in b else "todo" if "☐" in b else "skip" if b.startswith("–") else "note"
                blocks.append({"state": state, "text": re.sub(r"^(Optional: )?[☑☐–]\s*", "", b).replace("Optional: ", "")})
            sched.append({"day": m[1], "date": f"{p.stem[:4]}-{m[2]}", "optional": "Optional" in m[3], "blocks": blocks})
    planned = sum(1 for r in sched if not r["optional"] for b in r["blocks"] if b["state"] in ("done", "todo"))
    done = sum(1 for r in sched for b in r["blocks"] if b["state"] == "done")
    report = section(t, "Weekly report")
    return {
        "start": p.stem, "lesson": int(lesson[1]) if lesson else None, "number": int(wk[1]) if wk else None,
        "light": "**Type:** light" in t,
        "next_lesson": f"{nxt[1]}T{nxt[2]}" if nxt else None,
        "new": new,
        "review": md_inline(section(t, "Review")),
        "words": [md_inline(b) for b in bullets(section(t, "Lesson words"))],
        "questions": bullets(section(t, "Questions for the tutor")),
        "schedule": sched, "blocks": {"done": done, "planned": planned},
        "report": "" if report.startswith("(filled") else md_inline(report),
    }


# ---------- grammar ----------
def grammar():
    files = {}
    for line in (ROOT / "Grammar/README.md").read_text().splitlines():
        m = re.match(r"\| (\d+)\*? \| .*? \| \[([\w-]+)\]", line)
        if m:
            files[int(m[1])] = m[2]
    pts = []
    today = date.today().isoformat()
    for line in (ROOT / "progress/grammar.md").read_text().splitlines():
        m = re.match(r"\| (\d+) \| (.*?) \| (\d) \| (\S+) \| (\S+) \| (\d+) \| (.*) \|", line)
        if m:
            pts.append({"n": int(m[1]), "point": m[2], "level": int(m[3]), "next": m[4],
                        "last": None if m[5] == "—" else m[5], "nohint": int(m[6]), "note": m[7],
                        "due": m[4] <= today, "file": files.get(int(m[1]), "")})
    return pts


# ---------- mistakes ----------
HANGUL = re.compile(r"[가-힣]")


def hangul(s):
    """Trim English words around a Korean phrase: 'X for a habit' -> 'X'."""
    parts = s.split()
    while parts and not HANGUL.search(parts[0]) and parts[0] not in ("…", "..."):
        parts.pop(0)
    while parts and not HANGUL.search(parts[-1]):
        parts.pop()
    return " ".join(parts)

def mistakes():
    items, sec = [], None
    for line in (ROOT / "progress/mistakes.md").read_text().splitlines():
        if line.startswith("## "):
            sec = line[3:].strip().split()[0].lower()
        m = re.match(r"- \[(\S+)\] (.*)", line)
        if m and sec:
            body = m[2]
            pairs = [(w.strip(), r.strip()) for w, r in re.findall(r"([^,;()·:→]+?)\s*→\s*([^,;()·:→]+)", body)]
            pairs = [(hangul(w), hangul(r)) for w, r in pairs if HANGUL.search(w) and HANGUL.search(r)]
            pick = (pairs[-1] if sec == "recurring" else pairs[0]) if pairs else None
            wrong, right = pick if pairs else (body[:60], "")
            label = body.split(":")[0].strip() if ":" in body.split("→")[0] else right
            items.append({
                "type": m[1], "section": sec,
                "label": label[:60],
                "wrong": wrong,
                "right": right,
                "times": max(1, len(set(re.findall(r"\d{4}-\d\d-\d\d", body)))),
                "clean": bool(pairs) and len(HANGUL.findall(wrong)) >= 3 and len(HANGUL.findall(right)) >= 2,
            })
    by_type = {}
    for i in items:
        by_type[i["type"]] = by_type.get(i["type"], 0) + 1
    return items, by_type


# ---------- listening / speaking ----------
def _secs(t):
    """'4:30' or '1:02:03' -> seconds."""
    total = 0
    for part in t.strip().split(":"):
        total = total * 60 + float(part)
    return total


def _table(txt, heading):
    """Rows (lists of cells) of the markdown table under '## heading', header row skipped."""
    m = re.search(rf"^## {re.escape(heading)}[^\n]*\n(.*?)(?=^## |\Z)", txt, re.M | re.S)
    if not m:
        return []
    rows = [l.strip().strip("|").split("|") for l in m.group(1).splitlines() if l.startswith("|")]
    rows = [[c.strip() for c in r] for r in rows if not set("".join(r)) <= set("-: ")]
    return rows[1:]


def clip(folder):
    """Everything the 듣기 page needs for one Listening/<folder>: player times, lines, notes."""
    d = ROOT / "Listening" / folder
    txt = (d / "notes.md").read_text() if (d / "notes.md").exists() else ""
    meta = json.loads((d / "info.json").read_text()) if (d / "info.json").exists() else {}
    get = lambda k: (re.search(rf"\*\*{k}:\*\*\s*(.*)", txt) or [None, None])[1]
    progress = get("Progress") or ""
    steps = {int(n): mark == "✔" for n, mark in re.findall(r"([1-5])\s*([✔☐])", progress)}
    section = meta.get("section") or ""
    start, end = 0.0, float(meta.get("duration") or 0)
    if "-" in section:
        a, b = section.replace("–", "-").split("-", 1)
        start, end = _secs(a), _secs(b)
    lines = []
    tsv = d / "lines.tsv"
    if tsv.exists():
        for row in tsv.read_text().splitlines():
            parts = row.split("\t")
            if len(parts) >= 4:   # times in lines.tsv are relative to the clip start
                lines.append([round(float(parts[1]), 2), round(float(parts[2]), 2), parts[3]])
    missed = []
    for r in _table(txt, "Missed"):
        times = re.findall(r"\d+:\d\d", r[0]) if r else []
        if times:   # [n] = line numbers in lines.tsv (exact; times are rounded down, so they hit the line before)
            ids = [int(n) - 1 for n in re.findall(r"\[(\d+)\]", r[0])]
            missed.append([_secs(times[0]), _secs(times[-1]), r[1] if len(r) > 1 else "", r[2] if len(r) > 2 else "", ids])
    # ## Shadowed / ## Looked up (step 4, asked 2026-11-30): [n] = line numbers, [a]–[b] = a range
    def line_ids(cell):
        ids = []
        for a, b in re.findall(r"\[(\d+)\](?:\s*[–-]\s*\[(\d+)\])?", cell):
            ids += list(range(int(a) - 1, int(b or a)))
        return ids
    shadowed = [{"ids": line_ids(r[0]), "what": r[1] if len(r) > 1 else ""} for r in _table(txt, "Shadowed") if r and line_ids(r[0])]
    lookups = [{"expr": r[0], "meaning": r[1] if len(r) > 1 else "", "ids": line_ids(r[2]) if len(r) > 2 else []}
               for r in _table(txt, "Looked up") if len(r) > 1]
    # ## Patterns to borrow: "- pattern (kind) → my example" (asked 2026-11-29: ★ them on the 듣기 page)
    m = re.search(r"^## Patterns to borrow[^\n]*\n(.*?)(?=^## |\Z)", txt, re.M | re.S)
    borrow = []
    for l in (m.group(1).splitlines() if m else []):
        b = re.match(r"^- (.+?)(?: \(([^)]*)\))?(?: → (.+))?$", l.strip())
        if b:
            borrow.append({"pattern": b.group(1).strip(), "example": (b.group(3) or "").strip()})
    key = lambda t: re.sub(r"[\s~]", "", t)[:6]
    patterns = []
    for r in _table(txt, "Speech patterns"):
        if len(r) < 2:
            continue
        hit = next((b for b in borrow if key(b["pattern"]) == key(r[1])), None)
        order = borrow.index(hit) if hit else len(borrow)   # story order of the borrow list
        patterns.append({"kind": r[0], "pattern": r[1], "sentence": r[2] if len(r) > 2 else "",
                         "does": r[3] if len(r) > 3 else "", "en": r[4] if len(r) > 4 else "", "borrow": bool(hit),
                         "mine": hit["example"] if hit else "", "order": order})
    patterns.sort(key=lambda x: x["order"])
    return {
        "folder": folder, "title": meta.get("title"), "channel": meta.get("channel"),
        "url": meta.get("webpage_url"), "id": meta.get("id"), "section": section,
        "start": start, "end": end, "progress": progress, "result": get("Listening"),
        "steps": [steps.get(n, False) for n in (1, 2, 3, 4, 5)],
        "lines": lines, "missed": missed,
        "sentences": [{"n": r[0], "ko": r[1], "why": r[2] if len(r) > 2 else ""} for r in _table(txt, "문장") if len(r) > 1],
        "words": [{"word": r[0], "meaning": r[1], "example": r[2] if len(r) > 2 else ""} for r in _table(txt, "단어") if len(r) > 1],
        "patterns": patterns, "shadowed": shadowed, "lookups": lookups,
    }


def clips():
    """Every clip, newest first (the 듣기 page and its archive)."""
    return [clip(n.parent.name) for n in sorted((ROOT / "Listening").glob("*/notes.md"), reverse=True)]


def listening(start):
    for n in sorted((ROOT / "Listening").glob("*/notes.md"), reverse=True):
        if n.parent.name[:10] < start:
            continue
        c = clip(n.parent.name)
        return {k: c[k] for k in ("folder", "title", "channel", "url", "section", "progress", "result")}
    return None


def speaking():
    log = ROOT / "Speaking/log.md"
    if not log.exists():
        return []
    return [l[2:] for l in log.read_text().splitlines() if l.startswith("- ")][:5]


# ---------- anki ----------
def anki_dates():
    """ISO dates (Anki days, after the rollover hour) with at least one review."""
    spec = importlib.util.spec_from_file_location("anki", ROOT / ".claude/skills/_shared/anki.py")
    A = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(A)
    crt = A.crt()
    return {date.fromtimestamp(crt + int((rid / 1000 - crt) // 86400) * 86400).isoformat()
            for (rid,) in A.db().execute("select id from revlog")}


def tick_anki(wk):
    """An Anki block counts as done when Anki has reviews that day, even if the plan wasn't ticked (2026-11-30)."""
    try:
        days = anki_dates()
    except Exception:
        return
    for r in (wk or {}).get("schedule", []):
        for b in r["blocks"]:
            if b["state"] == "todo" and b["text"].strip().lower().startswith("anki") and r["date"] in days:
                b["state"] = "done"


def anki():
    spec = importlib.util.spec_from_file_location("anki", ROOT / ".claude/skills/_shared/anki.py")
    A = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(A)
    db, crt = A.db(), A.crt()
    t = A.today()
    days = {int((rid / 1000 - crt) // 86400) for (rid,) in db.execute("select id from revlog")}
    streak, d = 0, t if t in days else t - 1
    while d in days:
        streak, d = streak + 1, d - 1
    start = (crt + t * 86400) * 1000
    reviewed = db.execute("select count(*) from revlog where id >= ?", (start,)).fetchone()[0]
    pins = [{k: w[k] for k in ("word", "meaning", "example", "translation")} for w in A.pinned(1)]
    forgot = [{"word": w["word"], "meaning": w["meaning"], "misses": w["again"]} for w in A.missed(20)]
    trouble = [w["word"] for w in A.tagged(A.T1)]
    return {"streak": streak, "reviewed_today": reviewed, "notes": db.execute("select count(*) from notes").fetchone()[0],
            "pinned": {"date": date.today().isoformat(), "words": pins}, "forgotten": forgot, "trouble": trouble,
            "focus": focus(A), "pinned_week": pinned_week(A)}


def pinned_week(A, days=7, top=20):
    """📌 고정한 단어 deck on the cards page (asked 2026-11-30): the top 20 words pinned in the last 7 days,
    most pins first, then most misses in those days."""
    out = []
    for w in A.pinned(days)[:top]:
        cf = re.search(r"cf\)\s*(.+)$", w.get("note", ""))
        out.append({"word": w["word"], "meaning": w["meaning"], "example": w["example"], "translation": w["translation"],
                    "cf": cf.group(1).strip() if cf else "", "again": w.get("again", 0), "pins": w.get("pins", 0),
                    "trouble": A.T1 in w.get("tags", []), "source": "pinned"})
    return {"date": date.today().isoformat(), "days": days, "top": top, "words": out}


# ---------- 단어 카드: 오늘 집중할 단어 (최대 FOCUS_N개) ----------
FOCUS_N = 5
FOCUS_FILE = ROOT / "progress/focus-words.txt"   # optional: first line YYYY-MM-DD, then one word per line


def focus(A):
    """Today's focus words. Hand-picked list (if dated today) wins; otherwise today's pins
    ranked by misses today, trouble tag, pin count, all-time misses; with no pins, this week's most missed."""
    def card(w, src):
        cf = re.search(r"cf\)\s*(.+)$", w.get("note", ""))
        return {"word": w["word"], "meaning": w["meaning"], "example": w["example"],
                "translation": w["translation"], "cf": cf.group(1).strip() if cf else "",
                "again": w.get("again", 0), "pins": w.get("pins", 0),
                "trouble": A.T1 in w.get("tags", []), "source": src}

    if FOCUS_FILE.exists():
        lines = [x.strip() for x in FOCUS_FILE.read_text().splitlines() if x.strip() and not x.startswith("#")]
        if lines and lines[0] == date.today().isoformat():
            pins = {w["word"]: w for w in A.pinned(1)}
            out = []
            for word in lines[1:FOCUS_N + 1]:
                w = pins.get(word) or A.find(word)
                if w:
                    out.append(card(w, "picked"))
            if out:
                return {"date": lines[0], "words": out}

    alltime = {w["id"]: w["again"] for w in A.missed(500)}
    pins = A.pinned(1)
    if pins:
        pins.sort(key=lambda w: (-w["again"], A.T1 not in w["tags"], -w["pins"], -alltime.get(w["id"], 0)))
        return {"date": date.today().isoformat(), "words": [card(w, "pinned") for w in pins[:FOCUS_N]]}
    return {"date": date.today().isoformat(), "words": [card(w, "missed") for w in A.missed(FOCUS_N, 7)]}


# ---------- weekly snapshots ----------
def snapshot(wk, pts, by_type):
    f = ROOT / "progress/stats.json"
    hist = json.loads(f.read_text()) if f.exists() else {}
    if wk:
        hist[wk["start"]] = {
            "level_3_plus": sum(1 for p in pts if p["level"] >= 3),
            "no_hint": sum(p["nohint"] for p in pts),
            "points": len(pts),
            "mistakes": by_type,
            "blocks": wk["blocks"],
        }
        f.write_text(json.dumps(hist, ensure_ascii=False, indent=1, sort_keys=True))
    return [{"week": k, **v} for k, v in sorted(hist.items())]


# ---------- 오늘의 패턴 (progress/patterns.md, since 2026-11-30) ----------
def patterns():
    """Plan (date → pattern ids), bank (id → frame, meaning, shape, examples, status, uses without hint)."""
    f = ROOT / "progress/patterns.md"
    if not f.exists():
        return None
    t = f.read_text()
    plan = {}
    for r in _table(t, "Plan"):
        if len(r) > 1 and re.match(r"\d{4}-\d\d-\d\d", r[0]):
            plan[r[0]] = re.findall(r"P\d+", r[1])
    bank = {}
    for m in re.finditer(r"^### (P\d+) · (.+?)\n(.*?)(?=^##|\Z)", t, re.M | re.S):
        e = {"id": m[1], "frame": m[2].strip(), "meaning": "", "shape": "", "from": "", "examples": [], "status": "learning"}
        for l in m[3].splitlines():
            k = re.match(r"^- (meaning|shape|from|example|status): (.+)", l.strip())
            if k:
                if k[1] == "example":
                    e["examples"].append(k[2].strip())
                else:
                    e[k[1]] = k[2].strip()
        bank[m[1]] = e
    uses = re.findall(r"^- (\d\d-\d\d|\d{4}-\d\d-\d\d) · (P\d+) · (✔|✏️) · (no hint|hint)", section(t, "Uses") or "", re.M)
    for d, pid, res, hint in uses:
        if pid in bank:
            b = bank[pid]
            b["used"] = b.get("used", 0) + 1
            if res == "✔" and hint == "no hint":
                b["no_hint"] = b.get("no_hint", 0) + 1
    return {"plan": plan, "bank": bank}


# ---------- daily mistakes (sessions/*.md) ----------
def session_notes(txt):
    """'## 📝 세션 노트' blocks the GUI writes at its final page: one '### <title>' per session,
    then '- key: value' lines (stats, keep, next) and a then→now table."""
    m = re.search(r"^## 📝 세션 노트[^\n]*\n(.*?)(?=^## |\Z)", txt, re.M | re.S)
    if not m:
        return []
    out = []
    for part in re.split(r"^### ", m.group(1), flags=re.M)[1:]:
        lines = part.splitlines()
        s = {"title": lines[0].strip(), "stats": [], "keep": [], "next": "", "rows": []}
        for l in lines[1:]:
            l = l.strip()
            if l.startswith("- Keep:"):
                s["keep"].append(md_inline(l[7:].strip()))
            elif l.startswith("- Next:"):
                s["next"] = md_inline(l[7:].strip())
            elif l.startswith("- ") and ":" in l:
                k, v = l[2:].split(":", 1)
                s["stats"].append([k.strip(), v.strip()])
            elif l.startswith("|") and not set(l) <= set("|-: "):
                c = [x.strip() for x in l.strip("|").split("|")]
                if c[0] != "Item":
                    s["rows"].append(c)
        out.append(s)
    return out[::-1]   # newest first


def _story(txt, mistakes):
    """📖 오늘의 글 (2026-12-05): the day's paragraph built from its corrected mistakes. Each **bold** phrase is
    linked to the ✏️ rows it uses (said + why shown on tap); `missing` = fixes the paragraph doesn't use yet."""
    spec = importlib.util.spec_from_file_location("story_sync", ROOT / ".claude/skills/_shared/story_sync.py")
    ss = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(ss)
    st = ss.story(txt)
    if not st:
        return None
    ko, en = st
    links = []
    for b in ss.bolds(ko):
        links.append([i for i, m in enumerate(mistakes) if ss.covered(m["better"], b)])
    return {"ko": ko, "en": en, "links": links,
            "missing": [m["better"] for m in mistakes if not any(ss.covered(m["better"], b) for b in ss.bolds(ko))]}


def daily_mistakes(days=14):
    """Per day, newest first: ✏️ corrections and 💡 more-natural suggestions.
    Main source: progress/daily/YYYY-MM-DD.md (every block logs there, see .claude/skills/_shared/daily-mistakes.md).
    Days without that file fall back to the '## Corrections' tables in sessions/*.md."""
    out = {}
    for p in sorted((ROOT / "progress/daily").glob("20??-??-??.md")):
        txt = p.read_text()
        out[p.stem] = {
            "date": p.stem,
            # ✏️ | Block | Type | You said | Better | Why | Example |
            "mistakes": [{"block": r[0], "type": r[1], "said": md_inline(r[2]), "better": md_inline(r[3]),
                          "why": md_inline(r[4]) if len(r) > 4 else "",
                          "example": md_inline(r[5]) if len(r) > 5 else ""}
                         for r in _table(txt, "✏️ 고쳤어요") if len(r) > 3],
            # 💡 | Block | You said | More natural | Why | Kind | Example |  (Kind: 단어 선택 / 표현 / 더 정확하게)
            "natural": [{"block": r[0], "said": md_inline(r[1]), "better": md_inline(r[2]),
                         "why": md_inline(r[3]) if len(r) > 3 else "",
                         "kind": r[4] if len(r) > 4 else "",
                         "example": md_inline(r[5]) if len(r) > 5 else ""}
                        for r in _table(txt, "💡 더 자연스러워요") if len(r) > 2],
            "notes": session_notes(txt),
            # 🗒️ | Block | Question | You said (whole answer) | Fixed (whole answer) |  → card's ▸ 전체 문장 (2026-11-28)
            "context": {r[0]: {"q": md_inline(r[1]), "said": md_inline(r[2]), "fixed": md_inline(r[3]) if len(r) > 3 else ""}
                        for r in _table(txt, "🗒️ 전체 문장") if len(r) > 2},
        }
    logged = set(out)
    for p in sorted((ROOT / "sessions").glob("20??-??-??*.md")):
        d = p.stem[:10]
        if d in logged:
            continue
        rows = [{"block": "session", "type": "", "said": md_inline(r[0]), "better": md_inline(r[1]),
                 "why": md_inline(r[2]) if len(r) > 2 else ""} for r in _table(p.read_text(), "Corrections") if len(r) > 1]
        day = out.setdefault(d, {"date": d, "mistakes": [], "natural": []})
        day["mistakes"] += rows
    for v in out.values():
        v.setdefault("notes", [])
        v.setdefault("context", {})
        f = ROOT / "progress/daily" / f"{v['date']}.md"
        v["story"] = _story(f.read_text(), v["mistakes"]) if f.exists() else None
    # 🔁 top mistakes (asked 2026-12-10): a ✏️ fix that matches an open Recurring or tutor (Lesson) mistake in
    # progress/mistakes.md gets top=True → the site colors it. Spelling slips are skipped (common words match by accident).
    mt = (ROOT / "progress/mistakes.md").read_text()
    known = mt.split("## Recurring mistakes")[-1].split("## Practice mistakes")[0] + mt.split("## Lesson mistakes")[-1]
    plain = lambda x: re.sub(r"<[^>]+>|[*…]", "", x or "").strip()
    for v in out.values():
        for r in v["mistakes"]:
            said, better = plain(r["said"]), plain(r["better"])
            r["top"] = r.get("type") != "맞춤법" and ((len(better) > 3 and better in known) or (len(said) > 3 and said in known))
        # 🔤 fill-in-the-blank for the site quiz (asked 2026-12-10): blank the words of `better` that changed
        # (common leading/trailing words with `said` stay). Only when the blank is a part, not the whole sentence.
        for r in v["mistakes"] + v["natural"]:
            sw, bw = plain(r["said"]).split(), plain(r["better"]).split()
            i = 0
            while i < min(len(sw), len(bw)) and sw[i] == bw[i]:
                i += 1
            j = 0
            while j < min(len(sw), len(bw)) - i and sw[-1 - j] == bw[-1 - j]:
                j += 1
            mid = bw[i:len(bw) - j]
            if len(bw) >= 2 and mid and len(mid) <= max(1, round(len(bw) * 0.6)) and "/" not in plain(r["better"]):
                r["blank"] = {"before": " ".join(bw[:i]), "answer": " ".join(mid), "after": " ".join(bw[len(bw) - j:])}
        # ✍️ 써 보기 (asked 2026-12-10): the 3 fixes to handwrite from memory the next morning. Top (🔁) first, then
        # grammar-ish types; spelling slips never. r["write"] = 1..3.
        order = ["문법", "시제", "조사", "어순", "어휘", "존댓말"]
        cand = [r for r in v["mistakes"] if r.get("type") != "맞춤법" and len(plain(r["better"])) > 3]
        cand.sort(key=lambda r: (not r["top"], order.index(r.get("type")) if r.get("type") in order else 9))
        for i, r in enumerate(cand[:3]):
            r["write"] = i + 1
    filled = [v for v in out.values() if v["mistakes"] or v["natural"] or v["notes"]]
    return sorted(filled, key=lambda v: v["date"], reverse=True)[:days]


def preview():
    """progress/preview.md → the next GUI session's questions (asked 2026-12-05). Newest entry dated today or later."""
    f = ROOT / "progress/preview.md"
    if not f.exists():
        return None
    today = date.today().isoformat()
    entries = []
    for chunk in re.split(r"(?m)^## ", f.read_text())[1:]:
        head, _, body = chunk.partition("\n")
        m = re.match(r"(\d{4}-\d{2}-\d{2})\s*·\s*(.*)", head.strip())
        if not m:
            continue
        e = {"date": m.group(1), "kind": m.group(2).strip(), "patterns": "", "rounds": []}
        pm = re.search(r"(?m)^- patterns:\s*(.+)$", body.split("### ")[0])
        if pm:
            e["patterns"] = pm.group(1).strip()
        for r in re.split(r"(?m)^### ", body)[1:]:
            rh, _, rb = r.partition("\n")
            parts = [x.strip() for x in rh.split("·")]
            rd = {"n": parts[0], "qid": parts[1] if len(parts) > 2 else "", "ko": parts[-1]}
            for k, v in re.findall(r"(?m)^- (about|follow-ups|think|watch|word):\s*(.+)$", rb):
                rd[k.replace("-", "_")] = v.strip()
            e["rounds"].append(rd)
        entries.append(e)
    up = sorted((e for e in entries if e["date"] >= today), key=lambda e: e["date"])
    return up[0] if up else None


def main():
    import runpy  # 🎙 녹음 week posts: corrected transcripts only (2026-12-14); -I drops the script dir from sys.path
    runpy.run_path(str(Path(__file__).with_name("make_recordings.py")))["main"]()
    wk = week()
    tick_anki(wk)
    pts = grammar()
    items, by_type = mistakes()
    try:
        ak = anki()
    except Exception as e:  # Anki files missing: keep the rest of the site working
        ak = {"error": str(e)}
    data = {
        "generated": datetime.now().strftime("%Y-%m-%d %H:%M"),
        "week": wk,
        "grammar": pts,
        "mistakes": {"items": items, "by_type": by_type, "names": TYPES},
        "history": snapshot(wk, pts, by_type),
        "listening": listening(wk["start"]) if wk else None,
        "clips": clips(),
        "speaking": speaking(),
        "daily_mistakes": daily_mistakes(),
        "patterns": patterns(),
        "preview": preview(),
        "anki": ak,
        "lessons": len(list((ROOT / "Homework").glob("[0-9][0-9]-*.md"))),
    }
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text("// Generated by website/build_data.py — don't edit by hand.\nconst STUDY = "
                   + json.dumps(data, ensure_ascii=False, indent=1) + ";\n")
    print(f"wrote {OUT.relative_to(ROOT)} · {len(pts)} points · {sum(by_type.values())} open mistakes · "
          f"anki streak {ak.get('streak', '?')}")


if __name__ == "__main__":
    main()
