// Boot and the one loop: the round timer ticks once a second while playing,
// input feeds the trace, and the renderer paints what is there. The game moves
// between six screens: title, help, play, paused, round summary and game over.
//
// ?seed=N fixes the grid and the Spell Card order. ?shot=start|play|spell|end
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, ROUND_SECONDS } from './config.js';
import { SCREEN_HELP, SCREEN_OVER, SCREEN_PAUSE, SCREEN_PLAY, SCREEN_SUMMARY, SCREEN_TITLE, createGame, startRound } from './state.js';
import { buildTiles, render } from './render.js';
import { endTrace, pressTile, submitTrace } from './input.js';
import { playSound, unlockAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get('seed'));
const seed = Number.isInteger(seedParam) ? seedParam : (Date.now() % 2147483647);
const shot = params.get('shot');
const game = createGame(seed);
game.best = Number(window.localStorage.getItem(BEST_KEY) || 0);
const dragging = { value: false };

function saveBest() {
  if (game.score > game.best) {
    game.best = game.score;
    window.localStorage.setItem(BEST_KEY, String(game.best));
  }
}

function startGame() {
  unlockAudio();
  game.score = 0;
  game.found = [];
  startRound(game, 1);
  game.screen = SCREEN_PLAY;
  game.message = 'Trace your first word!';
  game.messageKind = '';
  render(game);
}

function endRound() {
  saveBest();
  game.screen = game.round >= game.totalRounds ? SCREEN_OVER : SCREEN_SUMMARY;
  playSound('round', game.muted);
  render(game);
}

function nextRound() {
  if (game.round >= game.totalRounds) {
    game.screen = SCREEN_OVER;
  } else {
    startRound(game, game.round + 1);
    game.screen = SCREEN_PLAY;
    game.message = `Round ${game.round}: ${game.card.name} — ${game.card.rule}`;
    game.messageKind = '';
  }
  render(game);
}

function togglePause() {
  if (game.screen === SCREEN_PLAY) { game.screen = SCREEN_PAUSE; game.paused = true; }
  else if (game.screen === SCREEN_PAUSE) { game.screen = SCREEN_PLAY; game.paused = false; }
  render(game);
}

function toggleHelp() {
  if (game.screen === SCREEN_HELP) game.screen = game.paused ? SCREEN_PAUSE : SCREEN_TITLE;
  else if (game.screen === SCREEN_TITLE || game.screen === SCREEN_PAUSE) game.screen = SCREEN_HELP;
  render(game);
}

function tick() {
  if (game.screen !== SCREEN_PLAY || game.paused) return;
  game.timeLeft -= 1;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    endRound();
    return;
  }
  render(game);
}

function wire() {
  buildTiles(game,
    (index) => { pressTile(game, index, dragging); render(game); },
    (index) => { if (dragging.value) { pressTile(game, index, dragging); render(game); } });
  window.addEventListener('pointerup', () => {
    if (!dragging.value) return;
    dragging.value = false;
    endTrace(game);
    render(game);
  });
  document.getElementById('start-btn').addEventListener('click', startGame);
  document.getElementById('help-btn').addEventListener('click', toggleHelp);
  document.getElementById('help-close').addEventListener('click', toggleHelp);
  document.getElementById('how-btn').addEventListener('click', toggleHelp);
  document.getElementById('pause-btn').addEventListener('click', togglePause);
  document.getElementById('resume-btn').addEventListener('click', togglePause);
  document.getElementById('restart-btn').addEventListener('click', startGame);
  document.getElementById('next-btn').addEventListener('click', nextRound);
  document.getElementById('again-btn').addEventListener('click', startGame);
  document.getElementById('mute-btn').addEventListener('click', () => { game.muted = !game.muted; render(game); });
  document.getElementById('over-restart').addEventListener('click', startGame);
  document.getElementById('title-restart').addEventListener('click', startGame);
  window.addEventListener('keydown', (event) => {
    if (event.key === 'p' || event.key === 'P') togglePause();
    else if (event.key === 'h' || event.key === 'H') toggleHelp();
    else if (event.key === 'm' || event.key === 'M') { game.muted = !game.muted; render(game); }
    else if (event.key === 'r' || event.key === 'R') { if (game.screen !== SCREEN_TITLE) startGame(); }
    else if (event.key === 'Escape') { if (game.screen === SCREEN_HELP) toggleHelp(); else if (game.screen === SCREEN_PAUSE) togglePause(); }
  });
}

// Test and screenshot hook: the live state plus the real submit path.
window.__game = {
  game,
  startGame,
  nextRound,
  submitTrace: () => submitTrace(game),
  traceCells: (cells) => { game.trace = cells.slice(); return submitTrace(game); },
  setTimeLeft: (seconds) => { game.timeLeft = seconds; render(game); },
  setScreen: (screen) => { game.screen = screen; render(game); },
};

wire();
if (shot) {
  stageShot(shot, game);
  render(game);
  render(game);
  window.__shotReady = true;
} else {
  render(game);
  window.setInterval(tick, 1000);
  // Keep the round clock honest even if a frame is slow: the timer is the game.
  window.__tick = tick;
}
