/**
 * Link-preview images for the static pages: one 1200x630 image per skill, agent
 * and practice area, so a shared link previews as that page (its name, its
 * jurisdiction, what it hands back) rather than the site's generic og.png.
 *
 * Called by build-share-pages.mjs. Rendering needs a Chromium browser, driven
 * headless over the DevTools protocol, one browser for every card. When there
 * is none, or rendering fails, `renderCards` returns an empty set and the
 * pages fall back to og.png: a build never fails for want of a picture. Set
 * PAGE_CARDS=off to skip rendering on purpose.
 *
 * The cards use only local system fonts and inline SVG, so they render the
 * same with no network. CI runs on Ubuntu, where Chrome falls back to
 * Liberation Sans; the layout leaves room for that.
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const BROWSER_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/microsoft-edge',
].filter(Boolean);

export const findBrowser = () => BROWSER_CANDIDATES.find((p) => existsSync(p)) ?? null;

const escape = (text) =>
  String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const MARK = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M7 21h10M6 7l-3 7h6L6 7zM18 7l-3 7h6l-3-7z"/><path d="M3 14a3 3 0 0 0 6 0M15 14a3 3 0 0 0 6 0M5 7l7-2 7 2"/></svg>`;
const TICK = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#14584a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
const ARROW = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;

const STYLE = `
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 1200px; height: 630px; overflow: hidden; }
body {
  font-family: 'Inter', 'Segoe UI Variable Display', 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto,
    'Helvetica Neue', Arial, 'Liberation Sans', 'Noto Sans', sans-serif;
  background: #faf8f5;
  color: #1b1a17;
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 48px 64px 0;
}
body::before {
  content: '';
  position: absolute;
  right: -220px;
  top: -260px;
  width: 820px;
  height: 820px;
  border-radius: 50%;
  background: radial-gradient(circle, #d3e3dd 0%, rgba(211, 227, 221, 0) 68%);
}
.top, .main, .bar { position: relative; }
.top { display: flex; align-items: center; justify-content: space-between; height: 48px; }
.brand { display: flex; align-items: center; gap: 13px; font-size: 25px; font-weight: 650; letter-spacing: -0.01em; }
.mark { width: 44px; height: 44px; border-radius: 11px; background: #14584a; display: grid; place-items: center; }
.tags { display: flex; gap: 10px; }
.tag {
  display: flex; align-items: center; gap: 9px;
  height: 42px; padding: 0 17px;
  border-radius: 999px;
  background: #fff;
  border: 1.5px solid #e2dcd1;
  font-size: 19px; font-weight: 600; color: #2b2924;
  white-space: nowrap;
}
.flag { display: block; flex: none; border-radius: 50%; overflow: hidden; }
.flag svg { display: block; }
.tag--area { background: #e8f0ed; border-color: #e8f0ed; color: #0d3d33; }
.main { flex: 1; display: grid; grid-template-columns: 1fr 420px; gap: 52px; align-items: center; min-height: 0; padding: 8px 0 26px; }
.text { min-width: 0; }
.kicker { font-size: 18px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #14584a; }
h1 {
  margin-top: 16px;
  font-size: 70px;
  line-height: 1.04;
  font-weight: 750;
  letter-spacing: -0.03em;
  overflow-wrap: anywhere;
}
.lede {
  margin-top: 20px;
  font-size: 23px;
  line-height: 1.42;
  color: #4a463f;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
}
.panel {
  background: #fff;
  border: 1px solid #e6e1d8;
  border-radius: 22px;
  box-shadow: 0 22px 56px rgba(27, 26, 23, 0.12), 0 4px 14px rgba(27, 26, 23, 0.05);
  padding: 26px 28px 24px;
}
.panel h2 { font-size: 15px; font-weight: 700; letter-spacing: 0.09em; text-transform: uppercase; color: #6b665c; }
.panel ul { list-style: none; margin-top: 16px; display: grid; gap: 13px; }
.panel li { display: flex; gap: 12px; align-items: flex-start; font-size: 22px; line-height: 1.28; font-weight: 560; color: #1b1a17; }
.panel li svg { flex: none; margin-top: 3px; }
.panel li .item { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }
.panel .more { margin-top: 16px; padding-top: 14px; border-top: 1px solid #eee9e0; font-size: 17px; color: #4a463f; font-weight: 600; }
.steps li { align-items: center; }
.num {
  flex: none;
  width: 30px; height: 30px;
  border-radius: 50%;
  background: #e8f0ed;
  color: #0d3d33;
  display: grid; place-items: center;
  font-size: 16px; font-weight: 750;
}

.bar {
  margin: 0 -64px;
  height: 92px;
  padding: 0 64px;
  background: #14584a;
  color: #fff;
  display: flex; align-items: center; justify-content: space-between; gap: 24px;
}
.cta { display: flex; align-items: center; gap: 12px; font-size: 25px; font-weight: 680; letter-spacing: -0.01em; white-space: nowrap; }
.runs { font-size: 19px; font-weight: 560; color: #cfe6dd; white-space: nowrap; }
.runs b { color: #fff; font-weight: 650; }
`;

/**
 * Shrinks the heading until heading and lede fit the column, so a long skill
 * name never pushes the lede off the card. Runs before the load event.
 */
const FIT = `<script>
(function () {
  var h = document.querySelector('h1'), text = document.querySelector('.text'), main = document.querySelector('.main');
  var size = parseFloat(getComputedStyle(h).fontSize);
  var room = function () { return main.clientHeight - 34; };
  while (size > 40 && (text.scrollHeight > room() || h.offsetHeight > size * 1.04 * 3 + 2)) {
    size -= 2; h.style.fontSize = size + 'px';
  }
  var lede = document.querySelector('.lede');
  if (lede && text.scrollHeight > room()) lede.style.webkitLineClamp = '2';
  if (lede && text.scrollHeight > room()) lede.style.webkitLineClamp = '1';
})();
</script>`;

/**
 * One card's HTML.
 *
 * @param {object} card
 * @param {string} card.kicker   small uppercase line above the title
 * @param {string} card.title    the page's name
 * @param {string} card.lede     one or two sentences under it
 * @param {{html: string, label: string, area?: boolean}[]} card.tags  pills, top right
 * @param {string} card.panelTitle
 * @param {string[]} card.items  the panel's list
 * @param {boolean} [card.numbered]  number the list (agent stages)
 * @param {string} [card.more]   a line under the list
 * @param {string} card.cta      the call to action in the bottom bar
 */
export function cardHtml({ kicker, title, lede, tags, panelTitle, items, numbered = false, more = '', cta }) {
  const list = items
    .map(
      (item, i) =>
        `<li>${numbered ? `<span class="num">${i + 1}</span>` : TICK}<span class="item">${escape(item)}</span></li>`,
    )
    .join('');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><style>${STYLE}</style></head>
<body>
  <div class="top">
    <div class="brand"><span class="mark">${MARK}</span>Legal Skills</div>
    <div class="tags">${tags
      .map((t) => `<span class="tag${t.area ? ' tag--area' : ''}">${t.html ?? ''}${escape(t.label)}</span>`)
      .join('')}</div>
  </div>
  <div class="main">
    <div class="text">
      <p class="kicker">${escape(kicker)}</p>
      <h1>${escape(title)}</h1>
      ${lede ? `<p class="lede">${escape(lede)}</p>` : ''}
    </div>
    <div class="panel">
      <h2>${escape(panelTitle)}</h2>
      <ul${numbered ? ' class="steps"' : ''}>${list}</ul>
      ${more ? `<p class="more">${escape(more)}</p>` : ''}
    </div>
  </div>
  <div class="bar">
    <span class="cta">${escape(cta)} ${ARROW}</span>
    <span class="runs"><b>Free</b> · runs in Claude, ChatGPT, Gemini &amp; more</span>
  </div>
  ${FIT}
</body></html>`;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Renders each `{ html, out }` job to an image at `out` (`format` is png or
 * jpeg, as the DevTools protocol takes it). Returns the set of
 * `out` paths written; empty when there is no browser or rendering failed.
 */
export async function renderCards(jobs, { log = console.log, format = 'png', quality } = {}) {
  const done = new Set();
  if (!jobs.length) return done;
  if ((process.env.PAGE_CARDS ?? '').toLowerCase() === 'off') {
    log('Page cards: skipped (PAGE_CARDS=off); pages use og.png.');
    return done;
  }
  const browser = findBrowser();
  if (!browser) {
    log('Page cards: no Chrome or Edge found (set CHROME_PATH); pages use og.png.');
    return done;
  }

  const work = await mkdtemp(join(tmpdir(), 'legal-skills-cards-'));
  const profile = join(work, 'profile');
  const args = [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--disable-extensions',
    '--hide-scrollbars',
    '--force-color-profile=srgb',
    '--window-size=1200,630',
    'about:blank',
  ];
  // Ubuntu 23.10+ blocks the sandbox's user namespaces; these are our own pages.
  if (process.platform === 'linux') args.unshift('--no-sandbox');
  const child = spawn(browser, args, { stdio: 'ignore' });
  let ws;
  const started = Date.now();
  try {
    let port;
    for (let i = 0; i < 150 && !port; i++) {
      try {
        port = (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0].trim();
      } catch {
        await sleep(100);
      }
    }
    if (!port) throw new Error('the browser did not start');
    let target;
    for (let i = 0; i < 50 && !target; i++) {
      try {
        const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
        target = list.find((t) => t.type === 'page');
      } catch {
        /* not ready */
      }
      if (!target) await sleep(100);
    }
    if (!target) throw new Error('no page to draw in');

    ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.addEventListener('open', resolve, { once: true });
      ws.addEventListener('error', reject, { once: true });
    });
    let nextId = 0;
    const pending = new Map();
    const waiters = new Map();
    ws.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method && waiters.has(msg.method)) {
        const resolve = waiters.get(msg.method);
        waiters.delete(msg.method);
        resolve(msg.params);
      }
    });
    const send = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = ++nextId;
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });
    const once = (method, ms = 15000) =>
      Promise.race([
        new Promise((resolve) => waiters.set(method, resolve)),
        sleep(ms).then(() => {
          throw new Error(`timed out waiting for ${method}`);
        }),
      ]);

    await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });

    const pages = join(work, 'pages');
    await mkdir(pages, { recursive: true });
    let n = 0;
    for (const { html, out } of jobs) {
      const file = join(pages, `${n++}.html`);
      await writeFile(file, html, 'utf8');
      const loaded = once('Page.loadEventFired');
      await send('Page.navigate', { url: pathToFileURL(file).href });
      await loaded;
      const shot = await send('Page.captureScreenshot', {
        format,
        ...(quality ? { quality } : {}),
        clip: { x: 0, y: 0, width: 1200, height: 630, scale: 1 },
      });
      await mkdir(dirname(out), { recursive: true });
      await writeFile(out, Buffer.from(shot.data, 'base64'));
      done.add(out);
    }
    log(`Page cards: rendered ${done.size} in ${((Date.now() - started) / 1000).toFixed(1)}s.`);
  } catch (error) {
    log(`Page cards: rendering failed (${error.message}); pages use og.png.`);
    done.clear();
  } finally {
    try {
      ws?.close();
    } catch {
      /* already closed */
    }
    child.kill();
    await new Promise((resolve) => {
      if (child.exitCode !== null) resolve();
      else {
        child.once('exit', resolve);
        setTimeout(resolve, 3000);
      }
    });
    await rm(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {});
  }
  return done;
}
