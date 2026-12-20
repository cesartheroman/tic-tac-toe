import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Served from https://<user>.github.io/tic-tac-toe/ on GitHub Pages.
export default defineConfig({
  plugins: [react()],
  base: '/tic-tac-toe/',
});
