---
name: lesson-intake
description: Processes the newest Wednesday lesson file in Homework/ and builds the week's study plan in weeks/ — adds the lesson's new grammar (and, to make 2 a week, points from Grammar/QUEUE.md) to Grammar/ and progress/grammar.md, adds the tutor's corrections to progress/mistakes.md, applies answers to To verify questions, and lists due reviews, lesson words, tutor questions and the day-by-day schedule. Use after the user's Wednesday lesson, when the user runs /lesson-intake, or when korean-mentor finds a lesson file with no plan yet.
---

# Lesson intake

The user has a 1-hour lesson every **Wednesday at 9pm** (30 min talking about their weekend, 30 min going over homework) and writes the notes to `Homework/NN-YYYY-MM-DD.md`. This skill turns that file into next week's plan. Explanations to the user are in English. Keep everything short.

## 1. Find the lesson

- The newest `Homework/NN-YYYY-MM-DD.md` is the lesson. Its date names the plan: `weeks/YYYY-MM-DD.md`.
- If that plan already exists, say so and ask whether to redo it. Stop if not.
- If the lesson file is missing or nearly empty, ask the user to finish their notes first.
- Add the lesson to the table in `Homework/README.md` if it isn't there.

## 2. Read the lesson

Read the lesson file in full. Mistakes are marked `(❌)`, fixes come after `➡️` or as `(✅)`, and explanations are in `cf)` and `💡` lines.

**a. Answers to questions.** If `🧐질문` has answers, match them to **To verify** in `progress/notes.md` and to **Questions for the tutor** in last week's plan. For each answered item:
- delete it from To verify;
- if the answer changes a rule, fix the note in `Grammar/` (drop the ⚠).

**b. New grammar.** Look in `🧩문법`, and in `💬표현` / `📝숙제` / `💡` lines, for grammar not yet in `Grammar/README.md`. Grammar from the lesson always gets added, even if there are more than 2.

**c. Tutor corrections.** For each distinct `(❌)` → fix:
- Add it to **Lesson mistakes** in `progress/mistakes.md` with a type tag and the lesson number: `[조사] 몸으로 좋은 → 몸에 좋은 (L19) · 0/2`. Tags: `[시제]` tense · `[조사]` particles · `[어휘]` word choice · `[어순]` word order · `[문법]` grammar.
- Skip it if the same mistake is already open. If it's in the ✓ list in `progress/archive.md`, bring it back with 0/2 and add it to **Recurring mistakes**.
- If it illustrates a numbered point, also add a `❌ → ✅ (L#)` line under that point in `Grammar/`.

**d. Words.** List the `📚어휘` words (with the tutor's contrasts, e.g. 불안하다 vs 어색하다) for the plan.

## 3. Week type

Count the files in `weeks/` including this one: that's the week number. Every 4th week (4, 8, 12…) is a **light week**: no points from the queue, and the plan is a review of the last 3 weeks' new points plus a longer podcast (e.g. a recap of the month). Lesson grammar is still added.

## 4. New points (2 a week)

1. Lesson grammar from step 2b comes first.
2. If that's fewer than 2 and it isn't a light week, fill up to 2 from the top of `Grammar/QUEUE.md` (conversation section first). Skip a queue item if it's too close to this week's other point to learn the same week.

For every new point:
- Give it the next number and write its entry in the `Grammar/` file that fits (same format as the others: **Form**, **Meaning**, 3–4 spoken examples with 🔁, a ❌ → ✅ line if there's a likely mistake, ✔ notes, and a row in that file's **Compare** table). Mark it `(L#)` if it came from the lesson.
- Add it to the **By number** table in `Grammar/README.md`.
- Add a row to `progress/grammar.md`: level 0, Next review = Thursday (tomorrow), Last practiced —, No-hint 0, note "New (week of YYYY-MM-DD)".
- Delete it from `Grammar/QUEUE.md`.

## 5. Write the plan

Write `weeks/YYYY-MM-DD.md`:

```markdown
# Week of 2026-11-04 · Lesson 19 · week 1

**Type:** normal · **Next lesson:** Wed 2026-11-11, 21:00

## New grammar
- #57 -았/었더니 — I did A, and found / the result was B (queue)
- #58 -느라(고) — because I was busy doing… (queue)

## Review
12 points due by Tue (lowest level first): #5, #6, #12, … Sessions pick from `progress/grammar.md` each day; this is a preview.

## Lesson words (L19)
- 불안하다 (anxious) vs 어색하다 (awkward)

## Questions for the tutor
1. … (the 3 oldest items in To verify, worded so they can be asked in Korean or English)

## Homework (inside the Tuesday weekly test, after the 10 items)
If the tutor gave homework, do that and use this week's points where they fit. Otherwise:
1. (English sentence to translate, using a new point + a due review point, in the tutor's homework style)
… 5 in total

## Schedule
(Since 2026-12-15: write `대화: … (EN)` for Thu/Fri, `대화 test (keys) + homework` for Tue, `대화 (free) + lesson words` for Wed, optional `대화 (keys) or spot` on Sat, and the 4-3-2 without 🖥️; write the week's 6-question 대화 set into `progress/questions.md` (korean-mentor `conversation.md`). The table below is the old example.) Each skill ticks its own block (☐ → ☑). The weekly check counts them (not optional ones). 🖥️ = runs in the browser GUI (`/korean-mentor gui`); every GUI session starts with yesterday's 실수 game (once a day). Everything else runs in the terminal.

Listen + record every day (asked 2026-11-26, for consistency): each day has one listening and one recording; on days without a clip step or podcast version they're 5-minute ones (clip re-listen, 1-min voice memo).

회화 (regular, Mon–Fri, since 2026-11-30): korean-mentor makes a new 6-line conversation on Monday (이번 주 회화 on the site); record it every weekday with the ladder. Thu/Fri finish the previous Monday's conversation (steps 4–5); Mon–Wed start the new one (steps 1–3).

| Day | Blocks |
|---|---|
| Thu 11-12 | ☐ Anki · ☐ grammar: new #57, #58 🖥️ · ☐ listening: step 1 (pick TTMIK clip, listen with no transcript, %) · ☐ podcast v1: my weekend plans (1–2 min) · ☐ 회화: step 4 (role play, record both roles) |
| Fri 11-13 | ☐ Anki · ☐ grammar: 틀린 그림 찾기 (find my mistakes from Thursday) 🖥️ · ☐ listening: step 2 (transcript + why I missed it) · ☐ recording: 1-min voice memo (one of this week's questions, out loud) · ☐ 회화: step 5 (make it yours: change 1–2 details, record, type the changed lines) |
| Sat 11-14 | optional: ☐ listening: the clip once more, no transcript (5 min) · ☐ recording: 1-min voice memo (오늘 뭐 했어요?) · ☐ Anki · ☐ mistakes drill (5 items) 🖥️ |
| Sun 11-15 | ☐ Anki · ☐ 4-3-2: my weekend story (2:00 → 1:30 → 1:00, recorded → feeds podcast v2) 🖥️ · ☐ listening: step 3 (speech patterns to borrow) |
| Mon 11-16 | ☐ Anki · ☐ listening: step 4 (shadowing) · ☐ podcast v2: link my weekend answers into one story, record, mark 1–2 unsure lines · ☐ 회화: step 1 (new conversation; shadow, record one take) |
| Tue 11-17 | ☐ Anki · ☐ weekly test: the week's questions again (timed, with hints), then the 5 homework sentences 🖥️ · ☐ listening: the clip once more, with the transcript (5 min) · ☐ podcast v3: fix the unsure lines, add 2 patterns, re-record · ☐ 회화: step 2 (Korean hidden, record one take) |
| Wed 11-18 | ☐ Anki · ☐ listening: step 5 (final listen, no transcript, %) · ☐ podcast v4: tell it with no notes (weekend rehearsal) · ☐ lesson review: quiz on last lesson's words + tutor corrections 🖥️ · lesson 21:00 · ☐ lesson-intake · ☐ 회화: step 3 (English only, record one take) |

## Podcast
(filled in by listening step 3 and the speaking skill: patterns to borrow, topic, length, unsure sentences)

## Weekly report
(filled in by the weekly check on Tuesday)
```

- For a light week, **New grammar** says "Light week: no new points" and lists the last 3 weeks' new points to review instead; the podcast is a longer topic that uses them.
- Mark every block the GUI can run (grammar, lesson review, weekly test) with 🖥️ at the end of its text, before the next `·`.
- Use the new points' numbers in the grammar blocks. Keep every block even if its skill doesn't exist yet; each skill ticks its own block (`☐ grammar` → `☑ grammar`).

## 6. Website

Write the 수업 post (format in `.claude/skills/website-update/SKILL.md`, step 2) from the lesson file (오늘의 패턴 is step 6a; the old mood list is no longer filled, 2026-12-06), then run `python3 -I website/build_data.py` so the 이번 주 page shows the new plan. `website/` goes into this skill's commit, then push (step 7).

## 6a. 오늘의 패턴 for the week (asked 2026-11-30)

In `progress/patterns.md`: add 2–4 new patterns to the **Bank** from this lesson (tutor fixes → the right form, homework, new grammar) and the past week's 💡 lines and listening patterns (format and rules: korean-mentor `session.md` → 오늘의 패턴). Then fill the **Plan** for Thu → next Wed: one pattern per day, each for **2 days in a row**, one pattern from 3–5 days earlier coming back, a second pattern on a day only as a repeat of an easy one; Sun = past-tense story patterns (feeds podcast v2); Tue (weekly test) = two of the week's patterns; owned patterns once in the week. These replace the old 써먹을 표현 list (website-update step 1 now only adds 오늘의 기분).

## 6b. New-week setup (asked 2026-11-26)

lesson-intake also gets the rest of the week ready, so nothing waits for its day:

1. **Anki words.** Unless `anki/` already has a CSV dated on or after the lesson date, follow `.claude/skills/anki-vocab/SKILL.md` (60 words). Tell the user to import it; when they say "imported", add the audio (anki-vocab **Audio**). Don't block on it: if they import later, the end-of-run check flags it.
2. **Listening clip.** Do only the **Pick** part of listening step 1 (`.claude/skills/listening/SKILL.md`, Pick 1–6) with the new plan (if `sources.md` Candidates has a line marked "picked for the week of <this Thu>", use that section and skip the search): choose and fetch the clip into `Listening/YYYY-MM-DD-<slug>/` (today's date), add it to **Used** in `sources.md`, and write `notes.md` with the title, Source line and `**Progress:** 1 ☐ (picked) · 2 ☐ · 3 ☐ · 4 ☐ · 5 ☐`. Don't play it and don't show any text: Thursday's step 1 is the first listen. Mention the clip in one line (title, length, ~% known). Pick an easier one if the last clip's step 1 was under ~50% (see the last notes.md).
3. **Podcast topic.** Under **Podcast** in the plan, write one line: `Topic (suggested): …` (the weekend by default; the month recap in a light week). The v1 outline still comes from the user's own Thursday answers (speaking skill).

## 7. Finish

Tell the user in a few lines: the 2 new points (one-line English meaning each), how many reviews are due this week, mistakes added, questions answered, the light week if it is one, and the setup: Anki file (imported or not), the clip picked, the podcast topic.

Then commit only what this skill changed, and also `git add website/` (after `python3 -I website/build_data.py`) and `git push` so the live site is current (2026-11-30):

```bash
python3 -I website/build_data.py
git add Grammar/ Homework/README.md progress/ weeks/ Listening/ anki/*.csv website/
git commit -m "Lesson intake L19 (2026-11-04): #57, #58"
git push
```

Give the short commit hash.

When this runs as a block of `/korean-mentor`, skip the commit above: korean-mentor ticks the block and commits at the end of the run.
