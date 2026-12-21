import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App.jsx';

const cell = (n) => screen.getByRole('button', { name: new RegExp(`^Cell ${n}\\b`) });
const marks = () =>
  Array.from({ length: 9 }, (_, i) => cell(i + 1).textContent || '.').join('');

async function setup({ mode = 'pvp' } = {}) {
  const user = userEvent.setup();
  render(<App aiDelay={0} />);
  if (mode === 'pvp') await user.click(screen.getByRole('radio', { name: '2 players' }));
  // Play cells by number (1–9, left to right, top to bottom).
  const play = async (...cells) => {
    for (const n of cells) await user.click(cell(n));
  };
  const newGame = () => user.click(screen.getByRole('button', { name: 'New game' }));
  const score = (label) => screen.getByText(`${label}:`).querySelector('strong').textContent;
  const pick = (name) => user.click(screen.getByRole('radio', { name }));
  return { user, play, newGame, score, pick };
}

describe('App: 2 players', () => {
  it('starts with an empty board and X to move', async () => {
    await setup();
    expect(screen.getByText("X's turn")).toBeInTheDocument();
    expect(marks()).toBe('.........');
  });

  it('hides the difficulty options', async () => {
    await setup();
    expect(screen.queryByRole('radio', { name: 'Hard' })).not.toBeInTheDocument();
  });

  it('alternates turns between X and O', async () => {
    const { play } = await setup();
    await play(1);
    expect(cell(1)).toHaveTextContent('X');
    expect(screen.getByText("O's turn")).toBeInTheDocument();
    await play(2);
    expect(cell(2)).toHaveTextContent('O');
    expect(screen.getByText("X's turn")).toBeInTheDocument();
  });

  it('ignores clicks on an occupied cell', async () => {
    const { play } = await setup();
    await play(5);
    expect(cell(5)).toBeDisabled();
    await play(5);
    expect(cell(5)).toHaveTextContent('X');
    expect(screen.getByText("O's turn")).toBeInTheDocument();
  });

  it('declares a winner, highlights the line and locks the board', async () => {
    const { play, score } = await setup();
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
    const { play, score } = await setup();
    // Final board: X O X / X O O / O X X
    await play(1, 2, 3, 5, 4, 6, 8, 7, 9);
    expect(screen.getByText("It's a draw!")).toBeInTheDocument();
    expect(score('Draws')).toBe('1');
  });

  it('starts a new game with the other player first and keeps the score', async () => {
    const { play, newGame, score } = await setup();
    await play(1, 4, 2, 5, 3); // X wins
    await newGame();
    expect(screen.getByText("O's turn")).toBeInTheDocument();
    expect(marks()).toBe('.........');
    for (let n = 1; n <= 9; n++) {
      expect(cell(n)).toBeEnabled();
      expect(cell(n)).not.toHaveClass('win');
    }
    expect(score('X')).toBe('1');

    await play(1);
    expect(cell(1)).toHaveTextContent('O');
  });
});

describe('App: vs computer', () => {
  it('is the default mode, on medium, with you to move first', async () => {
    await setup({ mode: 'computer' });
    expect(screen.getByRole('radio', { name: 'vs Computer' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Medium' })).toBeChecked();
    expect(screen.getByText('Your turn')).toBeInTheDocument();
    expect(screen.getByText('You:')).toBeInTheDocument();
    expect(screen.getByText('Computer:')).toBeInTheDocument();
  });

  it('answers your move with one of its own', async () => {
    const { play } = await setup({ mode: 'computer' });
    await play(1);
    expect(await screen.findByText('Your turn')).toBeInTheDocument();
    expect(marks().replaceAll('.', '')).toHaveLength(2);
    expect(marks().split('O')).toHaveLength(2); // exactly one O
  });

  it('locks the board while the computer is thinking', async () => {
    const user = userEvent.setup();
    render(<App aiDelay={60_000} />);
    await user.click(cell(1));
    expect(screen.getByText('Computer is thinking…')).toBeInTheDocument();
    for (let n = 1; n <= 9; n++) expect(cell(n)).toBeDisabled();
  });

  it('on hard, blocks your win and takes its own', async () => {
    const { play, pick, score } = await setup({ mode: 'computer' });
    await pick('Hard');
    // Hard answers a corner with the center.
    await play(1);
    await screen.findByText('Your turn');
    expect(cell(5)).toHaveTextContent('O');
    // X threatens 1-2-3, so it must block at 3.
    await play(2);
    await screen.findByText('Your turn');
    expect(cell(3)).toHaveTextContent('O');
    // O now threatens 3-5-7. Ignoring it loses.
    await play(9);
    expect(await screen.findByText('Computer wins!')).toBeInTheDocument();
    expect(score('Computer')).toBe('1');
  });

  it('moves first when it is the computer’s turn to start', async () => {
    const { play, newGame } = await setup({ mode: 'computer' });
    // Play one move, then start game 2, where O (the computer) goes first.
    await play(1);
    await screen.findByText('Your turn');
    await newGame();
    // The computer starts game 2 and plays right away.
    expect(await screen.findByText('Your turn')).toBeInTheDocument();
    expect(marks()).toMatch(/^[.]*O[.]*$/);
  });

  it('changing difficulty or opponent starts a fresh game and resets scores', async () => {
    const { play, pick, score } = await setup({ mode: 'computer' });
    await pick('Hard');
    await play(1);
    await screen.findByText('Your turn');
    await play(2);
    await screen.findByText('Your turn');
    await play(9);
    await screen.findByText('Computer wins!');
    expect(score('Computer')).toBe('1');

    await pick('Easy');
    expect(marks()).toBe('.........');
    expect(score('Computer')).toBe('0');

    await pick('2 players');
    expect(screen.getByText("X's turn")).toBeInTheDocument();
    expect(within(screen.getByText('X:')).getByText('0')).toBeInTheDocument();
  });
});
