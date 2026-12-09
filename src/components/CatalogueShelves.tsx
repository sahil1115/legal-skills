import { useMemo } from 'react';
import type { Category, CategoryId, JurisdictionId, SkillSummary } from '../types/skill';
import { categories } from '../data/categories';
import { getJurisdiction, jurisdictions } from '../data/jurisdictions';
import { JurisdictionFlag } from './Flag';
import { SkillCard } from './SkillCard';
import { ArrowRightIcon, CategoryIcon } from './Icons';

/** Skills shown on each shelf before "See all". Two rows of three on desktop. */
const PER_SHELF = 6;

interface Shelf {
  category: Category;
  total: number;
  covers: JurisdictionId[];
  picks: SkillSummary[];
}

/**
 * Picks round-robin across jurisdictions, in registry order, so a shelf shows
 * the spread of regimes it covers rather than six Global skills in a row.
 * Deterministic, so the catalogue looks the same on every visit.
 */
function spread(list: SkillSummary[]): SkillSummary[] {
  const queues = jurisdictions
    .map((j) => list.filter((s) => s.jurisdiction === j.id))
    .filter((q) => q.length > 0);
  const picked: SkillSummary[] = [];
  while (picked.length < PER_SHELF && queues.some((q) => q.length > 0)) {
    for (const queue of queues) {
      const next = queue.shift();
      if (next && picked.length < PER_SHELF) picked.push(next);
    }
  }
  return picked;
}

function buildShelves(skills: SkillSummary[]): Shelf[] {
  return categories
    .map((category) => {
      const inArea = skills.filter((s) => s.category === category.id);
      return {
        category,
        total: inArea.length,
        covers: jurisdictions.map((j) => j.id).filter((id) => inArea.some((s) => s.jurisdiction === id)),
        picks: spread(inArea),
      };
    })
    .filter((shelf) => shelf.total > 0);
}

const shelfId = (id: CategoryId) => `shelf-${id}`;

interface CatalogueShelvesProps {
  skills: SkillSummary[];
  onOpen: (skill: SkillSummary) => void;
  onSeeAll: (category: CategoryId) => void;
}

/**
 * The unfiltered catalogue, grouped by practice area. Each shelf is a short,
 * representative selection with a way into the full area, so a visitor with
 * no particular question can take in the whole catalogue at a glance rather
 * than scrolling a wall of every skill. Any search, filter, sort or the list
 * layout shows the flat results instead.
 */
export function CatalogueShelves({ skills, onOpen, onSeeAll }: CatalogueShelvesProps) {
  const shelves = useMemo(() => buildShelves(skills), [skills]);

  const jumpTo = (id: CategoryId) => {
    const el = document.getElementById(shelfId(id));
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    // Keyboard users continue from the shelf they jumped to, not the index.
    el.focus({ preventScroll: true });
  };

  return (
    <div className="shelves">
      <nav className="shelves__index" aria-label="Practice areas">
        <span className="shelves__index-label">Jump to</span>
        <div className="shelves__index-list">
          {shelves.map(({ category, total }) => (
            <button
              type="button"
              className="shelves__jump"
              key={category.id}
              onClick={() => jumpTo(category.id)}
            >
              <CategoryIcon id={category.id} size={14} />
              {category.name}
              <span className="shelves__jump-count">{total}</span>
            </button>
          ))}
        </div>
      </nav>

      {shelves.map(({ category, total, covers, picks }) => (
        <section
          className="shelf"
          id={shelfId(category.id)}
          key={category.id}
          tabIndex={-1}
          aria-labelledby={`${shelfId(category.id)}-title`}
        >
          <header className="shelf__head">
            <span className="shelf__icon" aria-hidden>
              <CategoryIcon id={category.id} size={18} />
            </span>
            <div className="shelf__heading">
              <h3 className="shelf__title" id={`${shelfId(category.id)}-title`}>
                {category.name}
                <span className="shelf__count">
                  {total} {total === 1 ? 'skill' : 'skills'}
                </span>
              </h3>
              <p className="shelf__blurb">{category.blurb}</p>
              <p className="shelf__covers">
                <span className="sr-only">Covers: </span>
                {covers.map((id) => (
                  <span className="shelf__flag" key={id} title={getJurisdiction(id).name}>
                    <JurisdictionFlag id={id} />
                    <span className="shelf__flag-name">{getJurisdiction(id).short}</span>
                  </span>
                ))}
              </p>
            </div>
            {total > picks.length && (
              <button type="button" className="shelf__all" onClick={() => onSeeAll(category.id)}>
                See all {total}
                <ArrowRightIcon size={14} />
              </button>
            )}
          </header>

          <div className="shelf__row">
            {picks.map((skill) => (
              <SkillCard key={skill.id} skill={skill} onOpen={onOpen} showCategory={false} />
            ))}
            {total > picks.length && (
              <button
                type="button"
                className="shelf__more"
                onClick={() => onSeeAll(category.id)}
                aria-label={`See all ${total} ${category.name} skills`}
              >
                <span className="shelf__more-count">+{total - picks.length}</span>
                <span className="shelf__more-label">more in {category.name}</span>
                <ArrowRightIcon size={16} />
              </button>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
