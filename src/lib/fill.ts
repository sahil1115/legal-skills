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

/** A run of prompt text for the live preview. */
export interface PromptSegment {
  text: string;
  kind: 'plain' | 'filled' | 'empty';
}

/**
 * The prompt split into runs for display: the user's answers marked as filled,
 * placeholders still waiting marked as empty, everything else plain. Joining
 * the segments' text gives exactly `fillPrompt(prompt, values)`.
 */
export function promptSegments(prompt: string, values: FieldValues): PromptSegment[] {
  const fields = new Map(promptFields(prompt).map((f) => [f.line, f]));
  const segments: PromptSegment[] = [];
  const push = (text: string, kind: PromptSegment['kind']) => {
    const last = segments[segments.length - 1];
    if (last && last.kind === kind) last.text += text;
    else segments.push({ text, kind });
  };

  prompt.split('\n').forEach((line, i, all) => {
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
  return segments;
}
