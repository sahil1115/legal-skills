import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import type { Skill } from '../types/skill';
import { getSkill } from '../data/skills';
import { getJurisdiction } from '../data/jurisdictions';
import { promptFields } from '../lib/fill';
import { trackExampleOpened } from '../lib/analytics';
import { JurisdictionFlag } from './Flag';
import { ArrowRightIcon, CheckIcon } from './Icons';

/**
 * The situations shown, in order. The scenario, fields, outputs and result all
 * come from each skill's own registry entry, so they cannot drift from what
 * the skill actually does. A skill that is renamed or removed simply drops out.
 */
const EXAMPLES: { id: string; label: string }[] = [
  { id: 'uk-statutory-demand-winding-up-response', label: 'A statutory demand' },
  { id: 'cross-breach-notification-orchestrator', label: 'A breach across five regimes' },
  { id: 'us-worker-classification', label: 'Contractor or employee?' },
  { id: 'cross-remote-work-abroad-assessor', label: 'Working from abroad' },
  { id: 'ca-cra-notice-of-objection-planner', label: 'A tax reassessment' },
];

/**
 * Paraphrases of the standing rules composed onto every prompt
 * (src/data/safety.ts). Keep them in step if those rules change.
 */
const TRUST = [
  {
    title: 'Never invents law',
    body: 'Every prompt forbids made-up statutes, cases, citations, thresholds and deadlines. "Verify this" beats a plausible guess.',
  },
  {
    title: 'Labels every claim',
    body: 'Each point comes back marked, so you can see at a glance what to check before relying on it.',
    labels: ['CONFIRMED', 'INFERRED', 'UNKNOWN', 'VERIFY'],
  },
  {
    title: 'Asks instead of assuming',
    body: 'Jurisdiction and date are fixed first. A missing fact is named or bracketed, never quietly filled in.',
  },
  {
    title: 'Shows its sources',
    body: 'Each skill lists the law it was drafted against, ranked from primary law down, and says whether a lawyer has reviewed it.',
  },
];

interface WorkedExamplesProps {
  onOpen: (skill: Skill) => void;
}

/**
 * "See what you get": real worked examples from the catalogue, from the
 * situation to the skill to what comes back, followed by the rules every
 * prompt carries. It answers the two questions a first-time visitor has
 * before trying anything: what would I actually get, and can I trust it.
 */
export function WorkedExamples({ onOpen }: WorkedExamplesProps) {
  const examples = useMemo(
    () =>
      EXAMPLES.flatMap(({ id, label }) => {
        const skill = getSkill(id);
        return skill ? [{ skill, label, fields: promptFields(skill.prompt) }] : [];
      }),
    [],
  );
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();

  if (examples.length === 0) return null;
  const { skill, fields } = examples[active];
  const jurisdiction = getJurisdiction(skill.jurisdiction);

  // Arrow keys move between tabs, per the WAI-ARIA tabs pattern.
  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    const jump = e.key === 'Home' ? 0 : e.key === 'End' ? examples.length - 1 : null;
    if (!step && jump === null) return;
    e.preventDefault();
    const next = jump ?? (active + step + examples.length) % examples.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section className="demo" aria-labelledby={`${baseId}-title`}>
      <div className="shell">
        <div className="demo__head">
          <p className="demo__eyebrow">See what you get</p>
          <h2 className="demo__title" id={`${baseId}-title`}>
            From a real situation to a structured answer you can check
          </h2>
          <p className="demo__lede">
            Worked examples from the catalogue. Pick a situation to see the skill that handles it
            and what it gives back.
          </p>
        </div>

        <div className="demo__tabs" role="tablist" aria-label="Example situations">
          {examples.map((ex, i) => (
            <button
              key={ex.skill.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${i}`}
              aria-selected={i === active}
              aria-controls={`${baseId}-panel`}
              tabIndex={i === active ? 0 : -1}
              className="demo__tab"
              onClick={() => setActive(i)}
              onKeyDown={onTabKey}
            >
              <JurisdictionFlag id={ex.skill.jurisdiction} />
              {ex.label}
            </button>
          ))}
        </div>

        <div
          className="demo__panel"
          role="tabpanel"
          id={`${baseId}-panel`}
          aria-labelledby={`${baseId}-tab-${active}`}
          key={skill.id}
        >
          <ol className="demo__flow">
            <li className="demo__step">
              <span className="demo__step-label">
                <span className="demo__step-num">1</span>
                The situation
              </span>
              <blockquote className="demo__quote">{skill.example.scenario}</blockquote>
            </li>

            <li className="demo__step">
              <span className="demo__step-label">
                <span className="demo__step-num">2</span>
                The skill
              </span>
              <p className="demo__skill">
                <span className="demo__skill-name">{skill.name}</span>
                <span className="demo__juris">
                  <JurisdictionFlag id={skill.jurisdiction} />
                  {jurisdiction.name}
                </span>
              </p>
              {fields.length > 0 && (
                <>
                  <p className="demo__sub">You fill in</p>
                  <ul className="demo__fields">
                    {fields.map((f) => (
                      <li key={f.key}>{f.label}</li>
                    ))}
                  </ul>
                </>
              )}
              <p className="demo__note">Then copy the prompt into any AI tool you use.</p>
            </li>

            <li className="demo__step demo__step--result">
              <span className="demo__step-label">
                <span className="demo__step-num">3</span>
                What you get back
              </span>
              <ul className="demo__outputs">
                {skill.outputs.map((o) => (
                  <li key={o.name}>
                    <CheckIcon size={14} />
                    {o.name}
                  </li>
                ))}
              </ul>
              <p className="demo__result">{skill.example.result}</p>
            </li>
          </ol>

          <div className="demo__actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                trackExampleOpened(skill);
                onOpen(skill);
              }}
            >
              Try this skill
              <ArrowRightIcon size={15} />
            </button>
            <span className="demo__actions-note">Free, no sign-up. Your details stay in your browser.</span>
          </div>
        </div>

        <ul className="demo__trust" aria-label="Rules every prompt carries">
          {TRUST.map((t) => (
            <li className="demo__trust-item" key={t.title}>
              <p className="demo__trust-title">{t.title}</p>
              {t.labels && (
                <p className="demo__labels" aria-hidden>
                  {t.labels.map((l) => (
                    <code key={l}>[{l}]</code>
                  ))}
                </p>
              )}
              <p className="demo__trust-body">{t.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
