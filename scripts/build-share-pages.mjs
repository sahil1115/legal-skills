/**
 * Writes one small share page per skill into the built site — runs as the last
 * step of `npm run build`.
 *
 *   dist/s/<skill-id>/index.html
 *
 * Skill deep links use the URL hash (`#<skill-id>`), and link-preview crawlers
 * (X, LinkedIn, Slack, Teams, WhatsApp, iMessage) never see the hash. So a shared
 * deep link always previews as the home page. A share page is a real path, so
 * its preview carries the skill's own name and description. A person who opens
 * it is sent straight on to the open skill in the app.
 *
 * The absolute site URL is read from the built `dist/index.html` (its og:url),
 * which vite.config.ts fills in from VITE_SITE_URL, so it is set in one place.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createServer } from 'vite';

const DIST = 'dist';
const OUT = join(DIST, 's');

const html = await readFile(join(DIST, 'index.html'), 'utf8');
const siteUrl = html.match(/<meta property="og:url" content="([^"]+)"/)?.[1];
if (!siteUrl || !/^https?:\/\//.test(siteUrl)) {
  throw new Error('dist/index.html has no absolute og:url. Run `vite build` first.');
}

const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
});
const { skills } = await server.ssrLoadModule('/src/data/skills/index.ts');
const { getJurisdiction } = await server.ssrLoadModule('/src/data/jurisdictions.ts');
await server.close();

const escape = (text) =>
  String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

function page(skill) {
  const where = getJurisdiction(skill.jurisdiction).name;
  const title = `${skill.name} (${where}) — Legal Skills`;
  const description = `${skill.description} A free, ready-to-run prompt: fill in your facts and run it in any AI tool.`;
  const url = `${siteUrl}s/${skill.id}/`;
  const app = `../../#${skill.id}`;

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escape(title)}</title>
    <meta name="description" content="${escape(description)}" />
    <link rel="canonical" href="${escape(url)}" />
    <link rel="icon" type="image/svg+xml" href="../../favicon.svg" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Legal Skills" />
    <meta property="og:url" content="${escape(url)}" />
    <meta property="og:title" content="${escape(`${skill.name} · ${where}`)}" />
    <meta property="og:description" content="${escape(description)}" />
    <meta property="og:image" content="${escape(`${siteUrl}og.png`)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="Legal Skills: describe your legal situation and get a ready-to-run prompt." />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image" content="${escape(`${siteUrl}og.png`)}" />
    <script>location.replace(${JSON.stringify(app).replaceAll('<', '\\u003c')});</script>
    <style>
      body { font: 16px/1.5 system-ui, sans-serif; max-width: 40rem; margin: 15vh auto; padding: 0 1.25rem; color: #1b1a17; background: #faf8f5; }
      a { color: #14584a; font-weight: 600; }
      @media (prefers-color-scheme: dark) { body { color: #ece9e2; background: #14130f; } a { color: #63b8a1; } }
    </style>
  </head>
  <body>
    <p>${escape(where)} · Legal Skills</p>
    <h1>${escape(skill.name)}</h1>
    <p>${escape(skill.description)}</p>
    <p><a href="${escape(app)}">Open this skill</a></p>
  </body>
</html>
`;
}

await rm(OUT, { recursive: true, force: true });
for (const skill of skills) {
  const dir = join(OUT, skill.id);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'index.html'), page(skill), 'utf8');
}

console.log(`Wrote ${skills.length} share pages to ${OUT}/ (${siteUrl}s/<id>/)`);
