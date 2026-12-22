import type { Skill } from '../types/skill';
import { composePrompt, LEGAL_SAFETY_BLOCK } from '../data/safety';
import { DEFAULT_DISCLAIMER } from '../data/disclaimer';
import { getJurisdiction } from '../data/jurisdictions';
import { getCategory } from '../data/categories';

/**
 * Export formats.
 *
 * The registry is the single source of truth; these functions are pure
 * transforms over one `Skill`. That is deliberate — the same functions can be
 * called from a Node script to emit a directory of packages for distribution
 * without the browser being involved. See `scripts/build-skill-packs.mjs`.
 *
 * SKILL.md follows the reusable Agent Skills convention: YAML frontmatter with
 * at least `name` and `description`, then Markdown instructions. The extra
 * frontmatter keys are additive metadata — a consumer that only understands
 * `name` and `description` ignores them, so the file stays compatible while
 * carrying the provenance a legal skill needs.
 */

/** Escapes a value for safe use as a double-quoted YAML scalar. */
function yamlString(value: string): string {
  return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

function yamlList(values: string[]): string {
  return `[${values.map(yamlString).join(', ')}]`;
}

/**
 * Agent Skills-compatible Markdown package.
 *
 * The body is the composed prompt (skill instructions + the shared legal-safety
 * rules), so a file exported from here carries its safety rules with it and
 * cannot be separated from them by accident.
 */
export function toSkillMarkdown(skill: Skill): string {
  const jurisdiction = getJurisdiction(skill.jurisdiction);
  const category = getCategory(skill.category);

  const frontmatter = [
    '---',
    `name: ${yamlString(skill.id)}`,
    `description: ${yamlString(skill.description)}`,
    `version: ${yamlString(skill.version)}`,
    `license: ${yamlString('MIT')}`,
    `title: ${yamlString(skill.name)}`,
    `jurisdiction: ${yamlString(jurisdiction.name)}`,
    `legal_area: ${yamlString(category.name)}`,
    `tags: ${yamlList(skill.tags)}`,
    ...(skill.industries?.length ? [`industries: ${yamlList(skill.industries)}`] : []),
    `last_reviewed: ${yamlString(skill.lastReviewed)}`,
    `review_status: ${yamlString(skill.reviewStatus)}`,
    ...(skill.relatedSkills?.length ? [`related_skills: ${yamlList(skill.relatedSkills)}`] : []),
    '---',
  ].join('\n');

  const inputs = skill.inputs
    .map((i) => `- **${i.name}**${i.required ? '' : ' _(optional)_'} — ${i.description}`)
    .join('\n');
  const outputs = skill.outputs.map((o) => `- **${o.name}** — ${o.description}`).join('\n');
  const sources = skill.sources
    .map((s) => {
      const bits = [`- **${s.citation}** — _${s.authority}_`];
      if (s.publisher) bits.push(` · ${s.publisher}`);
      if (s.url) bits.push(` · <${s.url}>`);
      if (s.note) bits.push(`\n  - ${s.note}`);
      return bits.join('');
    })
    .join('\n');

  return `${frontmatter}

# ${skill.name}

${skill.description}

## What this skill does

${skill.whatItDoes}

## When to use it

${skill.whenToUse}

## Inputs

${inputs}

## Expected output

${outputs}

## Instructions

${composePrompt(skill).trimEnd()}

## Example

**Scenario.** ${skill.example.scenario}

**What you get back.** ${skill.example.result}

## Sources

${sources}

- Last reviewed: ${skill.lastReviewed}
- Review status: **${skill.reviewStatus}**
- Version: ${skill.version}

## Disclaimer

${skill.disclaimer ?? DEFAULT_DISCLAIMER}
`;
}

/**
 * Machine-readable export. `prompt` is the composed prompt including the
 * safety rules; `promptBody` is the skill-specific half, so a consumer that
 * wants to recompose with its own preamble can, without losing either piece.
 */
export function toSkillJson(skill: Skill): string {
  return `${JSON.stringify(
    {
      $schema: 'https://github.com/sahil1115/legal-skills/blob/main/docs/skill.schema.md',
      specVersion: '1.0',
      id: skill.id,
      name: skill.name,
      description: skill.description,
      version: skill.version,
      license: 'MIT',
      jurisdiction: skill.jurisdiction,
      category: skill.category,
      industries: skill.industries ?? [],
      tags: skill.tags,
      whatItDoes: skill.whatItDoes,
      whenToUse: skill.whenToUse,
      inputs: skill.inputs,
      outputs: skill.outputs,
      prompt: composePrompt(skill),
      promptBody: skill.prompt,
      example: skill.example,
      sources: skill.sources,
      lastReviewed: skill.lastReviewed,
      reviewStatus: skill.reviewStatus,
      relatedSkills: skill.relatedSkills ?? [],
      disclaimer: skill.disclaimer ?? DEFAULT_DISCLAIMER,
    },
    null,
    2,
  )}\n`;
}

// --- Skill packs ------------------------------------------------------------
//
// A pack is a folder of skills ready to install: one Agent Skills folder per
// skill, a manifest, the shared safety rules and a README saying how to use
// it. The same layout comes from `npm run packs` (every skill) and from the
// catalogue's "Download as skill pack" (whatever the visitor is looking at),
// so a pack from either is the same shape.

/** Where each skill's files sit inside a pack. */
export function packSkillDir(skill: Pick<Skill, 'id'>): string {
  return `skills/${skill.id}`;
}

/** index.json: the pack's manifest, for programmatic consumers. */
export function toPackManifest(skills: Skill[], generated: string): string {
  return `${JSON.stringify(
    {
      specVersion: '1.0',
      generated,
      license: 'MIT',
      count: skills.length,
      skills: skills.map((s) => ({
        id: s.id,
        name: s.name,
        description: s.description,
        jurisdiction: s.jurisdiction,
        category: s.category,
        industries: s.industries ?? [],
        tags: s.tags,
        version: s.version,
        lastReviewed: s.lastReviewed,
        reviewStatus: s.reviewStatus,
        sourceCount: s.sources.length,
        relatedSkills: s.relatedSkills ?? [],
        path: `${packSkillDir(s)}/SKILL.md`,
      })),
    },
    null,
    2,
  )}\n`;
}

/** LEGAL-SAFETY.md: the rules every skill in the pack carries, in one place. */
export function toSafetyDoc(): string {
  return `# Shared legal-safety rules

Every skill package in this directory has these rules composed into its
instructions. They are reproduced here so the guarantee is auditable in one
place rather than only inside every skill file.

${LEGAL_SAFETY_BLOCK}
`;
}

export interface PackInfo {
  /** What the pack holds, e.g. "United Kingdom · Employment". */
  title: string;
  /** ISO date the pack was made. */
  generated: string;
  /** Where the catalogue lives, so the reader can find updates. */
  siteUrl: string;
  /**
   * How the README lists the skills: grouped by practice area (the default),
   * or numbered in the order given, as an agent's stages run.
   */
  order?: 'area' | 'given';
  /** A paragraph for the README about any extra files, such as AGENT.md. */
  note?: string;
}

/**
 * README.md: what is in the pack and how to use it. Provider-neutral, like
 * the skills: it describes the Agent Skills layout and the copy-and-paste
 * route that works anywhere, and leaves tool-specific steps to each tool.
 */
export function toPackReadme(skills: Skill[], info: PackInfo): string {
  const byArea = new Map<string, Skill[]>();
  for (const s of skills) {
    const area = getCategory(s.category).name;
    byArea.set(area, [...(byArea.get(area) ?? []), s]);
  }
  const line = (s: Skill) =>
    `**${s.name}** (${getJurisdiction(s.jurisdiction).name}) — ${s.description} \`${packSkillDir(s)}/\``;
  const list =
    info.order === 'given'
      ? skills.map((s, i) => `${i + 1}. ${line(s)}`).join('\n')
      : [...byArea]
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([area, group]) => `### ${area}\n\n${group.map((s) => `- ${line(s)}`).join('\n')}`)
          .join('\n\n');
  const count = `${skills.length} ${skills.length === 1 ? 'skill' : 'skills'}`;

  return `# Legal Skills pack: ${info.title}

${count}, packed on ${info.generated} from ${info.siteUrl}

Each folder in \`skills/\` is one skill in the Agent Skills format: a
\`SKILL.md\` file whose frontmatter gives the skill's \`name\` and
\`description\`, followed by its instructions, with the shared legal-safety
rules already composed in. Each folder also has a \`skill.json\` with the same
skill as structured data.

## Using the skills

- **In a tool that supports Agent Skills:** copy the folders inside
  \`skills/\` into the skills folder your tool reads (its documentation says
  where; many read one per project and one per user). The tool then picks the
  right skill from its description when your request matches.
- **In a chat app that accepts uploaded skills:** upload one skill at a time,
  as a zip of that skill's folder.
- **In any other AI tool:** open a skill's \`SKILL.md\`, copy everything under
  "Instructions", paste it into a new chat or a project's custom
  instructions, and replace the placeholders in angle brackets with your
  facts.

The skills are unverified drafts unless their \`review_status\` says
otherwise. They support legal work; they are not legal advice. See
\`LEGAL-SAFETY.md\` for the rules every skill carries, and \`index.json\` for
a machine-readable list of what is here.
${info.note ? `\n${info.note}\n` : ''}
## What is in this pack

${list}
`;
}

/** Every file in a pack, in the layout above, with any extra files after the README. */
export function packEntries(
  skills: Skill[],
  info: PackInfo,
  extras: { path: string; text: string }[] = [],
): { path: string; text: string }[] {
  return [
    { path: 'README.md', text: toPackReadme(skills, info) },
    ...extras,
    { path: 'LEGAL-SAFETY.md', text: toSafetyDoc() },
    { path: 'index.json', text: toPackManifest(skills, info.generated) },
    ...skills.flatMap((s) => [
      { path: `${packSkillDir(s)}/SKILL.md`, text: toSkillMarkdown(s) },
      { path: `${packSkillDir(s)}/skill.json`, text: toSkillJson(s) },
    ]),
  ];
}

/**
 * Triggers a client-side file download. Uses an object URL and a synthetic
 * click — no network, no backend, nothing leaves the browser.
 *
 * Returns whether the download was actually initiated, so callers can report
 * a completed action rather than an attempted one.
 */
export function downloadFile(filename: string, contents: string | Uint8Array, mime: string): boolean {
  try {
    const blob =
      typeof contents === 'string'
        ? new Blob([contents], { type: `${mime};charset=utf-8` })
        : new Blob([contents as BlobPart], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    // Revoked on the next tick so the download has started before the URL dies.
    setTimeout(() => URL.revokeObjectURL(url), 0);
    return true;
  } catch {
    return false;
  }
}

/** @returns whether the download started. */
export function downloadSkillMarkdown(skill: Skill): boolean {
  return downloadFile(`${skill.id}.SKILL.md`, toSkillMarkdown(skill), 'text/markdown');
}

/** @returns whether the download started. */
export function downloadSkillJson(skill: Skill): boolean {
  return downloadFile(`${skill.id}.json`, toSkillJson(skill), 'application/json');
}
