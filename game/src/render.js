// Render: paints the game state into the page's DOM. It never changes state;
// main.js and input.js own that. Every screen is a DOM overlay, so the text
// stays crisp and readable when the screenshots shrink.
import { GRID_SIZE, MIN_WORD_LENGTH } from './config.js';
import { SCREEN_HELP, SCREEN_OVER, SCREEN_PAUSE, SCREEN_PLAY, SCREEN_SUMMARY, SCREEN_TITLE, traceWord } from './state.js';

let tiles = [];

function el(id) {
  return document.getElementById(id);
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function buildTiles(game, onTileDown, onTileEnter) {
  const grid = el('grid');
  grid.innerHTML = '';
  tiles = [];
  for (let i = 0; i < GRID_SIZE * GRID_SIZE; i += 1) {
    const tile = document.createElement('button');
    tile.className = 'tile';
    tile.type = 'button';
    tile.dataset.index = String(i);
    tile.addEventListener('pointerdown', (event) => { event.preventDefault(); onTileDown(i); });
    tile.addEventListener('pointerenter', () => onTileEnter(i));
    grid.appendChild(tile);
    tiles.push(tile);
  }
  paintGrid(game);
}

export function paintGrid(game) {
  tiles.forEach((tile, i) => {
    tile.textContent = game.grid[i];
    tile.classList.toggle('traced', game.trace.includes(i));
    tile.classList.toggle('trace-head', game.trace.length > 0 && game.trace[game.trace.length - 1] === i);
  });
}

function paintHeader(game) {
  el('score').textContent = String(game.score);
  el('best').textContent = String(game.best);
  el('round-label').textContent = `Round ${game.round} / ${game.totalRounds}`;
  const timer = el('timer');
  timer.textContent = formatTime(game.timeLeft);
  timer.classList.toggle('low', game.timeLeft <= 10 && game.screen === SCREEN_PLAY);
  el('mute-btn').textContent = game.muted ? 'Sound: off (M)' : 'Sound: on (M)';
}

function paintSpellCard(game) {
  const card = game.card;
  el('spell-icon').textContent = card.icon;
  el('spell-name').textContent = `Spell Card: ${card.name}`;
  el('spell-rule').textContent = card.rule;
  el('spell-detail').textContent = card.detail;
  el('spell-round').textContent = `Round ${game.round}`;
}

function paintSide(game) {
  const word = traceWord(game);
  el('current-word').textContent = word || '—';
  el('current-word').classList.toggle('empty', word.length === 0);
  const hint = el('trace-hint');
  hint.textContent = word.length > 0 && word.length < MIN_WORD_LENGTH
    ? 'Keep tracing — 3 letters minimum'
    : word.length > 0
      ? `${word.length} letters — release to play it`
      : 'Drag across touching tiles to trace a word';
  const message = el('message');
  message.textContent = game.message;
  message.className = `message ${game.messageKind}`;
  const found = el('found-list');
  found.innerHTML = '';
  if (game.found.length === 0) {
    const li = document.createElement('li');
    li.className = 'found-empty';
    li.textContent = 'No words yet this game — your words appear here.';
    found.appendChild(li);
  } else {
    for (const entry of game.found.slice(-8).reverse()) {
      const li = document.createElement('li');
      li.innerHTML = `<span class="found-word">${entry.word}</span><span class="found-points">+${entry.points}</span>`;
      if (entry.bonus) {
        const badge = document.createElement('span');
        badge.className = 'found-bonus';
        badge.textContent = entry.bonus;
        li.appendChild(badge);
      }
      found.appendChild(li);
    }
  }
  el('round-score').textContent = `Round points: ${game.roundScore}`;
}

function showOverlay(id) {
  for (const name of ['title', 'help', 'pause', 'summary', 'over']) {
    el(`overlay-${name}`).classList.toggle('hidden', `overlay-${name}` !== id);
  }
}

function paintSummary(game) {
  el('summary-title').textContent = game.round >= game.totalRounds ? 'Game Over' : `Round ${game.round} done!`;
  el('summary-round-points').textContent = String(game.roundScore);
  el('summary-total').textContent = String(game.score);
  el('summary-words').textContent = game.found.filter((f) => f.round === game.round).map((f) => f.word).join(', ') || 'No words this round.';
  el('next-btn').textContent = game.round >= game.totalRounds ? 'See final score' : `Next: Round ${game.round + 1}`;
}

function paintOver(game) {
  el('final-score').textContent = String(game.score);
  el('final-best').textContent = String(game.best);
  el('final-words').textContent = game.found.map((f) => `${f.word} (+${f.points})`).join(', ') || 'No words found.';
  el('final-rounds').textContent = `3 rounds x 90 seconds — best word: ${bestWord(game)}`;
}

function bestWord(game) {
  if (game.found.length === 0) return '—';
  const best = game.found.reduce((a, b) => (b.points > a.points ? b : a));
  return `${best.word} (+${best.points})`;
}

export function render(game) {
  paintHeader(game);
  paintSpellCard(game);
  paintGrid(game);
  paintSide(game);
  if (game.screen === SCREEN_TITLE) showOverlay('overlay-title');
  else if (game.screen === SCREEN_HELP) showOverlay('overlay-help');
  else if (game.screen === SCREEN_PAUSE) showOverlay('overlay-pause');
  else if (game.screen === SCREEN_SUMMARY) { paintSummary(game); showOverlay('overlay-summary'); }
  else if (game.screen === SCREEN_OVER) { paintOver(game); showOverlay('overlay-over'); }
  else showOverlay('');
  document.getElementById('app').classList.toggle('playing', game.screen === SCREEN_PLAY);
}

export function showFloater(game, text, kind) {
  const layer = el('floaters');
  const div = document.createElement('div');
  div.className = `floater ${kind}`;
  div.textContent = text;
  layer.appendChild(div);
  setTimeout(() => div.remove(), 1600);
}
