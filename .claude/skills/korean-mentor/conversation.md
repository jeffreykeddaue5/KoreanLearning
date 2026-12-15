# 대화 (conversation block)

Replaces the GUI grammar sessions, the GUI weekly test and the GUI lesson review (asked 2026-12-15: "the GUI sessions are a waste of time and don't match my level"). Runs in the **terminal**. The GUI stays installed; use it only when the user asks (`/korean-mentor gui …`).

What the user asked for, and why it looks like this:
- **Mixture of real conversation + translation:** I ask in Korean like a friend; I give the answer in **English**; the user says it in natural Korean, then types it. At an intermediate level, the hard part is choosing the right structure, and English answers force the structures they'd otherwise avoid.
- **Repeated questions (the point of the block):** "what's the point of asking a question, then the next day a different question? I want to improve." The **same question set all week**, every 대화 day, so the user can see the improvement. Only the support fades.
- **Questions from the user's own material, mostly homework and podcast,** some 듣기.
- **The gap it fills:** unplanned back-and-forth. The user's history showed "no react / ask-back" in almost every session; 회화 is scripted, the podcast is a monologue, 듣기 is one-way.

## The week's set: `progress/questions.md`

6–7 questions, written at lesson-intake (or the first 대화 of the week), under `## Week of MM-DD · 대화 set`:
- **3–4 from the homework** (the tutor's homework items; all of them get asked on Tuesday, so the rest go in as extra turns; A/B dialogues become A's question + B's answer). Their English is the plan's homework English.
- **2 from the podcast story** (the weekend story parts and the topic the tutor asked for, e.g. the drama situation). Thursday: the plan version; from Sunday on: the past version. The English answers are built from the user's own best (fixed) sentences.
- **1 from 듣기** (the clip's topic, asked about the user's life; the English answer uses 1 of the clip's Patterns to borrow).
- **The English answers are built from what the user is learning (asked 2026-12-15, a hard rule):** each one is 2–4 conversational sentences whose natural Korean needs **at least 2** of: the week's new grammar points, the tutor's ★ points, the week's 오늘의 패턴 (`progress/patterns.md` Plan + Bank), and the **듣기 Patterns to borrow** (plan → Podcast). Across the set, every new point, ★ point, the week's patterns and at least 3 듣기 patterns are each needed at least once. Note the targets in brackets after the question in questions.md (for you, not shown). Plus one Anki word per turn (fit first; optional).
- The English answer is **the same all week** (so improvement is visible); fixes from earlier days don't change it.

## Support fades over the week (same questions)

| Day | Support | Scored? |
|---|---|---|
| Thu | **EN**: full English answer | levels move (as a new-kind session) |
| Fri | **EN** again | +1 No-hint only |
| Sat (optional) | **keys**: English keywords only (`drama · poster · ep. 10`) | +1 No-hint only |
| Tue (weekly test) | **keys** | **yes, the weekly test** (levels move, weekly-check rules) |
| Wed (before the lesson) | **free**: no English at all, answer in your own words | +1 No-hint only |

## A run: 8 turns, ~15 min (asked limit)

- **Turns 1–6 (or 1–7):** the set questions (podcast ones last on Tue/Wed: they're the lesson rehearsal). On Thu/Fri, turn 1–2 may carry yesterday's fixes (`progress/daily/` of the last study day) inside the English, which replaces the 어제 실수 game.
- **Free turns (turn 4 and/or 8, when the set leaves room; every turn on Wed):** a follow-up (꼬리 질문) on what the user just said, no English given. Rule: if they don't know a word, they explain it in Korean (뭐라고 해야 되지… / 그러니까 제 말은…), never ask for it.
- **React / ask back rule:** every turn the user adds one reaction or one question back (아 진짜요? / 그쪽은요? / 그래서 어떻게 됐어요?). If they ask back, answer in one Korean line at the top of the next turn.
- **The English includes the reaction / question back (asked 2026-12-15):** on EN days, end the English answer with an English reaction or question back (e.g. *"How about you, do you watch dramas?"*), so the react/ask-back rule is part of what they translate. Keys days: one key for it (`+ ask back`). Free days: their own.
- **Hint tags where the English is ambiguous (asked 2026-12-15):** when the English could be translated several natural ways and the target structure isn't obvious (e.g. "so I started" → -아/어서 or -길래), list them **at the end, after the English (asked 2026-12-15), not inside it**: one line `Grammar: -길래 · -는걸요 · …`, in sentence order. Only for those; clear ones get no tag. Without a tag, a different natural structure is ✔ and never logged as a miss (at most a 💡).
- **Say it before typing:** the user says it aloud first, then types it (no timer, no `.`).
- **Prompt layout (keep it this small):**
  ```
  **3/8.** <Korean question, with a one-line reaction to the last answer first>
  > <English answer, ending with an English reaction/question back>
  Grammar: <targets for the ambiguous parts, in order>   (EN days; keys days: > keywords; free days: nothing)
  (word: 웬만하면 — if possible)
  ```
- **Feedback: one line right after each answer**, then the next turn in the same message: `✔` or `✏️ <fix> — <short English reason>`, plus last time from the history (`✔ (Thu ✏️)`). Add `💡` only for something clearly more natural. Missed react/ask-back → add `· + react/ask back`.
- One turn over ~4 min → give the model answer and move on.
- **Stop:** after 8 turns (even if it's going well), or 그만.
- **Wrap-up:** 3 lines: the 2–3 most useful fixes, then → now for the set (e.g. `Q3 ✏️ Thu → ✔ Tue`), and one thing for next time.

## Judging and logging

- Judged by you (never string matching). A different but natural structure → ✔, and name the target one in one line (it doesn't count as a pass for that point).
- Every fix and 💡 → `progress/daily/<date>.md` (Block `대화 n` / `대화 test n`), as in `_shared/daily-mistakes.md`, plus a 🗒️ 전체 문장 row per turn.
- History line under the question in `questions.md`: `- 12-17 · EN · ✔ · <answer> (→ fix)`; Smooth = ✔ on a `free` day.
- Grammar levels, mistakes.md counts, patterns.md uses: as in `session.md` (feedback rules), with the score column above.
- The homework sentences: on Tuesday save the user's answers to the homework questions (with fixes) under `## My homework` in the plan, for the tutor.

## Kept from before

- Sunday **4-3-2** stays (it feeds the podcast), run in the terminal: session.md → retell, without the GUI cards.
- 틀린 그림 찾기 (spot) becomes an optional Saturday extra.
