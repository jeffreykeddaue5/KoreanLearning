# GUI mode (browser session)

Used when the run started with `/korean-mentor gui-session …`. The browser draws cards from one fenced `gui` block (JSON) at the **end** of your message. Everything in session.md still applies (questions, feedback rules, logging, file updates) except the layout, the audio and the timer. Don't read the `gui/` source files; this page is all you need.

**Audio, timer and recording belong to the page.** The user can record takes with a Record button to play back; you never see or mention the recordings. Never call speak.sh or timer.py in GUI mode. The page draws the prompt card first, **then** plays the Korean line (`ko`) aloud, and has a 🔊 button to repeat it; the timer starts when the audio ends and stops when the user presses Done speaking. The Korean line starts **covered** (listening practice): the user uncovers it only if they need to. So a prompt message is just the card, with no tool calls before it. So a prompt message is just the card, with no tool calls before it.

**What the user sends:** one message per answer, with the page's time on the first line:
- `⏱ 24s spoken` + newline + the typed answer: said it aloud, pressed Done, then typed it.
- `⏱ 1:05 typed` + the answer: typed straight away (no Done).
- Either first line may end with `· used: frame, trap, text, starter` (any of them): the user opened the format hint, the past-mistake hint, uncovered the Korean line, or the 60-second starter sentence appeared. **No hint carries a penalty (asked 2026-11-24):** grade a `used: frame` answer exactly like any other (levels, +1, Smooth all as normal); just mark the history line `(frame)` so it's visible. `text` is logged only as a listening note; `starter` carries no penalty either (mark `(starter)` on the history line).
- `?`, English, or a question about a fix: as in session.md. `ready` = next prompt.
- `[retry Q4] ⏱ 18s spoken` + newline + the answer: the user went back to an earlier question (e.g. Q4) and tried it again. Reply with **one feedback block** with `"label": "Q4 · retry"` and `last` = their earlier try, fixes as usual. Log it to questions.md as a history line marked `(retry)` and to `progress/daily/` (Block `grammar Q4 retry`); no level change, they had just seen the fix. **Don't send a new prompt**: the live question is still waiting on their screen, and their next message is its answer (or `ready`). `[retry Q4] ?` = stuck: a retry feedback card with the model sentence as `better`.
Use that time as the answer's time for feedback, history lines and levels.

**Rules**
- One block per message, at the very end, valid JSON (double quotes, no comments, no trailing commas).
- Text outside the block shows as a small note under the card: keep it to answers to the user's questions and the stuck-answer model sentence. Don't repeat what's in the block, and drop `Ready? Send anything…` (the card has a Ready button that sends `ready`).
- Korean in `ko`, `starter`, `reaction`, `said`, `better`; English in `context`, `gloss`, `why`, `note`. **Every other word you write is English** (notes, answers to questions, status like "Saving…", the recap): Korean only in the card's Korean fields (asked 2026-11-20).
- **No setup or progress text** (asked 2026-11-20): don't show the setup block (week set, points, words, turns, avg), "Setup is done", "Resuming…", or any line about what you're reading or doing. Do the setup silently; the first thing the user sees is the first prompt card. The page shows its own "getting ready" status while you work.
- The only plain-markdown messages (no block): answers to the user's questions, the stuck model sentence, and the short end-of-run recap after the file updates.

## Conversation mode (2026-12-05)

Grammar sessions (new, review, weekend) run as **threads** (session.md → Conversation mode). The weekly test, homework and lesson review stay single cards, but answer-first grading and the start time apply there too.
- **Prompt fields:** `"thread": {"turn": 2, "of": 3, "topic": "남해 여행 준비"}` on every prompt of a thread; `label` `Q3 · 2/3`. Turn 2+ adds `"reaction"` (Korean, one short line reacting to their last answer, or answering their ask-back); the page shows their last answer and your reaction above the new question. `ko` = the follow-up question only. Follow-ups carry `word`, `starter`, `frame` and `trap` as usual; `patterns` only on turn 1.
- **Between turns** reply with the next `prompt` block only: no feedback card, no notes. Log fixes silently.
- **Time line from the page:** `⏱ 21s spoken · start 4s · used: …` (`start` missing = mic off; `7s+` = voice never detected).
- **Thread feedback** (after the last turn; the card's `label` = the question id):

```gui
{"type": "feedback", "label": "Q3", "time": "1:14", "result": "✏️", "last": "start — · talk 1:38",
 "turns": [{"n": 1, "start": "4s", "time": "21s", "result": "✔"}, {"n": 2, "start": "2s", "time": "18s", "result": "✔"}, {"n": 3, "start": "7s", "time": "35s", "result": "✏️"}],
 "answered_first": true,
 "fixes": [{"turn": 3, "said": "남해는 독일 식당이 맛있다던데요", "better": "남해에 있는 독일 식당이 맛있다던데", "why": "남해는 = 'as for Namhae'; you mean the restaurant in Namhae"}],
 "natural": {"said": "…", "better": "맛있다고 해서 거기도 미리 예약해 뒀어요.", "why": "-다고 해서 = I heard…, so"},
 "moves": {"reacted": true, "reacted_with": "아, 진짜요?", "asked_back": false, "try": "거기 가 본 적 있어요?"},
 "slips": 1, "reaction": "", "speaker": "🙂", "note": ""}
```

  `time` = total talk time, `result` = ✏️ if any turn is ✏️. `answered_first`: false if any turn buried or skipped the answer. `moves.try`: one natural ask-back line for this topic when they didn't ask back. `[retry Qn]` still works on any turn (label `Qn · retry`).

## spot: 틀린 그림 찾기 (Friday, 2026-12-11)

Session kind **spot** (session.md → 틀린 그림 찾기). No timer, no threads, no `prompt` cards. Send one `spot` card per paragraph:

```gui
{"type": "spot", "label": "P1 / 3", "title": "Find my mistakes", "context": "Your story from yesterday: the drama",
 "sentences": ["요즘 보는 드라마 제목은 하늘만큼 땅만큼이에요.", "아들이 가족을 만나고 싶어 했는데 이혼했으니까 못 만났어요.", "…"],
 "hidden": 2, "hint": [2, 4], "word": "갈등", "gloss": "conflict"}
```

If they change more sentences than `hidden`, the page asks once before sending ("Send anyway?", 2026-12-12). The user clicks sentences (copies them into the box), fixes them and sends `[spot P1 / 3]` (`· used: hint` if they opened it) + lines like `2) 고친 문장`. Answer with:

```gui
{"type": "spot_result", "label": "P1 / 3", "found": "1/2",
 "items": [{"n": 2, "said": "이혼했으니까 못 만났어요", "you": "이혼해서 못 만났어요", "better": "지금은 … 이혼해서 못 만나요", "why": "plain cause → -아/어서 ✔, but it's the situation now → present", "result": "✏️"},
           {"n": 4, "said": "갈등이 너무 슬프고", "you": "", "better": "갈등 때문에 좀 슬프고", "why": "the conflict causes the sadness → 때문에", "result": "missed"}],
 "fixed": "the whole corrected paragraph", "note": "", "last": false}
```

`result` ✔ / ✏️ / missed. The page shows `fixed` with 🔊 and a Next button (`ready`); `last: true` on the final paragraph (button: Finish; then send the `summary`). Partial answers or questions: plain one-line notes, the card stays up.

## retell: 4-3-2 (Sunday, 2026-12-11)

Session kind **retell** (session.md → 4-3-2 retell). Send one card; the page runs the three takes itself (countdown from each length, recording on, take ends at 0 or on Done), then asks for a rough transcript of the last take.

```gui
{"type": "retell", "title": "주말 이야기", "ko": "주말에 뭐 했어요?", "context": "Saturday, Sunday, and one thing that didn't go as planned.",
 "takes": [120, 90, 60], "word": "결국", "gloss": "in the end"}
```

The user sends `[retell] takes 2:00/2:00 1:27/1:30 0:58/1:00` + newline + the take-3 text. Answer with:

```gui
{"type": "retell_result", "label": "주말 이야기", "flow": "Take 1 used the full 2:00; take 3 fit in 0:58 and kept all three parts.",
 "fixes": [{"said": "…", "better": "…", "why": "…"}], "natural": [{"said": "…", "better": "…", "why": "…"}],
 "fixed": "their take-3 story with the fixes applied", "note": ""}
```

The page shows it with the three takes to play back and a Finish button (`ready`); then send the `summary`.

## prompt: every question

```gui
{"type": "prompt", "label": "Q3 · 1/8", "context": "Your coworker comes in looking exhausted.",
 "ko": "저 어제 회식 때문에 새벽 세 시에 집에 들어갔어요.",
 "word": "어쩐지", "gloss": "no wonder", "extra": "",
 "starter": "어쩐지 피곤해 보이더라고요.",
 "frame": "어쩐지 ___(word)더라고요. ___(phrase)아/어서 그랬구나.",
 "trap": {"said": "요즘 버텼거든요", "better": "요즘 버티고 있거든요", "why": "ongoing now → present, not past", "date": "10-13"},
 "target_s": 30,
 "scene": "🍻🍻🍻 → 🌙3:00 → 🛏️", "speaker": "😵"}
```

- **Nothing under the question gives the answer away (asked 2026-12-03).** The card shows only: label, `context`, the (covered) Korean question, one quiet "try" line (pattern + word), the two hint buttons, and after 60 s the starter. Never put a model answer, an English translation of an answer, or a hint in `extra`, `note` or text outside the block while a prompt is live. `extra` is no longer shown on the prompt card.
- `context` (English, optional, asked 2026-12-03): one short line that sets the scene when the Korean question alone is ambiguous, e.g. `"You just came inside, soaked from the rain."` for `어머, 비 맞았어요? 괜찮아요?`. No Korean, no answer words. Omit or `""` when the question is clear on its own.
- `starter` (Korean, **every prompt**, asked 2026-12-03): one natural opening sentence that answers the question directly, shown only if the user is still going at 60 s, e.g. `"아니요, 옷이 비에 다 젖어서 너무 찜찜해요."`. It does **not** need the pattern; it's the first sentence of a good answer so they can keep going.
- `patterns` (**every prompt**, since 2026-11-30; changed 2026-12-03): **only the pattern that fits this question** (both only when both truly fit), from `progress/patterns.md`, as `[{"frame": "막상 ___(V)-아/어 봤더니 생각보다 ___(A)-더라고요", "shape": "네, ___. 막상 ___ 봤더니 생각보다 ___더라고요.", "example": "막상 보기 시작했더니 생각보다 재미있더라고요."}]`. The page shows them in one small "try" line with the word, marked optional. **Not using the pattern or the word never costs anything** (no ✏️, no lost +1). **The first prompt of a session adds `"intro": true`** with both of today's patterns: the page shows them big with the shape and example (the "how to answer" guide; the user says each example once). Rules in session.md → **오늘의 패턴**.
- `label`: `Q8 · 3/8` (question id · turn/total); weekly test `Test n/7`, then `Homework n/5`.
- `word` / `gloss`: one word that fits this question, its context and the recommended pattern (an Anki pinned/trouble word when one fits; otherwise any useful word). `extra`: kept for logs only, not shown.
- **Hints (asked 2026-11-24):** every prompt carries both, hidden behind two buttons the user opens only if needed. The point is to answer in Korean patterns instead of translating from English.
  - `frame` (💬 Format): **the recommended pattern fitted to this question** (session.md → 오늘의 패턴; never a different structure). A whole-sentence frame made of natural chunks: an opener, the grammar point the question targets, a natural ending (막상, 은근히, 생각보다, 그냥, -더라고요, -거든요…). Blanks only for the user's own content, and **every blank says what goes in it** (asked 2026-11-24): `___(word)` for one word, `___(phrase)` for a few words or a clause, e.g. `여자친구가 ___(phrase) 삐질까 봐`, `여자친구가 ___(word)를 좋아해서`. The grammar and chunks stay written out. Only grammar and chunks the user already knows (progress/grammar.md, the week's listening patterns). E.g. `처음엔 그냥 ___(phrase)는데, 보다 보니까 은근히 ___(word)더라고요.`
  - `trap` (🔁 Past mistake): the one item from `progress/mistakes.md` this question is most likely to trigger (Recurring first, then Practice; e.g. a past-trip question → the tense item), as the user's own old sentence → the fix, `why` in English, `date` MM-DD. `null` when nothing fits.
  - Every block gets both hints: grammar, review, the weekly test (since 2026-11-25; no `game` field any more), and lesson review.
- `scene`: 2–6 emoji (plus a short number or time if needed) that show the situation without giving away the Korean words. `speaker`: one face for the person talking (😆 😮 😢 🤔 😴 🥶 😵 🙂).
- `target_s`: 30.

## Lesson review (`lesson-review`)

Same cards as above, one `prompt` per item **with both hints** (`frame` and `trap`, asked 2026-11-24), `target_s` 30. Hints carry no penalty: a right answer gets its +1 either way.
- `label`: `Lesson 3/8 · 단어` for a lesson word, `Lesson 6/8 · 실수` for an old lesson mistake.
- Word items: the situation in `ko` (+ `context` if needed); the lesson word to practise goes in `word`/`gloss` (`두 달에 한 번씩` — `once every two months`).
- Mistake items: set up the same choice again in `ko`, `extra` `""` (it's the test). A "fix this" item puts the old sentence in `ko` and `fix this sentence` in `extra`.
- `feedback` after each answer as usual (`last` `""`); end with a `summary` (`q` = the word or mistake, `then` `""`).

## Mistakes drill (`mistakes`, 2026-12-10)

Same single cards as lesson review, 5 items (practice-mistakes skill → picking), **both hints**, `target_s` 30, no penalty for hints.
- `label`: `Mistake 2/5 · 수업` (lesson), `· 반복` (recurring) or `· 게임` (game miss).
- Fix-this items: the old mistake in a **changed situation** in `ko`, `fix this sentence` in `extra`. Situation items: the situation in `ko` (+ `context`).
- **Second try:** a first answer that misses the target gets a `feedback` card with `"result": "↻"`, `fixes` `[]` and `note` = one line on what to look at (never the answer), then the **same** `prompt` again with the label ending `· 2nd try`. After the second answer, the normal `feedback` (✔ or ✏️ with the fix).
- End with a `summary` (`q` = the mistake, `then` = first/second try, `now` = ✔/✏️).

## feedback: after the typed answer

```gui
{"type": "feedback", "label": "Q8", "time": "24s", "result": "✏️", "last": "1:40 ✏️",
 "fixes": [{"said": "피곤하는 바람에", "better": "과제가 많은 바람에", "why": "-는 바람에 = an event, not a state"}],
 "natural": {"said": "칠 만하지 않아요", "better": "칠 만한 날씨가 아니에요", "why": "noun form sounds more natural"},
 "slips": 2, "reaction": "진짜요? 곱창은 어디서 먹었어요?", "speaker": "😮", "note": ""}
```

- `result`: `✔` or `✏️`; `last`: the previous try from questions.md, `""` the first time.
- `fixes`: the 1–2 main fixes shown (session.md), `[]` if none; `natural`: the 💡 line or `null`; `slips`: count only logged.
- `reaction`: your one-line Korean reaction (the same line can open the next prompt). `note`: e.g. `next time send what you have at 30 s`, nuance warnings, `same as L14: …`.
- Stuck (`?` or English): a plain note with the model sentence for the user to type back; after they type it, a `feedback` card with `"result": "✏️"` and `"time": "stuck"`.

## summary: end of the session (before the file updates)

```gui
{"type": "summary", "rows": [{"q": "Q1 주말에 뭐 했어요?", "then": "1:02 ✔", "now": "0:28 ✔"}],
 "patterns": [{"frame": "막상 ___ 봤더니 생각보다 ___더라고요", "used": "5/6 · 3 without the hint"}],
 "avg": "1:12 → 0:38", "first_try": "6/8", "smooth": 2,
 "keep": ["미국 곱창이랑 비교하면 한국 곱창이 훨씬 맛있어요."], "next": "실력 vs 솜씨"}
```
