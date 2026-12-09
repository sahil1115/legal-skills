/** Modules generated from the skill registry by `vite.skills.ts`. */

declare module 'virtual:skills/catalog' {
  import type { SkillDetails, SkillSummary } from './types/skill';
  export const summaries: SkillSummary[];
  /** Full details of the skills shown as worked examples. */
  export const featuredDetails: Record<string, SkillDetails>;
}

declare module 'virtual:skills/details' {
  import type { SkillDetails } from './types/skill';
  const details: Record<string, SkillDetails>;
  export default details;
}
