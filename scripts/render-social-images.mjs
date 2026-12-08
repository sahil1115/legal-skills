/**
 * Renders the social images into `public/` — `npm run social-images`.
 *
 *   scripts/social/og-card.html     -> public/og.png              (1200x630)
 *   scripts/social/touch-icon.html  -> public/apple-touch-icon.png (180x180)
 *
 * A maintainer tool, not part of the build: the PNGs are committed, so CI and
 * deploys need no browser. Uses a locally installed Chrome or Edge in headless
 * mode; set CHROME_PATH if it is not found.
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);

const chrome = CANDIDATES.find((p) => existsSync(p));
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
