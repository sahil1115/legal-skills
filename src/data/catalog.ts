import { useSyncExternalStore } from 'react';
import { featuredDetails, summaries } from 'virtual:skills/catalog';
import type { CatalogSkill, SkillDetails, SkillSummary } from '../types/skill';
import { ID_ALIASES } from './skills/aliases';

/**
 * The skill registry as the app sees it.
 *
 * Summaries (everything needed to list, filter and search) ship with the page.
 * The heavy fields (prompt, sources, inputs, outputs, example) are a separate
 * file that `loadSkillDetails()` fetches once the app is running, so the page
 * is usable without waiting for every prompt. `vite.skills.ts` derives both
 * from `src/data/skills/`, which stays the one place skills are written.
 * Build scripts import that registry directly and are unaffected.
 */

export { ID_ALIASES };

export const skills: SkillSummary[] = summaries;

export const skillsById = new Map<string, SkillSummary>(skills.map((s) => [s.id, s]));

/** Resolves a current id, or a retired one via {@link ID_ALIASES}. */
export function getSkill(id: string): SkillSummary | undefined {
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

// --- Details --------------------------------------------------------------

export type DetailsState = 'loading' | 'ready' | 'failed';

let details: Record<string, SkillDetails> | null = null;
let state: DetailsState = 'loading';
let pending: Promise<void> | null = null;
const listeners = new Set<() => void>();

function setState(next: DetailsState) {
  state = next;
  for (const listener of listeners) listener();
}

/**
 * Fetches the heavy fields for every skill. Safe to call repeatedly; a failed
 * attempt (offline, or a stale page after a deploy) can be retried.
 */
export function loadSkillDetails(): Promise<void> {
  pending ??= import('virtual:skills/details').then(
    (mod) => {
      details = mod.default;
      setState('ready');
    },
    () => {
      pending = null;
      setState('failed');
    },
  );
  if (state === 'failed') setState('loading');
  return pending;
}

const full = new Map<string, CatalogSkill>();

/**
 * The complete skill, or undefined while its details are still loading. The
 * worked-example skills are always complete. Stable per id once resolved.
 */
export function getFullSkill(id: string): CatalogSkill | undefined {
  const summary = getSkill(id);
  if (!summary) return undefined;
  const cached = full.get(summary.id);
  if (cached) return cached;
  const extra = details?.[summary.id] ?? featuredDetails[summary.id];
  if (!extra) return undefined;
  const skill: CatalogSkill = { ...summary, ...extra };
  full.set(summary.id, skill);
  return skill;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const getState = () => state;
// The pre-render has no details file; it only renders the worked examples,
// which are complete without one.
const getServerState = (): DetailsState => 'loading';

/** Re-renders when the details arrive or fail to. */
export function useDetailsState(): DetailsState {
  return useSyncExternalStore(subscribe, getState, getServerState);
}

/** All complete skills by id once loaded, for search and agents; null until then. */
export function useSkillDetails(): Record<string, SkillDetails> | null {
  return useDetailsState() === 'ready' ? details : null;
}
