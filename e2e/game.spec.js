import { expect, test } from '@playwright/test';
import { cell, expectBoard, play, score, shot, status } from './helpers.js';

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

test('loads with an empty board and X to move', async ({ page }) => {
  await expect(page).toHaveTitle('Tic Tac Toe');
  await expect(status(page)).toHaveText("X's turn");
  await expectBoard(page, '.........');
  await shot(page, '01-new-game');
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
  await play(page, 1, 4, 2, 5, 3);
  await expect(status(page)).toHaveText('X wins!');
  for (const n of [1, 2, 3]) await expect(cell(page, n)).toHaveClass(/\bwin\b/);
  for (let n = 1; n <= 9; n++) await expect(cell(page, n)).toBeDisabled();
  await expect(score(page, 'X')).toHaveText('1');
  await shot(page, '02-x-wins');
});

test('O wins with a diagonal', async ({ page }) => {
  await play(page, 2, 1, 3, 5, 4, 9);
  await expect(status(page)).toHaveText('O wins!');
  for (const n of [1, 5, 9]) await expect(cell(page, n)).toHaveClass(/\bwin\b/);
  await expect(score(page, 'O')).toHaveText('1');
  await shot(page, '03-o-wins-diagonal');
});

test('a full board with no winner is a draw', async ({ page }) => {
  await play(page, 1, 2, 3, 5, 4, 6, 8, 7, 9);
  await expectBoard(page, 'XOXXOOOXX');
  await expect(status(page)).toHaveText("It's a draw!");
  await expect(score(page, 'Draws')).toHaveText('1');
  await shot(page, '04-draw');
});

test('new game alternates the first player and keeps the score', async ({ page }) => {
  await play(page, 1, 4, 2, 5, 3);
  await page.getByRole('button', { name: 'New game' }).click();
  await expect(status(page)).toHaveText("O's turn");
  await expectBoard(page, '.........');
  await expect(score(page, 'X')).toHaveText('1');
  await play(page, 5);
  await expect(cell(page, 5)).toHaveText('O');
  await shot(page, '05-second-game-o-first');
});

test.describe('dark mode', () => {
  test.use({ colorScheme: 'dark' });

  test('renders with the dark palette', async ({ page }) => {
    await play(page, 1, 4, 2, 5, 3);
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toBe('rgb(28, 25, 23)');
    await shot(page, '06-dark-mode');
  });
});

test.describe('phone screen', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('fits without horizontal scrolling', async ({ page }) => {
    await play(page, 5, 1);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
    await shot(page, '07-phone');
  });
});
