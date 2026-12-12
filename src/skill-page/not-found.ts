/**
 * The script for the site's 404 page. A link to a skill that was renamed, or
 * that picked up stray punctuation or capitals on its way, goes straight to the
 * skill. Anything else that looks like a skill gets the closest matches.
 *
 * Works only from the address and the list built into the page. Nothing from
 * the address is written to the page or sent anywhere.
 */
import { closestSkills, resolveSkill, type SkillRef } from './match-link';

interface NotFoundData {
  /** Absolute path of the site root, e.g. "/legal-skills/". */
  root: string;
  aliases: Record<string, string>;
  skills: (SkillRef & { meta: string; color: string })[];
}

const source = document.querySelector('#not-found-data');
if (source) start(JSON.parse(source.textContent ?? '') as NotFoundData);

function start({ root, aliases, skills }: NotFoundData): void {
  const here = window.location.pathname + window.location.hash;
  const exact = resolveSkill(here, skills, aliases);
  if (exact) {
    const target = `${root}s/${exact}/`;
    // replace(), so Back returns to where the link was, not to this page. The
    // check stops a reload loop if the skill's own page were ever missing.
    if (window.location.pathname !== target) {
      window.location.replace(target);
      return;
    }
  }

  const matches = closestSkills(here, skills);
  const section = document.querySelector<HTMLElement>('[data-matches]');
  const list = section?.querySelector('.cards');
  if (!section || !list || matches.length === 0) return;
  for (const skill of matches) {
    const card = document.createElement('a');
    card.className = 'card';
    card.href = `${root}s/${skill.id}/`;
    const meta = document.createElement('span');
    meta.className = 'card__meta';
    const dot = document.createElement('i');
    dot.className = 'dot';
    dot.style.setProperty('--c', skill.color);
    meta.append(dot, skill.meta);
    const name = document.createElement('span');
    name.className = 'card__name';
    name.textContent = skill.name;
    card.append(meta, name);
    list.append(card);
  }
  section.hidden = false;
}
