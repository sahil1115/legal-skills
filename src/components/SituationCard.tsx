import { useId } from 'react';
import { isFilled } from '../lib/fill';
import type { SituationOrigin } from '../lib/situation';
import { GrowingTextarea } from './PromptFields';
import { CheckIcon } from './Icons';

interface SituationCardProps {
  text: string;
  /** Where the text came from; undefined when there is none yet. */
  origin?: SituationOrigin;
  /** How many fill-in fields follow, to say what else would help. */
  fieldCount: number;
  /** What those fields are called here: a skill's "details", an agent's "inputs". */
  fieldNoun?: string;
  /** A worked scenario, offered as a start while the box is empty. */
  example?: string;
  onChange: (text: string) => void;
  onClear: () => void;
}

const LEAD: Record<SituationOrigin, string> = {
  finder: 'Taken from what you typed in the finder and written into the prompt. Add any facts you have.',
  carried: 'Brought over from where you just were and written into the prompt. Change it to fit this step.',
  own: 'Written into the prompt above its inputs.',
};

/**
 * The visitor's own matter, in their words: the first thing in a skill sheet
 * or an agent's run section, whether or not they came from the finder. What
 * they write goes into the prompt, so a sheet opened from the catalogue or a
 * shared link starts with the matter too, not with reading about the skill.
 */
export function SituationCard({
  text,
  origin,
  fieldCount,
  fieldNoun = 'details',
  example,
  onChange,
  onClear,
}: SituationCardProps) {
  const id = useId();
  const inPrompt = isFilled(text);
  const sharpen =
    fieldCount > 0
      ? `The ${fieldCount} ${fieldNoun} below sharpen it; the model asks about anything missing.`
      : 'The model asks about anything missing.';
  return (
    <div className={`situation${inPrompt ? '' : ' situation--empty'}`}>
      <div className="situation__head">
        <label className="situation__label" htmlFor={`${id}-text`}>
          Your situation
        </label>
        {inPrompt ? (
          <span className="situation__badge">
            <CheckIcon size={12} />
            In the prompt
          </span>
        ) : (
          <span className="situation__start">Start here</span>
        )}
        {text !== '' ? (
          <button type="button" className="link-btn situation__remove" onClick={onClear}>
            Clear
          </button>
        ) : example ? (
          <button
            type="button"
            className="link-btn situation__remove"
            onClick={() => onChange(example)}
          >
            Try the example
          </button>
        ) : null}
      </div>
      <GrowingTextarea
        id={`${id}-text`}
        className="situation__input"
        value={text}
        placeholder="What happened, who is involved and what you need, in your own words"
        describedBy={`${id}-note`}
        onChange={onChange}
      />
      <p className="situation__note" id={`${id}-note`}>
        {inPrompt && origin ? LEAD[origin] : 'It goes into the prompt above its inputs.'} {sharpen}{' '}
        It stays in this tab; shared links leave it out.
      </p>
    </div>
  );
}
