import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Category, CategoryId, JurisdictionId, SkillSummary } from '../types/skill';
import { categories } from '../data/categories';
import { skills as everySkill } from '../data/catalog';
import { getJurisdiction, jurisdictions } from '../data/jurisdictions';
import { JurisdictionFlag } from './Flag';
import { ArrowRightIcon, CategoryIcon, ChevronDownIcon, CompassIcon } from './Icons';

/** Skills named on each shelf before "See all". */
const PER_SHELF = 3;

/** The places offered above the shelves, with how many skills each holds. */
const PLACES = jurisdictions
  .map(({ id, name }) => ({ id, name, count: everySkill.filter((s) => s.jurisdiction === id).length }))
  .filter((place) => place.count > 0);

interface Shelf {
  category: Category;
  /** Skills written for the places chosen, or all of them when none is. */
  total: number;
  /** Global skills in this area that the chosen places leave out. */
  anywhere: number;
  picks: SkillSummary[];
  /** Skills by place, offered as ways in while no place is chosen. */
  slices: { id: JurisdictionId; count: number }[];
}

/**
 * Picks round-robin across jurisdictions, starting with the ones an area is
 * strongest in, so a shelf shows what it is best at and the spread of regimes
 * it covers. Deterministic, so the catalogue looks the same on every visit.
 */
function spread(list: SkillSummary[]): SkillSummary[] {
  const queues = jurisdictions
    .map((j) => list.filter((s) => s.jurisdiction === j.id))
    .filter((q) => q.length > 0)
    .sort((a, b) => b.length - a.length);
  const picked: SkillSummary[] = [];
  while (picked.length < PER_SHELF && queues.some((q) => q.length > 0)) {
    for (const queue of queues) {
      const next = queue.shift();
      if (next && picked.length < PER_SHELF) picked.push(next);
    }
  }
  return picked;
}

/**
 * Every practice area, always, whatever place is chosen: the board keeps its
 * shape, and an area with little written for that place is filled up with
 * Global skills, which work anywhere, rather than left empty.
 */
function buildShelves(skills: SkillSummary[], places: JurisdictionId[]): Shelf[] {
  const chosen = places.length > 0;
  return categories
    .map((category) => {
      const inArea = skills.filter((s) => s.category === category.id);
      const anywhere =
        chosen && !places.includes('global')
          ? everySkill.filter((s) => s.category === category.id && s.jurisdiction === 'global')
          : [];
      const own = spread(inArea);
      return {
        category,
        total: inArea.length,
        anywhere: anywhere.length,
        picks: [...own, ...anywhere.slice(0, PER_SHELF - own.length)],
        slices: chosen
          ? []
          : jurisdictions
              .map(({ id }) => ({ id, count: inArea.filter((s) => s.jurisdiction === id).length }))
              .filter((slice) => slice.count > 0),
      };
    })
    .filter((shelf) => shelf.picks.length > 0);
}

const plural = (n: number) => `${n} ${n === 1 ? 'skill' : 'skills'}`;

/** The element id of an area's shelf. The catalogue uses it to come back to one. */
const shelfId = (id: CategoryId) => `shelf-${id}`;

interface CatalogueShelvesProps {
  /** The skills of the chosen places; every skill when none is chosen. */
  skills: SkillSummary[];
  places: JurisdictionId[];
  onPlaces: (places: JurisdictionId[]) => void;
  onOpen: (skill: SkillSummary) => void;
  /** Opens an area in full, narrowed to some places when they are given. */
  onSeeAll: (category: CategoryId, places?: JurisdictionId[]) => void;
  /** Takes the visitor to the finder, to describe their matter instead. */
  onDescribe: () => void;
  /** The area unfolded to begin with on phones. */
  initialOpen?: CategoryId;
}

/**
 * The catalogue before anything is searched: the whole library on one board.
 *
 * Two questions anyone can answer sort it. *Where* is the strip of places
 * along the top, which redraws every shelf for the place chosen; *what* is the
 * practice areas below, each with its strongest skills, what they give back
 * and a way into the full area. The last cell is for people who cannot name
 * the area: it leads back to the finder.
 *
 * On phones each area folds to its name and count, so the whole library reads
 * as a list of areas, and opens in place.
 */
export function CatalogueShelves({
  skills,
  places,
  onPlaces,
  onOpen,
  onSeeAll,
  onDescribe,
  initialOpen,
}: CatalogueShelvesProps) {
  const shelves = useMemo(() => buildShelves(skills, places), [skills, places]);
  const [open, setOpen] = useState<CategoryId[]>(() => [initialOpen ?? categories[0].id]);

  // Where the strip swipes, keep the chosen place in sight. Only the strip
  // moves, so the page stays where it is.
  const stripRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const strip = stripRef.current;
    const chosen = strip?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (strip && chosen) strip.scrollLeft = chosen.offsetLeft - (strip.clientWidth - chosen.offsetWidth) / 2;
  }, [places]);

  // One place at a time, the way people think of where a matter is. Global
  // stays in if it was added to a place, and choosing a place again clears it.
  const choose = (id: JurisdictionId) => {
    if (places.includes(id)) onPlaces(places.filter((p) => p !== id && p !== 'global'));
    else onPlaces(id !== 'global' && places.length > 1 && places.includes('global') ? [id, 'global'] : [id]);
  };

  return (
    <div className="board">
      <div className="places" role="group" aria-label="Where is your matter?" ref={stripRef}>
        <button
          type="button"
          className="places__item"
          aria-pressed={places.length === 0}
          onClick={() => onPlaces([])}
        >
          <span className="places__all" aria-hidden>
            <CompassIcon size={15} />
          </span>
          <span className="places__name">All places</span>
          <span className="places__count">{everySkill.length}</span>
        </button>
        {PLACES.map(({ id, name, count }) => (
          <button
            key={id}
            type="button"
            className="places__item"
            aria-pressed={places.includes(id)}
            title={getJurisdiction(id).blurb}
            onClick={() => choose(id)}
          >
            <JurisdictionFlag id={id} size={22} />
            <span className="places__name">{name}</span>
            <span className="places__count">{count}</span>
          </button>
        ))}
      </div>

      <div className="board__shelves">
        {shelves.map(({ category, total, anywhere, picks, slices }) => {
          const isOpen = open.includes(category.id);
          const titleId = `${shelfId(category.id)}-title`;
          const bodyId = `${shelfId(category.id)}-body`;
          // With nothing written for the place, the area opens on its Global skills.
          const seeAll = () => (total > 0 ? onSeeAll(category.id) : onSeeAll(category.id, ['global']));
          return (
            <section
              className={`shelf${isOpen ? ' is-open' : ''}`}
              id={shelfId(category.id)}
              key={category.id}
              tabIndex={-1}
              aria-labelledby={titleId}
            >
              <header className="shelf__head">
                <span className="shelf__icon" aria-hidden>
                  <CategoryIcon id={category.id} size={19} />
                </span>
                <h3 className="shelf__title" id={titleId}>
                  {/* The name opens the area, or on phones unfolds it: one of
                      the two is ever shown. */}
                  <button type="button" className="shelf__name shelf__name--open" onClick={seeAll}>
                    {category.name}
                  </button>
                  <button
                    type="button"
                    className="shelf__name shelf__name--fold"
                    aria-expanded={isOpen}
                    aria-controls={bodyId}
                    onClick={() =>
                      setOpen(isOpen ? open.filter((id) => id !== category.id) : [...open, category.id])
                    }
                  >
                    {category.name}
                  </button>
                </h3>
                {total > 0 ? (
                  <span className="shelf__count">
                    {total}
                    <span className="sr-only"> {total === 1 ? 'skill' : 'skills'}</span>
                  </span>
                ) : (
                  <span className="shelf__count shelf__count--global">
                    <JurisdictionFlag id="global" size={16} />
                    {anywhere}
                    <span className="sr-only"> Global {anywhere === 1 ? 'skill' : 'skills'}</span>
                  </span>
                )}
                <ChevronDownIcon size={16} className="shelf__chevron" />
              </header>

              <div className="shelf__body" id={bodyId}>
                <p className="shelf__blurb">{category.blurb}</p>

                <ul className="shelf__picks" key={places.join()}>
                  {picks.map((skill) => (
                    <li key={skill.id}>
                      <button
                        type="button"
                        className="shelf__pick"
                        title={skill.description}
                        onClick={() => onOpen(skill)}
                      >
                        <span className="shelf__pick-flag" title={getJurisdiction(skill.jurisdiction).name}>
                          <JurisdictionFlag id={skill.jurisdiction} size={16} />
                          <span className="sr-only">{getJurisdiction(skill.jurisdiction).name}: </span>
                        </span>
                        <span className="shelf__pick-text">
                          <span className="shelf__pick-name">{skill.name}</span>
                          <span className="shelf__pick-gets">
                            <span className="sr-only">. You get: </span>
                            {skill.deliverables.slice(0, 3).join(' · ')}
                          </span>
                        </span>
                        <ArrowRightIcon size={14} className="shelf__pick-arrow" />
                      </button>
                    </li>
                  ))}
                </ul>

                <div className="shelf__foot">
                  {slices.length > 0 && (
                    <div className="shelf__slices" role="group" aria-label={`${category.name} by place`}>
                      {slices.map(({ id, count }) => (
                        <button
                          key={id}
                          type="button"
                          className="shelf__slice"
                          title={`${getJurisdiction(id).name}: ${plural(count)}`}
                          aria-label={`${getJurisdiction(id).name}: ${plural(count)} in ${category.name}`}
                          onClick={() => onSeeAll(category.id, [id])}
                        >
                          <JurisdictionFlag id={id} size={16} />
                        </button>
                      ))}
                    </div>
                  )}
                  {total > 0 && anywhere > 0 && (
                    <button
                      type="button"
                      className="shelf__global"
                      title={`Include ${plural(anywhere)} that ${anywhere === 1 ? 'works' : 'work'} in any jurisdiction`}
                      onClick={() => onSeeAll(category.id, [...places, 'global'])}
                    >
                      <JurisdictionFlag id="global" size={16} />+{anywhere} Global
                    </button>
                  )}
                  {total === 0 && <span className="shelf__none">Global, for any country</span>}
                  <button
                    type="button"
                    className="shelf__all"
                    onClick={seeAll}
                    aria-label={
                      total > 0
                        ? `See ${total === 1 ? '1' : `all ${total}`} in ${category.name}`
                        : `See all ${anywhere} Global in ${category.name}`
                    }
                  >
                    See {total === 1 ? '1' : `all ${total > 0 ? total : anywhere}`}
                    <ArrowRightIcon size={14} />
                  </button>
                </div>
              </div>
            </section>
          );
        })}

        <section className="shelf-help" aria-labelledby="shelf-help-title">
          <span className="shelf-help__icon" aria-hidden>
            <CompassIcon size={20} />
          </span>
          <h3 className="shelf-help__title" id="shelf-help-title">
            Not sure which area fits?
          </h3>
          <p className="shelf-help__text">
            Say what happened in your own words. The finder names the skill for it, wherever you are.
          </p>
          <button type="button" className="shelf-help__btn" onClick={onDescribe}>
            Describe my situation
            <ArrowRightIcon size={15} />
          </button>
        </section>
      </div>
    </div>
  );
}
