import { describe, expect, it } from 'vitest';
import { chooseMove } from './ai.js';
import { getWinner } from './game.js';

// Build a board from a 9-character string: 'X', 'O' or '.' for empty.
const board = (s) => [...s].map((c) => (c === '.' ? null : c));
// A fake random() that always returns the same value.
const fixed = (v) => () => v;

describe('chooseMove', () => {
  it('returns -1 on a full board', () => {
    for (const level of ['easy', 'medium', 'hard']) {
      expect(chooseMove(board('XOXXOOOXX'), 'O', level)).toBe(-1);
    }
  });

  describe('easy', () => {
    it('only picks empty cells', () => {
      const b = board('XO.X.O..X');
      for (const r of [0, 0.25, 0.5, 0.75, 0.999]) {
        expect(b[chooseMove(b, 'O', 'easy', fixed(r))]).toBeNull();
      }
    });

    it('does not look for wins', () => {
      // O could win at 5, but easy just takes whatever random() picks.
      const b = board('..XOO.X..');
      expect(chooseMove(b, 'O', 'easy', fixed(0))).toBe(0);
    });
  });

  describe('medium', () => {
    it('takes a winning move', () => {
      // O wins at 5 (middle row).
      expect(chooseMove(board('X.XOO.X..'), 'O', 'medium', fixed(0))).toBe(5);
    });

    it('blocks the opponent from winning', () => {
      // X threatens the top row at 2.
      expect(chooseMove(board('XX..O....'), 'O', 'medium', fixed(0))).toBe(2);
    });

    it('prefers winning over blocking', () => {
      // X threatens 2, but O can win at 5 first.
      expect(chooseMove(board('XX.OO...X'), 'O', 'medium', fixed(0))).toBe(5);
    });
  });

  describe('hard', () => {
    it('takes a winning move', () => {
      expect(chooseMove(board('X.XOO.X..'), 'O', 'hard')).toBe(5);
    });

    it('blocks the opponent from winning', () => {
      expect(chooseMove(board('XX..O....'), 'O', 'hard')).toBe(2);
    });

    it('answers a corner opening with the center', () => {
      expect(chooseMove(board('X........'), 'O', 'hard')).toBe(4);
    });

    it('stops a fork: answers opposite corners with an edge', () => {
      // X in opposite corners. Taking a corner lets X fork; an edge forces a block.
      expect([1, 3, 5, 7]).toContain(chooseMove(board('X...O...X'), 'O', 'hard'));
    });

    it('never loses, whatever the opponent plays', () => {
      // Plays every possible sequence of opponent moves against the hard AI,
      // with the AI moving second and then first.
      let games = 0;
      const explore = (b, toMove, ai) => {
        const result = getWinner(b);
        if (result || b.every(Boolean)) {
          games++;
          if (result) expect(result.player).toBe(ai);
          return;
        }
        const next = toMove === 'X' ? 'O' : 'X';
        if (toMove === ai) {
          const move = chooseMove(b, ai, 'hard');
          const nb = b.slice();
          nb[move] = ai;
          explore(nb, next, ai);
        } else {
          b.forEach((v, i) => {
            if (v) return;
            const nb = b.slice();
            nb[i] = toMove;
            explore(nb, next, ai);
          });
        }
      };
      explore(Array(9).fill(null), 'X', 'O'); // AI plays second
      explore(Array(9).fill(null), 'O', 'O'); // AI plays first
      expect(games).toBeGreaterThan(500);
    });
  });
});
