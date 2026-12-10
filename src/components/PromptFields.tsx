import { useId, useLayoutEffect, useRef } from 'react';
import type { SkillInput } from '../types/skill';
import { isFilled, type FieldValues, type PromptField } from '../lib/fill';

interface PromptFieldsProps {
  fields: PromptField[];
  values: FieldValues;
  /** The skill's declared inputs, used for help text where a label matches. */
  inputs: SkillInput[];
  onChange: (key: string, value: string) => void;
  onClear: () => void;
}

/** Tallest a field grows before it scrolls, so a pasted contract stays usable. */
const MAX_FIELD_HEIGHT = 260;

/**
 * The fill-in form: one field per line of the prompt's INPUTS block. Answers
 * are written into the prompt in place of the placeholders when it is copied.
 */
export function PromptFields({ fields, values, inputs, onChange, onClear }: PromptFieldsProps) {
  const id = useId();
  const filled = fields.filter((f) => isFilled(values[f.key])).length;

  const describe = (label: string) =>
    inputs.find((i) => i.name.toLowerCase() === label.toLowerCase())?.description;

  return (
    <div className="fill">
      <div className="fill__head">
        <p className="fill__intro">
          Type or paste your facts. Each answer replaces its placeholder in the prompt, and anything
          left blank stays as a placeholder for the model to ask about.
        </p>
        <div className="fill__status">
          <span className="fill__progress" aria-live="polite">
            <span className="fill__meter" aria-hidden>
              <span
                className="fill__meter-bar"
                style={{ width: `${(filled / fields.length) * 100}%` }}
              />
            </span>
            {filled} of {fields.length} filled
          </span>
          {filled > 0 && (
            <button type="button" className="link-btn" onClick={onClear}>
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="fill__fields">
        {fields.map((field, i) => {
          const fieldId = `${id}-${i}`;
          const help = describe(field.label);
          return (
            <div className="fill__field" key={field.key}>
              <label className="fill__label" htmlFor={fieldId}>
                {field.label}
                {isFilled(values[field.key]) && <span className="fill__tick" aria-hidden />}
              </label>
              {help && (
                <p className="fill__help" id={`${fieldId}-help`}>
                  {help}
                </p>
              )}
              <GrowingTextarea
                id={fieldId}
                value={values[field.key] ?? ''}
                placeholder={field.hint}
                describedBy={help ? `${fieldId}-help` : undefined}
                onChange={(v) => onChange(field.key, v)}
              />
            </div>
          );
        })}
      </div>

      <p className="fill__privacy">
        Stays in this browser tab. Nothing you type here is saved or sent anywhere, and it is gone
        when you reload the page.
      </p>
    </div>
  );
}

interface GrowingTextareaProps {
  id: string;
  className?: string;
  value: string;
  placeholder: string;
  describedBy?: string;
  onChange: (value: string) => void;
}

/** A textarea that grows with its content up to a cap, then scrolls. */
export function GrowingTextarea({
  id,
  className = 'fill__input',
  value,
  placeholder,
  describedBy,
  onChange,
}: GrowingTextareaProps) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight + 2, MAX_FIELD_HEIGHT)}px`;
  }, [value]);

  return (
    <textarea
      ref={ref}
      id={id}
      className={className}
      rows={1}
      value={value}
      placeholder={placeholder}
      aria-describedby={describedBy}
      spellCheck
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
