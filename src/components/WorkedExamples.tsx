import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import type { SkillSummary } from '../types/skill';
import { getFullSkill } from '../data/catalog';
import { WORKED_EXAMPLES } from '../data/featured';
import { getJurisdiction } from '../data/jurisdictions';
import { SAMPLE_ANSWERS } from '../data/sampleAnswers';
import { carrySituation, dropSituation, getSituation } from '../lib/situation';
import { trackExampleOpened, trackExampleRun } from '../lib/analytics';
import { JurisdictionFlag } from './Flag';
import { SampleAnswer } from './SampleAnswer';
import { ArrowRightIcon } from './Icons';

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
  onOpen: (skill: SkillSummary) => void;
}

/**
 * "See what you get": five situations and the answer each one gets back, laid
 * out as the document it is, followed by the rules every prompt carries. It
 * answers the two questions a first-time visitor has before trying anything:
 * what would I actually get, and can I trust it. The answers are samples (see
 * src/data/sampleAnswers.ts), and the page says so right under them.
 */
export function WorkedExamples({ onOpen }: WorkedExamplesProps) {
  const examples = useMemo(
    () =>
      WORKED_EXAMPLES.flatMap(({ id, label }) => {
        // Always complete: these skills ship in full with the page.
        const skill = getFullSkill(id);
        const parts = SAMPLE_ANSWERS[id];
        return skill && parts ? [{ skill, label, parts }] : [];
      }),
    [],
  );
  const [active, setActive] = useState(0);
  const [partIndex, setPartIndex] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();

  if (examples.length === 0) return null;
  const { skill, parts } = examples[active];
  const part = parts[partIndex] ?? parts[0];
  const unseen = skill.outputs.filter((o) => !parts.some((p) => p.output === o.name));
  const jurisdiction = getJurisdiction(skill.jurisdiction);

  const show = (index: number) => {
    setActive(index);
    setPartIndex(0);
  };

  /** Opens the skill with this scenario in its prompt, to get the answer first-hand. */
  const runExample = () => {
    trackExampleRun(skill);
    carrySituation(skill.id, skill.example.scenario);
    onOpen(skill);
  };

  /** Opens the skill clean, without a scenario left over from running the example. */
  const openClean = () => {
    trackExampleOpened(skill);
    if (getSituation(skill.id) === skill.example.scenario) dropSituation(skill.id);
    onOpen(skill);
  };

  // Arrow keys move between tabs, per the WAI-ARIA tabs pattern.
  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    const jump = e.key === 'Home' ? 0 : e.key === 'End' ? examples.length - 1 : null;
    if (!step && jump === null) return;
    e.preventDefault();
    const next = jump ?? (active + step + examples.length) % examples.length;
    show(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section className="demo" id="sample-answers" aria-labelledby={`${baseId}-title`}>
      <div className="shell">
        <div className="demo__head">
          <p className="demo__eyebrow">See what you get</p>
          <h2 className="demo__title" id={`${baseId}-title`}>
            Read the answer before you ask the question
          </h2>
          <p className="demo__lede">
            Pick a situation and see what comes back: deadlines, drafts and risks, with labels that
            show what is confirmed, inferred, unknown or still yours to verify.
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
              onClick={() => show(i)}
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
          <div className="demo__brief">
            <p className="demo__label">The situation</p>
            <blockquote className="demo__quote">{skill.example.scenario}</blockquote>

            <p className="demo__label" id={`${baseId}-parts`}>
              What comes back
            </p>
            <div className="demo__parts" role="group" aria-labelledby={`${baseId}-parts`}>
              {parts.map((p, i) => (
                <button
                  key={p.output}
                  type="button"
                  className="demo__part"
                  aria-pressed={p === part}
                  aria-controls={`${baseId}-answer`}
                  onClick={() => setPartIndex(i)}
                >
                  {p.output}
                  <ArrowRightIcon size={14} />
                </button>
              ))}
            </div>
            {unseen.length > 0 && (
              <p className="demo__unseen">
                The full answer also has: {unseen.map((o) => o.name.toLowerCase()).join(', ')}.
              </p>
            )}
          </div>

          <div className="answer" id={`${baseId}-answer`}>
            <div className="answer__head">
              <span className="answer__skill">
                <JurisdictionFlag id={skill.jurisdiction} />
                <span>
                  {skill.name} <span className="answer__juris">{jurisdiction.name}</span>
                </span>
              </span>
              <span className="answer__badge">Sample answer</span>
            </div>
            <SampleAnswer key={part.output} part={part} />
            <p className="answer__foot">
              Written by an AI model following this skill’s prompt, then shortened. Not reviewed by a
              lawyer and not legal advice.
            </p>
          </div>

          <div className="demo__actions">
            <button type="button" className="btn btn--primary" onClick={openClean}>
              Get this for my situation
              <ArrowRightIcon size={15} />
            </button>
            <button type="button" className="btn btn--secondary" onClick={runExample}>
              Run this example myself
            </button>
            <span className="demo__actions-note">Free, no sign-up, in the AI tool you already use.</span>
          </div>
        </div>

        <ul className="demo__trust" aria-label="Rules every prompt carries">
          {TRUST.map((t) => (
            <li className="demo__trust-item" key={t.title}>
              <p className="demo__trust-title">{t.title}</p>
              {t.labels && (
                <p className="demo__labels" aria-hidden>
                  {t.labels.map((l) => (
                    <span className={`mark mark--${l.toLowerCase()}`} key={l}>{l}</span>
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
