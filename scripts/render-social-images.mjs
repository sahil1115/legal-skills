/**
 * Renders the social images into `public/` — `npm run social-images`.
 *
 *   scripts/social/og-card.html     -> public/og.png              (1200x630)
 *   scripts/social/touch-icon.html  -> public/apple-touch-icon.png (180x180)
 *
 * A maintainer tool, not part of the build: these PNGs are committed. (The
 * per-page cards are rendered at build time instead: scripts/page-cards.mjs.)
 * Uses a locally installed Chrome or Edge in headless mode; set CHROME_PATH
 * if it is not found.
 */
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { findBrowser } from './page-cards.mjs';

const chrome = findBrowser();
if (!chrome) {
  console.error('No Chrome or Edge found. Set CHROME_PATH to a Chromium-based browser.');
  process.exit(1);
}

const jobs = [
  ['scripts/social/og-card.html', 'public/og.png', '1200,630'],
  ['scripts/social/touch-icon.html', 'public/apple-touch-icon.png', '180,180'],
];

for (const [source, out, size] of jobs) {
  execFileSync(chrome, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    `--window-size=${size}`,
    `--screenshot=${resolve(out)}`,
    pathToFileURL(resolve(source)).href,
  ], { stdio: 'ignore' });
  console.log(`Wrote ${out}`);
}
