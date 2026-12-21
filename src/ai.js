import { getWinner } from './game.js';

export const DIFFICULTIES = ['easy', 'medium', 'hard'];

const other = (player) => (player === 'X' ? 'O' : 'X');

const emptyCells = (board) =>
  board.reduce((cells, value, i) => (value ? cells : [...cells, i]), []);

const pickRandom = (cells, random) => cells[Math.floor(random() * cells.length)];

/** A cell that wins the game for `player` right now, or -1. */
function winningMove(board, player) {
  for (const i of emptyCells(board)) {
    const next = board.slice();
    next[i] = player;
    if (getWinner(next)) return i;
  }
  return -1;
}

/**
 * Scores `board` with `toMove` about to play, from `me`'s point of view.
 * Faster wins and slower losses score better.
 */
function minimax(board, toMove, me, depth) {
  const result = getWinner(board);
  if (result) return result.player === me ? 10 - depth : depth - 10;
  const cells = emptyCells(board);
  if (cells.length === 0) return 0;

  let best = toMove === me ? -Infinity : Infinity;
  for (const i of cells) {
    board[i] = toMove;
    const score = minimax(board, other(toMove), me, depth + 1);
    board[i] = null;
    best = toMove === me ? Math.max(best, score) : Math.min(best, score);
  }
  return best;
}

/** The best cell for `player`. Ties go to the lowest index, so it's deterministic. */
function bestMove(board, player) {
  const work = board.slice();
  let best = -1;
  let bestScore = -Infinity;
  for (const i of emptyCells(work)) {
    work[i] = player;
    const score = minimax(work, other(player), player, 1);
    work[i] = null;
    if (score > bestScore) {
      bestScore = score;
      best = i;
    }
  }
  return best;
}

/**
 * Chooses the computer's move.
 * - easy: any empty cell at random
 * - medium: wins if it can, blocks an immediate loss, otherwise random
 * - hard: perfect play (minimax), never loses
 *
 * Returns a cell index, or -1 if the board is full.
 */
export function chooseMove(board, player, difficulty = 'medium', random = Math.random) {
  const cells = emptyCells(board);
  if (cells.length === 0) return -1;

  if (difficulty === 'easy') return pickRandom(cells, random);

  if (difficulty === 'medium') {
    const win = winningMove(board, player);
    if (win !== -1) return win;
    const block = winningMove(board, other(player));
    if (block !== -1) return block;
    return pickRandom(cells, random);
  }

  return bestMove(board, player);
}
