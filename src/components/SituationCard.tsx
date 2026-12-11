import { useId } from 'react';
import { isFilled } from '../lib/fill';
import { GrowingTextarea } from './PromptFields';
import { CheckIcon } from './Icons';

interface SituationCardProps {
  text: string;
  /** How many fill-in fields follow, to say what else would help. */
  fieldCount: number;
  /** What those fields are called here: a skill's "details", an agent's "inputs". */
  fieldNoun?: string;
  onChange: (text: string) => void;
  onRemove: () => void;
}

/**
 * What the visitor described in the finder, already written into the prompt.
 * Sits first, so the first thing they see is their own matter and that the
 * prompt is ready to run, not an empty form.
 */
export function SituationCard({
  text,
  fieldCount,
  fieldNoun = 'details',
  onChange,
  onRemove,
}: SituationCardProps) {
  const id = useId();
  const inPrompt = isFilled(text);
  return (
    <div className={`situation${inPrompt ? '' : ' situation--empty'}`}>
      <div className="situation__head">
        <label className="situation__label" htmlFor={`${id}-text`}>
          Your situation
        </label>
        {inPrompt && (
          <span className="situation__badge">
            <CheckIcon size={12} />
            In the prompt
          </span>
        )}
        <button type="button" className="link-btn situation__remove" onClick={onRemove}>
          Remove
        </button>
      </div>
      <GrowingTextarea
        id={`${id}-text`}
        className="situation__input"
        value={text}
        placeholder="Describe what happened, who is involved and what you need"
        describedBy={`${id}-note`}
        onChange={onChange}
      />
      <p className="situation__note" id={`${id}-note`}>
        Taken from what you typed in the finder and written into the prompt above its inputs. Add
        any facts you have.{' '}
        {fieldCount > 0
          ? `The ${fieldCount} ${fieldNoun} below sharpen the answer; the model asks about anything missing.`
          : 'The model asks about anything missing.'}{' '}
        It stays in this tab, and shared links leave it out.
      </p>
    </div>
  );
}
