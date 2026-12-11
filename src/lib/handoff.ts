import type { Skill } from '../types/skill';
import { composePrompt } from '../data/safety';
import { fillPrompt, withSituation, type FieldValues } from './fill';

/**
 * Fill-in answers per skill, kept in memory for the life of the tab so closing
 * a skill and coming back does not lose them, and so a prompt run straight
 * from the finder carries them too. Deliberately not localStorage: these are
 * client facts and must not outlive the session or reach disk.
 */
export const skillDrafts = new Map<string, FieldValues>();

export const NO_VALUES: FieldValues = Object.freeze({});

/** The paste shortcut to name in the hand-off note, or none on touch screens. */
export function pasteHint(): string {
  if (window.matchMedia('(pointer: coarse)').matches) return 'paste it into the message box';
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  return `paste with ${mac ? '⌘V' : 'Ctrl+V'}`;
}

/**
 * The prompt a person runs: the skill's prompt with their answers and
 * situation written in, and the shared safety rules after it. The skill sheet
 * and the finder's preview both copy exactly this.
 */
export function runPrompt(skill: Skill, values: FieldValues, situation: string | undefined): string {
  return composePrompt({ ...skill, prompt: withSituation(fillPrompt(skill.prompt, values), situation) });
}
