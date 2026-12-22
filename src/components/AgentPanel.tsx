import {
  useCallback,
  useMemo,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from 'react';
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
  'Give the agent your facts once. Each answer is written into its inputs and used by every stage. Paste documents in full. Anything left blank, the agent asks for before it relies on it.';

/**
 * A built agent: its stages as a pipeline of the skills it runs, a form for
 * the facts it needs once, and the one prompt to copy — with or without a
 * review pause after each stage.
 */
export function AgentPanel({ agent, onOpenSkill }: AgentPanelProps) {
  const [checkpoints, setCheckpoints] = useState(true);
  const packExtras = useMemo(() => agentPackExtras(agent), [agent]);
  const [showPrompt, setShowPrompt] = useState(false);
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
  const missingRequired = fields.filter((f) => !f.optional && !isFilled(values[f.key]));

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

  const runStatus = launchedTool
    ? `Copied. In ${launchedTool.name}, paste it into a new chat and send.${
        checkpoints ? ' It will stop after stage 1 for your review.' : ''
      }`
    : status === 'copied'
      ? 'Copied. Paste it into a new chat in the AI tool you use.'
      : status === 'error'
        ? 'Copy failed. Open "Show prompt", select the text and copy it by hand.'
        : missingRequired.length > 0 && personalised
          ? `${hasSituation && filledCount === 0 ? 'Your situation is in the prompt. ' : ''}Still needed: ${missingRequired
              .map((f) => f.name)
              .join(', ')}. The agent will ask for ${missingRequired.length === 1 ? 'it' : 'them'} first.`
          : filledCount > 0
            ? `${filledCount} of ${fields.length} inputs are in the prompt. Ready to run.`
            : hasSituation
              ? 'Your situation is in the prompt. Ready to run.'
              : '';

  return (
    <article className="agent" aria-labelledby={`${agent.id}-title`}>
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

      <p className="agent__text">{agent.whatItDoes}</p>

      <h4 className="section__label">How it runs</h4>
      <ol
        className="pipeline"
        style={{ '--pipeline-cols': agent.steps.length + 1 } as CSSProperties}
      >
        {agent.steps.map((step, i) => {
          const skill = skills[i];
          return (
            <li className="pipeline__step" key={step.skillId}>
              <button
                type="button"
                className="pipeline__card"
                onClick={() => openStage(skill)}
                aria-label={`Stage ${i + 1}: ${skill.name}. Open skill`}
              >
                <span className="pipeline__top">
                  <span className="pipeline__num">{i + 1}</span>
                  <span className="meta-chip">
                    <JurisdictionFlag id={skill.jurisdiction} />
                    {getJurisdiction(skill.jurisdiction).short}
                  </span>
                </span>
                <span className="pipeline__name">
                  <CategoryIcon id={skill.category} size={15} />
                  {skill.name}
                </span>
                <span className="pipeline__purpose">{step.purpose}</span>
                {step.gate && <span className="pipeline__gate">{step.gate}</span>}
                <span className="pipeline__open">
                  Open skill <ArrowRightIcon size={13} />
                </span>
              </button>
              {checkpoints && (
                <div className="pipeline__review">
                  <CheckpointIcon />
                  <span>
                    <strong>Your review:</strong> {step.review}
                  </span>
                </div>
              )}
            </li>
          );
        })}
        <li className="pipeline__step pipeline__step--final">
          <div className="pipeline__card pipeline__card--final">
            <span className="pipeline__top">
              <span className="pipeline__num">
                <CheckIcon size={13} />
              </span>
            </span>
            <span className="pipeline__name">{agent.deliverable.name}</span>
            <span className="pipeline__purpose">
              {agent.deliverable.description}
              {checkpoints ? ', with your checkpoint decisions.' : ', with the assumptions to confirm.'}
            </span>
          </div>
        </li>
      </ol>

      {/* The work itself, straight after the pipeline: the facts once, then run. */}
      <section className="agent__run" aria-labelledby={`${agent.id}-run`}>
        <h4 className="agent__run-title" id={`${agent.id}-run`}>
          Run it on your matter
        </h4>

        <SituationCard
          text={situation ?? ''}
          origin={getSituationOrigin(agent.id)}
          fieldCount={fields.length}
          fieldNoun="inputs"
          onChange={(text) => editSituation(agent.id, text)}
          onClear={() => dropSituation(agent.id)}
        />

        {fields.length > 0 && (
          <PromptFields
            fields={fields}
            values={values}
            inputs={agent.inputs}
            intro={AGENT_FORM_INTRO}
            onChange={(key, value) => setValues({ ...values, [key]: value })}
            onClear={() => setValues({})}
          />
        )}

        <label className="switch">
          <input
            type="checkbox"
            className="switch__input"
            checked={checkpoints}
            onChange={(e) => setCheckpoints(e.target.checked)}
          />
          <span className="switch__track" aria-hidden />
          <span className="switch__label">Pause for my review after each stage</span>
        </label>
        <p className="agent__hint">
          {checkpoints
            ? 'The prompt stops after every stage and waits. Reply CONTINUE to move on, or correct it — your decisions carry into the next stage. Reply "run to the end" to stop pausing.'
            : 'The prompt runs all stages in one response and lists every assumption it made for you to confirm.'}
        </p>
        <div className="agent__actions">
          <LaunchMenu ready={!!prompt} onLaunch={handleLaunch} />
          <button
            type="button"
            className={`btn ${status === 'copied' ? 'btn--copied' : 'btn--secondary'}`}
            onClick={handleCopy}
            disabled={!prompt}
          >
            {status === 'copied' ? <CheckIcon /> : <CopyIcon />}
            {status === 'copied'
              ? 'Copied'
              : status === 'error'
                ? 'Copy failed'
                : !prompt
                  ? 'Loading prompt…'
                  : personalised
                    ? 'Copy your agent prompt'
                    : 'Copy agent prompt'}
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            aria-expanded={showPrompt}
            onClick={() => setShowPrompt((v) => !v)}
          >
            {showPrompt ? 'Hide prompt' : 'Show prompt'}
          </button>
        </div>
        <p
          className={`agent__status${missingRequired.length > 0 && personalised && !launchedTool && status === 'idle' ? ' agent__status--todo' : ''}`}
          role="status"
          aria-live="polite"
        >
          {runStatus}
        </p>
        {showPrompt && (
          <div className="prompt">
            <div className="prompt__head">
              <span className="prompt__head-label">
                {personalised ? (
                  <>
                    <span className="prompt__key prompt__key--filled">Your facts</span>
                    <span className="prompt__key prompt__key--empty">Still to fill</span>
                  </>
                ) : (
                  `One prompt, ${skills.length} skills, shared legal-safety rules included once. Works with any LLM.`
                )}
              </span>
            </div>
            <pre className="prompt__code">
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
          </div>
        )}
      </section>

      <div className="agent__cols">
        <section>
          <h4 className="section__label">You get back</h4>
          <ul className="agent__list">
            {agent.outputs.map((output) => (
              <li key={output.name}>
                <strong>{output.name}</strong> — {output.description}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h4 className="section__label">When to use it</h4>
          <p className="agent__text">{agent.whenToUse}</p>
        </section>
      </div>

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
