/**
 * Generates distributable skill packs — `npm run packs`.
 *
 * Emits, into `dist-packs/`:
 *   skills/<id>/SKILL.md   Agent Skills-compatible package, one directory each
 *   skills/<id>/skill.json Machine-readable export
 *   index.json             The whole catalogue, for programmatic consumers
 *   LEGAL-SAFETY.md        The shared rules, for auditing in one place
 *   README.md              What is here and how to use it
 *
 * This is the same registry and the same transforms the web app uses — see
 * `packEntries` in `src/lib/export.ts`, which also builds the catalogue's
 * downloadable packs. Nothing here is browser-specific, so a package can be
 * produced in CI and attached to a release without the app being involved.
 */
import { mkdir, writeFile, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { createServer } from 'vite';

const OUT = 'dist-packs';

const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
});

const { skills } = await server.ssrLoadModule('/src/data/skills/index.ts');
const { packEntries } = await server.ssrLoadModule('/src/lib/export.ts');

// The same files, in the same layout, as the catalogue's "Download as skill
// pack", here for every skill.
const siteUrl = process.env.VITE_SITE_URL?.trim() || 'https://sahil1115.github.io/legal-skills/';
const entries = packEntries(skills, {
  title: 'every skill',
  generated: new Date().toISOString().slice(0, 10),
  siteUrl,
});

await rm(OUT, { recursive: true, force: true });
for (const { path, text } of entries) {
  const file = join(OUT, ...path.split('/'));
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, text, 'utf8');
}

console.log(`Wrote ${skills.length} skill packs to ${OUT}/`);
await server.close();
