/**
 * Fill-in support for skill prompts.
 *
 * Every prompt carries an INPUTS block of lines shaped `- Label: <hint>`.
 * Rather than ask people to find and hand-edit those placeholders after
 * pasting a long prompt into a chat box, the detail view turns each line into
 * a field and writes the answers back into the same line before copying.
 *
 * Pure functions over the prompt text: no state, no storage. What a person
 * types is never persisted or sent anywhere by this module.
 */

/** One fillable line of a prompt's INPUTS block. */
export interface PromptField {
  /** Stable within a prompt: the line's label, e.g. "Demand or threat". */
  key: string;
  label: string;
  /** The placeholder text without its brackets, shown as a hint. */
  hint: string;
  /** Zero-based line number in the prompt. */
  line: number;
}

const FIELD_LINE = /^- ([^:]+): (.*<[^>]+>.*)$/;

/** The fillable lines of a prompt's INPUTS block, in order. */
export function promptFields(prompt: string): PromptField[] {
  const lines = prompt.split('\n');
  const start = lines.findIndex((l) => l.trim() === 'INPUTS');
  if (start < 0) return [];

  const fields: PromptField[] = [];
  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === '') {
      if (fields.length > 0) break;
      continue;
    }
    const match = FIELD_LINE.exec(line);
    if (!match) break;
    const [, label, rest] = match;
    fields.push({
      key: label.trim(),
      label: label.trim(),
      hint: rest.replace(/[<>]/g, '').trim(),
      line: i,
    });
  }
  return fields;
}

export type FieldValues = Record<string, string>;

/** True when a value has something other than whitespace in it. */
export function isFilled(value: string | undefined): value is string {
  return !!value && value.trim() !== '';
}

/**
 * How a value is written into its line. A one-line answer follows the label;
 * a pasted document goes on the lines below, indented, so it stays visibly
 * inside its input and cannot be read as the next instruction.
 */
function formatValue(value: string): string {
  const text = value.replace(/\r\n?/g, '\n').trim();
  if (!text.includes('\n')) return text;
  return '\n' + text.split('\n').map((l) => `    ${l}`).join('\n');
}

/**
 * The prompt with each filled field written in place of its placeholder.
 * Unfilled fields keep their placeholder, so the model sees exactly what is
 * still missing and — under the shared safety rules — asks rather than guesses.
 */
export function fillPrompt(prompt: string, values: FieldValues): string {
  const fields = promptFields(prompt);
  if (fields.length === 0) return prompt;
  const lines = prompt.split('\n');
  for (const field of fields) {
    const value = values[field.key];
    if (isFilled(value)) lines[field.line] = `- ${field.label}: ${formatValue(value)}`;
  }
  return lines.join('\n');
}

/**
 * The heading over the situation a person described in the finder. It tells
 * the model what the text is and what to do with it: take facts from it for
 * the inputs, and ask (under the safety rules) about anything it leaves out.
 */
export const SITUATION_HEADING =
  'MY SITUATION (in my own words. Take what you can from it for the inputs below, and ask about anything it leaves out.)';

/** The situation as written into the prompt: trimmed, line endings normalised. */
function situationText(situation: string): string {
  return situation.replace(/\r\n?/g, '\n').trim();
}

/** The line the situation goes above: the prompt's INPUTS header. */
function inputsLine(lines: string[]): number {
  return lines.findIndex((l) => l === 'INPUTS');
}

/**
 * The prompt with the person's own description of their situation written in
 * directly above its INPUTS block, or at the end if a prompt has none. Apply
 * after `fillPrompt`, so nothing typed here can be mistaken for a field line.
 */
export function withSituation(prompt: string, situation: string | undefined): string {
  if (!isFilled(situation)) return prompt;
  const block = `${SITUATION_HEADING}\n${situationText(situation)}`;
  const lines = prompt.split('\n');
  const at = inputsLine(lines);
  if (at < 0) return `${prompt.trimEnd()}\n\n${block}`;
  lines.splice(at, 0, block, '');
  return lines.join('\n');
}

/** A run of prompt text for the live preview. */
export interface PromptSegment {
  text: string;
  kind: 'plain' | 'filled' | 'empty';
}

/**
 * The prompt split into runs for display: the user's answers and situation
 * marked as filled, placeholders still waiting marked as empty, everything
 * else plain. Joining the segments' text gives exactly
 * `withSituation(fillPrompt(prompt, values), situation)`.
 */
export function promptSegments(
  prompt: string,
  values: FieldValues,
  situation?: string,
): PromptSegment[] {
  const fields = new Map(promptFields(prompt).map((f) => [f.line, f]));
  const segments: PromptSegment[] = [];
  const push = (text: string, kind: PromptSegment['kind']) => {
    const last = segments[segments.length - 1];
    if (last && last.kind === kind) last.text += text;
    else segments.push({ text, kind });
  };
  const lines = prompt.split('\n');
  const at = isFilled(situation) ? inputsLine(lines) : -1;

  lines.forEach((line, i, all) => {
    if (i === at) {
      push(`${SITUATION_HEADING}\n`, 'plain');
      push(situationText(situation!), 'filled');
      push('\n\n', 'plain');
    }
    const field = fields.get(i);
    if (!field) {
      push(line, 'plain');
    } else {
      const value = values[field.key];
      push(`- ${field.label}: `, 'plain');
      if (isFilled(value)) push(formatValue(value), 'filled');
      else push(line.slice(`- ${field.label}: `.length), 'empty');
    }
    if (i < all.length - 1) push('\n', 'plain');
  });
  if (isFilled(situation) && at < 0) {
    const last = segments[segments.length - 1];
    if (last?.kind === 'plain') last.text = last.text.trimEnd();
    push(`\n\n${SITUATION_HEADING}\n`, 'plain');
    push(situationText(situation!), 'filled');
  }
  return segments;
}
