import { useCallback, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { Agent, SkillSummary } from '../types/skill';
import { agentSkills, composeAgentPrompt } from '../data/agents';
import { getFullSkill, getSkill, useDetailsState } from '../data/catalog';
import { getJurisdiction } from '../data/jurisdictions';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { copyTextSync } from '../lib/clipboard';
import type { AiTool } from '../data/aiTools';
import {
  fillPrompt,
  isFilled,
  promptFields,
  promptSegments,
  withSituation,
  type FieldValues,
} from '../lib/fill';
import {
  dropSituation,
  editSituation,
  getSituation,
  getSituationOrigin,
  shareSituation,
  subscribeSituations,
} from '../lib/situation';
import { trackAgentPromptCopied, trackAgentPromptLaunched, trackPackDownloaded } from '../lib/analytics';
import { PackButton } from './PackButton';
import { agentPackExtras } from '../lib/pack';
import { LaunchMenu } from './LaunchMenu';
import { PromptFields } from './PromptFields';
import { SituationCard } from './SituationCard';
import { JurisdictionFlag } from './Flag';
import {
  AgentIcon,
  ArrowRightIcon,
  CategoryIcon,
  CheckIcon,
  CheckpointIcon,
  CopyIcon,
  InfoIcon,
} from './Icons';

interface AgentPanelProps {
  agent: Agent;
  onOpenSkill: (skill: SkillSummary) => void;
}

/** The block of an agent prompt that holds its once-only inputs. */
const HEADER = 'AGENT INPUTS';

/**
 * Answers to each agent's inputs, kept in memory for the life of the tab so
 * switching agents, or opening a stage's skill and coming back, loses
 * nothing. Deliberately not localStorage: these are client facts and must not
 * outlive the session or reach disk.
 */
const drafts = new Map<string, FieldValues>();

const AGENT_FORM_INTRO =
  'Give your facts once and every stage uses them. Paste documents in full. Anything left blank, the agent asks for before it relies on it.';

/**
 * A built agent, as a workspace: the facts it needs on the left, and beside
 * them a run card that stays in view — the plan it will follow, or the live
 * prompt, with the button that runs it. Someone who opens an agent has already
 * chosen it, so the form and the button come first; how each stage works, when
 * to use it and an example follow underneath.
 *
 * On narrow screens the run card sits under the form and its button becomes a
 * bar along the bottom of the screen for as long as the workspace is in view.
 */
export function AgentPanel({ agent, onOpenSkill }: AgentPanelProps) {
  const [checkpoints, setCheckpoints] = useState(true);
  const packExtras = useMemo(() => agentPackExtras(agent), [agent]);
  const [view, setView] = useState<'plan' | 'prompt'>('plan');
  const showPrompt = view === 'prompt';
  const { copy, status } = useCopyToClipboard();

  const skills = useMemo(() => agentSkills(agent, getSkill), [agent]);

  // The form comes from the agent's own intro, so it is usable at once; the
  // full prompt needs each skill's text, which arrives just after the page.
  const fields = useMemo(() => promptFields(agent.intro, HEADER), [agent.intro]);
  const [values, setValuesState] = useState<FieldValues>(() => drafts.get(agent.id) ?? {});
  const setValues = useCallback(
    (next: FieldValues) => {
      drafts.set(agent.id, next);
      setValuesState(next);
    },
    [agent.id],
  );
  const filledCount = fields.filter((f) => isFilled(values[f.key])).length;
  const required = fields.filter((f) => !f.optional);
  const missingRequired = required.filter((f) => !isFilled(values[f.key]));

  // What they described in the finder, if the agent was opened from it.
  const situation = useSyncExternalStore(subscribeSituations, () => getSituation(agent.id));
  const hasSituation = isFilled(situation);
  const personalised = filledCount > 0 || hasSituation;

  const ready = useDetailsState() === 'ready';
  const template = useMemo(
    () => (ready ? composeAgentPrompt(agent, getFullSkill, { checkpoints }) : null),
    [agent, checkpoints, ready],
  );
  const prompt = useMemo(
    () =>
      template === null
        ? null
        : withSituation(fillPrompt(template, values, HEADER), situation, HEADER),
    [template, values, situation],
  );
  const segments = useMemo(
    () => (template === null || !showPrompt ? [] : promptSegments(template, values, situation, HEADER)),
    [template, values, situation, showPrompt],
  );

  const handleCopy = useCallback(() => {
    if (!prompt) return;
    void copy(prompt).then((ok) => {
      if (ok) trackAgentPromptCopied(agent.id, personalised);
    });
  }, [prompt, copy, agent.id, personalised]);

  // Same hand-off as a skill: copy inside the click, then the tool's tab opens.
  const [launched, setLaunched] = useState<{ agentId: string; tool: AiTool } | null>(null);
  const launchedTool = launched?.agentId === agent.id ? launched.tool : null;
  const handleLaunch = useCallback(
    (tool: AiTool) => {
      if (!prompt) return;
      const done = () => {
        trackAgentPromptLaunched(agent.id, tool.id, personalised);
        setLaunched({ agentId: agent.id, tool });
      };
      if (copyTextSync(prompt)) done();
      else void copy(prompt).then((ok) => ok && done());
    },
    [prompt, copy, agent.id, personalised],
  );

  // A stage opened from the pipeline is the same matter: its skill gets the
  // situation too.
  const openStage = useCallback(
    (skill: SkillSummary) => {
      shareSituation(situation, skill.id);
      onOpenSkill(skill);
    },
    [situation, onOpenSkill],
  );

  // The prompt view opens on the visitor's own facts, not on its first line.
  const promptRef = useRef<HTMLPreElement>(null);
  useLayoutEffect(() => {
    const pre = promptRef.current;
    if (!showPrompt || !ready || !pre) return;
    const first = pre.querySelector<HTMLElement>('.prompt__filled, .prompt__slot');
    if (first) pre.scrollTop = Math.max(0, first.offsetTop - pre.offsetTop - 56);
  }, [showPrompt, ready]);

  // A fact on the plan that is still missing takes you to its field.
  const formRef = useRef<HTMLElement>(null);
  const goToField = useCallback((key: string) => {
    const field = [...(formRef.current?.querySelectorAll<HTMLElement>('[data-field]') ?? [])].find(
      (el) => el.dataset.field === key,
    );
    field?.querySelector('textarea')?.focus();
  }, []);

  const idle = !launchedTool && status === 'idle' && !personalised;
  const runStatus = launchedTool
    ? `Copied. In ${launchedTool.name}, paste it into a new chat and send.${
        checkpoints ? ' It will stop after stage 1 for your review.' : ''
      }`
    : status === 'copied'
      ? 'Copied. Paste it into a new chat in the AI tool you use.'
      : status === 'error'
        ? 'Copy failed. Switch to "Prompt" above, select the text and copy it by hand.'
        : missingRequired.length > 0 && personalised
          ? `${hasSituation && filledCount === 0 ? 'Your situation is in the prompt. ' : ''}Still needed: ${missingRequired
              .map((f) => f.name)
              .join(', ')}. The agent will ask for ${missingRequired.length === 1 ? 'it' : 'them'} first.`
          : filledCount > 0
            ? `${filledCount} of ${fields.length} inputs are in the prompt. Ready to run.`
            : hasSituation
              ? 'Your situation is in the prompt. Ready to run.'
              : 'Ready to run. The agent asks for anything left blank.';

  return (
    <article className="agent" aria-labelledby={`${agent.id}-title`}>
      <div className="workspace">
        <div className="workspace__main">
          <header className="agent__head">
            <span className="agent__icon">
              <AgentIcon size={20} />
            </span>
            <div className="agent__meta">
              <div className="agent__badges">
                <span className="badge badge--accent">Agent</span>
                <span className="badge">{agent.steps.length} stages</span>
                <span className="badge">v{agent.version}</span>
                <span className="badge">Unverified</span>
              </div>
              <h3 className="agent__name" id={`${agent.id}-title`}>
                {agent.name}
              </h3>
              <p className="agent__desc">{agent.description}</p>
              {/* Its static page: a plain address to share or bookmark, readable without the app. */}
              <span className="agent__links">
                <a className="agent__page-link" href={`agents/${agent.id.replace(/^agent-/, '')}/`}>
                  Its own page, to share or bookmark
                  <ArrowRightIcon size={13} />
                </a>
                {/* Its stages as one pack, to install where the agent will run. */}
                <PackButton
                  ids={agent.steps.map((step) => step.skillId)}
                  title={`${agent.name}, with the ${agent.steps.length} skills it runs`}
                  filename={`legal-skills-${agent.id.replace(/^agent-/, '')}.zip`}
                  label="Download as a pack"
                  extras={packExtras}
                  onDownloaded={(count) => trackPackDownloaded({ agentId: agent.id }, count)}
                />
              </span>
            </div>
          </header>

          <section className="workspace__form" ref={formRef} aria-labelledby={`${agent.id}-run`}>
            <h4 className="workspace__title" id={`${agent.id}-run`}>
              Run it on your matter
            </h4>

            <SituationCard
              text={situation ?? ''}
              origin={getSituationOrigin(agent.id)}
              fieldCount={fields.length}
              fieldNoun="inputs"
              example={agent.example.scenario}
              onChange={(text) => editSituation(agent.id, text)}
              onClear={() => dropSituation(agent.id)}
            />

            {fields.length > 0 && (
              <PromptFields
                fields={fields}
                values={values}
                inputs={agent.inputs}
                intro={AGENT_FORM_INTRO}
                collapseOptional
                onChange={(key, value) => setValues({ ...values, [key]: value })}
                onClear={() => setValues({})}
              />
            )}
          </section>
        </div>

        <aside className="runcard" aria-label={`Run the ${agent.name}`}>
          <div className="runcard__view">
            <div className="runcard__head">
              <h4 className="runcard__title">{showPrompt ? 'What you will paste' : 'What it will do'}</h4>
              <div className="runcard__switch" role="group" aria-label="Show the plan or the prompt">
                <button type="button" aria-pressed={!showPrompt} onClick={() => setView('plan')}>
                  Plan
                </button>
                <button type="button" aria-pressed={showPrompt} onClick={() => setView('prompt')}>
                  Prompt
                </button>
              </div>
            </div>

            {showPrompt ? (
              <>
                <p className="runcard__legend">
                  <span className="prompt__key prompt__key--filled">Your facts</span>
                  <span className="prompt__key prompt__key--empty">Still to fill</span>
                </p>
                <pre className="prompt__code runcard__prompt" ref={promptRef} tabIndex={0} aria-label="The agent prompt">
                  {template === null
                    ? 'Loading prompt…'
                    : segments.map((seg, i) =>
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
              </>
            ) : (
              <div className="runcard__plan">
                <p className="runcard__label">Works from</p>
                <ul className="runcard__facts">
                  {hasSituation && (
                    <li className="runcard__fact is-in">
                      <CheckIcon size={12} />
                      Your situation
                    </li>
                  )}
                  {required.map((field) =>
                    isFilled(values[field.key]) ? (
                      <li className="runcard__fact is-in" key={field.key}>
                        <CheckIcon size={12} />
                        {field.name}
                      </li>
                    ) : (
                      <li key={field.key}>
                        <button
                          type="button"
                          className="runcard__fact"
                          onClick={() => goToField(field.key)}
                          aria-label={`${field.name}: not filled in yet. Go to the field`}
                        >
                          {field.name}
                        </button>
                      </li>
                    ),
                  )}
                </ul>

                <p className="runcard__label">Then runs</p>
                <ol className={`runcard__stages${checkpoints ? '' : ' is-straight'}`}>
                  {agent.steps.map((step, i) => (
                    <li className="runcard__stage" key={step.skillId}>
                      <span className="runcard__node" aria-hidden>
                        {i + 1}
                      </span>
                      <span className="runcard__stage-name">
                        {skills[i].name}
                      </span>
                      {step.gate && (
                        <span className="runcard__gate" title={step.gate}>
                          Depends on the facts
                        </span>
                      )}
                      {checkpoints && (
                        <span className="runcard__pause">
                          <CheckpointIcon size={13} />
                          Pauses for your review
                        </span>
                      )}
                    </li>
                  ))}
                  <li className="runcard__stage runcard__stage--end">
                    <span className="runcard__node" aria-hidden>
                      <CheckIcon size={13} />
                    </span>
                    <span className="runcard__stage-name">{agent.deliverable.name}</span>
                    <span className="runcard__out">
                      {agent.deliverable.description}
                      {checkpoints ? ', with your checkpoint decisions.' : ', with the assumptions to confirm.'}
                    </span>
                  </li>
                </ol>
              </div>
            )}

            <div className="runcard__pauses">
              <label className="switch">
                <input
                  type="checkbox"
                  className="switch__input"
                  checked={checkpoints}
                  onChange={(e) => setCheckpoints(e.target.checked)}
                  aria-describedby={`${agent.id}-pauses`}
                />
                <span className="switch__track" aria-hidden />
                <span className="switch__label">Pause for my review after each stage</span>
              </label>
              <p className="runcard__hint" id={`${agent.id}-pauses`}>
                {checkpoints
                  ? 'Reply CONTINUE to move on, or correct it and your decisions carry forward. Reply "run to the end" to stop pausing.'
                  : 'Runs every stage in one reply and lists each assumption it made for you to confirm.'}
              </p>
            </div>
          </div>

          <div className="runcard__foot">
            <div className="runcard__actions">
              <LaunchMenu ready={!!prompt} onLaunch={handleLaunch} />
              <button
                type="button"
                className={`btn runcard__copy ${status === 'copied' ? 'btn--copied' : 'btn--secondary'}`}
                onClick={handleCopy}
                title="Copy prompt"
                disabled={!prompt}
              >
                {status === 'copied' ? <CheckIcon /> : <CopyIcon />}
                <span className="runcard__copy-label">
                  {status === 'copied'
                    ? 'Copied'
                    : status === 'error'
                      ? 'Copy failed'
                      : prompt
                        ? 'Copy prompt'
                        : 'Loading…'}
                </span>
              </button>
            </div>
            <p
              className={`runcard__status${idle ? ' runcard__status--idle' : ''}${
                missingRequired.length > 0 && personalised && !launchedTool && status === 'idle'
                  ? ' runcard__status--todo'
                  : ''
              }`}
              role="status"
              aria-live="polite"
            >
              {runStatus}
            </p>
          </div>
        </aside>
      </div>

      <h4 className="section__label">How each stage works</h4>
      <ol className={`stages${checkpoints ? '' : ' stages--straight'}`}>
        {agent.steps.map((step, i) => {
          const skill = skills[i];
          return (
            <li className="stages__row" key={step.skillId}>
              <span className="stages__num" aria-hidden>
                {i + 1}
              </span>
              <div className="stages__main">
                <p className="stages__name">
                  <CategoryIcon id={skill.category} size={15} />
                  {skill.name}
                  <span className="meta-chip">
                    <JurisdictionFlag id={skill.jurisdiction} />
                    {getJurisdiction(skill.jurisdiction).short}
                  </span>
                </p>
                <p className="stages__text">{step.purpose}</p>
                {step.gate && (
                  <p className="stages__gate">
                    <strong>Depends on the facts:</strong> {step.gate}
                  </p>
                )}
                <button
                  type="button"
                  className="stages__open"
                  onClick={() => openStage(skill)}
                  aria-label={`Open the skill for stage ${i + 1}: ${skill.name}`}
                >
                  Open skill <ArrowRightIcon size={13} />
                </button>
              </div>
              {checkpoints && (
                <p className="stages__review">
                  <CheckpointIcon />
                  <span>
                    <strong>Your review:</strong> {step.review}
                  </span>
                </p>
              )}
            </li>
          );
        })}
      </ol>

      <div className="agent__cols">
        <section>
          <h4 className="section__label">What it does</h4>
          <p className="agent__text">{agent.whatItDoes}</p>
          <h4 className="section__label">When to use it</h4>
          <p className="agent__text">{agent.whenToUse}</p>
        </section>
        <section>
          <h4 className="section__label">You get back</h4>
          <ul className="agent__list">
            {agent.outputs.map((output) => (
              <li key={output.name}>
                <strong>{output.name}</strong> — {output.description}
              </li>
            ))}
          </ul>
          <h4 className="section__label">Example</h4>
          <div className="example">
            <div className="example__row">
              <div className="example__label">Scenario</div>
              <p className="example__text">{agent.example.scenario}</p>
            </div>
            <div className="example__row">
              <div className="example__label">What you get back</div>
              <p className="example__text">{agent.example.result}</p>
            </div>
          </div>
        </section>
      </div>

      <div className="disclaimer">
        <InfoIcon className="disclaimer__icon" />
        <p className="disclaimer__text">
          <strong>Not legal advice.</strong> Each stage runs an unverified skill. Every output must
          be reviewed by a qualified lawyer before anyone relies on it.
        </p>
      </div>
    </article>
  );
}
