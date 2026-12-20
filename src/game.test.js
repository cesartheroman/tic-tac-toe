import { describe, expect, it } from 'vitest';
import { emptyBoard, getWinner } from './game.js';

// Build a board from a 9-character string: 'X', 'O' or '.' for empty.
const board = (s) => [...s].map((c) => (c === '.' ? null : c));

describe('getWinner', () => {
  it('returns null for an empty board', () => {
    expect(getWinner(emptyBoard())).toBeNull();
  });

  it.each([
    ['top row', 'XXX......', [0, 1, 2]],
    ['middle row', '...XXX...', [3, 4, 5]],
    ['bottom row', '......XXX', [6, 7, 8]],
    ['left column', 'X..X..X..', [0, 3, 6]],
    ['middle column', '.X..X..X.', [1, 4, 7]],
    ['right column', '..X..X..X', [2, 5, 8]],
    ['main diagonal', 'X...X...X', [0, 4, 8]],
    ['anti-diagonal', '..X.X.X..', [2, 4, 6]],
  ])('detects a %s win', (_, cells, line) => {
    expect(getWinner(board(cells))).toEqual({ player: 'X', line });
  });

  it('detects wins for O', () => {
    expect(getWinner(board('OOOXX....'))).toEqual({ player: 'O', line: [0, 1, 2] });
  });

  it('returns null for a full board with no winner', () => {
    expect(getWinner(board('XOXXOOOXX'))).toBeNull();
  });

  it('does not count a line of mixed marks', () => {
    expect(getWinner(board('XXO......'))).toBeNull();
  });
});

describe('emptyBoard', () => {
  it('returns a fresh 9-cell board each time', () => {
    const a = emptyBoard();
    expect(a).toEqual(Array(9).fill(null));
    expect(emptyBoard()).not.toBe(a);
  });
});
