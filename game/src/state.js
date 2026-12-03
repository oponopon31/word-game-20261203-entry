// Game state: the grid, the rounds, the score and the trace. No DOM here;
// render.js paints whatever this holds, and input.js feeds it traces.
import { GRID_SIZE, LETTER_BAG, ROUND_SECONDS, TOTAL_ROUNDS } from './config.js';
import { WORDS } from './words.js';
import { spellForRound } from './spells.js';
import { mulberry32, pickFrom, shuffle } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_HELP = 'help';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_SUMMARY = 'summary';
export const SCREEN_OVER = 'over';

function neighbours(index) {
  const r = Math.floor(index / GRID_SIZE);
  const c = index % GRID_SIZE;
  const out = [];
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE) out.push(nr * GRID_SIZE + nc);
    }
  }
  return out;
}

export function areAdjacent(a, b) {
  return neighbours(a).includes(b);
}

/** Find a random walk of `length` free cells starting from a random cell. */
function randomWalk(rng, length, used) {
  for (let attempt = 0; attempt < 200; attempt += 1) {
    const start = Math.floor(rng() * GRID_SIZE * GRID_SIZE);
    if (used.has(start)) continue;
    const path = [start];
    const local = new Set([start]);
    while (path.length < length) {
      const options = neighbours(path[path.length - 1]).filter((n) => !used.has(n) && !local.has(n));
      if (options.length === 0) break;
      const next = pickFrom(rng, options);
      path.push(next);
      local.add(next);
    }
    if (path.length === length) return path;
  }
  return null;
}

/**
 * Build a grid that always holds real words: plant three list words along
 * random walks, then fill the rest with weighted random letters.
 */
export function buildGrid(rng) {
  const letters = new Array(GRID_SIZE * GRID_SIZE).fill('');
  const used = new Set();
  const planted = [];
  const longWords = shuffle(rng, WORDS.filter((w) => w.length >= 5 && w.length <= 7));
  for (const word of longWords) {
    if (planted.length >= 3) break;
    const path = randomWalk(rng, word.length, used);
    if (!path) continue;
    path.forEach((cell, i) => {
      letters[cell] = word[i];
      used.add(cell);
    });
    planted.push({ word, path });
  }
  for (let i = 0; i < letters.length; i += 1) {
    if (!letters[i]) letters[i] = LETTER_BAG[Math.floor(rng() * LETTER_BAG.length)];
  }
  return { letters, planted };
}

export function createGame(seed) {
  const rng = mulberry32(seed);
  const cardOrder = shuffle(rng, [0, 1, 2, 3]);
  const game = {
    seed,
    screen: SCREEN_TITLE,
    round: 1,
    totalRounds: TOTAL_ROUNDS,
    timeLeft: ROUND_SECONDS,
    score: 0,
    roundScore: 0,
    best: 0,
    grid: null,
    planted: [],
    card: spellForRound(0, cardOrder),
    cardOrder,
    trace: [],
    found: [],
    foundThisRound: new Set(),
    message: '',
    messageKind: '',
    lastBonus: '',
    floaters: [],
    muted: false,
    paused: false,
  };
  startRound(game, 1);
  return game;
}

export function startRound(game, round) {
  const rng = mulberry32(game.seed + round * 7919);
  const { letters, planted } = buildGrid(rng);
  game.grid = letters;
  game.planted = planted;
  game.round = round;
  game.card = spellForRound(round - 1, game.cardOrder);
  game.timeLeft = ROUND_SECONDS;
  game.roundScore = 0;
  game.trace = [];
  game.foundThisRound = new Set();
  game.message = '';
  game.messageKind = '';
  game.lastBonus = '';
  game.floaters = [];
}

export function traceWord(game) {
  return game.trace.map((i) => game.grid[i]).join('');
}

export function canAddToTrace(game, index) {
  if (game.trace.includes(index)) return false;
  if (game.trace.length === 0) return true;
  return areAdjacent(game.trace[game.trace.length - 1], index);
}
