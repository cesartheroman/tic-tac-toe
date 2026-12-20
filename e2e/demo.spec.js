import { expect, test } from '@playwright/test';
import { MEDIA_DIR, cell, status } from './helpers.js';

// Records a short video of a full game for the PR media comment.
// It is also a test: the game must play through to a win and a reset.
test('demo: play a game to a win, then start another', async ({ browser }, testInfo) => {
  const size = { width: 640, height: 640 };
  const context = await browser.newContext({
    viewport: size,
    recordVideo: { dir: testInfo.outputPath('video'), size },
  });
  const page = await context.newPage();
  await page.goto('./');

  const pause = () => page.waitForTimeout(450);
  await pause();
  // X: 5, 1, 9 (diagonal). O: 2, 3.
  for (const n of [5, 2, 1, 3, 9]) {
    await cell(page, n).click();
    await pause();
  }
  await expect(status(page)).toHaveText('X wins!');
  await page.waitForTimeout(1200);

  await page.getByRole('button', { name: 'New game' }).click();
  await expect(status(page)).toHaveText("O's turn");
  await pause();
  await cell(page, 5).click();
  await page.waitForTimeout(900);

  const video = page.video();
  await context.close();
  await video.saveAs(`${MEDIA_DIR}/demo.webm`);
});
