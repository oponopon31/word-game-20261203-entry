// Screenshot scenes behind ?shot=start|play|spell|end. Each one plays the real
// rules forward from a fresh game with a fixed seed, so the frame is what a
// short game really looks like and the same seed always gives the same frame.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, startRound } from './state.js';
import { scoreWord } from './spells.js';
import { submitTrace } from './input.js';

function playPlantedWord(game, wantBonus) {
  for (const planted of game.planted) {
    const scored = scoreWord(planted.word, game.card);
    if (wantBonus && !scored.bonus) continue;
    if (!wantBonus && scored.bonus) continue;
    game.trace = planted.path.slice();
    return submitTrace(game);
  }
  return null;
}

function tracePartial(game, skipWord) {
  for (const planted of game.planted) {
    if (planted.word === skipWord) continue;
    game.trace = planted.path.slice(0, 3);
    return planted.word.slice(0, 3);
  }
  return '';
}

/**
 * Set `game` to the named scene (start, play, spell or end; any other name is
 * start) and return the screen to draw over it.
 */
export function stageShot(name, game) {
  if (name === 'play') {
    game.screen = SCREEN_PLAY;
    game.timeLeft = 47;
    const first = playPlantedWord(game, false);
    tracePartial(game, first ? first.word : '');
    return { screen: SCREEN_PLAY };
  }
  if (name === 'spell') {
    // Hunt through the rounds for a card whose bonus a planted word earns,
    // then land that word for real so the bonus banner is genuine.
    for (let round = 1; round <= game.totalRounds; round += 1) {
      startRound(game, round);
      game.screen = SCREEN_PLAY;
      game.timeLeft = 62;
      const landed = playPlantedWord(game, true);
      if (landed && landed.ok && landed.bonus) {
        tracePartial(game, landed.word);
        return { screen: SCREEN_PLAY };
      }
    }
    startRound(game, 1);
    game.screen = SCREEN_PLAY;
    game.timeLeft = 62;
    playPlantedWord(game, false);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    startRound(game, game.totalRounds);
    game.screen = SCREEN_PLAY;
    game.timeLeft = 0;
    playPlantedWord(game, false);
    playPlantedWord(game, true);
    game.screen = SCREEN_OVER;
    if (game.score > game.best) game.best = game.score;
    return { screen: SCREEN_OVER };
  }
  game.screen = SCREEN_TITLE;
  return { screen: SCREEN_TITLE };
}
