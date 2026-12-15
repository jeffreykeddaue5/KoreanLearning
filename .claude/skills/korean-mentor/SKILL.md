---
name: korean-mentor
description: The user's one daily Korean study command. Shows today's checklist from the week's plan in weeks/ (Anki, grammar, listening, podcast, homework, weekly check, lesson prep, lesson intake), runs the next unfinished block, resumes where the user stopped, folds in missed days, and commits at the end. The grammar block is a conversational tutor session on the week's new points plus spaced-repetition review (session.md). Use when the user runs /korean-mentor (with or without arguments such as point numbers "35-44", "listening", "review", "mistakes"), or wants to study or practice Korean today.
---

# Korean Mentor: the daily command

The user studies every day around a **Wednesday 21:00 lesson** (1 hour: 30 min talking about the weekend, 30 min going over homework). One `/korean-mentor` runs the day: it shows what's planned, runs the next block, and keeps everything in sync. Korean for practice, **English for every explanation**. Keep screen text short.

**🗣 대화 replaces the GUI sessions (asked 2026-12-15):** grammar (Thu/Fri), the weekly test (Tue) and the lesson review (Wed) are now the terminal **대화** block: `.claude/skills/korean-mentor/conversation.md` (same 6 questions all week from homework + podcast + 듣기, English answer → Korean, support fading EN → keys → free, 8 turns). Older plans' `grammar` / `weekly test` / `lesson review` blocks run as 대화. The GUI only runs when the user asks for it (`gui …`).

**Anki word in every prompt:** every practice prompt in every block (grammar, weekly test, homework, mistakes drill, lesson review, podcast fixes) recommends one Anki word in brackets with a short gloss, e.g. `(word: 웬만하면 — if possible)`. **Fit first (asked 2026-12-03):** the word must make sense with the question, its context and the recommended pattern; use a pinned (`pinned_today`) or `use_trouble` Anki word when one fits naturally, otherwise any useful word for that answer. Optional: not using it never costs anything. It's not a grammar hint, so it goes in no-hint items too. Only exception: the pinned-words drill (its prompts already are the pinned words).

**Audio after text, always:** every spoken prompt (speak.sh) must play **after** its text is on screen, never before: speak.sh is the last call before the prompt text (it waits 1.5 s), and in the browser GUI the page plays it after drawing the card, so don't call speak.sh there (session.md **Timer**).

**🥇 GOLD RULE: update the website after every session (asked 2026-11-24):** when any korean-mentor session is done (every block: Anki, grammar, review, listening, podcast, homework, lesson review, mistakes drill, weekly check, lesson intake; terminal or GUI), always run step 5.2 (daily-update rebuild + 회화 fetch) before ending the turn, even if the user stops early or just says bye. Run it **after** the last write to `progress/` (mistakes drill, counts, daily log), so the site shows the final state; if anything in `progress/` changes afterwards, rebuild again. Say `Website updated.` in the recap. Never skip it. (In the GUI, `gui/server.py` also rebuilds `study.js` after every Claude turn when `progress/` is newer, as a safety net; still run step 5.2 yourself for the 회화 fetch.)

**오늘의 실수 log in every block:** every correction (small slips too) and every 💡 더 자연스러워요 goes to `progress/daily/YYYY-MM-DD.md` right after the feedback (`.claude/skills/_shared/daily-mistakes.md`). The website shows it. No exceptions, like the Anki word.

## 1. Start: today's state

```bash
python3 -I .claude/skills/korean-mentor/today.py
```

It prints today's blocks from the plan, unfinished blocks from earlier days (`missed_earlier`), days to the lesson, whether `intake_due`, this week's listening progress, how many grammar points are due, and Anki status (it also sends any queued Anki changes if Anki is open).

- `intake_due` true (a lesson file is newer than the plan) → do **lesson-intake** first, then continue with the new plan.
- No plan at all → say so and offer to run lesson-intake on the newest lesson file.

## 2. Show the checklist

One compact block, then say what's next:

```
목요일 · week of 11-04 · 다음 수업 D-6 (Wed 21:00)
☑ Anki (41 reviews, nothing due) · ☐ grammar: new #57, #58 · ☐ listening: step 1
Missed: Thu listening step 1 (do it next)
Next: grammar (~30 min). Go?
```

- **Anki:** ☑ if reviews were done today and nothing is due (`reviewed_today` > 0, `due_left` 0); otherwise ☐ with the count due. If the user hasn't done Anki yet, remind them once; don't block other work. Mention queued changes only if there are any (`pending`): "Open Anki to apply N queued changes."
- Show `missed_earlier` in one line, with what happens to it (see **Catching up**).
- **Review game:** the GUI runs it automatically before its first session of the day. Only if today's blocks are all terminal ones and it hasn't been played (no `gui/state/review-<date>.json` for the newest earlier `progress/daily/` file), add one line: `Warm-up option: 어제 실수 게임, 5 min (/korean-mentor game)`. It isn't a block and is never ticked or caught up.

## 3. Pick what to run

**Arguments first:**

| Argument | Runs |
|---|---|
| point numbers or names (`35-44`, `3 17`, `-길래`) | a grammar session on those points |
| `review` | a review grammar session (due points only) |
| `retell` / `432` | 4-3-2: the weekend story in 2:00 → 1:30 → 1:00 (session.md) |
| `spot` | 틀린 그림 찾기 (session.md): find-my-mistakes paragraphs from the last session |
| `listening` | the listening skill's next step |
| `check` / `weekly` | the weekly check |
| `lesson-review` / `lesson` | the lesson review block |
| `mistakes` | the practice-mistakes drill |
| `pinned` | the pinned-words drill |
| `podcast` / `speaking` | the podcast setup or log (speaking skill) |
| `homework` | the homework block |
| `article` | the daily-article skill (only on request) |
| `game` | the 어제의 실수 review game: run `gui/start.sh review-game` and reply with one line, `Opened in the browser → <url>.` Nothing else; the game runs on its own (each typed fix is judged by a one-shot Claude call from the server, not by you). |
| `intake` | lesson-intake |
| `plan` | just show the checklist and stop |
| `grammar` | today's grammar block (resumes a paused one) |
| `gui` [args] | open the browser GUI: run `gui/start.sh [args]` and reply with one line, `Opened in the browser → <url>. Use the GUI until you press 그만 there.` Do nothing else in this run (the GUI runs its own session). |

**GUI session:** when the first message is `/korean-mentor gui-session <args>`, the user is in the browser GUI, started from its start screen, which already showed the checklist. Follow `.claude/skills/korean-mentor/gui-mode.md` for every message's layout (don't read the `gui/` source). Skip step 2 (don't show the checklist again), run `<args>` as above, and when the block ends offer only the GUI's timed blocks (grammar, review, lesson review, check, mistakes, pinned); for anything else say `Next: <block>, in the terminal.` Everything else is the same: the timer, speak.sh, feedback, logging, ticking the block and the end-of-run steps and commit. The user sends `.` for "done speaking" as usual.

**어제 실수 game first (GUI, asked 2026-11-25; replaced the end-of-session mistakes drill):** when a GUI session starts, the page runs the 어제의 실수 review game on its own first (once a day: only if the newest `progress/daily/` file before today has rows and there's no `gui/state/review-<that date>.json` yet), then starts the session. It runs on its own (the server asks a one-shot Claude to judge each typed fix), so do nothing for it; there's **no mistakes drill at the end** of GUI sessions any more. The game's misses are follow-up targets in the session (session.md).

**No arguments:** the first unfinished (☐) block in today's row, in the order written. Blocks:

| Block | What to do |
|---|---|
| **대화** (Thu, Fri, Tue test, Wed; since 2026-12-15) | Follow `.claude/skills/korean-mentor/conversation.md`. Old plans' `grammar` (Thu/Fri), `weekly test` and `lesson review` blocks run as this. |
| **grammar** (old; only `retell` on Sunday, or on request) | Follow `.claude/skills/korean-mentor/session.md`: timed (30 s) conversation on the week's repeating question set in `progress/questions.md`. Kind: `new` for "new #…", `retell` (4-3-2) on Sunday (since 2026-12-13, even if the plan says weekend session; it also covers the Sunday memo, so tick that too), `weekend` only on request, `spot` (틀린 그림 찾기) on Friday (even if an older plan says review; since 2026-12-11), otherwise `review`. |
| **listening** | Follow `.claude/skills/listening/SKILL.md` (it finds the right step). |
| **podcast v1 / v2 / v3 / v4** (Thu / Mon / Tue / Wed, v4 before 21:00) | Follow `.claude/skills/speaking/SKILL.md`, the section for that version. v1 the user's weekend plans (short), v2 what they actually did, linked from their own answers to Sunday's weekend questions and recorded, v3 fix it and re-record, v4 tell it with no notes. The user records on their own, so v1–v3 stay ☐ until they say done; then log it. Old plans' `speaking` / `podcast` blocks count as the next version due. |
| **homework** (inside the weekly test since 2026-11-24; a separate block only in older plans or when the tutor's homework isn't short sentences) | Normally done as the 5 `Homework n/5` cards at the end of the weekly test (weekly-check **Format**), with the rules below. As its own block: show the 5 **Homework** prompts from the plan (or ask what the tutor assigned), one at a time. The user writes each in Korean and gets feedback **right away**: ✔, or ✏️ with the fix and a one-line English reason (✔ = +1 No-hint for that point, same rules as the weekly check; ✏️ → **Practice mistakes** with `(date homework)`). Nuance questions → **To verify** + **Questions for the tutor**. Save the sentences (with fixes) under `## My homework` in the plan for the tutor, and log every fix and 💡 to `progress/daily/` (Block `homework n`). Old plans' `homework sentences` blocks count as this. |
| **weekly test** (Tue) | Follow `.claude/skills/weekly-check/SKILL.md`: the week's question set again, timed, normal card format with hints (no penalty), then the homework sentences (ticks homework too). Old plans' `weekly check` blocks count as this. |
| **회화** (Mon–Fri, regular block since 2026-11-30) | One 6-line conversation a week, recorded every weekday with the ladder (steps live in `website/make_conversation.py` LADDER and show on the post). **Made Sunday night (asked 2026-12-14), at the end of Sunday's last run, after the 4-3-2 and 회화 step 5, so it's on the site Monday morning; Monday step 1 only shadows it (if it's missing on Monday, make it then).** Write `website/conversations/<Mon date>.json` (format: see the script's docstring and `2026-11-30.json`): 6 lines A/B on an everyday topic tied to the week's podcast/weekend story (so it rehearses the lesson), using 1–2 of the week's new points + 1 due review point (from the plan), **B's lines (the user's role) built on 1–2 of the week's 오늘의 패턴** (`progress/patterns.md` Plan rows for the week), 1–2 **Patterns to borrow** from Sunday's listening step 3, and one trouble/pinned Anki word; everything else at a level the user knows. Words list (4–6), a grammar note per point (English, Grammar/-file style: when to use it, ❌ → ✅). Then `python3 -I website/make_conversation.py website/conversations/<date>.json` (own edge-tts mp3s: per line, 전체, 천천히, role tracks, words). Show the 6 lines in chat with the English. **Steps 1–4 (Mon–Thu):** say in one line what today's step is (shadow · Korean hidden · English only · role play) with the post link; the user records on their own; tick when they say done (no feedback needed unless they ask). **Step 5 (Fri):** they record with 1–2 details changed to their own life, using today's 오늘의 패턴 in a changed line, then type the changed lines: ✔/✏️ each (judged, never string-matched), log every fix and 💡 to `progress/daily/` (Block `회화 step 5`, plus a 🗒️ 전체 문장 row). Missed steps fold into the next day like other blocks; a missed Monday is made the next run. Old plans' `optional: 회화 recording` = the old Naver one, ignore it. |
| **listening (re-listen)** (Tue; Sat optional, asked 2026-11-28; 5 min) | Play the week's clip once (Sat: no transcript; Tue: with the transcript). No notes, no %. Tick it when they say done. On Saturday only offer it, never push it. |
| **recording (1-min voice memo)** (Fri, Sun; Sat optional, asked 2026-11-28) | The user records a 1-minute answer on their own: Fri one of the week's questions, Sat 오늘 뭐 했어요?, Sun 주말에 뭐 했어요? (feeds podcast v2). Show the question with one Anki word **and notes** in the 팟캐스트 format in chat (asked 2026-11-28): an outline of 3–4 lines from the user's own best answers (with Q/# refs), length, 2 borrow patterns (English line + 예)), grammar, 주의, word. **The site post comes after the recording, not before (asked 2026-11-28):** when they say done, ask in one line for a transcript (or what they remember saying) and anything they noticed or want to ask. ✔/✏️ it, answer their questions, log every fix and 💡 to `progress/daily/` (Block `recording (<day> memo)`), with a 🗒️ 전체 문장 row (Question `<question> (m:ss)`, Fixed = the whole corrected transcript); the rebuild turns it into the week's 🎙 녹음 post (speaking skill → **Website**; no notes on the site). If they skip the transcript, ask once. Tick it when they say done. If they paste a transcript, ✔/✏️ it and log fixes to `progress/daily/`. Never caught up. |
| **mistakes drill** (Sat, optional; 5 items in the GUI since 2026-12-10) | Follow `.claude/skills/practice-mistakes/SKILL.md` (stalest items first, game-style). In the terminal, offer `/korean-mentor gui mistakes`. On Saturday, offer it or `pinned` and accept "no" happily. |
| **lesson review** (Wed, after podcast v4, before 21:00) | ~15 min, a quiz on last week's lesson (hints available in the GUI, no penalty for using them) so it sticks before the new one: 3–4 of the plan's **Lesson words** (situation in natural Korean → use the word) and 2–3 open **Lesson mistakes** (cut by 3/4 on 2026-11-26, quality over quantity) from that lesson (set up the same choice again, or "fix this" with the user's old sentence). ✔ / ✏️ right after each; lesson-mistake counts update as in session.md; log fixes to `progress/daily/` (Block `lesson review`). **Questions for the tutor** stays in the plan as a list the user can glance at; no block for it. Old plans' `lesson prep` blocks count as this. Runs in the GUI too (`gui lesson-review`; layout in gui-mode.md). |
| **lesson-intake** (Wed after the lesson) | If today's `Homework/` file exists (`lesson_file_today`), follow `.claude/skills/lesson-intake/SKILL.md`. If it's after 21:00 and there's no file yet, ask the user to write their lesson notes first. |

Optional extras like "optional 일상 post" are only offered, never pushed.

Sub-skills normally commit on their own. **When run from korean-mentor, they skip their commit**; this skill commits at the end of the run (step 5).

## 4. Between blocks

After a block ends:
- Tick it in today's row of the plan: `☐ grammar` → `☑ grammar` (`☑ Anki` too once Anki is done). A skipped block becomes `– podcast`.
- Show the updated one-line checklist and ask: `Next: listening step 1 (~30 min). Continue, or stop for today?`
- **그만 / stop / done** ends the run (step 5). The next `/korean-mentor` picks up at the next ☐ block, today or the next day.

## Catching up

Missed blocks from earlier days (not optional ones) don't pile up:
- **grammar** → today's grammar session adds 2 extra due points; no second session.
- **listening** → the listening skill simply does the next step; skip a step only if the user asks.
- **podcast v1–v3** → a missed version merges into the next one (v1 missed Thu → no plans version, Mon's v2 goes on; v2 missed Mon → Tue does v2 and skips v3's fixes); v4 is never skipped before the lesson.
- **homework** → do it Wednesday before podcast v4.
- **weekly test** missed on Tuesday → run it Wednesday before podcast v4.

Mark folded-in blocks `☑ (Tue)` on the day they were done, so the weekly check counts them.

## 5. End of the run

When the user stops or today's blocks are done:
1. Recap the day in 2–4 lines: what was done, one highlight (a sentence they got right), one thing for next time.
2. **오늘의 패턴 for tomorrow (asked 2026-11-30):** log today's pattern uses in `progress/patterns.md` (Uses, owned status) and set tomorrow's Plan row (session.md → 오늘의 패턴: repeat if not solid, else keep). Blocks without a GUI session (memo, podcast, 회화) only suggest today's pattern in one line; log a use only if the user used it in a transcript.
2a. **Tomorrow's recording notes:** none on the site any more (2026-12-14: the site shows only transcripts); the one-page prep is given in chat when the recording block starts.
2a1. **📖 오늘의 글 (asked 2026-12-05):** write/update today's paragraph in `progress/daily/<today>.md` from all of today's fixes, each in **bold** (`_shared/daily-mistakes.md` → 📖 오늘의 글). The site shows it on the 오늘 page and under each day of 오늘의 실수; check.py warns when a fix is missing.
2b. **Website (GOLD RULE, never skip):** after every `progress/` write is done, run `.claude/skills/daily-update/SKILL.md` (it rebuilds the side panels and pinned words; the 오늘 panel runs itself from the weekly list). No per-session blog post.
   The Naver 오늘의 회화 fetch is gone (2026-11-30): the 회화 section is the week's own conversation, made in Monday's 회화 block (see the block table). **On Sunday, when the user ends the day's last run, make next Monday's conversation now** (block table → 회화), even if they don't ask. If it's Mon–Fri and this week's `website/posts/<Mon>-conversation.js` is missing, make it now.
3. **Coherence check (asked 2026-11-26):** after the website step, run

```bash
python3 -I .claude/skills/korean-mentor/check.py
```

   It checks (read-only): today's plan row, the daily mistakes log, grammar.md intervals, mistakes.md limits/tags/duplicates, that study.js is newer than progress/ and weeks/, today's today.js entry and 회화 post, listening Progress vs the plan, the newest Anki CSV imported with audio, and what's left uncommitted. Fix every ⚠ that this run caused (rebuild, tick, log, fix the interval) and run it again; **imported words without audio → run `~/.local/share/anki-tts/venv/bin/python -I anki/add_audio.py` yourself right away**, no need to wait for the user to say "imported" (asked 2026-12-03); a ⚠ that needs the user (import Anki, Naver has no 회화 yet) goes in the recap as one line. Then check by eye what the script can't: every block done this run is ☑ in the plan (and nothing else was ticked), every correction this run is in `progress/daily/`, the levels moved the way the feedback said (✔ up, ✏️ down), and the plan's sections still agree with each other (new grammar ↔ schedule, Podcast ↔ listening patterns). Say `Checked: all coherent` (or what you fixed) in the recap.
4. **Commit** everything this run changed, in one commit, **including the rebuilt `website/`**, then **push** so the live site is current for the next morning (asked 2026-11-30):

```bash
git add progress/ sessions/ weeks/ Listening/ Speaking/ Grammar/ Homework/README.md anki/*.csv .claude/skills/ website/ gui/
git commit -m "Day 2026-11-05: grammar (new #57, #58), listening step 1"
git push
```

   The second line, if useful, matches the Session log entry. Never stage `anki/pending.json`. Rebuild (`python3 -I website/build_data.py`) right before `git add` so `study.js` is the last thing written. If the push fails, say so in the recap with the error.
5. Tell the user the short commit hash, what's next (`Tomorrow: grammar review, listening step 2`), and how many Anki changes are queued, if any.
