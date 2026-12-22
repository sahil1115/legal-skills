/**
 * Writes a real, standalone page for every skill, an index of them all and a
 * sitemap into the built site. Runs as the last step of `npm run build`.
 *
 *   dist/s/<skill-id>/index.html   one page per skill
 *   dist/s/index.html              every skill, by jurisdiction and practice area
 *   dist/s/page.css, page.js       shared by those pages (fingerprinted)
 *   dist/areas/index.html          the practice areas
 *   dist/areas/<area>/index.html   one hub per practice area: situations, every
 *                                  skill by jurisdiction, and the agents
 *   dist/agents/index.html         the agents
 *   dist/agents/<slug>/index.html  one page per agent, which runs it like a skill page
 *   dist/og/<kind>/<slug>.jpg      a link-preview image per skill, agent and area
 *   dist/packs/legal-skills-<area>.zip  each practice area as an installable skill
 *                                  pack, and legal-skills-all.zip for every skill
 *                                  (scripts/page-cards.mjs; og.png without a browser)
 *   dist/404.html                  served by GitHub Pages for any missing address
 *   dist/sitemap.xml               the home page, the index, the hubs and every skill page
 *
 * Why: the app routes skills by URL hash, which neither search engines nor
 * link-preview crawlers see. These pages are plain HTML at real paths, so a
 * skill can be found by search, previews with its own name when shared, and
 * reads in full without loading the app: what it does, what you provide, what
 * you get back, an example, its sources and the complete prompt. It also runs
 * there: the composer at the top writes the visitor's situation into the
 * prompt and opens it in their AI tool. That script is src/skill-page/main.ts,
 * bundled here from the app's own prompt code.
 *
 * The absolute site URL is read from the built `dist/index.html` (its og:url),
 * which vite.config.ts fills in from VITE_SITE_URL, so it is set in one place.
 * Analytics, when VITE_GOATCOUNTER_CODE is set, follows the app's rules: the
 * path only, never a query string or anything typed.
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { build, createServer } from 'vite';
import { cardHtml, renderCards } from './page-cards.mjs';

const DIST = 'dist';
const OUT = join(DIST, 's');
const AREAS = join(DIST, 'areas');
const AGENTS = join(DIST, 'agents');
const PACKS = join(DIST, 'packs');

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
const { jurisdictions, getJurisdiction } = await server.ssrLoadModule('/src/data/jurisdictions.ts');
const { categories, getCategory } = await server.ssrLoadModule('/src/data/categories.ts');
const { composePrompt } = await server.ssrLoadModule('/src/data/safety.ts');
const { DEFAULT_DISCLAIMER } = await server.ssrLoadModule('/src/data/disclaimer.ts');
const { promptFields } = await server.ssrLoadModule('/src/lib/fill.ts');
const { AI_TOOLS } = await server.ssrLoadModule('/src/data/aiTools.ts');
const { ID_ALIASES } = await server.ssrLoadModule('/src/data/skills/aliases.ts');
const { INTENTS } = await server.ssrLoadModule('/src/data/intents.ts');
const { agents, composeAgentPrompt } = await server.ssrLoadModule('/src/data/agents.ts');
const { JurisdictionFlag } = await server.ssrLoadModule('/src/components/Flag.tsx');
const { packEntries } = await server.ssrLoadModule('/src/lib/export.ts');
const { zipBytes } = await server.ssrLoadModule('/src/lib/zip.ts');
await server.close();

const REPO_URL = process.env.VITE_REPO_URL?.trim() || 'https://github.com/sahil1115/legal-skills';
const GC_CODE = (process.env.VITE_GOATCOUNTER_CODE ?? '').trim();
const GC_ENDPOINT =
  (process.env.VITE_GOATCOUNTER_ENDPOINT ?? '').trim() ||
  (GC_CODE ? `https://${GC_CODE}.goatcounter.com/count` : '');

const byId = new Map(skills.map((s) => [s.id, s]));

// ------------------------------------------------------------ practice areas

/** "Estates & Trusts" -> "estates-and-trusts". */
const areaSlug = (c) =>
  c.name
    .toLowerCase()
    .replaceAll('&', 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Who each hub is for, and what it covers, in the words a visitor would use. */
const AREA_COPY = {
  contracts: {
    who: 'founders, in-house teams and anyone about to sign',
    intro: 'Review, redline and draft agreements: NDAs, supplier and customer terms, leases, licences and the clauses that decide who pays when it goes wrong.',
  },
  privacy: {
    who: 'privacy teams, product owners and anyone handling personal data',
    intro: 'Data protection under GDPR, CCPA and their neighbours: notices, impact assessments, transfers, breaches, cookies and requests from the people whose data you hold.',
  },
  employment: {
    who: 'employers, HR teams and employees',
    intro: 'Hiring, pay, classification, leave, discipline and dismissal: the skills that check a decision before it becomes a claim, and help an employee see where they stand.',
  },
  litigation: {
    who: 'litigators, in-house counsel and people facing a dispute',
    intro: 'From a demand letter to trial: early case assessment, pleadings, discovery, privilege, deadlines, settlement and appeals.',
  },
  regulatory: {
    who: 'regulated businesses and their advisers',
    intro: 'Licences, sector regulators and supervisory expectations: financial services, health, consumer protection, AI, product safety and more.',
  },
  compliance: {
    who: 'compliance officers and risk teams',
    intro: 'Design and test a programme: sanctions and AML screening, anti-bribery, whistleblowing, policies, training and board attestation.',
  },
  research: {
    who: 'lawyers, students and anyone researching the law',
    intro: 'Research memos, multi-jurisdiction surveys, case summaries and horizon scanning, with every claim tied to a source you can check.',
  },
  corporate: {
    who: 'founders, company secretaries and deal teams',
    intro: 'Entity set-up, governance, board papers, financing rounds, M&A due diligence and the filings that keep a company in good standing.',
  },
  tax: {
    who: 'taxpayers, finance teams and tax advisers',
    intro: 'Audits, appeals, penalties, collection, sales tax nexus and cross-border disputes: the controversy side of tax, step by step.',
  },
  health: {
    who: 'patients, families and anyone whose medical claim was denied',
    intro: 'Denied, delayed and disputed medical claims in plain language: what the letter means, your rights, the appeal and its deadlines, independent review, surprise bills, ombudsmen and public health cover, step by step.',
  },
  estates: {
    who: 'families, executors, trustees and estate planners',
    intro: 'Wills, trusts, powers of attorney, estate tax, probate and disputes over an inheritance, including estates that cross borders.',
  },
};

/**
 * One entry per practice area that has skills. Situations are the finder's
 * intents whose best skill is in the area; agents are those with a stage in it.
 */
const areas = categories
  .map((c) => {
    const list = skills.filter((s) => s.category === c.id);
    const situations = INTENTS.map((it) => ({
      label: it.label,
      skills: it.skills.map((id) => byId.get(id)).filter(Boolean),
    })).filter((it) => it.skills[0]?.category === c.id);
    const areaAgents = agents.filter((a) => a.steps.some((st) => byId.get(st.skillId)?.category === c.id));
    const places = jurisdictions
      .map((j) => ({ j, list: list.filter((s) => s.jurisdiction === j.id) }))
      .filter((p) => p.list.length);
    return { c, slug: areaSlug(c), copy: AREA_COPY[c.id] ?? { who: 'everyone', intro: c.blurb }, list, situations, agents: areaAgents, places };
  })
  .filter((a) => a.list.length);
const areaById = new Map(areas.map((a) => [a.c.id, a]));

// ------------------------------------------------------------ skill packs

/**
 * Each practice area, and the whole catalogue, as a ZIP to install: the same
 * files, from the same `packEntries` and ZIP writer, as the app's "Download as
 * a skill pack" for that view, under the same names, so a pack is the same
 * whichever page it came from. Built once here, linked from the hubs.
 */
const packDate = new Date().toISOString().slice(0, 10);
await rm(PACKS, { recursive: true, force: true });
await mkdir(PACKS, { recursive: true });
async function writePack(name, title, list) {
  const bytes = await zipBytes(packEntries(list, { title, generated: packDate, siteUrl }));
  await writeFile(join(PACKS, `${name}.zip`), bytes);
  return { path: `packs/${name}.zip`, size: bytes.length, count: list.length };
}
for (const area of areas) area.pack = await writePack(`legal-skills-${area.slug}`, area.c.name, area.list);
const allPack = await writePack('legal-skills-all', 'every skill', skills);

/** "340 KB", "3.7 MB". */
const fileSize = (bytes) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

const DOWNLOAD_ICON = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7.5 10.5 12 15l4.5-4.5M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>`;

/**
 * Counts a pack download from a static page, where page.js is not loaded.
 * The path names the area from the registry; nothing typed is involved.
 */
function packClick(path, title) {
  if (!GC_ENDPOINT) return '';
  return ` onclick="${escape(`try{goatcounter.count({path:${JSON.stringify(path)},title:${JSON.stringify(title)},event:true})}catch(e){}`)}"`;
}
/** The hub for a practice area, from a page at `root`. */
const areaPath = (root, categoryId) => `${root}areas/${areaById.get(categoryId).slug}/`;
/** "agent-irs-dispute" -> "irs-dispute": the agent's address under agents/. */
const agentSlug = (agent) => agent.id.replace(/^agent-/, '');
/** An agent's page, from a page at `root`. */
const agentPath = (root, agent) => `${root}agents/${agentSlug(agent)}/`;
/** The practice areas an agent works in: those with a stage in them. */
const agentAreas = (agent) => areas.filter((a) => a.agents.includes(agent));
/** The agents that run each skill, for the skill's own page. */
const agentsBySkill = new Map();
for (const agent of agents) {
  for (const step of agent.steps) {
    const list = agentsBySkill.get(step.skillId) ?? [];
    if (!list.includes(agent)) list.push(agent);
    agentsBySkill.set(step.skillId, list);
  }
}

/** One chip per practice area, with its count; `current` is shown, not linked. */
const practiceAreaChips = (root, current) =>
  areas
    .map((a) =>
      a.c.id === current
        ? `<span class="chip chip--current" aria-current="page">${escape(a.c.name)} <small>${a.list.length}</small></span>`
        : `<a class="chip" href="${root}areas/${a.slug}/">${escape(a.c.name)} <small>${a.list.length}</small></a>`,
    )
    .join('\n          ');

const escape = (text) =>
  String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const AUTHORITY = {
  primary: 'Primary law',
  regulator: 'Regulator',
  guidance: 'Guidance',
  secondary: 'Secondary',
};
const AUTHORITY_ORDER = ['primary', 'regulator', 'guidance', 'secondary'];

const REVIEW = {
  unverified: [
    'Unverified',
    'Drafted against the sources listed, but not signed off by a lawyer qualified in this jurisdiction. Treat every legal proposition it produces as unconfirmed.',
  ],
  'community-reviewed': [
    'Community reviewed',
    'Checked by a contributor with relevant knowledge, but not by a qualified practitioner. Still verify before relying on it.',
  ],
  'practitioner-reviewed': [
    'Practitioner reviewed',
    'Checked by a lawyer qualified in this jurisdiction as at the review date. Law changes, so confirm currency before relying on it.',
  ],
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

// The app's scale mark, so the pages carry the same brand.
const MARK = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M7 21h10M6 7l-3 7h6L6 7zM18 7l-3 7h6l-3-7z"/><path d="M3 14a3 3 0 0 0 6 0M15 14a3 3 0 0 0 6 0M5 7l7-2 7 2"/></svg>`;
const LAUNCH_ICON = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>`;
const COPY_ICON = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>`;

// ------------------------------------------------------------ shared assets

const css = await readFile('scripts/skill-page.css', 'utf8');

/** One page script as a single self-contained file. */
async function bundle(entry) {
  const result = await build({
    configFile: false,
    logLevel: 'error',
    publicDir: false,
    build: { write: false, lib: { entry, formats: ['iife'], name: 'skillPage' } },
  });
  return [result].flat()[0].output.find((file) => file.type === 'chunk').code;
}
const js = await bundle('src/skill-page/main.ts');
const notFoundJs = await bundle('src/skill-page/not-found.ts');

const fingerprint = (text) => createHash('sha1').update(text).digest('hex').slice(0, 10);
const CSS_FILE = `page.css?v=${fingerprint(css)}`;
const JS_FILE = `page.js?v=${fingerprint(js)}`;
const NOT_FOUND_JS_FILE = `not-found.js?v=${fingerprint(notFoundJs)}`;

// ------------------------------------------------------------ page parts

/** Before first paint, as in index.html, so dark-mode visitors see no flash. */
const THEME = `<script>try{var t=localStorage.getItem('legal-skills:theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t}catch(e){}</script>`;

/** `path` is the JavaScript expression for the path to record. */
function analytics(path = 'location.pathname') {
  if (!GC_ENDPOINT) return '';
  return `
    <script>window.goatcounter={no_onload:true};</script>
    <script async src="https://gc.zgo.at/count.js" data-goatcounter="${escape(GC_ENDPOINT)}" onload="try{goatcounter.count({path:${path}})}catch(e){}"></script>`;
}

function head({ title, description, url, root, ogTitle, jsonLd, card }) {
  const image = cardUrl(card);
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light dark" />
    ${THEME}
    <meta name="theme-color" content="#faf8f5" media="(prefers-color-scheme: light)" />
    <meta name="theme-color" content="#14130f" media="(prefers-color-scheme: dark)" />
    <title>${escape(title)}</title>
    <meta name="description" content="${escape(description)}" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="${escape(url)}" />
    <link rel="icon" type="image/svg+xml" href="${root}favicon.svg" />
    <link rel="apple-touch-icon" href="${root}apple-touch-icon.png" />
    <link rel="stylesheet" href="${root}s/${CSS_FILE}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Legal Skills" />
    <meta property="og:url" content="${escape(url)}" />
    <meta property="og:title" content="${escape(ogTitle ?? title)}" />
    <meta property="og:description" content="${escape(description)}" />
    <meta property="og:image" content="${escape(image?.url ?? `${siteUrl}og.png`)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${escape(image?.alt ?? 'Legal Skills: describe your legal situation and get a ready-to-run prompt.')}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image" content="${escape(image?.url ?? `${siteUrl}og.png`)}" />
    <script type="application/ld+json">${JSON.stringify(jsonLd).replaceAll('<', '\\u003c')}</script>${analytics()}
  </head>`;
}

function topbar(root) {
  return `
    <header class="top">
      <div class="wrap top__in">
        <a class="brand" href="${root}"><span class="brand__mark">${MARK}</span>Legal Skills</a>
        <nav aria-label="Site">
          <a href="${root}areas/">Practice areas</a>
          <a href="${root}agents/">Agents</a>
          <a href="${root}s/" data-wide>All skills</a>
          <a href="${root}" data-wide>Find a skill</a>
          <a href="${escape(REPO_URL)}" rel="noopener">GitHub</a>
        </nav>
      </div>
    </header>`;
}

function footer(root) {
  return `
    <footer class="foot">
      <div class="wrap foot__in">
        <p><strong>Legal Skills is not a law firm and does not give legal advice.</strong> Every skill produces AI-assisted research and drafting support that a qualified lawyer in the relevant jurisdiction must review before anyone relies on it. Free and open source under the MIT licence.</p>
        <nav aria-label="Footer">
          <a href="${root}">Home</a>
          <a href="${root}areas/">Practice areas</a>
          <a href="${root}agents/">Agents</a>
          <a href="${root}s/">All skills</a>
          <a href="${escape(REPO_URL)}/blob/main/CONTRIBUTING.md" rel="noopener">Contribute a skill</a>
          <a href="${escape(REPO_URL)}/issues" rel="noopener">Report an issue</a>
        </nav>
      </div>
    </footer>`;
}

/** A link to a skill page. The index omits the meta line its headings already give. */
function card(skill, root, { meta = true } = {}) {
  const j = getJurisdiction(skill.jurisdiction);
  return `<a class="card" href="${root}s/${skill.id}/">${
    meta
      ? `
            <span class="card__meta"><i class="dot" style="--c:${escape(j.color)}"></i>${escape(j.short)} · ${escape(getCategory(skill.category).name)}</span>`
      : ''
  }
            <span class="card__name">${escape(skill.name)}</span>
            <span class="card__desc">${escape(skill.description)}</span>
          </a>`;
}

/** The composed prompt, with each <placeholder> marked as a slot to fill. */
function promptHtml(text) {
  return escape(text).replace(/&lt;([^\n]{1,220}?)&gt;/g, '<span class="slot">&lt;$1&gt;</span>');
}

/**
 * The run panel shared by skill and agent pages: a description box, the
 * prompt's own fields for anyone who wants to add more, anything extra (an
 * agent's checkpoint switch), and one button per AI tool.
 */
function composerHtml({ title, describe, placeholder, example, fields, inputs, summary, extra = '' }) {
  const help = new Map(inputs.map((i) => [i.name.toLowerCase(), i.description]));
  return `<section class="run" id="run" aria-labelledby="run-title">
          <div class="run__head">
            <h2 id="run-title">${escape(title)}</h2>
            <button type="button" class="link" data-example="${escape(example)}">Try an example</button>
            <button type="button" class="link" data-clear hidden>Clear</button>
          </div>
          <label class="sr-only" for="situation">${escape(describe)}</label>
          <textarea id="situation" class="run__box" rows="4" autocomplete="off" placeholder="${escape(placeholder)}"></textarea>
${
  fields.length
    ? `          <details class="run__more">
            <summary>${escape(summary)} <span data-progress>0 of ${fields.length}</span></summary>
            <div class="run__fields">
${fields
  .map((f, i) => {
    const text = help.get(f.name.toLowerCase());
    return `              <div>
                <label for="f${i}">${escape(f.name)}${f.optional ? '<span class="defs__opt">optional</span>' : ''}</label>
${text ? `                <p id="h${i}">${escape(text)}</p>\n` : ''}                <textarea id="f${i}" class="run__box" rows="1" autocomplete="off" data-key="${escape(f.key)}" placeholder="${escape(f.hint)}"${text ? ` aria-describedby="h${i}"` : ''}></textarea>
              </div>`;
  })
  .join('\n')}
            </div>
          </details>
`
    : ''
}${extra}          <p class="run__label" id="run-tools">Copy your prompt and open it in</p>
          <div class="tools" role="group" aria-labelledby="run-tools">
${AI_TOOLS.map(
  (tool) =>
    `            <a class="tool" href="${escape(tool.url)}" target="_blank" rel="noopener noreferrer" data-tool="${tool.id}">${escape(tool.name)}${LAUNCH_ICON}</a>`,
).join('\n')}
          </div>
          <div class="run__foot">
            <p id="run-status" role="status" aria-live="polite">Free, no sign-up. What you type stays on this page.</p>
            <button type="button" class="btn btn--secondary btn--small" data-copy>${COPY_ICON}<span data-label>Just copy</span></button>
          </div>
        </section>`;
}

/**
 * The composer for a skill. Each tool link is its plain new-chat page; the
 * prompt travels by clipboard only.
 */
function composer(skill) {
  return composerHtml({
    title: 'Run it on your situation',
    describe: 'Describe your situation',
    placeholder: 'Describe it in your own words: who is involved, what happened, dates and amounts.',
    example: skill.example.scenario,
    fields: promptFields(skill.prompt),
    inputs: skill.inputs,
    summary: 'Add details for a sharper answer',
  });
}

// ------------------------------------------------------------ skill page

function skillPage(skill) {
  const root = '../../';
  const j = getJurisdiction(skill.jurisdiction);
  const c = getCategory(skill.category);
  const url = `${siteUrl}s/${skill.id}/`;
  const app = `${root}#${skill.id}`;
  const prompt = composePrompt(skill);
  const [reviewLabel, reviewText] = REVIEW[skill.reviewStatus] ?? REVIEW.unverified;
  const area = areaPath(root, c.id);
  const hub = areaById.get(c.id);
  const usedBy = agentsBySkill.get(skill.id) ?? [];

  const related = (skill.relatedSkills ?? []).map((id) => byId.get(id)).filter(Boolean);
  const shown = new Set([skill.id, ...related.map((s) => s.id)]);
  const more = skills
    .filter((s) => s.jurisdiction === skill.jurisdiction && s.category === skill.category && !shown.has(s.id))
    .slice(0, 6);

  const sources = [...skill.sources].sort(
    (a, b) => AUTHORITY_ORDER.indexOf(a.authority) - AUTHORITY_ORDER.indexOf(b.authority),
  );

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': url,
        url,
        name: `${skill.name} (${j.name})`,
        description: skill.description,
        inLanguage: 'en',
        dateModified: skill.lastReviewed,
        isPartOf: { '@type': 'WebSite', name: 'Legal Skills', url: siteUrl },
        about: [j.name, c.name],
        keywords: skill.tags.join(', '),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Legal Skills', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Practice areas', item: `${siteUrl}areas/` },
          { '@type': 'ListItem', position: 3, name: c.name, item: areaPath(siteUrl, c.id) },
          { '@type': 'ListItem', position: 4, name: skill.name, item: url },
        ],
      },
    ],
  };

  return `${head({
    title: `${skill.name} — free ${j.name} legal AI prompt | Legal Skills`,
    ogTitle: `${skill.name} · ${j.name}`,
    card: `s/${skill.id}`,
    description: `${skill.description} A free, ready-to-run prompt: fill in your facts and run it in any AI tool.`,
    url,
    root,
    jsonLd,
  })}
  <body data-skill="${escape(skill.id)}" data-label="${escape(`${skill.name} (${skill.jurisdiction} / ${skill.category})`)}">${topbar(root)}
    <main class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb">
        <a href="${root}">Legal Skills</a><span aria-hidden="true">/</span>
        <a href="${root}areas/">Practice areas</a><span aria-hidden="true">/</span>
        <a href="${area}">${escape(c.name)}</a><span aria-hidden="true">/</span>
        <a href="${area}#j-${j.id}">${escape(j.name)}</a>
      </nav>

      <div class="hero">
        <div class="hero__intro">
          <div class="chips">
            <a class="chip" href="${root}s/#j-${j.id}"><i class="dot" style="--c:${escape(j.color)}"></i>${escape(j.name)}</a>
            <a class="chip" href="${area}">${escape(c.name)}</a>
            <span class="chip chip--accent">Free AI prompt</span>
          </div>
          <h1>${escape(skill.name)}</h1>
          <p class="lede">${escape(skill.description)}</p>
        </div>
        ${composer(skill)}
        <div class="hero__facts">
          <div class="gets">
            <p class="gets__title">What the answer gives you</p>
            <ul>
${skill.outputs.map((o) => `              <li>${escape(o.name)}</li>`).join('\n')}
            </ul>
          </div>
          <dl class="facts">
            <div><dt>Review status</dt><dd>${escape(reviewLabel)}</dd></div>
            <div><dt>Last reviewed</dt><dd><time datetime="${escape(skill.lastReviewed)}">${formatDate(skill.lastReviewed)}</time></dd></div>
            <div><dt>Sources</dt><dd>${skill.sources.length}</dd></div>
          </dl>
        </div>
      </div>

      <div class="grid">
        <div class="main">
          <section class="section">
            <h2>What this skill does</h2>
            <p class="text">${escape(skill.whatItDoes)}</p>
          </section>
          <section class="section">
            <h2>When to use it</h2>
            <p class="text">${escape(skill.whenToUse)}</p>
          </section>
          <section class="section">
            <h2>What you provide</h2>
            <ul class="defs">
${skill.inputs
  .map(
    (input, i) => `              <li><span class="defs__mark">${i + 1}</span><strong>${escape(input.name)}${input.required ? '' : '<span class="defs__opt">optional</span>'}</strong><p>${escape(input.description)}</p></li>`,
  )
  .join('\n')}
            </ul>
          </section>
          <section class="section">
            <h2>What you get back</h2>
            <ul class="defs">
${skill.outputs
  .map(
    (output) => `              <li><span class="defs__mark" aria-hidden="true">✓</span><strong>${escape(output.name)}</strong><p>${escape(output.description)}</p></li>`,
  )
  .join('\n')}
            </ul>
          </section>
          <section class="section">
            <h2>Example</h2>
            <div class="example">
              <div><h3>Scenario</h3><p>${escape(skill.example.scenario)}</p></div>
              <div><h3>What you get back</h3><p>${escape(skill.example.result)}</p></div>
            </div>
          </section>
          <section class="section">
            <h2>Sources it was drafted against</h2>
            <ol class="sources">
${sources
  .map(
    (src) => `              <li><span class="tier tier--${escape(src.authority)}">${escape(AUTHORITY[src.authority] ?? src.authority)}</span><cite>${escape(src.citation)}</cite>${src.publisher ? `<small>${escape(src.publisher)}</small>` : ''}${src.note ? `<small>${escape(src.note)}</small>` : ''}${src.url ? `<small><a href="${escape(src.url)}" rel="noopener">${escape(new URL(src.url).hostname)}</a></small>` : ''}</li>`,
  )
  .join('\n')}
            </ol>
          </section>
          <section class="section">
            <div class="notice">
              <p><strong>${escape(reviewLabel)}.</strong> ${escape(reviewText)}</p>
              <p><strong>Not legal advice.</strong> ${escape(skill.disclaimer ?? DEFAULT_DISCLAIMER)}</p>
            </div>
          </section>
        </div>

        <aside class="side" aria-label="The prompt">
          <div class="prompt">
            <div class="prompt__head">
              <span class="prompt__title"><span data-prompt-title>The prompt</span><span class="prompt__sub">Includes the shared legal-safety rules. Works with any AI tool.</span></span>
              <button type="button" class="btn btn--secondary btn--small" data-copy>${COPY_ICON}<span data-label>Copy</span></button>
            </div>
            <pre id="prompt">${promptHtml(prompt.trimEnd())}</pre>
            <div class="prompt__foot">
              <a class="btn btn--primary" href="#run" data-to-run>Run it on your situation <span aria-hidden="true">↑</span></a>
              <a class="prompt__app" href="${escape(app)}" data-open-app>Open in the app to share it or download SKILL.md</a>
            </div>
          </div>
        </aside>
      </div>
${
  related.length
    ? `
      <section class="more">
        <h2>Related skills</h2>
        <div class="cards">
          ${related.map((s) => card(s, root)).join('\n          ')}
        </div>
      </section>`
    : ''
}${
  more.length
    ? `
      <section class="more">
        <h2>More ${escape(c.name)} skills for ${escape(j.name)}</h2>
        <div class="cards">
          ${more.map((s) => card(s, root)).join('\n          ')}
        </div>
      </section>`
    : ''
}
${usedBy
  .map((agent) => {
    const at = agent.steps.findIndex((st) => st.skillId === skill.id) + 1;
    return `
      <section class="more more--area">
        <a class="area-link area-link--agent" href="${agentPath(root, agent)}">
          <span class="area-link__kicker">Run the whole matter · stage ${at} of ${agent.steps.length}</span>
          <span class="area-link__name">${escape(agent.name)}</span>
          <span class="area-link__desc">${escape(agent.description)}</span>
          <span class="area-link__go" aria-hidden="true">→</span>
        </a>
      </section>`;
  })
  .join('')}
      <section class="more more--area">
        <a class="area-link" href="${area}">
          <span class="area-link__kicker">Practice area</span>
          <span class="area-link__name">All ${hub.list.length} ${escape(c.name)} skills</span>
          <span class="area-link__desc">${hub.situations.length ? `${hub.situations.length} situations mapped to the right skill, ` : ''}${hub.places.length} ${hub.places.length === 1 ? 'jurisdiction' : 'jurisdictions'}${hub.agents.length ? `, ${hub.agents.length} ${hub.agents.length === 1 ? 'agent' : 'agents'}` : ''}.</span>
          <span class="area-link__go" aria-hidden="true">→</span>
        </a>
      </section>
    </main>${footer(root)}
    <div class="run-bar" data-run-bar hidden><a class="btn btn--primary" href="#run" data-to-run>Run it on your situation <span aria-hidden="true">↑</span></a></div>
    <script src="${root}s/${JS_FILE}" defer></script>
  </body>
</html>
`;
}

// ------------------------------------------------------------ index page

function indexPage() {
  const root = '../';
  const url = `${siteUrl}s/`;
  const groups = jurisdictions
    .map((j) => ({
      j,
      areas: categories
        .map((c) => ({ c, list: skills.filter((s) => s.jurisdiction === j.id && s.category === c.id) }))
        .filter((a) => a.list.length),
    }))
    .filter((g) => g.areas.length);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': url,
    url,
    name: 'All legal AI skills',
    description: `${skills.length} free, open-source legal AI prompts, by jurisdiction and practice area.`,
    isPartOf: { '@type': 'WebSite', name: 'Legal Skills', url: siteUrl },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: skills.length,
      itemListElement: skills.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: `${siteUrl}s/${s.id}/`, name: s.name })),
    },
  };

  return `${head({
    title: `All ${skills.length} legal AI skills by jurisdiction — Legal Skills`,
    description: `Browse ${skills.length} free, open-source legal AI prompts for ${groups.length} jurisdictions: contracts, privacy, employment, disputes, regulatory, compliance, corporate, tax, estates and trusts, and health insurance claims.`,
    url,
    root,
    jsonLd,
  })}
  <body>${topbar(root)}
    <main class="wrap">
      <section class="index-hero">
        <h1>All ${skills.length} legal skills</h1>
        <p class="lede">Every skill in the catalogue, by jurisdiction and practice area. Each one is a free, ready-to-run prompt with its sources listed. Open one to read it in full or copy its prompt, or <a href="${root}">describe your situation</a> to find the right one.</p>
        <p class="jump__label">By practice area</p>
        <nav class="jump jump--tight" aria-label="Practice areas">
          ${practiceAreaChips(root)}
        </nav>
        <p class="jump__label">By jurisdiction</p>
        <nav class="jump" aria-label="Jurisdictions">
          ${groups
            .map(
              ({ j, areas }) =>
                `<a class="chip" href="#j-${j.id}"><i class="dot" style="--c:${escape(j.color)}"></i>${escape(j.name)} <small>${areas.reduce((n, a) => n + a.list.length, 0)}</small></a>`,
            )
            .join('\n          ')}
        </nav>
      </section>
${groups
  .map(
    ({ j, areas }) => `
      <section class="jurisdiction" id="j-${j.id}">
        <h2><i class="dot" style="--c:${escape(j.color)}"></i>${escape(j.name)} <small>${areas.reduce((n, a) => n + a.list.length, 0)} skills</small></h2>
        <p>${escape(j.blurb)}</p>
${areas
  .map(
    ({ c, list }) => `        <div class="area" id="j-${j.id}-${c.id}">
          <h3><a href="${areaPath(root, c.id)}">${escape(c.name)}</a><small>${list.length}</small></h3>
          <div class="cards">
            ${list.map((s) => card(s, root, { meta: false })).join('\n            ')}
          </div>
        </div>`,
  )
  .join('\n')}
      </section>`,
  )
  .join('')}
    </main>${footer(root)}
  </body>
</html>
`;
}

// ------------------------------------------------------------ practice area pages

/** A skill in a hub: where it applies, what it is, and what comes back. */
function hubCard(skill, root) {
  const j = getJurisdiction(skill.jurisdiction);
  const gets = skill.outputs.slice(0, 3).map((o) => o.name);
  return `<a class="card card--hub" href="${root}s/${skill.id}/">
              <span class="card__meta"><i class="dot" style="--c:${escape(j.color)}"></i>${escape(j.short)}</span>
              <span class="card__name">${escape(skill.name)}</span>
              <span class="card__desc">${escape(skill.description)}</span>
              <span class="card__gets"><b>You get</b> ${gets.map(escape).join(' · ')}${skill.outputs.length > 3 ? ` · +${skill.outputs.length - 3} more` : ''}</span>
            </a>`;
}

function areaPage(area) {
  const root = '../../';
  const { c, slug, copy, list, situations, places } = area;
  const url = `${siteUrl}areas/${slug}/`;
  const areaAgents = area.agents;
  const title = `${c.name}: ${list.length} free legal AI skills | Legal Skills`;
  const description = `${list.length} free, open-source legal AI skills for ${copy.who}. ${copy.intro} Each is a ready-to-run prompt with its sources listed.`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': url,
        url,
        name: `${c.name} legal AI skills`,
        description,
        inLanguage: 'en',
        isPartOf: { '@type': 'WebSite', name: 'Legal Skills', url: siteUrl },
        about: c.name,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: list.length,
          itemListElement: list.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: `${siteUrl}s/${s.id}/`, name: s.name })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Legal Skills', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Practice areas', item: `${siteUrl}areas/` },
          { '@type': 'ListItem', position: 3, name: c.name, item: url },
        ],
      },
    ],
  };

  return `${head({ title, ogTitle: `${c.name} · ${list.length} free legal AI skills`, description, url, root, jsonLd, card: `areas/${area.slug}` })}
  <body>${topbar(root)}
    <main class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb">
        <a href="${root}">Legal Skills</a><span aria-hidden="true">/</span>
        <a href="${root}areas/">Practice areas</a><span aria-hidden="true">/</span>
        <span aria-current="page">${escape(c.name)}</span>
      </nav>

      <section class="hub-hero">
        <p class="hub-hero__kicker">Practice area · for ${escape(copy.who)}</p>
        <h1>${escape(c.name)}</h1>
        <p class="lede">${escape(copy.intro)}</p>
        <dl class="hub-stats">
          <div><dt>Skills</dt><dd>${list.length}</dd></div>
          <div><dt>Jurisdictions</dt><dd>${places.length}</dd></div>
          ${situations.length ? `<div><dt>Situations mapped</dt><dd>${situations.length}</dd></div>` : ''}
          <div><dt>Cost</dt><dd>Free</dd></div>
        </dl>
        <div class="hub-hero__actions">
          <a class="btn btn--primary" href="${root}">Describe your situation <span aria-hidden="true">→</span></a>
          <a class="btn btn--secondary" href="${root}?area=${escape(c.id)}">Open these in the app</a>
          <a class="btn btn--secondary" href="${root}${area.pack.path}" download${packClick(`page-pack/${c.id}`, `Download pack from area page: ${c.name} (${list.length} skills)`)}>${DOWNLOAD_ICON}Download all ${list.length} as a skill pack</a>
        </div>
        <p class="hub-pack">ZIP, ${fileSize(area.pack.size)}: one Agent Skills folder per skill (<code>SKILL.md</code> and <code>skill.json</code>), the shared safety rules and a README on installing them in your AI tool.</p>
        <nav class="jump" aria-label="Jurisdictions">
          ${places.map(({ j, list: l }) => `<a class="chip" href="#j-${j.id}"><i class="dot" style="--c:${escape(j.color)}"></i>${escape(j.name)} <small>${l.length}</small></a>`).join('\n          ')}
        </nav>
      </section>
${
  situations.length
    ? `
      <section class="hub-section" aria-labelledby="situations">
        <div class="hub-section__head">
          <h2 id="situations">Start from the situation</h2>
          <p>The situations people describe most, each with the skills that handle it, best first. When you use the finder, the place you name decides which country’s version leads.</p>
        </div>
        <div class="situations">
${situations
  .map(
    (it) => `          <div class="situation">
            <h3>${escape(it.label)}</h3>
            <ol>
${it.skills
  .slice(0, 3)
  .map((s) => {
    const j = getJurisdiction(s.jurisdiction);
    return `              <li><a href="${root}s/${s.id}/"><i class="dot" style="--c:${escape(j.color)}"></i><span>${escape(s.name)}</span><small>${escape(j.short)}</small></a></li>`;
  })
  .join('\n')}
            </ol>
          </div>`,
  )
  .join('\n')}
        </div>
      </section>`
    : ''
}
${places
  .map(
    ({ j, list: l }) => `
      <section class="jurisdiction" id="j-${j.id}">
        <h2><i class="dot" style="--c:${escape(j.color)}"></i>${escape(j.name)} <small>${l.length} ${l.length === 1 ? 'skill' : 'skills'}</small></h2>
        <div class="cards cards--hub">
            ${l.map((s) => hubCard(s, root)).join('\n            ')}
        </div>
      </section>`,
  )
  .join('')}
${
  areaAgents.length
    ? `
      <section class="hub-section" aria-labelledby="agents">
        <div class="hub-section__head">
          <h2 id="agents">Hand over the whole matter</h2>
          <p>Agents chain several skills into one workflow, pausing after each stage for you to check it. Each has its own page: fill in your facts once and run it in the AI tool you use.</p>
        </div>
        <div class="agents">
${areaAgents
  .map(
    (a) => `          <div class="agent">
            <h3><a href="${agentPath(root, a)}">${escape(a.name)}</a></h3>
            <p>${escape(a.description)}</p>
            <ol>
${a.steps
  .map((st) => byId.get(st.skillId))
  .filter(Boolean)
  .map((s) => `              <li><a href="${root}s/${s.id}/">${escape(s.name)}</a></li>`)
  .join('\n')}
            </ol>
            <a class="agent__go" href="${agentPath(root, a)}">Run this agent <span aria-hidden="true">→</span></a>
          </div>`,
  )
  .join('\n')}
        </div>
      </section>`
    : ''
}
      <section class="hub-section">
        <div class="notice">
          <p><strong>How these skills work.</strong> Each one is a structured prompt you fill in and run in the AI tool you already use: free, no sign-up, and what you type stays in your browser. Every prompt forbids invented law, labels each claim and lists the sources it was drafted against.</p>
          <p><strong>Not legal advice.</strong> Skills are reviewed against their sources but most are not yet signed off by a qualified lawyer; each page shows its review status. Check the output before relying on it.</p>
        </div>
      </section>

      <section class="more">
        <h2>Other practice areas</h2>
        <nav class="lost__places" aria-label="Practice areas">
          ${practiceAreaChips(root, c.id)}
        </nav>
      </section>
    </main>${footer(root)}
  </body>
</html>
`;
}

function areasPage() {
  const root = '../';
  const url = `${siteUrl}areas/`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': url,
    url,
    name: 'Legal AI skills by practice area',
    description: `${skills.length} free legal AI skills in ${areas.length} practice areas.`,
    isPartOf: { '@type': 'WebSite', name: 'Legal Skills', url: siteUrl },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: areas.length,
      itemListElement: areas.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: `${siteUrl}areas/${a.slug}/`, name: a.c.name })),
    },
  };
  return `${head({
    title: `Legal AI skills by practice area: ${areas.length} areas, ${skills.length} free skills | Legal Skills`,
    description: `Free, open-source legal AI skills for ${areas.map((a) => a.c.name.toLowerCase()).join(', ')}. Pick your practice area to see the situations each skill handles.`,
    url,
    root,
    jsonLd,
  })}
  <body>${topbar(root)}
    <main class="wrap">
      <section class="index-hero">
        <h1>Practice areas</h1>
        <p class="lede">${skills.length} free legal skills across ${areas.length} practice areas. Pick yours to see the situations each skill handles, every skill by jurisdiction, and the agents that run a whole matter. Or <a href="${root}">describe your situation</a> and let the finder choose.</p>
        <p class="index-pack"><a href="${root}${allPack.path}" download${packClick('page-pack/all', `Download pack from areas page: every skill (${allPack.count} skills)`)}>${DOWNLOAD_ICON}Download all ${allPack.count} as one skill pack</a> <span>ZIP, ${fileSize(allPack.size)}, with a README on installing them. Each practice area has its own pack too.</span></p>
      </section>
      <div class="area-grid">
${areas
  .map(
    (a) => `        <a class="area-tile" href="${root}areas/${a.slug}/">
          <span class="area-tile__count">${a.list.length} skills</span>
          <span class="area-tile__name">${escape(a.c.name)}</span>
          <span class="area-tile__who">For ${escape(a.copy.who)}</span>
          <span class="area-tile__desc">${escape(a.copy.intro)}</span>
          ${a.situations.length ? `<span class="area-tile__eg">${a.situations.slice(0, 3).map((it) => escape(it.label)).join(' · ')}</span>` : ''}
          <span class="area-tile__places">${a.places.map(({ j }) => `<i class="dot" style="--c:${escape(j.color)}" title="${escape(j.name)}"></i>`).join('')}</span>
        </a>`,
  )
  .join('\n')}
      </div>
    </main>${footer(root)}
  </body>
</html>
`;
}

// ------------------------------------------------------------ agent pages

const CHECKPOINTS_HINT_ON =
  'The prompt stops after every stage and waits. Reply CONTINUE to move on, or correct it: your decisions carry into the next stage. Reply "run to the end" to stop pausing.';
const CHECKPOINTS_HINT_OFF =
  'The prompt runs every stage in one response and lists each assumption it made, for you to confirm.';

/** An agent with its stages' skills, as the page shows it. */
function agentStages(agent) {
  return agent.steps.map((step) => ({ step, skill: byId.get(step.skillId) }));
}

/** A link to an agent's page: what it does and the skills it chains, in order. */
function agentCard(agent, root) {
  return `<a class="card card--agent" href="${agentPath(root, agent)}">
            <span class="card__meta"><span class="card__badge">Agent</span>${agent.steps.length} stages</span>
            <span class="card__name">${escape(agent.name)}</span>
            <span class="card__desc">${escape(agent.description)}</span>
            <span class="card__gets"><b>Ends with</b> ${escape(agent.deliverable.name)}</span>
          </a>`;
}

function agentPage(agent) {
  const root = '../../';
  const url = `${siteUrl}agents/${agentSlug(agent)}/`;
  const stages = agentStages(agent);
  const lookup = (id) => byId.get(id);
  const prompt = composeAgentPrompt(agent, lookup, { checkpoints: true });
  const promptOff = composeAgentPrompt(agent, lookup, { checkpoints: false });
  const [reviewLabel, reviewText] = REVIEW[agent.reviewStatus] ?? REVIEW.unverified;
  const inAreas = agentAreas(agent);
  // Agents that share a practice area first, then the rest.
  const others = [
    ...agents.filter((a) => a !== agent && agentAreas(a).some((x) => inAreas.includes(x))),
    ...agents.filter((a) => a !== agent && !agentAreas(a).some((x) => inAreas.includes(x))),
  ].slice(0, 6);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': url,
        url,
        name: agent.name,
        description: agent.description,
        inLanguage: 'en',
        dateModified: agent.lastReviewed,
        isPartOf: { '@type': 'WebSite', name: 'Legal Skills', url: siteUrl },
        about: inAreas.map((a) => a.c.name),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Legal Skills', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Agents', item: `${siteUrl}agents/` },
          { '@type': 'ListItem', position: 3, name: agent.name, item: url },
        ],
      },
    ],
  };

  return `${head({
    title: `${agent.name}: a free AI legal workflow | Legal Skills`,
    ogTitle: `${agent.name} · ${agent.steps.length} stages, one prompt`,
    card: `agents/${agentSlug(agent)}`,
    description: `${agent.description} ${agent.steps.length} stages with a review pause after each, as one prompt for any AI tool. Free.`,
    url,
    root,
    jsonLd,
  })}
  <body data-skill="${escape(agent.id)}" data-kind="agent" data-label="${escape(agent.name)}">${topbar(root)}
    <main class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb">
        <a href="${root}">Legal Skills</a><span aria-hidden="true">/</span>
        <a href="${root}agents/">Agents</a><span aria-hidden="true">/</span>
        <span aria-current="page">${escape(agent.name)}</span>
      </nav>

      <div class="hero">
        <div class="hero__intro">
          <div class="chips">
            <span class="chip chip--accent">Agent · ${agent.steps.length} stages</span>
            ${inAreas.map((a) => `<a class="chip" href="${root}areas/${a.slug}/">${escape(a.c.name)}</a>`).join('\n            ')}
          </div>
          <h1>${escape(agent.name)}</h1>
          <p class="lede">${escape(agent.description)}</p>
        </div>
        ${composerHtml({
          title: 'Run it on your matter',
          describe: 'Describe your matter',
          placeholder: 'Describe the matter in your own words: who is involved, what happened, dates and amounts. Every stage works from it.',
          example: agent.example.scenario,
          fields: promptFields(prompt, 'AGENT INPUTS'),
          inputs: agent.inputs,
          summary: 'Add your facts once, for every stage',
          extra: `          <label class="switch">
            <input type="checkbox" class="switch__input" data-checkpoints checked />
            <span class="switch__track" aria-hidden="true"></span>
            <span class="switch__label">Pause for my review after each stage</span>
          </label>
          <p class="run__hint" data-checkpoints-hint data-on="${escape(CHECKPOINTS_HINT_ON)}" data-off="${escape(CHECKPOINTS_HINT_OFF)}">${escape(CHECKPOINTS_HINT_ON)}</p>
`,
        })}
        <div class="hero__facts">
          <div class="gets">
            <p class="gets__title">What you end with</p>
            <ul>
${agent.outputs.map((o) => `              <li>${escape(o.name)}</li>`).join('\n')}
            </ul>
          </div>
          <dl class="facts">
            <div><dt>Stages</dt><dd>${agent.steps.length}, each paused for review</dd></div>
            <div><dt>Review status</dt><dd>${escape(reviewLabel)}</dd></div>
            <div><dt>Last reviewed</dt><dd><time datetime="${escape(agent.lastReviewed)}">${formatDate(agent.lastReviewed)}</time></dd></div>
          </dl>
        </div>
      </div>

      <section class="stages-wrap" aria-labelledby="how-it-runs">
        <h2 id="how-it-runs">How it runs</h2>
        <ol class="stages">
${stages
  .map(({ step, skill }, i) => {
    const j = getJurisdiction(skill.jurisdiction);
    return `          <li class="stage">
            <span class="stage__num">${i + 1}</span>
            <div class="stage__body">
              <span class="stage__meta"><i class="dot" style="--c:${escape(j.color)}"></i>${escape(j.short)} · ${escape(getCategory(skill.category).name)}</span>
              <a class="stage__name" href="${root}s/${skill.id}/">${escape(skill.name)}</a>
              <p class="stage__purpose">${escape(step.purpose)}</p>
${step.gate ? `              <p class="stage__gate"><strong>Only if</strong> ${escape(step.gate)}</p>\n` : ''}              <p class="stage__review"><strong>Your review</strong> ${escape(step.review)}</p>
            </div>
          </li>`;
  })
  .join('\n')}
          <li class="stage stage--final">
            <span class="stage__num" aria-hidden="true">✓</span>
            <div class="stage__body">
              <span class="stage__meta">You end with</span>
              <span class="stage__name">${escape(agent.deliverable.name)}</span>
              <p class="stage__purpose">${escape(agent.deliverable.description)}.</p>
            </div>
          </li>
        </ol>
      </section>

      <div class="grid">
        <div class="main">
          <section class="section">
            <h2>What this agent does</h2>
            <p class="text">${escape(agent.whatItDoes)}</p>
          </section>
          <section class="section">
            <h2>When to use it</h2>
            <p class="text">${escape(agent.whenToUse)}</p>
          </section>
          <section class="section">
            <h2>What you provide, once</h2>
            <ul class="defs">
${agent.inputs
  .map(
    (input, i) => `              <li><span class="defs__mark">${i + 1}</span><strong>${escape(input.name)}${input.required ? '' : '<span class="defs__opt">optional</span>'}</strong><p>${escape(input.description)}</p></li>`,
  )
  .join('\n')}
            </ul>
          </section>
          <section class="section">
            <h2>What you get back</h2>
            <ul class="defs">
${agent.outputs
  .map(
    (output) => `              <li><span class="defs__mark" aria-hidden="true">✓</span><strong>${escape(output.name)}</strong><p>${escape(output.description)}</p></li>`,
  )
  .join('\n')}
            </ul>
          </section>
          <section class="section">
            <h2>Example</h2>
            <div class="example">
              <div><h3>Scenario</h3><p>${escape(agent.example.scenario)}</p></div>
              <div><h3>What you get back</h3><p>${escape(agent.example.result)}</p></div>
            </div>
          </section>
          <section class="section">
            <div class="notice">
              <p><strong>${escape(reviewLabel)}.</strong> ${escape(reviewText)} Each stage runs a skill with its own listed sources and review status.</p>
              <p><strong>Not legal advice.</strong> ${escape(DEFAULT_DISCLAIMER.replace(/^This skill\b/, 'This agent'))}</p>
            </div>
          </section>
        </div>

        <aside class="side" aria-label="The prompt">
          <div class="prompt">
            <div class="prompt__head">
              <span class="prompt__title"><span data-prompt-title>The prompt</span><span class="prompt__sub">Every stage’s skill prompt, the hand-offs between them and the shared legal-safety rules, as one prompt.</span></span>
              <button type="button" class="btn btn--secondary btn--small" data-copy>${COPY_ICON}<span data-label>Copy</span></button>
            </div>
            <pre id="prompt">${promptHtml(prompt.trimEnd())}</pre>
            <div class="prompt__foot">
              <a class="btn btn--primary" href="#run" data-to-run>Run it on your matter <span aria-hidden="true">↑</span></a>
              <a class="prompt__app" href="${root}?agent=${escape(agentSlug(agent))}" data-open-app>Open it in the app</a>
            </div>
          </div>
        </aside>
      </div>

      <section class="more">
        <h2>The skills it runs</h2>
        <div class="cards">
          ${stages.map(({ skill }) => card(skill, root)).join('\n          ')}
        </div>
      </section>

      <section class="more">
        <h2>Other agents</h2>
        <div class="cards">
          ${others.map((a) => agentCard(a, root)).join('\n          ')}
        </div>
      </section>
    </main>${footer(root)}
    <div class="run-bar" data-run-bar hidden><a class="btn btn--primary" href="#run" data-to-run>Run it on your matter <span aria-hidden="true">↑</span></a></div>
    <script type="application/json" id="prompt-alternate">${JSON.stringify(promptOff.trimEnd()).replaceAll('<', '\\u003c')}</script>
    <script src="${root}s/${JS_FILE}" defer></script>
  </body>
</html>
`;
}

function agentsIndexPage() {
  const root = '../';
  const url = `${siteUrl}agents/`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': url,
    url,
    name: 'Legal AI agents',
    description: `${agents.length} free legal AI workflows that chain skills into one prompt.`,
    isPartOf: { '@type': 'WebSite', name: 'Legal Skills', url: siteUrl },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: agents.length,
      itemListElement: agents.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: `${siteUrl}agents/${agentSlug(a)}/`, name: a.name })),
    },
  };
  return `${head({
    title: `${agents.length} free legal AI agents: whole workflows in one prompt | Legal Skills`,
    description: `Hand over a whole matter: ${agents.length} free legal workflows, from contract review and disputes to IRS notices and the AI Act. Each chains several skills into one prompt for any AI tool, pausing after every stage for your review.`,
    url,
    root,
    jsonLd,
  })}
  <body>${topbar(root)}
    <main class="wrap">
      <section class="index-hero">
        <h1>Hand over the whole matter</h1>
        <p class="lede">An agent runs several skills in order as one prompt. Fill in your facts once, paste it into the AI tool you already use, and it stops after each stage for you to check and correct before it goes on, then finishes with one document to act on. ${agents.length} agents, all free.</p>
      </section>
      <div class="area-grid">
${agents
  .map((a) => {
    const stages = agentStages(a);
    return `        <a class="area-tile area-tile--agent" href="${agentPath(root, a)}">
          <span class="area-tile__count">${a.steps.length} stages · ${agentAreas(a)
            .map((x) => escape(x.c.name))
            .join(' · ')}</span>
          <span class="area-tile__name">${escape(a.name)}</span>
          <span class="area-tile__desc">${escape(a.description)}</span>
          <ol class="area-tile__rail">
${stages.map(({ skill }) => `            <li>${escape(skill.name)}</li>`).join('\n')}
            <li class="area-tile__end">${escape(a.deliverable.name)}</li>
          </ol>
        </a>`;
  })
  .join('\n')}
      </div>
    </main>${footer(root)}
  </body>
</html>
`;
}

// ------------------------------------------------------------ 404 page

/**
 * GitHub Pages serves this for any address that doesn't exist, at any depth, so
 * its links start from the site's root rather than being relative. The address
 * is never sent to analytics: it could hold anything.
 */
function notFoundPage() {
  const root = new URL(siteUrl).pathname;
  const data = {
    root,
    aliases: ID_ALIASES,
    skills: skills.map((s) => {
      const j = getJurisdiction(s.jurisdiction);
      return { id: s.id, name: s.name, meta: `${j.short} · ${getCategory(s.category).name}`, color: j.color };
    }),
  };
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light dark" />
    ${THEME}
    <title>Page not found | Legal Skills</title>
    <meta name="robots" content="noindex" />
    <link rel="icon" type="image/svg+xml" href="${root}favicon.svg" />
    <link rel="stylesheet" href="${root}s/${CSS_FILE}" />${analytics("'not-found'")}
  </head>
  <body>${topbar(root)}
    <main class="wrap">
      <section class="lost">
        <p class="lost__code">404</p>
        <h1>This page isn’t here</h1>
        <p class="lede">The link may be mistyped or out of date. All ${skills.length} skills are still free to use: describe your situation to find the right one, or browse the full list.</p>
        <div class="lost__actions">
          <a class="btn btn--primary" href="${root}">Describe your situation <span aria-hidden="true">→</span></a>
          <a class="btn btn--secondary" href="${root}s/">Browse all skills</a>
        </div>
      </section>
      <section class="more" data-matches hidden>
        <h2>Were you looking for one of these?</h2>
        <div class="cards"></div>
      </section>
      <section class="more">
        <h2>Or hand over a whole matter</h2>
        <nav class="lost__places" aria-label="Agents">
          ${agents.map((a) => `<a class="chip" href="${agentPath(root, a)}">${escape(a.name)}</a>`).join('\n          ')}
        </nav>
      </section>
      <section class="more">
        <h2>Browse by practice area</h2>
        <nav class="lost__places" aria-label="Practice areas">
          ${practiceAreaChips(root)}
        </nav>
      </section>
      <section class="more">
        <h2>Browse by jurisdiction</h2>
        <nav class="lost__places" aria-label="Jurisdictions">
          ${jurisdictions
            .map((j) => [j, skills.filter((s) => s.jurisdiction === j.id).length])
            .filter(([, n]) => n > 0)
            .map(
              ([j, n]) =>
                `<a class="chip" href="${root}s/#j-${j.id}"><i class="dot" style="--c:${escape(j.color)}"></i>${escape(j.name)} <small>${n}</small></a>`,
            )
            .join('\n          ')}
        </nav>
      </section>
    </main>${footer(root)}
    <script type="application/json" id="not-found-data">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>
    <script src="${root}s/${NOT_FOUND_JS_FILE}" defer></script>
  </body>
</html>
`;
}

// ------------------------------------------------------------ sitemap

function sitemap() {
  const newest = skills.map((s) => s.lastReviewed).sort().at(-1);
  const urls = [
    [siteUrl, newest],
    [`${siteUrl}s/`, newest],
    [`${siteUrl}areas/`, newest],
    [`${siteUrl}agents/`, agents.map((a) => a.lastReviewed).sort().at(-1)],
    ...agents.map((a) => [agentPath(siteUrl, a), a.lastReviewed]),
    ...areas.map((a) => [areaPath(siteUrl, a.c.id), a.list.map((s) => s.lastReviewed).sort().at(-1)]),
    ...skills.map((s) => [`${siteUrl}s/${s.id}/`, s.lastReviewed]),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([loc, lastmod]) => `  <url><loc>${escape(loc)}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n')}
</urlset>
`;
}

// ------------------------------------------------------------ write

/*
 * Link-preview cards. Each skill, agent and practice-area page gets its own
 * og:image, so a shared link shows what that page is, not the generic
 * og.png. Rendered before the pages are written; a card that did not render
 * leaves its page on og.png. The ?v= hash changes with the card, so
 * platforms that cache images by URL pick up a new one.
 */
const CARDS = join(DIST, 'og');
const flagSvg = (id, size = 22) => renderToStaticMarkup(createElement(JurisdictionFlag, { id, size }));
const CARD_CTA = 'Describe your situation, get the prompt';
/** "+ 1 more output", "+ 3 more outputs"; `noun` is singular. */
const listMore = (total, shown, noun) =>
  total > shown ? `+ ${total - shown} more ${noun}${total - shown === 1 ? '' : 's'}` : '';

const cards = new Map();
function addCard(key, alt, spec) {
  const markup = cardHtml(spec);
  cards.set(key, { alt, html: markup, out: join(CARDS, `${key}.jpg`), hash: fingerprint(markup).slice(0, 8) });
}

for (const skill of skills) {
  const j = getJurisdiction(skill.jurisdiction);
  const outputs = skill.outputs.map((o) => o.name);
  addCard(`s/${skill.id}`, `${skill.name}, a free ${j.name} legal AI skill. You get: ${outputs.join(', ')}.`, {
    kicker: 'Free legal AI skill',
    title: skill.name,
    lede: skill.description,
    tags: [
      { html: flagSvg(skill.jurisdiction), label: j.name },
      { label: getCategory(skill.category).name, area: true },
    ],
    panelTitle: 'You get',
    items: outputs.slice(0, 4),
    more: listMore(outputs.length, 4, 'output'),
    cta: CARD_CTA,
  });
}

for (const agent of agents) {
  const stepSkills = agent.steps.map((st) => byId.get(st.skillId)).filter(Boolean);
  const places = [...new Set(stepSkills.map((sk) => sk.jurisdiction))];
  const shown = agent.steps.length > 4 ? 3 : 4;
  addCard(
    `agents/${agentSlug(agent)}`,
    `${agent.name}, a free legal AI agent: ${stepSkills.map((sk) => sk.name).join(', then ')}, ending with a ${agent.deliverable.name.toLowerCase()}.`,
    {
      kicker: `Free legal AI agent · ${agent.steps.length} stages`,
      title: agent.name,
      lede: agent.description,
      tags: [
        ...(places.length === 1
          ? [{ html: flagSvg(places[0]), label: getJurisdiction(places[0]).name }]
          : []),
        ...agentAreas(agent)
          .slice(0, places.length === 1 ? 1 : 2)
          .map((a) => ({ label: a.c.name, area: true })),
      ],
      panelTitle: 'The workflow',
      items: stepSkills.slice(0, shown).map((sk) => sk.name),
      numbered: true,
      more: `${agent.steps.length > shown ? `+ ${agent.steps.length - shown} more · ` : ''}Ends with: ${agent.deliverable.name}`,
      cta: 'Hand over the whole matter',
    },
  );
}

for (const area of areas) {
  const items = area.situations.length
    ? area.situations.map((it) => it.label)
    : area.list.map((sk) => sk.name);
  addCard(
    `areas/${area.slug}`,
    `${area.c.name}: ${area.list.length} free legal AI skills across ${area.places.length} jurisdictions.`,
    {
      kicker: `Practice area · ${area.list.length} free skills`,
      title: area.c.name,
      lede: area.copy.intro,
      tags: [
        {
          html: `<span style="display:flex;gap:4px">${area.places.map((p) => flagSvg(p.j.id, 20)).join('')}</span>`,
          label: `${area.places.length} ${area.places.length === 1 ? 'jurisdiction' : 'jurisdictions'}`,
        },
      ],
      panelTitle: area.situations.length ? 'Situations it handles' : 'Skills',
      items: items.slice(0, 4),
      more: listMore(items.length, 4, area.situations.length ? 'situation' : 'skill'),
      cta: CARD_CTA,
    },
  );
}

await rm(CARDS, { recursive: true, force: true });
// JPEG: half the size of PNG for these cards, and no visible loss at 88.
const rendered = await renderCards([...cards.values()], { format: 'jpeg', quality: 88 });

/** The page's own preview image, or undefined to use og.png. */
function cardUrl(key) {
  const c = key && cards.get(key);
  if (!c || !rendered.has(c.out)) return undefined;
  return { url: `${siteUrl}og/${key}.jpg?v=${c.hash}`, alt: c.alt };
}

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
await writeFile(join(OUT, 'page.css'), css, 'utf8');
await writeFile(join(OUT, 'page.js'), js, 'utf8');
await writeFile(join(OUT, 'not-found.js'), notFoundJs, 'utf8');
for (const skill of skills) {
  const dir = join(OUT, skill.id);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'index.html'), skillPage(skill), 'utf8');
}
await writeFile(join(OUT, 'index.html'), indexPage(), 'utf8');
await rm(AREAS, { recursive: true, force: true });
await mkdir(AREAS, { recursive: true });
await writeFile(join(AREAS, 'index.html'), areasPage(), 'utf8');
for (const area of areas) {
  const dir = join(AREAS, area.slug);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'index.html'), areaPage(area), 'utf8');
}
await rm(AGENTS, { recursive: true, force: true });
await mkdir(AGENTS, { recursive: true });
await writeFile(join(AGENTS, 'index.html'), agentsIndexPage(), 'utf8');
for (const agent of agents) {
  const dir = join(AGENTS, agentSlug(agent));
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'index.html'), agentPage(agent), 'utf8');
}
await writeFile(join(DIST, '404.html'), notFoundPage(), 'utf8');
await writeFile(join(DIST, 'sitemap.xml'), sitemap(), 'utf8');

console.log(
  `Wrote ${skills.length} skill pages, the skill index, ${areas.length} practice area pages and their ${areas.length + 1} skill packs, ${agents.length} agent pages, ${rendered.size} preview cards, 404.html and sitemap.xml (${siteUrl}s/<id>/)${GC_ENDPOINT ? ', with analytics' : ''}`,
);
