import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { CategoryId, FacetId, JurisdictionId, SkillSummary, SortId, ViewMode } from '../types/skill';
import type { SkillFilters } from '../hooks/useSkillFilters';
import { useDialog } from '../hooks/useDialog';
import { getJurisdiction } from '../data/jurisdictions';
import { getCategory } from '../data/categories';
import { getIndustry } from '../data/industries';
import { WORKFLOW_LABELS } from '../data/tags';
import { FilterPanel } from './FilterPanel';
import { JurisdictionFlag } from './Flag';
import { SkillCard, SkillRow } from './SkillCard';
import { CatalogueShelves } from './CatalogueShelves';
import {
  trackCatalogueBriefOpened,
  trackPackDownloaded,
  trackShelfDescribe,
  trackShelfSeeAll,
} from '../lib/analytics';
import { catalogPackName } from '../lib/pack';
import { PackButton } from './PackButton';
import { getSkill } from '../data/catalog';
import { BRIEF_ID } from '../lib/search';
import { carrySituation, isSituation } from '../lib/situation';
import {
  ArrowRightIcon,
  ChevronDownIcon,
  CloseIcon,
  CompassIcon,
  FilterOffIcon,
  GridIcon,
  ListIcon,
  SearchIcon,
  SlidersIcon,
} from './Icons';

const SORT_LABEL: Record<SortId, string> = {
  relevance: 'Relevance',
  name: 'Name A–Z',
  reviewed: 'Last reviewed',
};

/** Matches the CSS breakpoint at which the sidebar replaces the drawer. */
const DESKTOP = '(min-width: 1024px)';

interface CatalogueProps {
  api: SkillFilters;
  onOpen: (skill: SkillSummary) => void;
  /** Takes the visitor to the finder in the hero. */
  onDescribe: () => void;
}

/**
 * Over the closest matches when nothing matched exactly: the Situation Brief,
 * a first look at any situation, so a search with no skill built for it still
 * ends somewhere useful.
 */
function BriefCallout({
  query,
  onOpen,
}: {
  query: string;
  onOpen: (brief: SkillSummary) => void;
}) {
  const brief = getSkill(BRIEF_ID);
  if (!brief) return null;
  return (
    <div className="brief-callout">
      <span className="brief-callout__icon" aria-hidden>
        <CompassIcon size={20} />
      </span>
      <div className="brief-callout__text">
        <p className="brief-callout__title">No skill is built for exactly this</p>
        <p className="brief-callout__body">
          Start with a <strong>Situation Brief</strong>: what kind of problem it is, the deadlines
          to check, your options and who can help, for any situation, anywhere.
          {isSituation(query) ? ' What you searched for goes into the prompt.' : ''}
        </p>
      </div>
      <button type="button" className="btn btn--primary" onClick={() => onOpen(brief)}>
        Get a Situation Brief
        <ArrowRightIcon size={14} />
      </button>
    </div>
  );
}

export function Catalogue({ api, onOpen, onDescribe }: CatalogueProps) {
  const {
    filters,
    sort,
    results,
    total,
    approximate,
    activeCount,
    isFiltered,
    setQuery,
    setSort,
    setFacet,
    clearFilters,
  } = api;
  const [view, setView] = useState<ViewMode>(getInitialView);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  // Until something is searched or filtered, the catalogue is a board of
  // practice areas instead of one wall of every skill. Choosing places keeps
  // the board, which has its own strip for them. Choosing a sort order or the
  // list layout says "give me everything", so those show the flat list, and
  // so does the explicit "Show as one list".
  const [oneList, setOneList] = useState(false);
  const browsing =
    filters.query.trim() === '' &&
    activeCount === filters.jurisdictions.length &&
    sort === 'relevance' &&
    view === 'grid';
  const shelved = browsing && !oneList;
  const areaCount = new Set(results.map(({ skill }) => skill.category)).size;
  const shelfSkills = useMemo(() => results.map(({ skill }) => skill), [results]);
  const packIds = useMemo(() => results.map(({ skill }) => skill.id), [results]);
  const packName = useMemo(() => catalogPackName(filters), [filters]);

  // An area opened from the board. "All practice areas" goes back to the same
  // area on the board, with the places that were chosen there.
  const [lastArea, setLastArea] = useState<CategoryId>();
  const placesBefore = useRef<{ board: JurisdictionId[]; area: JurisdictionId[] } | null>(null);
  const inArea =
    !shelved &&
    view === 'grid' &&
    filters.query.trim() === '' &&
    filters.categories.length > 0 &&
    activeCount === filters.jurisdictions.length + filters.categories.length;

  // The control just pressed goes away with its view, so focus moves with the
  // visitor. Runs before paint: the page never shows the wrong place first.
  const moving = useRef(false);
  const mainRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!moving.current) return;
    moving.current = false;
    if (!shelved) {
      mainRef.current?.focus({ preventScroll: true });
      return;
    }
    const shelf = lastArea && document.getElementById(`shelf-${lastArea}`);
    if (!shelf) return;
    shelf.scrollIntoView({ behavior: 'instant', block: 'center' });
    shelf.focus({ preventScroll: true });
  }, [shelved, lastArea]);

  const seeAll = (id: CategoryId, places: JurisdictionId[] = filters.jurisdictions) => {
    placesBefore.current = { board: filters.jurisdictions, area: places };
    moving.current = true;
    setLastArea(id);
    setFacet('jurisdictions', places);
    setFacet('categories', [id]);
    trackShelfSeeAll(id);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    rootRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  const backToAreas = () => {
    const before = placesBefore.current;
    // Places changed inside the area were changed on purpose, so they stay.
    if (before && before.area.join() === filters.jurisdictions.join()) setFacet('jurisdictions', before.board);
    placesBefore.current = null;
    moving.current = true;
    setLastArea(filters.categories[0]);
    setFacet('categories', []);
    setSort('relevance');
    setOneList(false);
  };

  useEffect(() => {
    try {
      localStorage.setItem('legal-skills:view', view);
    } catch {
      // Private browsing or blocked storage — the layout just won't persist.
    }
  }, [view]);

  // "/" focuses search, the way most catalogue UIs behave. Ignored while the
  // user is already typing somewhere, so it never eats a literal slash.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = document.activeElement;
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) return;
      if (el instanceof HTMLElement && el.isContentEditable) return;
      e.preventDefault();
      inputRef.current?.focus();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // The drawer only exists below the desktop breakpoint; widening the window
  // past it closes the drawer so the scroll lock is not left behind.
  useEffect(() => {
    if (!drawerOpen) return;
    const mq = window.matchMedia(DESKTOP);
    const onChange = () => {
      if (mq.matches) setDrawerOpen(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [drawerOpen]);

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  return (
    <div className={`library${shelved ? ' library--board' : ''}`} ref={rootRef}>
      <div className="toolbar">
        <div className="search">
          <SearchIcon className="search__icon" />
          <input
            ref={inputRef}
            type="search"
            className="search__input"
            placeholder="Search skills, tags, prompts…"
            value={filters.query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search skills"
          />
          {filters.query ? (
            <button
              type="button"
              className="search__clear"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
            >
              <CloseIcon size={15} />
            </button>
          ) : (
            <span className="search__kbd" aria-hidden>
              <kbd>/</kbd>
            </span>
          )}
        </div>

        <div className="toolbar__controls">
          <button
            type="button"
            className="btn btn--secondary toolbar__filters"
            onClick={() => setDrawerOpen(true)}
          >
            <SlidersIcon />
            Filters
            {activeCount > 0 && <span className="count-badge">{activeCount}</span>}
          </button>

          <div className="select">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortId)}
              aria-label="Sort skills"
            >
              {(Object.keys(SORT_LABEL) as SortId[]).map((id) => (
                <option key={id} value={id}>
                  {SORT_LABEL[id]}
                </option>
              ))}
            </select>
            <ChevronDownIcon className="select__chevron" />
          </div>

          <div className="view-toggle" role="group" aria-label="Layout">
            <button
              type="button"
              aria-pressed={view === 'grid'}
              aria-label="Grid view"
              title="Grid view"
              onClick={() => setView('grid')}
            >
              <GridIcon />
            </button>
            <button
              type="button"
              aria-pressed={view === 'list'}
              aria-label="List view"
              title="List view"
              onClick={() => setView('list')}
            >
              <ListIcon />
            </button>
          </div>
        </div>
      </div>

      <div className="catalogue__layout">
        {/* The board has its own places and areas, so the panel that repeats
            them waits until there are results to narrow down. */}
        {!shelved && (
          <aside className="catalogue__sidebar" aria-label="Filters">
            <FilterPanel api={api} />
          </aside>
        )}

        <div className="catalogue__main" ref={mainRef} tabIndex={-1}>
          <div className="results-bar">
            <span className="results-bar__left">
              {inArea && (
                <button type="button" className="results-bar__back" onClick={backToAreas}>
                  <ArrowRightIcon size={14} />
                  All practice areas
                </button>
              )}
              <span role="status" aria-live="polite">
                {approximate && results.length > 0 ? (
                  <>
                    No exact match, so showing the <strong>{results.length}</strong> closest{' '}
                    {results.length === 1 ? 'skill' : 'skills'}, best first
                  </>
                ) : shelved ? (
                  <>
                    <strong>{results.length}</strong> skills in <strong>{areaCount}</strong> practice
                    areas
                  </>
                ) : (
                  <>
                    Showing <strong>{results.length}</strong> of <strong>{total}</strong> skills
                  </>
                )}
              </span>
            </span>
            <span className="results-bar__actions">
              {/* Everything in view, in one file to install. Not for closest
                  matches, which are a fallback rather than a selection. */}
              {!approximate && results.length > 0 && (
                <PackButton
                  ids={packIds}
                  {...packName}
                  label={
                    results.length === total
                      ? `Download all ${total} as a skill pack`
                      : results.length === 1
                        ? 'Download as a skill pack'
                        : `Download these ${results.length} as a skill pack`
                  }
                  onDownloaded={(count) => trackPackDownloaded(isFiltered ? 'filtered' : 'all', count)}
                />
              )}
              {browsing && (
                <button type="button" className="link-btn" onClick={() => setOneList(!oneList)}>
                  {oneList ? 'Group by practice area' : 'Show as one list'}
                </button>
              )}
              {isFiltered && !shelved && (
                <button type="button" className="link-btn" onClick={clearFilters}>
                  Reset all
                </button>
              )}
            </span>
          </div>

          {!shelved && <ActiveFilters api={api} />}

          {approximate && (
            <BriefCallout
              query={filters.query}
              onOpen={(brief) => {
                trackCatalogueBriefOpened();
                // A described situation carries into the brief, as from the finder.
                if (isSituation(filters.query)) carrySituation(brief.id, filters.query);
                onOpen(brief);
              }}
            />
          )}

          {shelved ? (
            <CatalogueShelves
              skills={shelfSkills}
              places={filters.jurisdictions}
              onPlaces={(places) => setFacet('jurisdictions', places)}
              onOpen={onOpen}
              onSeeAll={seeAll}
              onDescribe={() => {
                trackShelfDescribe();
                onDescribe();
              }}
              initialOpen={lastArea}
            />
          ) : results.length === 0 ? (
            <div className="empty">
              <div className="empty__icon">
                <FilterOffIcon />
              </div>
              <p className="empty__title">No skills match those filters</p>
              <p className="empty__body">
                Try a broader search term, or clear the filters to see all {total} skills.
              </p>
              <button type="button" className="btn btn--primary" onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          ) : view === 'grid' ? (
            <div className="grid">
              {results.map(({ skill }) => (
                <SkillCard key={skill.id} skill={skill} onOpen={onOpen} />
              ))}
            </div>
          ) : (
            <div className="list">
              {results.map(({ skill }) => (
                <SkillRow key={skill.id} skill={skill} onOpen={onOpen} />
              ))}
            </div>
          )}
        </div>
      </div>

      {drawerOpen && (
        <FilterDrawer api={api} onClose={closeDrawer} resultCount={results.length} />
      )}
    </div>
  );
}

/** The current selection as removable chips, so no filter is ever out of sight. */
function ActiveFilters({ api }: { api: SkillFilters }) {
  const { filters, toggle } = api;

  const chips: { facet: FacetId; value: string; label: string; icon?: ReactNode }[] = [
    ...filters.jurisdictions.map((id) => ({
      facet: 'jurisdictions' as const,
      value: id,
      label: getJurisdiction(id).name,
      icon: <JurisdictionFlag id={id} />,
    })),
    ...filters.categories.map((id) => ({
      facet: 'categories' as const,
      value: id,
      label: getCategory(id).name,
    })),
    ...filters.tasks.map((id) => ({
      facet: 'tasks' as const,
      value: id,
      label: WORKFLOW_LABELS[id],
    })),
    ...filters.industries.map((id) => ({
      facet: 'industries' as const,
      value: id,
      label: getIndustry(id).name,
    })),
    ...filters.tags.map((tag) => ({ facet: 'tags' as const, value: tag, label: `#${tag}` })),
  ];

  if (chips.length === 0) return null;

  return (
    <div className="active-filters">
      {chips.map((chip) => (
        <button
          key={`${chip.facet}:${chip.value}`}
          type="button"
          className="active-chip"
          onClick={() => toggle(chip.facet, chip.value)}
          aria-label={`Remove filter: ${chip.label}`}
        >
          {chip.icon}
          {chip.label}
          <CloseIcon size={12} />
        </button>
      ))}
    </div>
  );
}

interface FilterDrawerProps {
  api: SkillFilters;
  resultCount: number;
  onClose: () => void;
}

function FilterDrawer({ api, resultCount, onClose }: FilterDrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useDialog(drawerRef, closeRef, onClose);

  return (
    <div
      className="overlay overlay--drawer"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="drawer"
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="filter-drawer-title"
      >
        <header className="drawer__head">
          <h2 className="drawer__title" id="filter-drawer-title">
            Filters
          </h2>
          <button
            ref={closeRef}
            type="button"
            className="sheet__close"
            onClick={onClose}
            aria-label="Close filters"
          >
            <CloseIcon />
          </button>
        </header>
        <div className="drawer__body">
          <FilterPanel api={api} showHeader={false} />
        </div>
        <footer className="drawer__foot">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={api.clearFilters}
            disabled={!api.isFiltered}
          >
            Clear all
          </button>
          <button type="button" className="btn btn--primary" onClick={onClose}>
            Show {resultCount} {resultCount === 1 ? 'skill' : 'skills'}
          </button>
        </footer>
      </div>
    </div>
  );
}

function getInitialView(): ViewMode {
  try {
    const stored = localStorage.getItem('legal-skills:view');
    if (stored === 'grid' || stored === 'list') return stored;
  } catch {
    // Storage unavailable; fall back to the default.
  }
  return 'grid';
}
