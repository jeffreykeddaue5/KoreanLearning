---
name: anki-vocab
description: Generates a week of Korean vocab (60 words, 10 per day for 6 days) as a semicolon CSV in anki/ for Anki import, focused on conversational words, with conjugation help for verbs and adjectives and no repeats of words already learned. Use when the user wants new Anki vocab or runs /anki-vocab, optionally with a theme (e.g. "/anki-vocab travel").
---

# Anki Vocab

Make one CSV of 60 new words for the week: 6 days × 10 words (`day1`–`day6`). The 7th day has no new cards, so only reviews (cut from 70 on 2026-11-26: 30-day retention was 85.5% and 229 of 411 cards were still young; go back to 70 once young-card retention has held at about 88–90% for 2–3 weeks).

## Setup

1. **File name.** Name the file after today's date, the day the week of words starts: `anki/YYYY-MM-DD.csv`. Day 1 is today. If the user names a start date, use that.
2. **Known words. Never repeat these:**
   - the first field of every row in `anki/*.csv`
   - the 📚 vocabulary sections of `Homework/[0-9]*.md`

   **Never take words or phrases from the listening clips** (`Listening/`: transcripts, notes, 단어 tables). Choose words independently of the listening clips.
3. **Level and topics.** Read **Current level** in `progress/grammar.md` for the user's level (intermediate, aiming for TOPIK 4급). Skim the 2–3 most recent `Homework/` lessons to see which topics come up in their conversations.

4. **No mood words from the website (dropped 2026-12-06):** the site's 오늘의 기분 panel is gone, so `website/data/today.js` no longer feeds this list. Feelings words still come in the normal way: chosen for the user's weekend stories, lessons and questions.

## Choosing words

- **Conversation first.** Pick words people say in everyday speech:
  - common verbs and adjectives (챙기다, 미루다, 귀찮다)
  - reactions and fillers (그러게요, 어쩐지, 설마)
  - collocations (약속을 잡다, 시간을 내다)
  - words for the user's lesson topics
- Aim for TOPIK 3–4. Include TOPIK words only if they're also common in speech. Skip words that are rare, technical, or only used in writing.
- Mix of roughly 50% verbs and adjectives, 35% nouns, and 15% adverbs and expressions.
- **Each day is a small theme**, e.g. making plans, feelings and reactions, at home, work, going out, health, money. If the user gave a theme, build the week around it.
- Count the rows yourself: exactly 60, 10 per day for day1–day6, with no duplicates.
- **Words and short phrases only.** The word field is a single word or a short set phrase (e.g. 약속을 잡다, 그러게요), never a full sentence. Sentences belong only in the example field.

## Row format

Six fields separated by `;`, with no header row:

```
word;meaning;Korean example;English translation;note;tags
```

- **word:** the dictionary form (미루다), or the expression as people say it (그러게요).
- **meaning:** short English glosses separated by commas.
- **Korean example:** one natural spoken sentence in 해요체 that someone would actually say. Keep it under about 15 syllable blocks when possible. Use a grammar point from `Grammar/` in it when that fits naturally.
- **English translation:** natural English for the example sentence.
- **note:** a Korean definition first, then conjugation help and usage, all separated by `<br>`:
  - Every row starts with `뜻:` and a one-line definition in simple Korean, like a learner's dictionary: about 10–25 syllable blocks, using words easier than the word itself and never the word itself.
    `뜻: 해야 할 일을 나중으로 넘기다`
  - Add `Why:` right after `뜻:` whenever the literal picture helps you remember the meaning or the verb that goes with it. That includes idioms, but also ordinary two-word phrases where the verb choice isn't obvious (소름이 돋다, 경기를 뛰다, 일정이 겹치다), body-part expressions, and Sino-Korean words whose hanja tell a story. One line, about 15 words: the literal picture, then how it leads to the meaning. If the origin is disputed, add `(folk story)`. If it's only a memory image, start with `memory hook:`. Never invent an origin and present it as fact. Skip it for literal phrases (공을 차다). Added 2026-12-06 at the user's request.
    `Why: 바가지 = gourd bowl. In an old gambling game played with bowls, the loser "wore the bowl" (folk story)`
    `Why: 소름 = goosebumps, 돋다 = sprout like new shoots: the bumps sprout up on your skin`
    `Why: 非夢似夢 = not a dream, but like a dream: stuck between the two`
  - Verbs and adjectives start with `Conj:` followed by the present (해요), past, future (-(으)ㄹ 거예요), modifier, and -아/어서 forms. Mark irregular verbs and adjectives, e.g. `(르 irregular)` or `(ㅂ irregular)`.
    `Conj: 미뤄요 · 미뤘어요 · 미룰 거예요 · 미루는 N · 미뤄서`
  - Add `Use:` only when a key grammar or usage point is needed to use the word correctly (an unexpected particle, a fixed collocation, a restriction like "only negative"). Skip it when the word is used the obvious way.
    `Use: N을/를 미루다 · 약속을 미루다, 내일로 미루다`
  - Add `cf)` only when a synonym or contrast prevents a likely mix-up (a near-synonym, a look-alike word, an easily confused English gloss). Skip it otherwise.
    `cf) 연기하다 = more formal (postpone an event)`
  - Nouns: give the related 하다 verb or a collocation only if it's needed. Expressions: say when to use them if that isn't obvious.
  - Keep notes lean: many rows will have just `뜻:` and `Conj:`, and nouns often just `뜻:`.
- **tags:** `conversation YYYY-MM-DD dayN`, using the file's date and the day number 1–7.
- Never put `;` or `"` inside a field. Write `<br>` for line breaks, never actual newlines.

Example row:

```
미루다;put off, postpone;숙제를 자꾸 미루다 보니 일이 많아졌어요.;I kept putting off my homework, and now I have a lot to do.;뜻: 해야 할 일을 나중으로 넘기다<br>Conj: 미뤄요 · 미뤘어요 · 미룰 거예요 · 미루는 N · 미뤄서<br>Use: N을/를 미루다 · 약속을 미루다, 내일로 미루다<br>cf) 연기하다 = more formal;conversation 2026-10-12 day1
```

## Finish

Write the file as UTF-8. Check that every row has exactly 6 fields and that there are 60 rows. Then tell the user, in a few lines:
- the file name and the 7 day themes
- the import steps the first time only: in Anki, go to File → Import and set Field separator to Semicolon, check Allow HTML, map field 6 to Tags, and set the deck's New cards/day to 10
- that after importing they just tell you (Anki can stay open), and you'll add the audio
- that they can `git commit` it

## Audio

Every new word gets an mp3: the word (Front) and the example sentence (Example). When the user says they've imported the words, run (Anki can stay open):

```
~/.local/share/anki-tts/venv/bin/python -I anki/add_audio.py
```

It adds Korean TTS (edge-tts, free, voice ko-KR-SunHiNeural) to every `conversation` card that doesn't have audio yet. With Anki open it goes through AnkiConnect; with Anki closed it edits the collection directly after a backup. 60 cards take a few minutes, so run it in the background. Check afterwards that no `conversation` note is left without `[sound:` in Front and Example. If the venv is missing, recreate it: `python3 -m venv ~/.local/share/anki-tts/venv && ~/.local/share/anki-tts/venv/bin/pip install edge-tts anki==<Anki version>`. Get the version from `snap list anki-desktop` (26.09.3 → `26.9.3`).
