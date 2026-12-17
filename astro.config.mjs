// @ts-check
import { defineConfig } from 'astro/config';

// Static output: `astro build` writes plain HTML, CSS and JS to dist/.
// No adapter, because nothing here renders on demand.
export default defineConfig({
  // Served from a GitHub Pages project path: https://mahdy0000.github.io/pixel-site/
  site: 'https://mahdy0000.github.io',
  base: '/pixel-site/',
  output: 'static',
  build: { inlineStylesheets: 'always' },
  compressHTML: true,
  devToolbar: { enabled: false },
});
