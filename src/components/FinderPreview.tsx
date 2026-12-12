import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Agent, SkillSummary } from '../types/skill';
import { getFullSkill, getSkill, useDetailsState } from '../data/catalog';
import { getJurisdiction } from '../data/jurisdictions';
import { getCategory } from '../data/categories';
import { REVIEW_LABEL } from '../data/review';
import type { AiTool } from '../data/aiTools';
import { isFilled, promptFields, promptSegments } from '../lib/fill';
import { NO_VALUES, pasteHint, runPrompt, skillDrafts } from '../lib/handoff';
import { carrySituation, getSituation, isSituation, situationFor } from '../lib/situation';
import { trackFinderLaunched, trackPromptLaunched } from '../lib/analytics';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { copyTextSync } from '../lib/clipboard';
import { LaunchMenu } from './LaunchMenu';
import { JurisdictionFlag } from './Flag';
import { AgentIcon, ArrowRightIcon, CheckIcon, ShieldIcon } from './Icons';

/** How many deliverables the preview names before "+N more". */
const DELIVERABLES = 4;

/**
 * The finder's right-hand pane on wide screens: the highlighted result as it
 * will run, with what was typed already written into its prompt. A skill can
 * be copied and opened in an AI tool from here, so a visitor goes from
 * describing a situation to running a prompt without leaving the hero.
 *
 * What is copied is exactly what the skill sheet would copy: the same
 * situation (including any edits made in the sheet earlier), the same
 * fill-in answers, and the shared safety rules.
 */
export function FinderPreview(
  props:
    | { kind: 'skill'; skill: SkillSummary; query: string; onOpen: () => void }
    | { kind: 'agent'; agent: Agent; query: string; onOpen: () => void },
) {
  return (
    <aside className="fpreview" aria-label="Preview">
      {props.kind === 'skill' ? (
        <SkillPreview key={props.skill.id} skill={props.skill} query={props.query} onOpen={props.onOpen} />
      ) : (
        <AgentPreview agent={props.agent} query={props.query} onOpen={props.onOpen} />
      )}
    </aside>
  );
}

function SkillPreview({
  skill,
  query,
  onOpen,
}: {
  skill: SkillSummary;
  query: string;
  onOpen: () => void;
}) {
  const detailsState = useDetailsState();
  const full = getFullSkill(skill.id);
  const jurisdiction = getJurisdiction(skill.jurisdiction);
  const { copy } = useCopyToClipboard();
  const [sentTo, setSentTo] = useState<AiTool | null>(null);

  const situation = situationFor(skill.id, query);
  const values = skillDrafts.get(skill.id) ?? NO_VALUES;
  const segments = useMemo(
    () => (full ? promptSegments(full.prompt.trimEnd(), values, situation) : []),
    [full, values, situation],
  );
  const fields = useMemo(() => (full ? promptFields(full.prompt) : []), [full]);
  const answered = fields.filter((f) => isFilled(values[f.key])).length;
  const hasSituation = isFilled(situation);
  const personalised = hasSituation || answered > 0;

  // Start the excerpt at their words, or at the inputs still to fill, the way
  // the sheet does once anything is typed. Only the box scrolls.
  const preRef = useRef<HTMLPreElement>(null);
  useLayoutEffect(() => {
    const pre = preRef.current;
    if (!pre) return;
    const first = pre.querySelector<HTMLElement>('.prompt__filled, .prompt__slot');
    if (!first) return;
    const offset = first.getBoundingClientRect().top - pre.getBoundingClientRect().top;
    // Room for the heading above their words, which wraps to three lines here.
    pre.scrollTop += offset - 66;
  }, [segments]);

  function handleLaunch(tool: AiTool) {
    if (!full) return;
    // Hand the situation over exactly as opening the skill would, so the
    // sheet shows the same prompt if they open it afterwards.
    carrySituation(skill.id, query);
    const text = runPrompt(full, values, getSituation(skill.id));
    const done = () => {
      trackPromptLaunched(skill, tool.id, personalised);
      trackFinderLaunched(skill, tool.id, personalised);
      setSentTo(tool);
    };
    if (copyTextSync(text)) done();
    else void copy(text).then((ok) => ok && done());
  }

  const more = skill.deliverables.length - DELIVERABLES;

  return (
    <div className="fpreview__body">
      <div className="fpreview__meta">
        <span className="fpreview__chip">
          <JurisdictionFlag id={skill.jurisdiction} size={14} />
          {jurisdiction.name}
        </span>
        <span className="fpreview__chip">{getCategory(skill.category).name}</span>
        <span
          className={`fpreview__review fpreview__review--${skill.reviewStatus}`}
          title="How far this skill has been checked. Open it for the sources and review notes."
        >
          <ShieldIcon size={12} />
          {REVIEW_LABEL[skill.reviewStatus]}
        </span>
      </div>
      <h3 className="fpreview__title">{skill.name}</h3>
      <p className="fpreview__desc">{skill.description}</p>

      <div className="fpreview__actions">
        <LaunchMenu ready={full !== undefined} onLaunch={handleLaunch} />
        <button type="button" className="btn btn--secondary fpreview__open" onClick={onOpen}>
          Open skill
          <ArrowRightIcon size={14} />
        </button>
      </div>
      <p className={`fpreview__note${sentTo ? ' fpreview__note--sent' : ''}`} role="status" aria-live="polite">
        {sentTo
          ? `Copied. In ${sentTo.name}, ${pasteHint()} and send.`
          : !full
            ? detailsState === 'failed'
              ? "The prompt didn't load. Open the skill to try again."
              : 'Loading the prompt…'
            : hasSituation
              ? answered > 0
                ? `Your situation and ${answered} of ${fields.length} details are in the prompt.`
                : 'Your situation is in the prompt. The model asks for anything it leaves out.'
              : answered > 0
                ? `${answered} of ${fields.length} details are in the prompt.`
                : 'Describe your situation in a sentence and it goes into the prompt.'}
      </p>

      {skill.deliverables.length > 0 && (
        <div className="fpreview__gets">
          <span className="fpreview__label">You get</span>
          <ul className="fpreview__gets-list">
            {skill.deliverables.slice(0, DELIVERABLES).map((name) => (
              <li key={name}>
                <CheckIcon size={12} />
                {name}
              </li>
            ))}
            {more > 0 && <li className="fpreview__more">+{more} more</li>}
          </ul>
        </div>
      )}

      <div className="fpreview__prompt">
        <span className="fpreview__label">
          {personalised ? 'Your prompt' : 'The prompt'}
          {full && (
            <span className="fpreview__keys" aria-hidden>
              {personalised && <span className="prompt__key prompt__key--filled">Yours</span>}
              {answered < fields.length && (
                <span className="prompt__key prompt__key--empty">Model asks</span>
              )}
            </span>
          )}
        </span>
        {full ? (
          <pre className="fpreview__code" ref={preRef} tabIndex={0} aria-label="Prompt preview">
            {segments.map((seg, i) =>
              seg.kind === 'filled' ? (
                <mark className="prompt__filled" key={i}>
                  {seg.text}
                </mark>
              ) : seg.kind === 'empty' ? (
                <span className="prompt__slot" key={i}>
                  {seg.text}
                </span>
              ) : (
                seg.text
              ),
            )}
          </pre>
        ) : (
          <div className="fpreview__code fpreview__code--pending" aria-hidden />
        )}
      </div>
    </div>
  );
}

function AgentPreview({ agent, query, onOpen }: { agent: Agent; query: string; onOpen: () => void }) {
  return (
    <div className="fpreview__body">
      <div className="fpreview__meta">
        <span className="fpreview__chip fpreview__chip--agent">
          <AgentIcon size={13} />
          Agent · {agent.steps.length} skills in sequence
        </span>
      </div>
      <h3 className="fpreview__title">{agent.name}</h3>
      <p className="fpreview__desc">{agent.description}</p>
      <div className="fpreview__actions">
        <button type="button" className="btn btn--primary fpreview__open" onClick={onOpen}>
          Open the agent
          <ArrowRightIcon size={14} />
        </button>
      </div>
      <p className="fpreview__note" role="status" aria-live="polite">
        {isSituation(query)
          ? 'Your situation goes into its inputs, then you add the rest once.'
          : 'You give it the facts once; it runs every stage, pausing for your review.'}
      </p>
      <div className="fpreview__gets">
        <span className="fpreview__label">The stages</span>
        <ol className="fpreview__steps">
          {agent.steps.map((step) => (
            <li key={step.skillId}>
              <span className="fpreview__step-name">{getSkill(step.skillId)?.name ?? step.skillId}</span>
              <span className="fpreview__step-purpose">{step.purpose}</span>
            </li>
          ))}
          <li className="fpreview__step--final">
            <span className="fpreview__step-name">{agent.deliverable.name}</span>
            <span className="fpreview__step-purpose">The combined deliverable</span>
          </li>
        </ol>
      </div>
    </div>
  );
}
