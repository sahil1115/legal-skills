/**
 * Writes the static top of the page into dist/index.html — part of
 * `npm run build`, straight after `vite build`.
 *
 * The app is rendered in the browser, so without this the page stays blank
 * until the whole bundle (every skill's prompt is in it) has downloaded,
 * compiled and run: about nine seconds on a mid-range phone over slow 4G.
 * With it, the top bar, hero and worked examples paint as soon as the HTML
 * and CSS arrive. See src/prerender.tsx.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';

const FILE = 'dist/index.html';
const MOUNT = '<div id="root"></div>';

const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
});
const { renderShell } = await server.ssrLoadModule('/src/prerender.tsx');
const shell = renderShell();
await server.close();

const html = await readFile(FILE, 'utf8');
if (html.split(MOUNT).length !== 2) {
  throw new Error(`${FILE} must contain exactly one empty ${MOUNT}. Run \`vite build\` first.`);
}
await writeFile(FILE, html.replace(MOUNT, `<div id="root">${shell}</div>`), 'utf8');

console.log(`Pre-rendered the page top into ${FILE} (${Math.round(shell.length / 1024)}KB of HTML)`);
