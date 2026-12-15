---
name: speaking
description: Sets up the user's weekly self-recorded Korean podcast — a 3-minute-and-up monologue the user records on their own, over four days of the week (v1 Thu: the weekend plans, short; v2 Mon: what actually happened, after listening step 4; v3 Tue after the weekly test; v4 Wed told with no notes before the lesson), by default about their weekend so it doubles as rehearsal for the Wednesday lesson, built from the user's own answers to the week's weekend questions in progress/questions.md, using 5–8 speech patterns borrowed from the week's TTMIK listening clip plus the week's new grammar. Suggests the topic (only if the user wants one), the length and a self-check list; the user rates themselves and writes a blog post on the same topic, marking 1–2 sentences they're unsure about for the weekly check. No recording or transcription here. Use when the user runs /speaking, asks for a podcast topic, or korean-mentor reaches a podcast/speaking block.
---

# Podcast (speaking)

The user speaks **on their own time**: they record themselves podcast-style, rate themselves, and write a blog post on the same topic. This skill only prepares it and logs it. Explanations in English. Keep it short: the whole setup should fit on one screen.

Don't record, transcribe or correct the recording, and don't ask the user to speak here.

## 0. v1: weekend plans (Thu, after the grammar session)

A short warm-up episode, **1–2 minutes**, about what the user plans to do this weekend. Built from their answers in today's grammar session to the set's weekend questions (plan version, `이번 주말에 뭐 할 거예요?`). Show one block like v2's below, smaller: Topic `이번 주말 계획`, an Outline of 2–3 lines from those answers, Length 1:30, Grammar: the future and plan forms (-기로 했어요, -(으)려고 해요, -(으)ㄹ 것 같아요) plus any of the week's new points that fit, Borrow: 2–3 patterns from **last** week's clip (this week's patterns come Sunday), Word. No unsure lines needed. Put it on the site too (**Website** below, in section 1). Log it as `podcast v1` (length + self-rating). Monday's v2 compares plans with what really happened, a natural place for -(으)려고 했는데, -기로 했는데.

## 1. Prepare v2 (Mon, after listening step 4)

Read the newest plan in `weeks/` (new grammar, the **Podcast** section with the patterns from listening step 3), `progress/questions.md` (this week's set), `Speaking/log.md` (last lengths), `progress/mistakes.md` (Recurring), and `python3 -I .claude/skills/_shared/anki.py trouble`.

**Built from the user's answers (2026-11-18):** the podcast isn't a fresh story. Take the user's latest (fixed) answers to this week's weekend questions, in their past version from Sunday's 4-3-2 (its `fixed` story, in `progress/daily/<Sun>.md`; older weeks: the Sunday weekend session), plus any other set answers that fit the story, and put them in story order as the **Outline**: one keyword line per part, each with the user's own best sentence. The user has already said these 2–3 times; v2 links them into one story and adds the borrowed patterns as glue (and, where it fits, what changed from Thursday's plans). If the weekend questions weren't answered (missed session), fall back to the topic-only setup.

Show:

```
🎙 Podcast · week of 11-04
Topic: 내 주말 (what you did, one thing that went wrong or surprised you, what's next)
Outline (your answers this week):
  1. 시작 — 주말에 여자친구랑 곱창 먹으러 갔어요. (Q1, Sun ✔)
  2. 왜 — 과제가 많아서 위로해 주려고… (Q1 follow-up)
  3. 반전 — 자리가 없는 바람에 30분 기다렸어요. (Q3)
  4. 마무리 — 다음에는 예약할 거예요. (Q5)
Length: 3:00 (aim), 2:30–3:30 is fine
Borrow from the clip: 제가 얼마 전에 ~했거든요 · 그러다 보니까 · 근데 진짜 · -더라고요 · 아무튼 · 오늘은 여기까지
Grammar: #57 -았/었더니 (something you did and what happened) · #58 -느라(고) (something you couldn't do because you were busy)
Watch: tense (past for what's done, present for now)
Word: 실컷
```

- **Topic:** default is **the user's weekend**, framed as an episode (a start, 2–3 parts, a wrap-up), because the first half of the Wednesday lesson is about the weekend. If the user already has a topic, use theirs. If they ask for something else, or the weekend was quiet, suggest 2–3 topics that fit the clip, the lesson topics or the week's grammar.
- **Length:** start at **3:00**. After 3 podcasts at a length that the user marked as comfortable (`self` ≥ 4 in the log), suggest 30 s more, up to 6:00. If the last one felt hard (`self` ≤ 2), keep the length.
- **Borrow from the clip:** the **Patterns to borrow** from this week's listening notes. If step 3 isn't done, use the 문장 table or skip this line.
- **Grammar:** the week's 2 new points, each as a situation (don't phrase it as a drill), plus the top Recurring mistake as one **Watch** line, and 1 trouble word.

Add the same block under **Podcast** in the plan.

**One-page prep routine (asked 2026-12-14: "just looking at notes doesn't help"):** every podcast setup (v2, v3, v4; the 1-min memo uses ① ③ ⑤ only) is shown as **one message, top to bottom**, never split over turns, with the steps numbered ①–⑥ (no "step/part" mix):

```
🎙 v2 prep: everything on one page. Go top to bottom, about 10 minutes, then record.

① Card: copy only the Keyword and Pattern columns onto paper.
② Parts: say each row aloud twice (the second time without looking).
| # | Keyword | Pattern | 예 |
| 1 | 햄버거 (항상 → 처음) | 저 같은 경우는 | <the user's own fixed sentence> |
| … 4–5 rows, one per outline part, one borrowed pattern each |
③ Hard lines: say each one 3×. (the 2 sentences most likely to go wrong: last fixes / the Watch line)
④ 1-minute run: the whole story in 1 minute, card only.
⑤ Record: <length>, in one go, card only, no stopping.
⑥ Listen back: mark the worst sentence with (?).
Then paste the transcript and the length here.
```

- The **예** column is for practising in ② only; say once that only Keyword + Pattern go on the card (the user asked).
- 예 sentences are the user's own fixed answers (4-3-2 `fixed`, set answers), not new model text.
- Run it on the user's own; don't walk through it line by line in chat unless they ask.
- The site's 🎙 다음 card shows the same thing in short: the card (Keyword · Pattern lines), the 2 hard lines, and one line `① card ② parts ×2 ③ hard lines ×3 ④ 1-min run ⑤ record ⑥ (?)`.

**Post layout (asked 2026-12-06: "so messy that I don't want to even look at it"; replaces every earlier layout rule: no 📌 takeaways card, no tracker line, no folded notes of past versions).** Model: `2026-12-03-podcast-week-12-02.js`. The week's podcast post has exactly three parts: (**update 2026-12-06, "it should be super clear when my recordings are or when the next recording is":** part 1 is a `<table class='rec-plan'>` 녹음 일정: one row per recording day (`✔` done with its length, the most recent done row = class `done last` labelled `◀ 지난` and its fold titled `◀ 지난 녹음: …`, `▶ 다음` row = class `next`, highlighted; skipped = class `skip`), with the story topic in its `<h3>`; the next card's heading is `▶ 다음 녹음: 월요일 12/7 · v2 · 3:00`; each recorded fold starts `✔ 녹음함: 목 12/3 · v1 · 1:30 · <topic>`. The memo post uses the same table; when the week's memos are done its card says `▶ 다음 녹음: 금요일 <date>` and that it comes in next week's post.)
1. **이번 주 이야기** (`next-card`): the story arc in one keyword line (계획 → 반전 → …) and one small line with the versions' status (`v1 ☑ 목 1:30 · v2 월 · v3 화 · v4 수 (노트 없이) · 목표 3:00`). Written Thursday; change it only if the story changes.
2. **🎙 다음: <version> · <day> · <length>** (`next-card`, max 4 lines): notes for the **next recording only**: keywords in story order, 1–2 patterns, a word, one Watch line. **Notes a day ahead:** put it up at the end of the day before. **Dates stay fixed (asked 2026-12-06: a post dated tomorrow was confusing):** the post's `date` is the week's first day (the Thursday after the lesson) and never moves; the `title` is short and never changes: `🎙 팟캐스트 · 12/3–12/9 · <topic in 1–3 words>` and `🎤 녹음 메모 · 12/3–12/9` (the 팟캐스트 list shows only titles, so no status, version or takeaways in titles; `tags: []`). The 🎙 card's heading says exactly which day the notes are for: `🎙 다음 녹음: v2 · 월 12/7`. After the last version (v4) it goes away.
3. **Recorded versions**, newest first, one `{ fold: "v1 · 목 12/3 · 1:30 · <topic>", content: [...] }` each; only the newest has `open: true`. Each holds **내가 한 말 (고친 버전)**: the user's transcript with every fix applied and the fixed parts in `<b>`, then **고친 것**: one line per fix (`✕ said → ○ <b>fix</b> <small>(reason)</small>`), then 💡 lines. **When a version is recorded, its notes are deleted** (the 🎙 card moves on to the next version); nothing else about that version stays on the page.

The weekly 1-min memo post (`<date>-memo-week-<MM-DD>.js`, model `2026-12-04-memo-week-12-02.js`) works the same way: **이번 주 메모** (the days and their status), **🎙 다음 메모** (the next memo's question + 3–4 keyword lines, a day ahead), then each recorded memo as a fold with the corrected transcript + 고친 것. Keep both posts short enough to read in one glance. The memo post has `color: "grape"` (purple, asked 2026-12-06) so it stands apart from the green 팟캐스트 post.
**Website:** one podcast post + one memo post per week; add each to `posts/list.js` the first time, then rebuild.

## 2. Tips (once, only the first time or if asked)

- 1 minute of keyword notes (no full sentences), then record in one go. Don't stop to fix mistakes; keep talking like a podcast.
- Listen back once. Rate yourself 1–5 on: **flow** (few long pauses), **patterns** (used 4+ of them), **grammar** (used both new points), **comfort** (how it felt).
- Then write the **blog post** on the same topic (an 일상 post, `website-update`). Mark 1–2 sentences you weren't sure about with `(?)`: the weekly check looks at those, and anything still unclear goes to the tutor.

## 3. Log it (when the user says done)

**The user pastes a transcript of every recording here in chat (asked 2026-12-02; since 2026-12-06 the corrected transcript goes on the site, see Post layout;** v1–v4, and the 1-min memos too). When it comes: what sounded good (1–2 lines), ✏️ the 2–3 main fixes in chat (English reasons), log every fix and 💡 plus a 🗒️ 전체 문장 row to `progress/daily/<date>.md` (Block `podcast v2`, etc.), then update the post (Post layout): the version becomes a fold with the corrected transcript + 고친 것, its notes are deleted, and 🎙 다음 moves to the next version. If no transcript comes with `done`, ask for it in one line (plus the length); a self-rating is optional.

- **`Speaking/log.md`**, newest first (create it with a `# Speaking log` heading if missing):
  `2026-11-09 · podcast · 내 주말 · 3:10 · self 4/3/4/3 · patterns 5/6 · unsure: 일하느라고 산책을 못 할 것 같아요`
- **Unsure sentences:** add them under **Podcast** in the plan as `Unsure:` so the weekly check reviews them. Don't correct them now unless the user asks.
- Don't change grammar levels or mistakes: self-rated practice doesn't count toward levels.

If the blog post is written in the same run, follow `.claude/skills/website-update/SKILL.md` for the 일상 post.

## 4. v3 (Tue, after the weekly test)

Same story, better. The weekly test has just checked the `Unsure:` lines. Show in one block:
- **Fix:** each unsure line with its ✔ or corrected version.
- **Add:** 2 patterns from **Patterns to borrow** (or the week's grammar) that v2 didn't use, each as a ready line for this story.
- **Watch:** the one mistake from the test most likely to show up in the story.

The user re-records on their own. Log it like v2 with `podcast v3` in the line; no new unsure lines needed.

## 5. v4 (Wed, before the lesson)

The weekend rehearsal for the tutor. The user tells the story with no notes (typed here, or said aloud and summarized). Give light ✏️ fixes in English on the 2–3 main mistakes only, and say what sounded good. Log all fixes and 💡 to `progress/daily/<today>.md` (`.claude/skills/_shared/daily-mistakes.md`), Block `podcast v4`. Log it as `podcast v4` (no rating needed). Then korean-mentor runs the **lesson review** block.

## Finish

- Tick the version's block (`☐ podcast v2` → `☑ podcast v2`) in the plan's Schedule row for today (or the day it was planned, marked `☑ (Tue)` if done later).
- Commit (`git add Speaking/ weeks/`), message like `Podcast 2026-11-09: 내 주말, 3:10`. Then also `git add website/` (after `python3 -I website/build_data.py`) and `git push` so the live site is current (2026-11-30).

When this runs as a block of `/korean-mentor`, skip the commit: korean-mentor ticks the block and commits at the end of the run.
