import { expect, test } from '@playwright/test';
import { MEDIA_DIR, cell, status } from './helpers.js';

// Records a short video for the PR media comment: a game against the hard
// computer, where you leave an opening and it wins.
// It is also a test: the computer must spot and take the win.
test('demo: lose to the hard computer, then start another game', async ({ browser }, testInfo) => {
  const size = { width: 640, height: 720 };
  const context = await browser.newContext({
    viewport: size,
    recordVideo: { dir: testInfo.outputPath('video'), size },
  });
  const page = await context.newPage();
  await page.goto('./');

  const pause = (ms = 500) => page.waitForTimeout(ms);
  await pause();
  await page.getByRole('radio', { name: 'Hard' }).check({ force: true });
  await pause();

  // You: 1, 2, 9. The computer takes the center, blocks 3, then wins 3-5-7.
  for (const n of [1, 2, 9]) {
    await cell(page, n).click(); // waits for the computer's move to finish
    await pause(250);
  }
  await expect(status(page)).toHaveText('Computer wins!');
  await pause(1500);

  // Game 2: the computer moves first.
  await page.getByRole('button', { name: 'New game' }).click();
  await expect(status(page)).toHaveText('Your turn');
  await pause(1000);

  const video = page.video();
  await context.close();
  await video.saveAs(`${MEDIA_DIR}/demo.webm`);
});
