import { expect, test } from '@playwright/test';
import { cell, expectBoard, play, score, shot, status } from './helpers.js';

// Note: play() clicks wait for a cell to be enabled, so in "vs computer" mode
// each click also waits for the computer to finish its move.

const choose = (page, name) => page.getByRole('radio', { name }).check({ force: true });

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

test.describe('vs computer', () => {
  test('is the default: you play X against the computer on medium', async ({ page }) => {
    await expect(page).toHaveTitle('Tic Tac Toe');
    await expect(page.getByRole('radio', { name: 'vs Computer' })).toBeChecked();
    await expect(page.getByRole('radio', { name: 'Medium' })).toBeChecked();
    await expect(status(page)).toHaveText('Your turn');
    await expectBoard(page, '.........');
    await shot(page, '01-vs-computer-new-game');
  });

  test('the computer answers each move', async ({ page }) => {
    await play(page, 5);
    await expect(status(page)).toHaveText('Computer is thinking…');
    await expect(status(page)).toHaveText('Your turn');
    const marks = await page.locator('.cell').allTextContents();
    expect(marks.filter((m) => m === 'O')).toHaveLength(1);
    await shot(page, '02-computer-replies');
  });

  test('on hard, the computer punishes a mistake', async ({ page }) => {
    await choose(page, 'Hard');
    // You: 1, 2, 9. Computer: center, block at 3, then wins on 3-5-7.
    await play(page, 1, 2, 9);
    await expect(status(page)).toHaveText('Computer wins!');
    await expectBoard(page, 'XXO.O.O.X');
    for (const n of [3, 5, 7]) await expect(cell(page, n)).toHaveClass(/\bwin\b/);
    await expect(score(page, 'Computer')).toHaveText('1');
    await shot(page, '03-hard-computer-wins');
  });

  test('the computer opens the second game', async ({ page }) => {
    await page.getByRole('button', { name: 'New game' }).click();
    await expect(status(page)).toHaveText('Your turn');
    const marks = await page.locator('.cell').allTextContents();
    expect(marks.join('')).toBe('O');
  });
});

test.describe('2 players', () => {
  test.beforeEach(async ({ page }) => {
    await choose(page, '2 players');
    await expect(page.getByRole('radio', { name: 'Hard' })).toHaveCount(0);
  });

  test('all cells stay the same square size as marks are placed', async ({ page }) => {
    // Regression: empty rows used to collapse shorter than rows with marks.
    await play(page, 1, 4, 2, 5);
    const boxes = [];
    for (let n = 1; n <= 9; n++) boxes.push(await cell(page, n).boundingBox());
    for (const box of boxes) {
      expect(box.width).toBeCloseTo(boxes[0].width, 0);
      expect(box.height).toBeCloseTo(boxes[0].width, 0);
    }
  });

  test('X wins with the top row and the line is highlighted', async ({ page }) => {
    await expect(status(page)).toHaveText("X's turn");
    await play(page, 1, 4, 2, 5, 3);
    await expect(status(page)).toHaveText('X wins!');
    for (const n of [1, 2, 3]) await expect(cell(page, n)).toHaveClass(/\bwin\b/);
    for (let n = 1; n <= 9; n++) await expect(cell(page, n)).toBeDisabled();
    await expect(score(page, 'X')).toHaveText('1');
    await shot(page, '04-2p-x-wins');
  });

  test('O wins with a diagonal', async ({ page }) => {
    await play(page, 2, 1, 3, 5, 4, 9);
    await expect(status(page)).toHaveText('O wins!');
    for (const n of [1, 5, 9]) await expect(cell(page, n)).toHaveClass(/\bwin\b/);
    await expect(score(page, 'O')).toHaveText('1');
    await shot(page, '05-2p-o-wins-diagonal');
  });

  test('a full board with no winner is a draw', async ({ page }) => {
    await play(page, 1, 2, 3, 5, 4, 6, 8, 7, 9);
    await expectBoard(page, 'XOXXOOOXX');
    await expect(status(page)).toHaveText("It's a draw!");
    await expect(score(page, 'Draws')).toHaveText('1');
    await shot(page, '06-2p-draw');
  });

  test('new game alternates the first player and keeps the score', async ({ page }) => {
    await play(page, 1, 4, 2, 5, 3);
    await page.getByRole('button', { name: 'New game' }).click();
    await expect(status(page)).toHaveText("O's turn");
    await expectBoard(page, '.........');
    await expect(score(page, 'X')).toHaveText('1');
    await play(page, 5);
    await expect(cell(page, 5)).toHaveText('O');
    await shot(page, '07-2p-second-game-o-first');
  });
});

test.describe('dark mode', () => {
  test.use({ colorScheme: 'dark' });

  test('renders with the dark palette', async ({ page }) => {
    await choose(page, 'Hard');
    await play(page, 1, 2, 9);
    await expect(status(page)).toHaveText('Computer wins!');
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toBe('rgb(28, 25, 23)');
    await shot(page, '08-dark-mode');
  });
});

test.describe('phone screen', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('fits without horizontal scrolling, options included', async ({ page }) => {
    await play(page, 5);
    await expect(status(page)).toHaveText('Your turn');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
    await shot(page, '09-phone');
  });
});
