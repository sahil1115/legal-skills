import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { skillCatalog } from './vite.skills.ts';

/** Where the live site is served. Forks should set VITE_SITE_URL. */
const DEFAULT_SITE_URL = 'https://sahil1115.github.io/legal-skills/';

/**
 * Link previews (Open Graph and X cards) need absolute URLs, which a relative
 * `base` cannot provide. This writes the site URL into index.html wherever the
 * `__SITE_URL__` token appears. `scripts/build-share-pages.mjs` reads it back
 * from the built page, so the value is set in one place.
 */
function siteUrl(url: string): Plugin {
  return {
    name: 'legal-skills:site-url',
    transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', url),
  };
}

/**
 * The app is a pure static bundle with no backend.
 *
 * `base` is relative by default so the build works when served from any path —
 * a GitHub Pages project site (/repo-name/), a subdirectory, or file://.
 * Override with VITE_BASE if you deploy somewhere that needs an absolute base.
 */
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const raw = env.VITE_SITE_URL?.trim() || DEFAULT_SITE_URL;
  const url = raw.endsWith('/') ? raw : `${raw}/`;

  return {
    base: process.env.VITE_BASE ?? './',
    plugins: [react(), siteUrl(url), skillCatalog()],
    build: {
      outDir: 'dist',
      sourcemap: false,
    },
  };
});
