import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App.jsx';

const cell = (n) => screen.getByRole('button', { name: new RegExp(`^Cell ${n}\\b`) });

function setup() {
  const user = userEvent.setup();
  render(<App />);
  // Play cells by number (1–9, left to right, top to bottom).
  const play = async (...cells) => {
    for (const n of cells) await user.click(cell(n));
  };
  const newGame = () => user.click(screen.getByRole('button', { name: 'New game' }));
  const score = (label) => screen.getByText(`${label}:`).querySelector('strong').textContent;
  return { user, play, newGame, score };
}

describe('App', () => {
  it('starts with an empty board and X to move', () => {
    setup();
    expect(screen.getByText("X's turn")).toBeInTheDocument();
    for (let n = 1; n <= 9; n++) expect(cell(n)).toHaveTextContent('');
  });

  it('alternates turns between X and O', async () => {
    const { play } = setup();
    await play(1);
    expect(cell(1)).toHaveTextContent('X');
    expect(screen.getByText("O's turn")).toBeInTheDocument();
    await play(2);
    expect(cell(2)).toHaveTextContent('O');
    expect(screen.getByText("X's turn")).toBeInTheDocument();
  });

  it('ignores clicks on an occupied cell', async () => {
    const { play } = setup();
    await play(5);
    expect(cell(5)).toBeDisabled();
    await play(5);
    expect(cell(5)).toHaveTextContent('X');
    expect(screen.getByText("O's turn")).toBeInTheDocument();
  });

  it('declares a winner, highlights the line and locks the board', async () => {
    const { play, score } = setup();
    // X: 1, 2, 3 (top row). O: 4, 5.
    await play(1, 4, 2, 5, 3);
    expect(screen.getByText('X wins!')).toBeInTheDocument();
    for (const n of [1, 2, 3]) expect(cell(n)).toHaveClass('win');
    for (const n of [4, 5, 6]) expect(cell(n)).not.toHaveClass('win');
    for (let n = 1; n <= 9; n++) expect(cell(n)).toBeDisabled();
    expect(score('X')).toBe('1');
    expect(score('O')).toBe('0');
  });

  it('declares a draw on a full board with no winner', async () => {
    const { play, score } = setup();
    // Final board: X O X / X O O / O X X
    await play(1, 2, 3, 5, 4, 6, 8, 7, 9);
    expect(screen.getByText("It's a draw!")).toBeInTheDocument();
    expect(score('Draws')).toBe('1');
  });

  it('starts a new game with the other player first and keeps the score', async () => {
    const { play, newGame, score } = setup();
    await play(1, 4, 2, 5, 3); // X wins
    await newGame();
    expect(screen.getByText("O's turn")).toBeInTheDocument();
    for (let n = 1; n <= 9; n++) {
      expect(cell(n)).toHaveTextContent('');
      expect(cell(n)).toBeEnabled();
      expect(cell(n)).not.toHaveClass('win');
    }
    expect(score('X')).toBe('1');

    await play(1);
    expect(cell(1)).toHaveTextContent('O');
  });
});
