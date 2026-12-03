# Spellbound Letters

[![Competition](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/oponopon31/word-game-20261203-entry/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/oponopon31/word-game-20261203-entry/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Trace words on a 5x5 letter grid. Every round, a Spell Card rewrites the scoring — chase the card, not just the words.

## How to Play

- Press on a tile and drag across touching tiles (up, down, sideways, diagonal) to trace a word of 3–8 letters. Each tile can be used once per word. Release to play it.
- Only real words from the game's own word list count. Words score by length: 3 letters 10, 4 letters 20, 5 letters 40, 6 letters 60, 7 letters 90, 8 letters 120.
- 3 rounds of 90 seconds. A new grid and a new Spell Card every round. Your best score is saved on the device.

## The Twist — Spell Cards

Each round draws one Spell Card, shown at the top of the board:

- **Double Letter:** words with a double letter (LL, EE, SS) score x2.
- **Long Haul:** only words of 5+ letters count — short words earn nothing.
- **Vowel Feast:** words with 3+ vowels score +50%.
- **Silent Start:** words starting with S score double.

## Controls

- Mouse / touch: drag across tiles to trace.
- **P** pause, **R** restart, **H** how to play, **M** sound on/off, **Esc** close a screen.

## Files

- `game/index.html` — the page: board, Spell Card banner, score panel, and all screens.
- `game/src/config.js` — grid size, round length, scoring table.
- `game/src/words.js` — the game's own word list (336 words, 3–8 letters).
- `game/src/spells.js` — the four Spell Cards and how each scores a word.
- `game/src/state.js` — grid building (real words planted on every grid), rounds, trace rules.
- `game/src/render.js` — paints state into the page.
- `game/src/input.js` — pointer tracing, keyboard shortcuts, word submission.
- `game/src/audio.js` — WebAudio sound blips, made in code.
- `game/src/shots.js` — the four staged screenshot scenes.
- `game/src/random.js` — seeded random source for reproducible games.
- `main.ts` — hands `game/` and `screenshots/` in and writes `dossier.json`.
- `screenshots/` — 1-start, 2-play, 3-spell, 4-end, real renders at 1280x720.

Play it with no install and no network: `node serve.ts`, then open http://localhost:8080.
