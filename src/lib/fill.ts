/**
 * Fill-in support for skill prompts.
 *
 * Every skill prompt carries an INPUTS block of lines shaped `- Label: <hint>`,
 * and every agent prompt an AGENT INPUTS block of the same shape.
 * Rather than ask people to find and hand-edit those placeholders after
 * pasting a long prompt into a chat box, the detail view turns each line into
 * a field and writes the answers back into the same line before copying.
 *
 * Pure functions over the prompt text: no state, no storage. What a person
 * types is never persisted or sent anywhere by this module.
 */

/** One fillable line of a prompt's INPUTS block. */
export interface PromptField {
  /** Stable within a prompt: the line's label as written, e.g. "Playbook (optional)". */
  key: string;
  /** The label as written in the prompt, used when the answer is written back. */
  label: string;
  /** The label to show, without any "(optional)" marker. */
  name: string;
  /** The prompt marks this input "(optional)". */
  optional: boolean;
  /** The placeholder text without its brackets, shown as a hint. */
  hint: string;
  /** Zero-based line number in the prompt. */
  line: number;
}

const FIELD_LINE = /^- ([^:]+): (.*<[^>]+>.*)$/;
const OPTIONAL = /\s*\(optional\)$/i;

/** Which block holds the fields: a skill's INPUTS, or an agent's AGENT INPUTS. */
export type InputsHeader = 'INPUTS' | 'AGENT INPUTS';

/**
 * The line that opens the inputs block: exactly the header, or the header
 * followed by a parenthetical note, as agents write it.
 */
function headerLine(lines: string[], header: InputsHeader): number {
  return lines.findIndex((l) => l === header || l.startsWith(`${header} (`));
}

/** The fillable lines of a prompt's inputs block, in order. */
export function promptFields(prompt: string, header: InputsHeader = 'INPUTS'): PromptField[] {
  const lines = prompt.split('\n');
  const start = headerLine(lines, header);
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
      name: label.trim().replace(OPTIONAL, ''),
      optional: OPTIONAL.test(label.trim()),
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
export function fillPrompt(
  prompt: string,
  values: FieldValues,
  header: InputsHeader = 'INPUTS',
): string {
  const fields = promptFields(prompt, header);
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


/**
 * The prompt with the person's own description of their situation written in
 * directly above its INPUTS block, or at the end if a prompt has none. Apply
 * after `fillPrompt`, so nothing typed here can be mistaken for a field line.
 */
export function withSituation(
  prompt: string,
  situation: string | undefined,
  header: InputsHeader = 'INPUTS',
): string {
  if (!isFilled(situation)) return prompt;
  const block = `${SITUATION_HEADING}\n${situationText(situation)}`;
  const lines = prompt.split('\n');
  const at = headerLine(lines, header);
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
  header: InputsHeader = 'INPUTS',
): PromptSegment[] {
  const fields = new Map(promptFields(prompt, header).map((f) => [f.line, f]));
  const segments: PromptSegment[] = [];
  const push = (text: string, kind: PromptSegment['kind']) => {
    const last = segments[segments.length - 1];
    if (last && last.kind === kind) last.text += text;
    else segments.push({ text, kind });
  };
  const lines = prompt.split('\n');
  const at = isFilled(situation) ? headerLine(lines, header) : -1;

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
