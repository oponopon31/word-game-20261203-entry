// Input: the trace (pointer drag across tiles) and the keyboard shortcuts.
// Submitting a trace is the heart of the game: it checks the word, applies the
// round's Spell Card, and reports the result in words, points and sound.
import { MIN_WORD_LENGTH } from './config.js';
import { isWord } from './words.js';
import { scoreWord } from './spells.js';
import { SCREEN_PLAY, canAddToTrace, traceWord } from './state.js';
import { playSound } from './audio.js';
import { showFloater } from './render.js';

export function submitTrace(game) {
  const word = traceWord(game);
  game.trace = [];
  if (game.screen !== SCREEN_PLAY) return { ok: false, reason: 'not-playing' };
  if (word.length < MIN_WORD_LENGTH) {
    game.message = `"${word}" is too short — 3 letters minimum.`;
    game.messageKind = 'bad';
    playSound('bad', game.muted);
    return { ok: false, reason: 'too-short', word };
  }
  if (!isWord(word)) {
    game.message = `"${word}" is not a word — try again.`;
    game.messageKind = 'bad';
    playSound('bad', game.muted);
    return { ok: false, reason: 'not-a-word', word };
  }
  if (game.foundThisRound.has(word)) {
    game.message = `"${word}" already found this round.`;
    game.messageKind = 'bad';
    playSound('bad', game.muted);
    return { ok: false, reason: 'duplicate', word };
  }
  const scored = scoreWord(word, game.card);
  if (scored.blocked) {
    game.message = `"${word}" earns nothing — ${scored.blocked}.`;
    game.messageKind = 'bad';
    playSound('bad', game.muted);
    return { ok: false, reason: 'blocked', word, blocked: scored.blocked };
  }
  game.foundThisRound.add(word);
  game.found.push({ word, points: scored.points, bonus: scored.bonus, round: game.round });
  game.score += scored.points;
  game.roundScore += scored.points;
  game.lastBonus = scored.bonus;
  if (scored.bonus) {
    game.message = `"${word}" +${scored.points} — ${scored.bonus}!`;
    showFloater(game, `+${scored.points} ${scored.bonus}`, 'bonus');
    playSound('bonus', game.muted);
  } else {
    game.message = `"${word}" +${scored.points} points!`;
    showFloater(game, `+${scored.points}`, 'good');
    playSound('good', game.muted);
  }
  game.messageKind = 'good';
  return { ok: true, word, points: scored.points, bonus: scored.bonus };
}

/** Trace one tile by pointer: start a trace or extend it to a touching tile. */
export function pressTile(game, index, dragging) {
  if (game.screen !== SCREEN_PLAY || game.paused) return false;
  if (!dragging.value) {
    game.trace = [index];
    dragging.value = true;
    playSound('pick', game.muted);
    return true;
  }
  if (canAddToTrace(game, index)) {
    game.trace.push(index);
    playSound('pick', game.muted);
    return true;
  }
  return false;
}

export function endTrace(game) {
  if (game.trace.length === 0) return null;
  return submitTrace(game);
}
