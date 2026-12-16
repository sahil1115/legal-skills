import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { Agent, SkillSummary } from '../types/skill';
import { skills, skillsById, useSkillDetails } from '../data/catalog';
import { getJurisdiction } from '../data/jurisdictions';
import { getCategory } from '../data/categories';
import { agentsById } from '../data/agents';
import { readSituation } from '../data/intents';
import { BRIEF_ID, buildIndex, closestMatches, isWeakFit, parseSituation } from '../lib/search';
import { carrySituation, isSituation } from '../lib/situation';
import {
  trackFinderAgentOpened,
  trackFinderBriefOpened,
  trackFinderBrowse,
  trackFinderResultOpened,
} from '../lib/analytics';
import { JurisdictionFlag } from './Flag';
import { FinderPreview } from './FinderPreview';
import { AgentIcon, ArrowRightIcon, CheckIcon, CloseIcon, CompassIcon, SearchIcon } from './Icons';

/** How many matches the panel shows before handing over to the catalogue. */
const SHOWN = 5;
/** Fewer when an agent is recommended too, so the panel stays the same height. */
const SHOWN_WITH_AGENT = 4;
/**
 * How long the pointer rests on a row before it becomes the active one. Long
 * enough that crossing rows on the way to the preview does not swap it, short
 * enough not to be felt.
 */
const HOVER_DELAY_MS = 90;
/** Where the preview pane appears beside the list. Matches index.css. */
const WIDE = '(min-width: 1140px)';

/**
 * One row of the results list: a skill, the agent for the whole workflow, or
 * the Situation Brief for anything no skill is built for.
 */
type FinderOption =
  | { kind: 'skill'; skill: SkillSummary }
  | { kind: 'agent'; agent: Agent }
  | { kind: 'brief'; skill: SkillSummary };

/** The Situation Brief, offered on its own row rather than ranked. */
const brief = skillsById.get(BRIEF_ID);
/** Everything else, ranked against what was typed. */
const rankable = skills.filter((s) => s.id !== BRIEF_ID);

/**
 * Real situations, phrased the way people describe them. Each one lands on a
 * specific skill, so a first-time visitor sees the finder work in one click.
 */
const EXAMPLES = [
  'A supplier sent us a statutory demand',
  'Data breach affecting customers in the EU and UK',
  'An employee wants to work from Spain',
  'Our contractor might really be an employee in California',
  'We need to lay off staff in Ireland and France',
  'Dispute a tax reassessment in Canada',
];

interface HeroFinderProps {
  onOpen: (skill: SkillSummary) => void;
  /** Hands the query to the full catalogue and scrolls to it. */
  onBrowse: (query: string) => void;
  /** Opens a recommended agent on the Agents tab. */
  onOpenAgent: (agentId: string) => void;
  /** Text already typed into the pre-rendered page before the app loaded. */
  initialQuery?: string;
  /** Whether that input had focus, so typing can carry straight on. */
  autoFocus?: boolean;
}

/**
 * The hero's primary action: describe a situation in plain words and get the
 * skills that fit, ranked, without scrolling or learning the filters first.
 *
 * Implements the ARIA combobox pattern: the input owns a listbox of results,
 * arrow keys move the active option, Enter opens it and Escape closes the
 * panel. What is typed stays in the browser — it is never put in the URL or
 * sent to analytics.
 */
export function HeroFinder({
  onOpen,
  onBrowse,
  onOpenAgent,
  initialQuery = '',
  autoFocus = false,
}: HeroFinderProps) {
  const [query, setQuery] = useState(initialQuery);
  const [active, setActive] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(hoverTimer.current), []);

  // Someone who started typing before the app loaded carries straight on,
  // with the caret at the end of what they typed.
  useEffect(() => {
    const input = inputRef.current;
    if (!autoFocus || !input) return;
    input.focus({ preventScroll: true });
    input.setSelectionRange(input.value.length, input.value.length);
  }, [autoFocus]);

  // The same trimmed set the catalogue shows, so "see all" never surprises.
  const details = useSkillDetails();
  const index = useMemo(() => buildIndex(rankable, details), [details]);
  const ranked = useMemo(() => closestMatches(index, query), [index, query]);

  // What the finder understood: the situation, the places named, and the
  // agent that runs the whole workflow when there is one. Shown in the panel,
  // so a visitor can see why these results and not others.
  const reading = useMemo(() => readSituation(query), [query]);
  const { jurisdictions: places, placeNames } = useMemo(() => parseSituation(query), [query]);
  const agent = reading.agentId ? agentsById.get(reading.agentId) : undefined;
  const situation = reading.intents[0];

  // No visitor is left with a list of near-misses. When nothing fits well,
  // the finder says so and leads with the Situation Brief; otherwise the brief
  // waits under the matches for anyone they do not suit. Scores are compared
  // only once the prompt bodies are indexed, so a slow load cannot make a good
  // match look weak.
  const weak =
    brief !== undefined && (ranked.length === 0 || (details !== null && isWeakFit(ranked, query)));
  const shown = ranked.slice(0, agent ? SHOWN_WITH_AGENT : SHOWN);
  const briefOption: FinderOption[] = brief ? [{ kind: 'brief', skill: brief }] : [];
  const options: FinderOption[] = [
    ...(weak ? briefOption : []),
    ...shown.map(({ skill }): FinderOption => ({ kind: 'skill', skill })),
    ...(agent ? [{ kind: 'agent', agent } as const] : []),
    ...(weak ? [] : briefOption),
  ];
  const hasQuery = query.trim() !== '';
  const open = hasQuery && !dismissed;

  // A click anywhere outside the finder closes the panel without clearing it.
  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setDismissed(true);
    }
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  // On wide screens the panel, with its preview, can open below the fold.
  // Each time it opens, bring the whole of it into view; while it stays open
  // the page stays put. Phones keep their own scrolling around the keyboard.
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const panel = panelRef.current;
    if (!open || !panel || !window.matchMedia(WIDE).matches) return;
    const hidden = panel.getBoundingClientRect().bottom - window.innerHeight;
    if (hidden <= 24) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollBy({ top: hidden + 16, behavior: reduce ? 'auto' : 'smooth' });
  }, [open]);

  function update(next: string) {
    clearTimeout(hoverTimer.current);
    setQuery(next);
    setActive(0);
    setDismissed(false);
  }

  function choose(option: FinderOption) {
    setDismissed(true);
    if (option.kind === 'agent') {
      trackFinderAgentOpened(option.agent.id);
      carrySituation(option.agent.id, query);
      onOpenAgent(option.agent.id);
    } else if (option.kind === 'brief') {
      trackFinderBriefOpened(weak);
      carrySituation(option.skill.id, query);
      onOpen(option.skill);
    } else {
      trackFinderResultOpened(option.skill);
      // What they described goes into the prompt, so it is never typed twice.
      carrySituation(option.skill.id, query);
      onOpen(option.skill);
    }
  }

  function browse() {
    trackFinderBrowse();
    setDismissed(true);
    onBrowse(query.trim());
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape') {
      if (open) setDismissed(true);
      else update('');
      return;
    }
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter') && hasQuery) {
      setDismissed(false);
      e.preventDefault();
      return;
    }
    if (!open || options.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % options.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i - 1 + options.length) % options.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(options[Math.min(active, options.length - 1)]);
    }
  }

  const optionId = (i: number) => `${listId}-opt-${i}`;
  const current: FinderOption | undefined = options[Math.min(active, options.length - 1)];

  return (
    <div className="finder" ref={rootRef}>
      <div className={`finder__box${open ? ' finder__box--open' : ''}`}>
        <SearchIcon size={20} className="finder__icon" />
        <input
          ref={inputRef}
          className="finder__input"
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && options.length > 0 ? optionId(active) : undefined}
          aria-label="Describe your legal task or situation"
          placeholder="Describe your situation, e.g. “a supplier sent us a statutory demand”"
          value={query}
          onChange={(e) => update(e.target.value)}
          onFocus={() => setDismissed(false)}
          // Back from a skill, the input can still have focus; a click on it
          // brings the results (and the preview) back.
          onClick={() => setDismissed(false)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
        />
        {hasQuery && (
          <button
            type="button"
            className="finder__clear"
            aria-label="Clear"
            onClick={() => {
              update('');
              inputRef.current?.focus();
            }}
          >
            <CloseIcon size={16} />
          </button>
        )}
      </div>

      {open && (
        <div
          className={`finder__panel${options.length > 0 ? ' finder__panel--split' : ''}`}
          ref={panelRef}
        >
          {options.length > 0 ? (
            <>
              <div className="finder__results">
                <div className="finder__head">
                  {situation || places.length > 0 ? (
                    <p className="finder__reading">
                      <span className="finder__reading-label">Reading this as</span>
                      {situation && (
                        <span className="finder__tag finder__tag--situation">{situation.label}</span>
                      )}
                      {places.map((id) => {
                        const j = getJurisdiction(id);
                        const named = placeNames[id];
                        // A place inside a jurisdiction keeps its own name, with
                        // the jurisdiction whose skills will be shown beside it.
                        return named ? (
                          <span
                            className="finder__tag"
                            key={id}
                            title={`Skills for ${named.join(' and ')} are written under ${j.name} law`}
                          >
                            <JurisdictionFlag id={id} size={14} />
                            {named.join(', ')}
                            <span className="finder__tag-note">{j.short}</span>
                          </span>
                        ) : (
                          <span className="finder__tag" key={id}>
                            <JurisdictionFlag id={id} size={14} />
                            {j.name}
                          </span>
                        );
                      })}
                    </p>
                  ) : null}
                  <p className="finder__caption" role="status" aria-live="polite">
                    {weak
                      ? 'No skill built for this yet'
                      : ranked.length === 1
                        ? 'Best match'
                        : ranked.length <= shown.length
                          ? `${ranked.length} matches`
                          : `Best ${shown.length} of ${ranked.length} matches`}
                    {agent ? ' and a workflow' : ''}
                  </p>
                </div>
                <ul className="finder__list" id={listId} role="listbox" aria-label="Matching skills">
                  {options.map((option, i) => {
                    const common = {
                      id: optionId(i),
                      role: 'option',
                      'aria-selected': i === active,
                      onPointerEnter: () => {
                        clearTimeout(hoverTimer.current);
                        hoverTimer.current = setTimeout(() => setActive(i), HOVER_DELAY_MS);
                      },
                      onPointerLeave: () => clearTimeout(hoverTimer.current),
                      // Keep focus in the input, so typing can continue.
                      onPointerDown: (e: React.PointerEvent) => e.preventDefault(),
                      onClick: () => choose(option),
                    } as const;
                    if (option.kind === 'brief') {
                      return (
                        <li
                          key={option.skill.id}
                          {...common}
                          className={`finder__option finder__option--brief${weak ? ' finder__option--lead' : ''}${i === active ? ' finder__option--active' : ''}`}
                        >
                          <span className="finder__brief-icon" aria-hidden>
                            <CompassIcon size={18} />
                          </span>
                          <span className="finder__text">
                            <span className="finder__kicker">
                              {weak ? 'Start with a first look' : 'None of these quite right?'}
                            </span>
                            <span className="finder__name">{option.skill.name}</span>
                            <span className="finder__desc">
                              {weak
                                ? 'The kind of problem, the deadlines, your options and who can help.'
                                : 'A first look at any situation, anywhere: the law, the clock, your options.'}
                            </span>
                          </span>
                          <span className="finder__area">Any matter</span>
                          <ArrowRightIcon size={15} className="finder__go" />
                        </li>
                      );
                    }
                    if (option.kind === 'agent') {
                      const a = option.agent;
                      return (
                        <li
                          key={a.id}
                          {...common}
                          className={`finder__option finder__option--agent${i === active ? ' finder__option--active' : ''}`}
                        >
                          <span className="finder__agent-icon" aria-hidden>
                            <AgentIcon size={18} />
                          </span>
                          <span className="finder__text">
                            <span className="finder__kicker">Or run the whole workflow</span>
                            <span className="finder__name">{a.name}</span>
                            <span className="finder__desc">
                              {a.steps.length} skills in sequence, pausing for your review, ending with{' '}
                              {/^[aeiou]/i.test(a.deliverable.name) ? 'an' : 'a'}{' '}
                              {a.deliverable.name.toLowerCase()}.
                            </span>
                          </span>
                          <span className="finder__area">Agent</span>
                          <ArrowRightIcon size={15} className="finder__go" />
                        </li>
                      );
                    }
                    const { skill } = option;
                    const j = getJurisdiction(skill.jurisdiction);
                    const row = (
                      <li
                        key={skill.id}
                        {...common}
                        className={`finder__option${i === active ? ' finder__option--active' : ''}`}
                      >
                        <span className="finder__juris" title={j.name}>
                          <JurisdictionFlag id={skill.jurisdiction} size={16} />
                          <span className="finder__juris-label">{j.short}</span>
                        </span>
                        <span className="finder__text">
                          <span className="finder__name">{skill.name}</span>
                          <span className="finder__desc">{skill.description}</span>
                        </span>
                        <span className="finder__area">{getCategory(skill.category).name}</span>
                        <ArrowRightIcon size={15} className="finder__go" />
                      </li>
                    );
                    // Under a leading brief, the matches are named for what they are.
                    return weak && i === 1
                      ? [
                          <li key="closest" role="presentation" className="finder__group">
                            Closest skills · check they fit
                          </li>,
                          row,
                        ]
                      : row;
                  })}
                </ul>
                <div className="finder__foot">
                  {isSituation(query) ? (
                    <span className="finder__hint finder__hint--carry">
                      <CheckIcon size={13} />
                      What you wrote goes into the prompt
                    </span>
                  ) : (
                    <span className="finder__hint" aria-hidden>
                      <kbd>↑</kbd>
                      <kbd>↓</kbd> to move · <kbd>Enter</kbd> to open
                    </span>
                  )}
                  <button
                    type="button"
                    className="finder__all"
                    onPointerDown={(e) => e.preventDefault()}
                    onClick={browse}
                  >
                    See all matches in the catalogue
                    <ArrowRightIcon size={14} />
                  </button>
                </div>
              </div>
              {current?.kind === 'skill' || current?.kind === 'brief' ? (
                <FinderPreview
                  kind="skill"
                  skill={current.skill}
                  query={query}
                  onOpen={() => choose(current)}
                />
              ) : current?.kind === 'agent' ? (
                <FinderPreview
                  kind="agent"
                  agent={current.agent}
                  query={query}
                  onOpen={() => choose(current)}
                />
              ) : null}
            </>
          ) : (
            <div className="finder__empty" id={listId} role="listbox" aria-label="Matching skills">
              <p className="finder__empty-title" role="status" aria-live="polite">
                No close match yet
              </p>
              <p className="finder__empty-body">
                Try describing it differently, or name the area of law, the document or the
                country.
              </p>
            </div>
          )}
        </div>
      )}

      <div className="finder__examples" aria-label="Example situations">
        <span className="finder__examples-label">Try</span>
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            className="finder__chip"
            onClick={() => {
              update(example);
              inputRef.current?.focus();
            }}
          >
            {example}
          </button>
        ))}
      </div>
    </div>
  );
}
