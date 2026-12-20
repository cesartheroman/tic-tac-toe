# Tic Tac Toe

React + Vite app deployed to GitHub Pages by `.github/workflows/ci.yml`.

## Tests

- `npm test`: Vitest unit and component tests (`src/*.test.js(x)`).
- `npm run test:e2e`: Playwright tests against the production build (`e2e/`).
- Run both before opening a PR. Every behavior change needs a test.

## Pull requests

- Fill in the PR template, especially **Expected outcome**.
- For any visible change, add or update a `shot(page, 'NN-name')` call in an e2e test,
  so the change shows up in the CI preview comment.
- After pushing, wait for the CI **Preview** comment. Check that its screenshots and
  demo GIF match the expected outcome before handing the PR back.
- Don't add `media/`, `test-results/` or `playwright-report/` to git. CI publishes media to the `pr-media` branch.
