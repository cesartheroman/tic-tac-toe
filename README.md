# Tic Tac Toe

A simple two-player tic tac toe game built with React and Vite.

**Play it:** https://cesartheroman.github.io/tic-tac-toe/

- Play against the computer (the default) or a friend on the same device.
- The computer has three levels: **Easy** plays randomly, **Medium** takes
  wins and blocks yours, and **Hard** plays perfectly and can't be beaten.
- Players take turns clicking cells.
- The winning line is highlighted.
- The score is kept across rounds, and the first move alternates each game.

## Development

```sh
npm install
npm run dev      # start the dev server
npm run build    # production build into dist/
```

## Testing

```sh
npm test             # unit and component tests (Vitest + Testing Library)
npm run test:watch   # same, re-running on change
npx playwright install chromium   # once, before the first e2e run
npm run test:e2e     # end-to-end tests in a real browser (Playwright)
```

- `src/*.test.js(x)` covers win detection, the computer opponent (including a
  check that Hard never loses against any sequence of moves) and the `App` component.
- `e2e/game.spec.js` plays real games against the production build. It also
  saves a screenshot of each key state to `media/screenshots/`.
- `e2e/demo.spec.js` plays a full game and records it to `media/demo.webm`.

### Screenshots and demo video on pull requests

On every pull request, CI runs the tests and posts a **Preview** comment with
the demo (as a GIF) and every screenshot. Each new push updates that comment.
The images are stored on the `pr-media` branch.

When a change affects what players see, add a `shot(page, 'NN-name')` call to
an e2e test so the comment shows it. Screenshots appear in filename order.

## Deployment

`.github/workflows/ci.yml` runs the tests, then the build. Every push to `main`
deploys to GitHub Pages once both pass.
