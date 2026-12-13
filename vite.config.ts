import { defineConfig } from 'vite';
import { renderBody, structuredData } from './src/render';

// Renders the whole page to static HTML at build (and dev) time, so the site is readable
// and indexable before any JavaScript runs. src/main.ts then adds the interactivity.
export default defineConfig({
  base: './',
  plugins: [
    {
      name: 'prerender',
      transformIndexHtml: {
        order: 'pre',
        handler: (html) => html.replace('<!--app-->', renderBody()).replace('<!--ld-->', structuredData()),
      },
    },
  ],
  build: { target: 'es2020', assetsInlineLimit: 0 },
});
