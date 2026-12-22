import type { Agent, FilterState } from '../types/skill';
import { composeAgentPrompt } from '../data/agents';
import { getFullSkill, loadSkillDetails } from '../data/catalog';
import { getJurisdiction } from '../data/jurisdictions';
import { getCategory } from '../data/categories';
import { getIndustry } from '../data/industries';
import { WORKFLOW_LABELS } from '../data/tags';
import { downloadFile, packEntries, type PackInfo } from './export';
import { zipBytes, type ZipEntry } from './zip';

/** What an agent's pack adds to its skills: the order they run in, and the agent. */
export interface PackExtras {
  order?: PackInfo['order'];
  note?: string;
  /** Extra files, built once the skills' details have loaded. */
  files?: () => ZipEntry[];
}

/**
 * Downloads skills as one installable pack: a ZIP of Agent Skills folders with
 * a manifest, the shared safety rules and a README (see `packEntries`). Built
 * in the browser from the catalogue already loaded; nothing is uploaded.
 *
 * @returns whether the download started. False if the skills' details could
 * not be loaded (offline, or a stale page after a deploy) or the browser
 * refused the download.
 */
export async function downloadSkillPack(
  ids: readonly string[],
  title: string,
  filename: string,
  extras: PackExtras = {},
): Promise<boolean> {
  try {
    await loadSkillDetails();
    const skills = ids.map((id) => getFullSkill(id));
    if (skills.length === 0 || skills.some((s) => s === undefined)) return false;
    const siteUrl = siteAddress();
    const bytes = await zipBytes(
      packEntries(
        skills as NonNullable<(typeof skills)[number]>[],
        {
          title,
          generated: new Date().toISOString().slice(0, 10),
          siteUrl,
          order: extras.order,
          note: extras.note,
        },
        extras.files?.() ?? [],
      ),
    );
    return downloadFile(filename, bytes, 'application/zip');
  } catch {
    return false;
  }
}

/**
 * The catalogue's address for a pack's README: the canonical URL the build
 * wrote into the page (VITE_SITE_URL), or, without one, the folder the app is
 * served from. The base is relative, so it resolves against the page, not the
 * origin, or a site under a path would lose it.
 */
function siteAddress(): string {
  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
  if (canonical && /^https?:/.test(canonical)) return canonical;
  return new URL(import.meta.env.BASE_URL, window.location.href).href.replace(/[?#].*$/, '');
}

/**
 * An agent's pack: its stage skills in the order they run, and AGENT.md with
 * the agent's whole prompt, review checkpoints on, as the site's default. The
 * prompt goes in without anyone's facts, like every other download.
 */
export function agentPackExtras(agent: Agent): PackExtras {
  return {
    order: 'given',
    note: `\`AGENT.md\` runs the whole ${agent.name} in one chat: copy everything below the line in it into a new chat in any AI tool. It takes the ${agent.steps.length} stages below in order and stops after each one for your review. The skills are here too, to use one stage on its own.`,
    files: () => [
      {
        path: 'AGENT.md',
        text: `# ${agent.name}\n\n${agent.description}\n\nCopy everything below the line into a new chat. It runs ${agent.steps.length} stages in order and stops after each for your review; reply "run to the end" to let it finish without pausing. Replace the placeholders in angle brackets with your facts, or leave them for the model to ask about.\n\n---\n\n${composeAgentPrompt(agent, (id) => getFullSkill(id)).trimEnd()}\n`,
      },
    ],
  };
}

/** Lowercase, hyphenated, safe in a file name on every system. */
function slug(text: string): string {
  return text
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * What a catalogue view's pack is called, from its filters: a title for the
 * README ("United Kingdom · Employment") and a file name
 * ("legal-skills-uk-employment.zip"). Built only from the filter registries:
 * what was typed in the search box is never written into either, since a
 * search can describe a client's situation.
 */
export function catalogPackName(filters: FilterState): { title: string; filename: string } {
  const labels = [
    ...filters.jurisdictions.map((id) => getJurisdiction(id).name),
    ...filters.categories.map((id) => getCategory(id).name),
    ...filters.industries.map((id) => getIndustry(id).name),
    ...filters.tasks.map((id) => WORKFLOW_LABELS[id]),
    ...filters.tags,
  ];
  const keys = [
    ...filters.jurisdictions,
    ...filters.categories.map((id) => slug(getCategory(id).name)),
    ...filters.industries,
    ...filters.tasks,
    ...filters.tags,
  ];
  const searched = filters.query.trim() !== '';

  if (labels.length === 0) {
    return searched
      ? { title: 'skills from a catalogue search', filename: 'legal-skills-search.zip' }
      : { title: 'every skill', filename: 'legal-skills-all.zip' };
  }
  const title = `${labels.join(' · ')}${searched ? ', narrowed by a search' : ''}`;
  // Long selections keep a readable name; the README lists everything.
  const name = slug(keys.join('-')).slice(0, 60).replace(/-$/, '');
  return { title, filename: `legal-skills-${name}${searched ? '-search' : ''}.zip` };
}
