/**
 * The script for a practice area's page (`/areas/<area>/`, built by
 * scripts/area-page.mjs). The page arrives complete; this answers two
 * questions on it:
 *
 *   Where is the matter?  Choosing a place changes the skill each situation
 *   leads to, and leaves the skills written for that place or for anywhere.
 *
 *   What happened?  What is typed is read by the app's own finder
 *   (src/lib/search.ts, src/data/intents.ts) over the whole library, so a
 *   matter that belongs to another practice area is sent there rather than
 *   answered with the nearest thing here.
 *
 * What is typed stays on the page. It is never stored, put in the address or
 * sent anywhere, and nothing here is counted. The address carries only the
 * place chosen (`#j-ca`).
 */
import { readSituation } from '../data/intents';
import { BRIEF_ID, buildIndex, closestMatches, isWeakFit, parseSituation, type IndexedSkill } from '../lib/search';
import type { JurisdictionId, SkillSummary } from '../types/skill';

type Place = JurisdictionId | 'all';

/** As in scripts/skill-index.mjs and skill-index.css. */
const FOLD = '(max-width: 920px)';
/** Below the sticky top bar and search box. */
const REST = 140;
/** Shorter than this, what is typed is not yet a description. */
const MIN_QUERY = 3;
const HERE_LIMIT = 8;
const ELSEWHERE_LIMIT = 4;
/** An answer has to score at least this share of the best to be shown. */
const HERE_SHARE = 0.3;
const AWAY_SHARE = 0.45;
const ELSEWHERE_SHARE = 0.6;

/** A skill as skills.json has it, written by scripts/skill-index.mjs. */
type Entry = Pick<
  SkillSummary,
  'name' | 'description' | 'jurisdiction' | 'category' | 'tags' | 'whatItDoes' | 'whenToUse' | 'deliverables'
> & { area: string };

const find = <T extends Element>(selector: string, root: ParentNode = document) => root.querySelector<T>(selector)!;
const findAll = <T extends Element>(selector: string, root: ParentNode = document) => [...root.querySelectorAll<T>(selector)];
const skills = (n: number) => `${n} ${n === 1 ? 'skill' : 'skills'}`;
const isCountry = (id: Place) => id !== 'all' && id !== 'global' && id !== 'cross';

const input = document.querySelector<HTMLInputElement>('#q');
if (input) start(input);

function start(box: HTMLInputElement): void {
  const { area: AREA, root: ROOT } = document.body.dataset as { area: string; root: string };
  const bar = find<HTMLElement>('.finder-bar');
  const clear = find<HTMLButtonElement>('.finder-bar__clear');
  const placeChip = find<HTMLButtonElement>('.finder-bar__place');
  const strip = find<HTMLElement>('.places');
  const status = find<HTMLElement>('#found');
  const action = find<HTMLButtonElement>('.found__action');
  const cols = find<HTMLElement>('.area-cols');
  const answers = find<HTMLElement>('.answers');
  const answerList = find<HTMLElement>('.answers__list');
  const brief = find<HTMLElement>('.brief');
  const sits = document.querySelector<HTMLElement>('.sits');
  const skillList = find<HTMLElement>('.area-skills');
  const skillsTitle = find<HTMLElement>('#skills');
  const allSkills = skillsTitle.textContent!;
  const groupsEl = find<HTMLElement>('.groups');
  const agent = document.querySelector<HTMLElement>('.run-all');
  const narrow = window.matchMedia(FOLD);
  const opening = status.textContent!;

  const names = JSON.parse(find('#names').textContent!) as Record<string, [string, JurisdictionId]>;
  const places = findAll<HTMLButtonElement>('[data-place]', strip).map((el) => ({
    el,
    id: el.dataset.place as Place,
    name: el.dataset.name ?? '',
    count: Number(find('.places__count', el).textContent),
  }));
  const groups = findAll<HTMLDetailsElement>('.group').map((el) => ({ el, id: el.dataset.place as JurisdictionId }));
  const situations = findAll<HTMLElement>('.sit').map((el) => {
    const links = find<HTMLElement>('.sit__skills', el);
    return {
      el,
      links,
      lead: links.innerHTML,
      own: el.querySelector<HTMLElement>('.sit__own'),
      only: el.dataset.only as JurisdictionId | undefined,
      skills: el.dataset.skills!.split(' ').map((id) => ({ id, name: names[id][0], j: names[id][1] })),
    };
  });

  let place: Place = 'all';

  const nameOf = (id: Place) => places.find((p) => p.id === id)?.name ?? '';
  const the = (id: Place) => `${/^(United|European)/.test(nameOf(id)) ? 'the ' : ''}${nameOf(id)}`;
  /** Whether a skill answers for the place chosen. Global and cross-border ones do for any country. */
  const applies = (j: JurisdictionId) =>
    place === 'all' || j === place || (isCountry(place) && (j === 'global' || j === 'cross'));

  function flag(j: JurisdictionId, size: number): SVGSVGElement {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `#f-${j}`);
    svg.setAttribute('class', 'flag');
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('aria-hidden', 'true');
    svg.append(use);
    return svg;
  }

  function element<K extends keyof HTMLElementTagNameMap>(tag: K, text: string, className = ''): HTMLElementTagNameMap[K] {
    const el = document.createElement(tag);
    el.textContent = text;
    if (className) el.className = className;
    return el;
  }

  // ------------------------------------------------------------ the place

  /**
   * Each situation's best skill for the place, with the place's own beside one
   * that works anywhere. Where the best skill is another country's and this one
   * has none, a global skill from the same list stands in, says so, and comes
   * after the situations that have a real answer.
   */
  function showSituations(): void {
    if (!sits) return;
    const answered: HTMLElement[] = [];
    const standIns: HTMLElement[] = [];
    for (const s of situations) {
      if (s.own) s.own.hidden = place !== 'all';
      if (place === 'all') {
        s.links.innerHTML = s.lead;
        s.el.hidden = false;
        answered.push(s.el);
        continue;
      }
      const fits = s.only && s.only !== place ? [] : s.skills.filter((k) => applies(k.j));
      const real = !isCountry(s.skills[0].j) || fits.some((k) => k.j === place);
      const lead = real ? fits[0] : fits.find((k) => k.j === 'global');
      const second = real ? fits.find((k) => k.j !== lead?.j && (lead?.j === place || k.j === place)) : undefined;
      s.links.replaceChildren(
        ...[lead, second]
          .filter((k) => k !== undefined)
          .map((k) => {
            const a = document.createElement('a');
            a.href = `${ROOT}s/${k.id}/`;
            a.append(flag(k.j, 16), element('span', k.name));
            return a;
          }),
      );
      if (!real) s.links.prepend(element('p', `Nothing written for ${the(place)} yet. General help:`));
      s.el.hidden = !lead;
      (real ? answered : standIns).push(s.el);
    }
    find('ul', sits).append(...answered, ...standIns);
  }

  function showGroups(): void {
    const shown = groups.filter((g) => applies(g.id));
    // The country's own skills first, then the ones that work anywhere.
    const order = place === 'all' ? groups : [...groups].sort((a, b) => Number(b.id === place) - Number(a.id === place));
    groupsEl.append(...order.map((g) => g.el));
    skillsTitle.textContent = isCountry(place) ? `Skills that apply in ${the(place)}` : place === 'all' ? allSkills : nameOf(place);
    for (const g of groups) {
      g.el.hidden = !shown.includes(g);
      g.el.open = !narrow.matches || g.id === place;
    }
  }

  function sayPlace(): void {
    action.hidden = place === 'all';
    action.textContent = 'Show all places';
    action.onclick = () => choose('all');
    if (place === 'all') {
      status.textContent = opening;
      return;
    }
    const own = places.find((p) => p.id === place)!.count;
    if (place === 'global') status.textContent = `${skills(own)} that work in any country`;
    else if (place === 'cross') status.textContent = `${skills(own)} for matters that cross borders`;
    else {
      const anywhere = places.filter((p) => p.id === 'global' || p.id === 'cross').reduce((n, p) => n + p.count, 0);
      status.textContent = `${skills(own)} written for ${the(place)}${anywhere ? `, and ${anywhere} that work in any country` : ''}`;
    }
  }

  // ------------------------------------------------------------ what happened

  let library: Record<string, Entry> = {};
  let index: IndexedSkill[] = [];
  let words: 'none' | 'loading' | 'ready' | 'failed' = 'none';
  function loadWords(): void {
    if (words === 'loading' || words === 'ready') return;
    words = 'loading';
    fetch(document.body.dataset.search!)
      .then((res) => (res.ok ? (res.json() as Promise<Record<string, Entry>>) : Promise.reject(new Error(String(res.status)))))
      .then((all) => {
        library = all;
        index = buildIndex(
          Object.entries(all)
            .filter(([id]) => id !== BRIEF_ID)
            .map(([id, entry]) => ({ id, ...entry }) as unknown as SkillSummary),
        );
        words = 'ready';
      })
      .catch(() => {
        words = 'failed';
      })
      .finally(() => {
        if (asked()) render();
      });
  }

  const asked = () => box.value.trim().length >= MIN_QUERY;

  /** `area` is the one the answers are from, so only others are named. */
  function answerRow(id: string, best: boolean, area: string): HTMLAnchorElement {
    const skill = library[id];
    const a = element('a', '', 'row');
    a.href = `${ROOT}s/${id}/`;
    const name = element('b', skill.name);
    if (best) name.append(element('small', 'Best match'));
    else if (skill.category !== area) name.append(element('small', skill.area));
    a.append(flag(skill.jurisdiction, 20), name, element('span', skill.description));
    return a;
  }

  function answerGroup(title: string | null, ids: string[], best = false, area = AREA): HTMLElement[] {
    if (ids.length === 0) return [];
    const rows = element('div', '', 'rows');
    rows.append(...ids.map((id, i) => answerRow(id, best && i === 0, area)));
    return title ? [element('h2', title), rows] : [rows];
  }

  /** The other area's own page, from the links at the foot of this one. */
  function areaLink(name: string): HTMLElement[] {
    const chip = findAll<HTMLAnchorElement>('.lost__places a').find((a) => a.firstChild?.textContent?.trim() === name);
    if (!chip) return [];
    const a = element('a', `Everything for ${name} →`, 'answers__area');
    a.href = chip.href;
    return [a];
  }

  function showAnswers(): void {
    const typed = box.value.trim();
    action.hidden = true;
    if (words !== 'ready') {
      answerList.replaceChildren();
      brief.hidden = true;
      status.textContent = words === 'failed' ? 'The search could not load. Every skill is still listed below.' : 'Reading…';
      if (words === 'failed') skillList.hidden = false;
      return;
    }
    // A place chosen counts as if it had been typed.
    const query = isCountry(place) ? `${typed} ${nameOf(place)}` : typed;
    const { jurisdictions } = parseSituation(query);
    const ranked = closestMatches(index, query).filter((r) => {
      const j = r.skill.jurisdiction;
      if (!applies(j)) return false;
      return jurisdictions.length === 0 || jurisdictions.includes(j) || j === 'global' || j === 'cross';
    });
    const weak = isWeakFit(ranked, query);
    const best = ranked[0]?.score ?? 0;
    const pick = (inArea: boolean, share: number, limit: number) => {
      const list = ranked.filter((r) => (r.skill.category === AREA) === inArea);
      const floor = inArea ? (list[0]?.score ?? 0) * share : best * share;
      return list.filter((r) => r.score >= floor).slice(0, limit).map((r) => r.skill.id);
    };

    // The situation decides which area it belongs to. Without one the best match
    // does, unless this area has one nearly as good.
    const { intents } = readSituation(query);
    const situation = intents.find((it) => library[it.skills[0]].category === AREA) ?? intents[0];
    const top = ranked.find((r) => r.skill.category === AREA && r.score >= best * ELSEWHERE_SHARE) ?? ranked[0];
    const home = situation ? library[situation.skills[0]] : top && library[top.skill.id];
    const away = !weak && home !== undefined && home.category !== AREA;
    const here = weak ? [] : pick(true, HERE_SHARE, HERE_LIMIT);
    const there = weak ? [] : pick(false, away ? AWAY_SHARE : ELSEWHERE_SHARE, away ? HERE_LIMIT : ELSEWHERE_LIMIT);

    if (weak) {
      status.textContent = 'No skill is built for this yet.';
      const closest = ranked.slice(0, ELSEWHERE_LIMIT).map((r) => r.skill.id);
      answerList.replaceChildren(...answerGroup('Closest skills · check they fit', closest));
    } else if (away) {
      status.textContent = situation ? `This reads as: ${situation.label} · ${home.area}` : `This looks like ${home.area}`;
      answerList.replaceChildren(
        ...answerGroup(null, there, true, home.category),
        ...areaLink(home.area),
        ...answerGroup('Closest on this page', here.slice(0, ELSEWHERE_LIMIT)),
      );
    } else {
      status.textContent = situation ? `This reads as: ${situation.label}` : `${skills(here.length)} for this, best first`;
      answerList.replaceChildren(...answerGroup(null, here, true), ...answerGroup('In other practice areas', there));
    }
    brief.hidden = !weak;
    // This area's agent is no help with another area's matter.
    if (agent) agent.hidden = away || weak;
  }

  // ------------------------------------------------------------ showing it

  function render(): void {
    const query = asked();
    answers.hidden = !query;
    if (sits) sits.hidden = query;
    skillList.hidden = query;
    clear.hidden = box.value === '';
    for (const p of places) p.el.setAttribute('aria-pressed', String(p.id === place));
    placeChip.hidden = place === 'all';
    if (place !== 'all') {
      placeChip.replaceChildren(flag(place, 18), nameOf(place), clear.firstElementChild!.cloneNode(true));
      placeChip.setAttribute('aria-label', `${nameOf(place)}: show all places`);
    }
    if (agent) agent.hidden = false;
    showSituations();
    showGroups();
    if (query) showAnswers();
    else sayPlace();
    stuck();
  }

  /** When the page changes under a reader who has scrolled into it, start from the top. */
  function toTop(): void {
    const top = cols.getBoundingClientRect().top;
    if (top < REST) window.scrollBy({ top: top - REST, behavior: 'instant' });
  }

  function choose(next: Place): void {
    place = next;
    history.replaceState(null, '', next === 'all' ? window.location.pathname : `#j-${next}`);
    render();
    toTop();
    keepInView();
  }

  function clearSearch(): void {
    box.value = '';
    render();
    toTop();
    box.focus({ preventScroll: true });
  }

  /** On narrow screens the strip swipes; the chosen place stays in sight. */
  function keepInView(): void {
    const chosen = places.find((p) => p.id === place)!.el;
    strip.scrollLeft = chosen.offsetLeft - (strip.clientWidth - chosen.offsetWidth) / 2;
  }

  function stuck(): void {
    bar.classList.toggle('finder-bar--stuck', bar.getBoundingClientRect().top <= 59);
  }

  box.addEventListener('focus', loadWords);
  box.addEventListener('pointerenter', loadWords);
  box.addEventListener('input', () => {
    loadWords();
    render();
    toTop();
  });
  clear.addEventListener('click', clearSearch);
  placeChip.addEventListener('click', () => {
    choose('all');
    box.focus({ preventScroll: true });
  });
  strip.addEventListener('click', (e) => {
    const button = (e.target as Element).closest<HTMLElement>('[data-place]');
    if (!button) return;
    const next = button.dataset.place as Place;
    choose(next === place ? 'all' : next);
  });

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    const at = document.activeElement;
    if (e.key === '/' && at !== box) {
      e.preventDefault();
      box.focus({ preventScroll: true });
      box.select();
    } else if (at === box && e.key === 'Escape' && box.value) {
      e.preventDefault();
      clearSearch();
    } else if (at === box && (e.key === 'ArrowDown' || e.key === 'Enter') && !answers.hidden) {
      const first = findAll<HTMLAnchorElement>('.brief, .row', answers).find((el) => el.offsetParent !== null);
      if (!first) return;
      e.preventDefault();
      first.focus();
    } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && at instanceof HTMLElement && answers.contains(at)) {
      const rows = findAll<HTMLAnchorElement>('.brief, .row', answers).filter((el) => el.offsetParent !== null);
      const next = rows[rows.indexOf(at as HTMLAnchorElement) + (e.key === 'ArrowDown' ? 1 : -1)];
      e.preventDefault();
      (next ?? (e.key === 'ArrowUp' ? box : at)).focus();
    }
  });

  let waiting = false;
  window.addEventListener(
    'scroll',
    () => {
      if (waiting) return;
      waiting = true;
      requestAnimationFrame(() => {
        waiting = false;
        stuck();
      });
    },
    { passive: true },
  );
  narrow.addEventListener('change', render);

  /** `#j-ca`: where a skill page's own link to its area leads. */
  function readAddress(): void {
    const id = /^#j-([a-z]+)$/.exec(window.location.hash)?.[1];
    if (!id || !places.some((p) => p.id === id)) return;
    place = id as Place;
    render();
    keepInView();
    // The page starts with that place's situations, not its list of skills.
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  // Without them the browser would go to that place's skills as the page loads.
  for (const g of groups) g.el.removeAttribute('id');
  window.addEventListener('hashchange', readAddress);
  // Coming back to the page, the browser may put the search text back.
  window.addEventListener('pageshow', () => {
    if (!box.value) return;
    loadWords();
    render();
  });

  stuck();
  readAddress();
}
