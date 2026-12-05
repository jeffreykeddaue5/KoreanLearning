#!/usr/bin/env python3
"""이번 주 회화: our own 6-line conversation, made every Monday by korean-mentor (since 2026-11-30).

    python3 -I website/make_conversation.py website/conversations/2026-11-30.json

Spec (JSON, committed — the source of truth):
  date (the Monday), title, theme, summary,
  lines:   [{who: "A"|"B", ko, en}]           6 lines
  words:   [{ko, en}]
  grammar: [{title, form, meaning, notes: [...], examples: [{ko, en}]}]
Writes:
  media/talk/<date>/  line01.mp3 … (normal), all.mp3, slow.mp3, role-A.mp3 (you're A: B plays, gaps for A),
                      role-B.mp3, word01.mp3 …, g1_01.mp3 …   — committed, so they play on GitHub Pages
  posts/<date>-conversation.js (+ posts/list.js entry)
Voices (edge-tts): A = ko-KR-SunHiNeural, B = ko-KR-InJoonNeural. Re-running rebuilds everything.
"""
import datetime
import json
import pathlib
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent
TTS = pathlib.Path.home() / ".local/share/korean-tts/bin/edge-tts"
VOICE = {"A": "ko-KR-SunHiNeural", "B": "ko-KR-InJoonNeural"}
SLOW = "-25%"
GAP = 0.7          # silence between lines (s)
ROLE_EXTRA = 1.5   # your turn = line length × 1.3 + this (s)

# the ladder (Mon–Fri), shown on the post with today highlighted
LADDER = [
    ("월", 1, "따라 하기", "Read it with the English. Play 전체 듣기 twice, then shadow each line 3× (천천히 first, then normal). Record one take, reading."),
    ("화", 2, "한국어 가리기", "Listen once, then hide the Korean (tap 한국어 숨기기). Say it from memory with the English as the cue; peeking is fine. Record one take."),
    ("수", 3, "영어만 보고", "Lesson day, short: look only at the English lines and say the Korean. Record one take. Try one line in tonight's lesson."),
    ("목", 4, "역할 연습", "Play 내가 B (A speaks, you answer in the gaps), then 내가 A. Record both."),
    ("금", 5, "내 이야기로", "No script. Change 1–2 details to your own life (place, time, reason, who), record it, then type the changed lines for Claude to check."),
]


def run(*cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def tts(text, voice, out, rate="+0%"):
    run(str(TTS), "--voice", voice, f"--rate={rate}", "--text", text, "--write-media", str(out))


def wav(src, out):
    run("ffmpeg", "-y", "-i", str(src), "-ar", "24000", "-ac", "1", str(out))


def silence(sec, out):
    run("ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", f"{sec:.2f}", str(out))


def length(f):
    r = subprocess.run(["ffprobe", "-v", "quiet", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)],
                       capture_output=True, text=True, check=True)
    return float(r.stdout.strip())


def join(parts, out):
    with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as f:
        f.writelines(f"file '{p}'\n" for p in parts)
    run("ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", f.name, "-b:a", "64k", str(out))
    pathlib.Path(f.name).unlink()


def main():
    spec = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))
    day = spec["date"]
    rel = f"media/talk/{day}"
    media = ROOT / rel
    media.mkdir(parents=True, exist_ok=True)
    tmp = pathlib.Path(tempfile.mkdtemp())
    gap = tmp / "gap.wav"
    silence(GAP, gap)

    # dialogue lines: normal + slow, wav copies for joining
    norm, slow = [], []
    for i, l in enumerate(spec["lines"], 1):
        mp3 = media / f"line{i:02d}.mp3"
        tts(l["ko"], VOICE[l["who"]], mp3)
        tts(l["ko"], VOICE[l["who"]], tmp / f"s{i}.mp3", SLOW)
        wav(mp3, tmp / f"n{i}.wav")
        wav(tmp / f"s{i}.mp3", tmp / f"s{i}.wav")
        norm.append(tmp / f"n{i}.wav")
        slow.append(tmp / f"s{i}.wav")

    def with_gaps(xs):
        out = []
        for x in xs:
            out += [x, gap]
        return out

    join(with_gaps(norm), media / "all.mp3")
    join(with_gaps(slow), media / "slow.mp3")
    # role tracks: "you're X" → the other speaker plays, X's lines become silence (time to say it)
    for me in ("A", "B"):
        parts = []
        for i, l in enumerate(spec["lines"]):
            if l["who"] == me:
                s = tmp / f"turn{me}{i}.wav"
                silence(length(norm[i]) * 1.3 + ROLE_EXTRA, s)
                parts += [s]
            else:
                parts += [norm[i], gap]
        join(parts, media / f"role-{me}.mp3")

    def say(text, name, voice="A"):
        tts(text, VOICE[voice], media / name)
        return [f"{rel}/{name}"]

    lines = [{"who": l["who"], "ko": l["ko"], "en": l["en"], "src": [f"{rel}/line{i:02d}.mp3"]}
             for i, l in enumerate(spec["lines"], 1)]
    words = [{"ko": w["ko"], "en": w["en"], "src": say(w["ko"], f"word{i:02d}.mp3")}
             for i, w in enumerate(spec.get("words", []), 1)]

    monday = datetime.date.fromisoformat(day)
    ladder = [{"date": (monday + datetime.timedelta(days=k)).isoformat(), "day": d, "step": n, "name": name, "do": do}
              for k, (d, n, name, do) in enumerate(LADDER)]
    grammar = []
    for g, gr in enumerate(spec.get("grammar", []), 1):
        grammar.append({"title": gr["title"], "form": gr["form"], "meaning": gr["meaning"], "notes": gr.get("notes", []),
                        "kind": "listen" if gr["title"].startswith("듣기") else "grammar",
                        "examples": [{"ko": e["ko"], "en": e["en"], "src": say(e["ko"], f"g{g}_{k:02d}.mp3", "B")}
                                     for k, e in enumerate(gr.get("examples", []), 1)]})
    # one "talk" block: blog.js renderTalk() lays it out (오늘 step → 대화 → 역할 → 단어 → 문법), 2026-11-30
    content = [{"talk": {"ladder": ladder, "lines": lines, "words": words, "grammar": grammar,
                         "audio": {k: f"{rel}/{f}.mp3" for k, f in
                                   (("all", "all"), ("slow", "slow"), ("roleA", "role-A"), ("roleB", "role-B"))}}}]

    # step 5 내 버전 (2026-12-05): the user's own changed version, polished, with audio + the check folded
    mine = spec.get("mine")
    if mine:
        mlines = [{"who": l["who"], "ko": l["ko"], "en": l["en"],
                   "src": say(l["ko"], f"mine{i:02d}.mp3", l["who"])} for i, l in enumerate(mine["lines"], 1)]
        # just the polished result (asked 2026-12-05); fixes live in 오늘의 실수
        content += [{"heading": f"✍️ {mine['title']} · {mine['date'][5:].replace('-', '/')} ({mine.get('day', '')})"},
                    {"lines": mlines}]

    post = {"title": spec["title"], "date": day, "category": "conversation",
            "tags": [t for t in [spec.get("theme"), "이번 주 회화"] if t],
            "summary": spec.get("summary", ""), "content": content}
    pid = f"{day}-conversation"
    (ROOT / "posts" / f"{pid}.js").write_text(
        "// make_conversation.py 로 만든 글 (손으로 고치지 않기: website/conversations/ 의 JSON을 고치고 다시 실행)\n"
        f"post({json.dumps(post, ensure_ascii=False, indent=2)});\n", encoding="utf-8")
    lst = ROOT / "posts" / "list.js"
    text = lst.read_text(encoding="utf-8")
    if f'"{pid}"' not in text:
        lst.write_text(text.replace("const POST_FILES = [\n", f'const POST_FILES = [\n  "{pid}",\n', 1), encoding="utf-8")
    print(f"{day}: {spec['title']}  ({len(lines)} lines, {len(words)} words, all {length(media / 'all.mp3'):.0f}s)")


if __name__ == "__main__":
    main()
