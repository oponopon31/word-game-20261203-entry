// Spell Cards: the twist. Each round draws one card, and that card rewrites
// what a word is worth for the whole round. The card is always shown big on
// screen, and every scored word says which bonus it earned.
import { basePointsFor } from './config.js';

export const SPELL_CARDS = [
  {
    id: 'double-letter',
    name: 'Double Letter',
    icon: 'AA',
    rule: 'Words with a double letter score x2',
    detail: 'Trace a word with two of the same letter in a row, like LL or EE, and it pays double.',
    score(word, base) {
      return /(.)\1/.test(word) ? { points: base * 2, bonus: 'DOUBLE LETTER x2' } : { points: base, bonus: '' };
    },
  },
  {
    id: 'long-haul',
    name: 'Long Haul',
    icon: '5+',
    rule: 'Only words of 5+ letters count',
    detail: 'Short words earn nothing this round. Hunt the long ones.',
    score(word, base) {
      if (word.length < 5) return { points: 0, bonus: '', blocked: 'LONG HAUL: ONLY 5+ LETTERS COUNT' };
      return { points: base + 20, bonus: 'LONG HAUL +20' };
    },
  },
  {
    id: 'vowel-feast',
    name: 'Vowel Feast',
    icon: 'AEI',
    rule: 'Words with 3+ vowels score +50%',
    detail: 'A, E, I, O, U are the feast. Three or more in one word pays half again.',
    score(word, base) {
      const vowels = (word.match(/[AEIOU]/g) || []).length;
      if (vowels >= 3) return { points: Math.round(base * 1.5), bonus: 'VOWEL FEAST +50%' };
      return { points: base, bonus: '' };
    },
  },
  {
    id: 'silent-start',
    name: 'Silent Start',
    icon: 'S-',
    rule: 'Words starting with S score double',
    detail: 'Start with S and the word pays double. S is the loudest quiet letter.',
    score(word, base) {
      return word.startsWith('S') ? { points: base * 2, bonus: 'SILENT START x2' } : { points: base, bonus: '' };
    },
  },
];

export function spellForRound(roundIndex, order) {
  return SPELL_CARDS[order[roundIndex % SPELL_CARDS.length]];
}

/** Score one word under a card. Returns { points, bonus, blocked }. */
export function scoreWord(word, card) {
  const base = basePointsFor(word);
  const result = card.score(word, base);
  return { base, points: result.points, bonus: result.bonus || '', blocked: result.blocked || '' };
}
