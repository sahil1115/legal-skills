/**
 * The situation a person describes, per skill or agent: typed in the hero
 * finder and carried into what they open from it, brought along to a related
 * skill, or written in the sheet's own "Your situation" box. The prompt they
 * copy then says what they are dealing with, and they never type it twice.
 *
 * Kept in memory for the life of the tab, per skill, like the fill-in
 * answers. Deliberately not localStorage, the URL or analytics: these are
 * client facts and must not outlive the session, reach disk or leave the
 * browser. A shared skill link never carries them.
 */

/**
 * Where a situation came from: typed in the finder, brought along from the
 * skill or agent the visitor was on, or written in the sheet itself.
 */
export type SituationOrigin = 'finder' | 'carried' | 'own';

interface Carried {
  /** What the finder handed over, to tell a fresh hand-off from a repeat. */
  seed: string;
  /** The text as it stands now, after any edits in the skill sheet. */
  text: string;
  origin: SituationOrigin;
}

const carried = new Map<string, Carried>();
const listeners = new Set<() => void>();

function changed(): void {
  for (const listener of listeners) listener();
}

/**
 * For useSyncExternalStore: an agent panel that is already open picks up a
 * situation the finder hands it, without remounting.
 */
export function subscribeSituations(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Fewer words than this reads as a search ("nda review"), not a situation. */
const MIN_WORDS = 3;

/** Whether finder text describes a situation worth writing into a prompt. */
export function isSituation(text: string): boolean {
  return text.trim().split(/\s+/).filter(Boolean).length >= MIN_WORDS;
}

/**
 * Hands finder text to a skill. Handing over the same text again keeps any
 * facts added since in the sheet; different text replaces it.
 */
export function carrySituation(skillId: string, text: string): void {
  const seed = text.trim();
  if (!isSituation(seed)) return;
  if (carried.get(skillId)?.seed === seed) return;
  carried.set(skillId, { seed, text: seed, origin: 'finder' });
  changed();
}

/**
 * What a skill would hold if this finder text were handed to it now: the same
 * answer {@link carrySituation} then {@link getSituation} give, without
 * changing anything. Lets the finder preview the prompt it is about to copy.
 */
export function situationFor(skillId: string, text: string): string | undefined {
  const seed = text.trim();
  const current = carried.get(skillId);
  if (!isSituation(seed)) return current?.text;
  return current?.seed === seed ? current.text : seed;
}

/** The situation carried into a skill, or undefined when there is none. */
export function getSituation(skillId: string): string | undefined {
  return carried.get(skillId)?.text;
}

/** Where the situation in a skill came from, or undefined when there is none. */
export function getSituationOrigin(skillId: string): SituationOrigin | undefined {
  return carried.get(skillId)?.origin;
}

/**
 * Edits the situation in place, keeping where it came from. Also how one is
 * written from scratch in a sheet that opened without one.
 */
export function editSituation(skillId: string, text: string): void {
  const current = carried.get(skillId);
  carried.set(skillId, { seed: current?.seed ?? text.trim(), text, origin: current?.origin ?? 'own' });
  changed();
}

/** Takes the situation out of a skill's prompt. */
export function dropSituation(skillId: string): void {
  if (carried.delete(skillId)) changed();
}

/**
 * Passes a situation on to a related skill opened from the sheet, or to a
 * stage skill opened from an agent, unless it already has one of its own.
 */
export function shareSituation(fromText: string | undefined, toSkillId: string): void {
  if (!fromText || fromText.trim() === '' || carried.has(toSkillId)) return;
  carried.set(toSkillId, { seed: fromText.trim(), text: fromText, origin: 'carried' });
  changed();
}
