import type { SkillSummary } from '../types/skill';
import { getJurisdiction } from '../data/jurisdictions';
import { getCategory } from '../data/categories';
import { WORKFLOW_LABELS, primaryTask } from '../data/tags';
import { JurisdictionFlag } from './Flag';
import { ArrowRightIcon, CategoryIcon, CheckIcon, PenIcon } from './Icons';

interface SkillCardProps {
  skill: SkillSummary;
  onOpen: (skill: SkillSummary) => void;
}

/** How many deliverables a card lists before "+N more". */
const SHOWN = 3;

/** "Statutory Demand Response. You get: A, B, C and 2 more. 4 details to fill." */
function cardLabel(skill: SkillSummary): string {
  const shown = skill.deliverables.slice(0, SHOWN).join(', ');
  const more = skill.deliverables.length - SHOWN;
  return `Open ${skill.name}. You get: ${shown}${more > 0 ? ` and ${more} more` : ''}. ${skill.fieldCount} details to fill.`;
}

/**
 * A skill as a promise: what it is, then what it gives back and what it asks
 * for. The worked examples showed that "what you get" is what persuades, so
 * every card leads with it rather than with metadata.
 */
export function SkillCard({
  skill,
  onOpen,
  showCategory = true,
}: SkillCardProps & {
  /** Off in a practice-area shelf, whose heading already names the area. */
  showCategory?: boolean;
}) {
  const jurisdiction = getJurisdiction(skill.jurisdiction);
  const category = getCategory(skill.category);
  const task = primaryTask(skill.tags);
  const shown = skill.deliverables.slice(0, SHOWN);
  const more = skill.deliverables.length - shown.length;

  return (
    <button type="button" className="card" onClick={() => onOpen(skill)} aria-label={cardLabel(skill)}>
      <span className="card__top">
        <span className="card__where" title={jurisdiction.name}>
          <JurisdictionFlag id={skill.jurisdiction} />
          {jurisdiction.short}
          {showCategory && (
            <>
              <span className="card__dot" aria-hidden>
                ·
              </span>
              <span className="card__area">{category.name}</span>
            </>
          )}
        </span>
        {task && <span className="card__task">{WORKFLOW_LABELS[task]}</span>}
      </span>

      <span className="card__body">
        <span className="card__name">{skill.name}</span>
        <span className="card__desc">{skill.description}</span>
      </span>

      <span className="card__gets">
        <span className="card__gets-label">You get</span>
        {shown.map((name) => (
          <span className="card__get" key={name}>
            <CheckIcon size={13} className="card__get-icon" />
            <span className="card__get-name">{name}</span>
          </span>
        ))}
        {more > 0 && <span className="card__more">+{more} more</span>}
      </span>

      <span className="card__foot">
        <span className="card__effort">
          <PenIcon size={13} />
          {skill.fieldCount} details to fill
        </span>
        <span className="card__cta">
          Open
          <ArrowRightIcon size={14} className="card__arrow" />
        </span>
      </span>
    </button>
  );
}

/** Dense single-line layout for the list view. */
export function SkillRow({ skill, onOpen }: SkillCardProps) {
  const jurisdiction = getJurisdiction(skill.jurisdiction);
  const category = getCategory(skill.category);
  const task = primaryTask(skill.tags);

  return (
    <button
      type="button"
      className="row"
      onClick={() => onOpen(skill)}
      aria-label={cardLabel(skill)}
    >
      <span className="card__icon">
        <CategoryIcon id={skill.category} size={16} />
      </span>
      <span className="row__main">
        <span className="row__name">{skill.name}</span>
        <span className="row__desc">{skill.description}</span>
        <span className="row__gets">
          <strong>You get</strong> {skill.deliverables.join(' · ')}
        </span>
      </span>
      <span className="row__meta">
        <span className="meta-chip">{category.name}</span>
        <span className="meta-chip" title={jurisdiction.name}>
          <JurisdictionFlag id={skill.jurisdiction} />
          {jurisdiction.short}
        </span>
        {task && <span className="row__task">{WORKFLOW_LABELS[task]}</span>}
      </span>
      <ArrowRightIcon size={15} className="row__arrow" />
    </button>
  );
}
