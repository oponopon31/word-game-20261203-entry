// Spellbound Letters: fixed numbers for the grid, the rounds and the scoring.
// One job: every tunable number lives here so the other files read it, never guess it.
export const GRID_SIZE = 5;
export const ROUND_SECONDS = 90;
export const TOTAL_ROUNDS = 3;
export const MIN_WORD_LENGTH = 3;
export const MAX_WORD_LENGTH = 8;
export const BEST_KEY = 'spellbound-letters-best';

// Base points by word length: longer words pay more than the sum of short ones.
export const BASE_POINTS = { 3: 10, 4: 20, 5: 40, 6: 60, 7: 90, 8: 120 };

// Letters weighted by how often they appear in ordinary English words, used
// only to fill the grid cells that hold no placed word.
export const LETTER_BAG =
  'EEEEEEEEAAAAAAIIIIOOOONNNNRRRRTTTTLLLLSSSSUUUDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ';

export function basePointsFor(word) {
  return BASE_POINTS[word.length] ?? 120;
}
