# Tic Tac Toe

A simple two-player tic tac toe game built with React and Vite.

**Play it:** https://cesartheroman.github.io/tic-tac-toe/

- Players take turns clicking cells.
- The winning line is highlighted.
- The score is kept across rounds, and the first move alternates each game.

## Development

```sh
npm install
npm run dev      # start the dev server
npm run build    # production build into dist/
```

## Deployment

Every push to `main` builds the app and deploys it to GitHub Pages through
`.github/workflows/deploy.yml`. Pull requests run the build as a check.
