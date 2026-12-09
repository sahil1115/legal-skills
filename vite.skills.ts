import { resolve } from 'node:path';
import { runnerImport, type Plugin, type ViteDevServer } from 'vite';

/**
 * Splits the skill registry in two at build time.
 *
 * The registry is about 2.2MB of TypeScript, mostly prompt text, and it used
 * to be the bulk of the app's one JavaScript file, so a phone downloaded and
 * compiled every prompt before the page did anything. The registry stays the
 * single source of truth (`src/data/skills/`); this plugin derives two
 * modules from it:
 *
 * - `virtual:skills/catalog` — every skill minus its heavy fields, plus the
 *   full entries of the skills the worked examples show. Part of the main
 *   bundle: enough to render, browse and search the catalogue. Each summary
 *   also carries two facts derived from the heavy fields for the cards: the
 *   names of its outputs and how many details its form asks for.
 * - `virtual:skills/details` — the heavy fields for every skill, imported
 *   dynamically by `src/data/catalog.ts` so it becomes its own file and loads
 *   once the app is running.
 *
 * Both are emitted as `JSON.parse` of a string, which engines parse much
 * faster than the same data as object literals.
 */

const CATALOG = 'virtual:skills/catalog';
const DETAILS = 'virtual:skills/details';
const DETAIL_FIELDS = ['prompt', 'sources', 'inputs', 'outputs', 'example'] as const;

type Entry = Record<string, unknown> & { id: string };

interface Split {
  summaries: Entry[];
  details: Record<string, Entry>;
  featured: Record<string, Entry>;
}

async function load(root: string): Promise<Split> {
  const config = { root, configFile: false as const, logLevel: 'error' as const };
  const [{ module: registry }, { module: featured }, { module: fill }] = await Promise.all([
    runnerImport<{ skills: Entry[] }>(resolve(root, 'src/data/skills/index.ts'), config),
    runnerImport<{ WORKED_EXAMPLES: { id: string }[] }>(resolve(root, 'src/data/featured.ts'), config),
    runnerImport<{ promptFields: (prompt: string) => unknown[] }>(resolve(root, 'src/lib/fill.ts'), config),
  ]);

  const summaries: Entry[] = [];
  const details: Record<string, Entry> = {};
  for (const skill of registry.skills) {
    const summary: Entry = { ...skill };
    const detail: Record<string, unknown> = {};
    for (const field of DETAIL_FIELDS) {
      detail[field] = skill[field];
      delete summary[field];
    }
    // The same fields the skill's form shows (src/lib/fill.ts).
    summary.deliverables = (skill.outputs as { name: string }[]).map((o) => o.name);
    summary.fieldCount = fill.promptFields(skill.prompt as string).length;
    summaries.push(summary);
    details[skill.id] = detail as Entry;
  }

  const featuredDetails: Record<string, Entry> = {};
  for (const { id } of featured.WORKED_EXAMPLES) {
    if (details[id]) featuredDetails[id] = details[id];
  }
  return { summaries, details, featured: featuredDetails };
}

const json = (value: unknown) => `JSON.parse(${JSON.stringify(JSON.stringify(value))})`;

export function skillCatalog(): Plugin {
  let root = process.cwd();
  let split: Promise<Split> | null = null;
  const get = () => (split ??= load(root));

  function invalidate(server: ViteDevServer) {
    split = null;
    for (const env of Object.values(server.environments)) {
      for (const id of [`\0${CATALOG}`, `\0${DETAILS}`]) {
        const mod = env.moduleGraph.getModuleById(id);
        if (mod) env.moduleGraph.invalidateModule(mod);
      }
    }
    server.ws.send({ type: 'full-reload' });
  }

  return {
    name: 'legal-skills:skill-catalog',
    configResolved(config) {
      root = config.root;
    },
    resolveId(id) {
      return id === CATALOG || id === DETAILS ? `\0${id}` : undefined;
    },
    async load(id) {
      if (id === `\0${CATALOG}`) {
        const { summaries, featured } = await get();
        return `export const summaries = ${json(summaries)};\nexport const featuredDetails = ${json(featured)};\n`;
      }
      if (id === `\0${DETAILS}`) {
        const { details } = await get();
        return `export default ${json(details)};\n`;
      }
      return undefined;
    },
    // The registry is evaluated outside the module graph, so edits to it in
    // `npm run dev` would otherwise go unseen until a restart.
    configureServer(server) {
      const data = resolve(root, 'src/data');
      server.watcher.on('change', (file) => {
        if (resolve(file).startsWith(data)) invalidate(server);
      });
    },
  };
}
