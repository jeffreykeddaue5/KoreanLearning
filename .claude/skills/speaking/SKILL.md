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

**Built from the user's answers (2026-11-18):** the podcast isn't a fresh story. Take the user's latest (fixed) answers to this week's weekend questions, in their past version from Sunday's weekend session, plus any other set answers that fit the story, and put them in story order as the **Outline**: one keyword line per part, each with the user's own best sentence. The user has already said these 2–3 times; v2 links them into one story and adds the borrowed patterns as glue (and, where it fits, what changed from Thursday's plans). If the weekend questions weren't answered (missed session), fall back to the topic-only setup.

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

**Post layout (asked 2026-11-30, "that's a lot of notes"):** like `2026-11-26-podcast-week-11-25.js`: a one-line version tracker, then **the next version as one `next-card`** (a short outline of 4–6 keyword lines in story order, with that version's changes marked inside it: `✏️` fixed lines, `➕` new patterns, each with a one-line English note; length and how-to in one small line; watch + word in one small line), then every earlier version folded (`{ fold: "v2 노트 · 월 11/30 · ☑ 3:00 (…)", content: [...] }`: outline, borrow patterns one line each, grammar/watch/word in one line, and a `녹음 후` line). Never repeat a whole earlier version open on the page.

**Notes a day ahead (asked 2026-11-30):** the user prepares through the day, so **tomorrow's** version is on the site before today ends: after today's recording block (or at the end of korean-mentor's run), put it in the post's **🎙 다음** card (format below: keywords, 1 pattern, 1 word, length; the full outline goes in that version's fold) and mark it `노트 미리 ↓` in the tracker. **Also set the post's `date` to tomorrow and its `title` to tomorrow's version** (e.g. `팟캐스트 · 12/1 (화) v3 노트: … (11-25 주)`), so it sits at the top of the list as the next day's note (asked 2026-11-30: "I should see Dec 01 podcast note"). Same for the memo post. Refine it on the day if the morning's session adds something (v3 after the weekly test, v1 after Thursday's grammar session). The same goes for tomorrow's 1-min memo (memo post: the question + notes ahead; the `녹음 후 체크` part still comes after the recording).
**Website (every version, v1 included):** also write or update the week's 팟캐스트 post, `website/posts/<date>-podcast-week-<MM-DD of the plan>.js` (category `podcast`), add it to `posts/list.js` the first time, and rebuild.

**Post format: little visible, the rest folded (asked 2026-12-02: "so much notes … I tend not to read everything, becomes overbearing").** Model: `2026-11-26-podcast-week-11-25.js`. Only three things are visible, in this order:
1. **Tracker:** one line, `v1 ☑ 목 · 1:00 | v2 ☐ 월 · …`.
2. **📌 이번 주 테이크어웨이** (`next-card`, 3–4 lines max): `✔ Keep` (what works, 1 line) · `✏️ Fix` (max 2, as ~~✕~~ → ○ with a few-word reason) · `➕ Try` (1 pattern to add). Update it after each recording: at most one change per version (a new ✔, or a Fix swapped). A Fix leaves once it's right in 2 recordings in a row; then the next-worst habit can come in. On Thursday the new week's post starts with last week's card as **📌 지난주 테이크어웨이** (minus the solved Fixes) until v1 gives the week its own.
3. **🎙 다음: <version> · <day>** (`next-card`, ≤5 lines): keywords in story order (`감기 → 드라마 → 칠면조`), never full sentences; 1 pattern; 1 word; length. Nothing else.

Everything else goes in `{ fold: ... }` sections, newest first: each version's outline, borrow patterns (with English + 예)), grammar, watch, and its `녹음 후` part (what worked, all fixes, 💡). Don't repeat in the 🎙 card what the 📌 card already says. The user reads it while recording (asked 2026-11-24, again 2026-11-26). The 1-min voice memos get the same kind of notes in a separate weekly memo post (korean-mentor block table, 2026-11-28). 팟캐스트 sits under 매일 in the site menu.

## 2. Tips (once, only the first time or if asked)

- 1 minute of keyword notes (no full sentences), then record in one go. Don't stop to fix mistakes; keep talking like a podcast.
- Listen back once. Rate yourself 1–5 on: **flow** (few long pauses), **patterns** (used 4+ of them), **grammar** (used both new points), **comfort** (how it felt).
- Then write the **blog post** on the same topic (an 일상 post, `website-update`). Mark 1–2 sentences you weren't sure about with `(?)`: the weekly check looks at those, and anything still unclear goes to the tutor.

## 3. Log it (when the user says done)

**The user pastes a transcript of every recording here in chat (asked 2026-12-02; the transcript itself never goes on the site;** v1–v4, and the 1-min memos too). When it comes: what sounded good (1–2 lines), ✏️ the 2–3 main fixes in chat (English reasons), log every fix and 💡 plus a 🗒️ 전체 문장 row to `progress/daily/<date>.md` (Block `podcast v2`, etc.), then update the post: that version's fold gets its `녹음 후` part, and 📌 gets at most one change. If no transcript comes with `done`, ask for it in one line (plus the length); a self-rating is optional.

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
