import { expect } from '@playwright/test';

/**
 * Media written here is posted to the pull request by CI
 * (see .github/workflows/ci.yml). Screenshots appear in filename order,
 * so prefix names with a number, e.g. "02-x-wins".
 */
export const MEDIA_DIR = 'media';

export const cell = (page, n) => page.getByRole('button', { name: new RegExp(`^Cell ${n}\\b`) });

/** Play cells by number (1–9, left to right, top to bottom). */
export async function play(page, ...cells) {
  for (const n of cells) await cell(page, n).click();
}

export const status = (page) => page.locator('.status');

export const score = (page, label) =>
  page.locator('.scores span', { hasText: `${label}:` }).locator('strong');

/** Save a named screenshot for the PR media comment. */
export async function shot(page, name) {
  await page.screenshot({ path: `${MEDIA_DIR}/screenshots/${name}.png` });
}

export async function expectBoard(page, marks) {
  // marks: 9-character string of 'X', 'O' or '.' for empty.
  for (let i = 0; i < 9; i++) {
    await expect(cell(page, i + 1)).toHaveText(marks[i] === '.' ? '' : marks[i]);
  }
}
