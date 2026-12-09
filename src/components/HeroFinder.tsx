import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { SkillSummary } from '../types/skill';
import { skills, useSkillDetails } from '../data/catalog';
import { getJurisdiction } from '../data/jurisdictions';
import { getCategory } from '../data/categories';
import { buildIndex, closestMatches } from '../lib/search';
import { trackFinderBrowse, trackFinderResultOpened } from '../lib/analytics';
import { JurisdictionFlag } from './Flag';
import { ArrowRightIcon, CloseIcon, SearchIcon } from './Icons';

/** How many matches the panel shows before handing over to the catalogue. */
const SHOWN = 6;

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
export function HeroFinder({ onOpen, onBrowse, initialQuery = '', autoFocus = false }: HeroFinderProps) {
  const [query, setQuery] = useState(initialQuery);
  const [active, setActive] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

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
  const index = useMemo(() => buildIndex(skills, details), [details]);
  const ranked = useMemo(() => closestMatches(index, query), [index, query]);
  const shown = ranked.slice(0, SHOWN);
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

  function update(next: string) {
    setQuery(next);
    setActive(0);
    setDismissed(false);
  }

  function choose(skill: SkillSummary) {
    trackFinderResultOpened(skill);
    setDismissed(true);
    onOpen(skill);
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
    if (!open || shown.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % shown.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i - 1 + shown.length) % shown.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(shown[active].skill);
    }
  }

  const optionId = (i: number) => `${listId}-opt-${i}`;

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
          aria-activedescendant={open && shown.length > 0 ? optionId(active) : undefined}
          aria-label="Describe your legal task or situation"
          placeholder="Describe your situation, e.g. “a supplier sent us a statutory demand”"
          value={query}
          onChange={(e) => update(e.target.value)}
          onFocus={() => setDismissed(false)}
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
        <div className="finder__panel">
          {shown.length > 0 ? (
            <>
              <p className="finder__caption" role="status" aria-live="polite">
                {ranked.length === 1
                  ? 'Best match'
                  : ranked.length <= SHOWN
                    ? `${ranked.length} matches`
                    : `Best ${shown.length} of ${ranked.length} matches`}
              </p>
              <ul className="finder__list" id={listId} role="listbox" aria-label="Matching skills">
                {shown.map(({ skill }, i) => {
                  const j = getJurisdiction(skill.jurisdiction);
                  return (
                    <li
                      key={skill.id}
                      id={optionId(i)}
                      role="option"
                      aria-selected={i === active}
                      className={`finder__option${i === active ? ' finder__option--active' : ''}`}
                      onPointerEnter={() => setActive(i)}
                      // Keep focus in the input, so typing can continue.
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => choose(skill)}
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
                })}
              </ul>
              <div className="finder__foot">
                <span className="finder__hint" aria-hidden>
                  <kbd>↑</kbd>
                  <kbd>↓</kbd> to move · <kbd>Enter</kbd> to open
                </span>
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
