import { defineConfig } from 'vite';

export default defineConfig({
  // Relative paths so the app also works in a subfolder
  // (e.g. GitHub Pages at https://<name>.github.io/Reminders/).
  base: './',
  build: {
    // The map library alone is ~1 MB – that is expected.
    chunkSizeWarningLimit: 1500,
    // Don't add Vite's extra code for old browsers. We don't need it, and
    // every piece of third-party code must be listed in the license file.
    modulePreload: { polyfill: false },
    // License notices: see scripts/licenses.mjs (generates public/third-party-licenses.txt).
  },
});
