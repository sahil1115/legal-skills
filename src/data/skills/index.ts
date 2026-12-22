import type { CategoryId, IndustryId, JurisdictionId, Skill } from '../../types/skill';
import { SHARED_TAGS } from '../tags';
import { globalSkills } from './global';
import { globalDraftingSkills } from './global-drafting';
import { globalReviewSkills } from './global-review';
import { globalDisputesSkills } from './global-disputes';
import { globalFinanceSkills } from './global-finance';
import { globalCommercialSkills } from './global-commercial';
import { globalPracticeSkills } from './global-practice';
import { globalEstatesSkills } from './global-estates';
import { globalDealsSkills } from './global-deals';
import { globalProceedingsSkills } from './global-proceedings';
import { globalHealthSkills } from './global-health';
import { globalCarSkills } from './global-car';
import { usSkills } from './us';
import { ukSkills } from './uk';
import { euSkills } from './eu';
import { caSkills } from './ca';
import { caEstatesSkills } from './ca-estates';
import { caHealthSkills } from './ca-health';
import { caCarSkills } from './ca-car';
import { auSkills } from './au';
import { sgSkills } from './sg';
import { sgEstatesSkills } from './sg-estates';
import { sgHealthSkills } from './sg-health';
import { sgCarSkills } from './sg-car';
import { crossSkills } from './cross';
import { crossMarketsSkills } from './cross-markets';
import { crossDisputesSkills } from './cross-disputes';
import { crossHealthSkills } from './cross-health';
import { crossCarSkills } from './cross-car';
import { ID_ALIASES } from './aliases';

export { ID_ALIASES };

/**
 * The skill registry.
 *
 * To add a skill: append an object to the relevant file above. To add a whole
 * jurisdiction: create a file, register it here, and add the jurisdiction to
 * `src/data/jurisdictions.ts`. Nothing in the UI needs to change either way.
 */
export const skills: Skill[] = [
  ...globalSkills,
  ...globalDraftingSkills,
  ...globalReviewSkills,
  ...globalDisputesSkills,
  ...globalFinanceSkills,
  ...globalCommercialSkills,
  ...globalPracticeSkills,
  ...globalEstatesSkills,
  ...globalDealsSkills,
  ...globalProceedingsSkills,
  ...globalHealthSkills,
  ...globalCarSkills,
  ...usSkills,
  ...ukSkills,
  ...euSkills,
  ...caSkills,
  ...caEstatesSkills,
  ...caHealthSkills,
  ...caCarSkills,
  ...auSkills,
  ...sgSkills,
  ...sgEstatesSkills,
  ...sgHealthSkills,
  ...sgCarSkills,
  ...crossSkills,
  ...crossMarketsSkills,
  ...crossDisputesSkills,
  ...crossHealthSkills,
  ...crossCarSkills,
];

export const skillsById = new Map<string, Skill>(skills.map((s) => [s.id, s]));

/** Resolves a current id, or a retired one via {@link ID_ALIASES}. */
export function getSkill(id: string): Skill | undefined {
  return skillsById.get(id) ?? skillsById.get(ID_ALIASES[id] ?? '');
}

/** Every tag in use, sorted by frequency then alphabetically. */
export const allTags: { tag: string; count: number }[] = (() => {
  const counts = new Map<string, number>();
  for (const skill of skills) {
    for (const tag of skill.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
})();

/**
 * Development-only registry checks. These run in `npm run dev` and are dropped
 * from the production bundle, so a contributor sees the problem immediately.
 * `npm run audit` runs the full set of checks — this is the fast subset.
 */
if (import.meta.env.DEV) {
  const seen = new Set<string>();
  for (const skill of skills) {
    if (seen.has(skill.id)) {
      console.error(`[legal-skills] Duplicate skill id: ${skill.id}`);
    }
    seen.add(skill.id);

    if (!skill.tags.some((t) => SHARED_TAGS.includes(t))) {
      console.warn(
        `[legal-skills] "${skill.name}" has no tag from the shared vocabulary ` +
          `in src/data/tags.ts — it will be hard to find by tag.`,
      );
    }
  }

  // Broken relatedSkills references would render as dead links in the UI.
  for (const skill of skills) {
    for (const ref of skill.relatedSkills ?? []) {
      if (ref === skill.id) {
        console.error(`[legal-skills] "${skill.id}" lists itself in relatedSkills.`);
      } else if (!skillsById.has(ref)) {
        console.error(`[legal-skills] "${skill.id}" references unknown skill "${ref}".`);
      }
    }
  }
}

export type { CategoryId, IndustryId, JurisdictionId, Skill };
