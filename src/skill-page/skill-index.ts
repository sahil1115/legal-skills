/**
 * The script for the "All skills" page (`/s/`, built by
 * scripts/skill-index.mjs). The page arrives complete, every skill a link in
 * its practice area; this narrows it by what is typed and by place.
 *
 * It answers with the app's own search code (src/lib/search.ts), so the same
 * words find the same skills here and on the home page: every word matching
 * first, and the closest skills to a described situation when nothing does.
 * The words searched beyond names and descriptions come as a second file,
 * fetched once someone reaches for the search box.
 *
 * What is typed stays on the page. It is never stored, put in the address or
 * sent anywhere, and nothing here is counted. The address carries only the
 * place chosen (`#j-ca`).
 */
import {
  BRIEF_ID,
  buildIndex,
  closestMatches,
  isWeakFit,
  matchQuery,
  parseSituation,
  type IndexedSkill,
  type SearchResult,
} from '../lib/search';
import type { JurisdictionId, SkillSummary } from '../types/skill';

type Place = JurisdictionId | 'all';

/** As in scripts/skill-index.mjs and skill-index.css. */
const FOLD = '(max-width: 920px)';
/** On a small screen, up to this many results are shown without folding them away. */
const OPEN_UP_TO = 40;
/** Fewer matches than this, and the closest other skills are offered below them. */
const FEW = 4;
const ALSO_LIMIT = 6;
/** Those have to score at least this share of the best, or they only share a common word. */
const ALSO_SHARE = 0.35;
/** How many of the closest skills stand in when nothing matches every word. */
const CLOSEST_LIMIT = 16;
/** Below the sticky top bar and search box: where a practice area comes to rest. */
const REST = 176;

/** What skills.json adds to each row, written by scripts/skill-index.mjs. */
type Words = Pick<SkillSummary, 'tags' | 'whatItDoes' | 'whenToUse' | 'deliverables'>;

/** What a search found: every word matched, or the closest there is. */
interface Found {
  scores: Map<string, number>;
  /** Set when only a place was typed, so these are all its skills. */
  onlyWhere?: JurisdictionId;
  approximate?: boolean;
  /** The closest is not close: the Situation Brief is the better answer. */
  weak?: boolean;
}

interface Row {
  el: HTMLAnchorElement;
  id: string;
  place: JurisdictionId;
  area: string;
}

interface Group {
  el: HTMLDetailsElement;
  id: string;
  name: string;
  rowsEl: HTMLElement;
  countEl: HTMLElement;
  rows: Row[];
  link: HTMLAnchorElement;
}

const find = <T extends HTMLElement>(selector: string, root: ParentNode = document) =>
  root.querySelector<T>(selector)!;
const findAll = <T extends HTMLElement>(selector: string, root: ParentNode = document) => [
  ...root.querySelectorAll<T>(selector),
];
const skillsWord = (n: number) => (n === 1 ? 'skill' : 'skills');

const input = document.querySelector<HTMLInputElement>('#q');
if (input) start(input);

function start(box: HTMLInputElement): void {
  const bar = find('.finder-bar');
  const clear = find<HTMLButtonElement>('.finder-bar__clear');
  const placeChip = find<HTMLButtonElement>('.finder-bar__place');
  const strip = find('.places');
  const status = find('#found');
  const action = find<HTMLButtonElement>('.found__action');
  const groupsEl = find('.groups');
  const brief = find('.brief');
  const nearEl = find('.near');
  const nearRows = find('.rows', nearEl);
  const cols = find('.index-cols');
  const narrow = window.matchMedia(FOLD);

  const places = findAll<HTMLButtonElement>('[data-place]', strip).map((el) => ({
    el,
    id: el.dataset.place as Place,
    name: el.dataset.name ?? '',
    countEl: find('.places__count', el),
  }));
  const groups: Group[] = findAll<HTMLDetailsElement>('.group').map((el) => ({
    el,
    id: el.dataset.area!,
    name: el.dataset.name!,
    rowsEl: find('.rows', el),
    countEl: find('.group__count', el),
    link: find<HTMLAnchorElement>(`.rail__item[data-area="${el.dataset.area}"]`),
    rows: findAll<HTMLAnchorElement>('.row', el).map((row) => ({
      el: row,
      id: row.dataset.id!,
      place: row.dataset.j as JurisdictionId,
      area: el.dataset.area!,
    })),
  }));
  const rows = groups.flatMap((g) => g.rows);
  const rowById = new Map(rows.map((r) => [r.id, r]));

  let place: Place = 'all';
  let withGlobal = false;

  // ------------------------------------------------------------ the search

  // Names and descriptions are on the page already, so the first keystroke is
  // answered at once; the rest of the words join when their file arrives.
  const NO_WORDS: Words = { tags: [], whatItDoes: '', whenToUse: '', deliverables: [] };
  const indexWith = (more: Record<string, Words>): IndexedSkill[] =>
    buildIndex(
      rows.map(
        (r) =>
          ({
            id: r.id,
            name: find('b', r.el).textContent ?? '',
            description: find('span', r.el).textContent ?? '',
            jurisdiction: r.place,
            category: r.area,
            ...(more[r.id] ?? NO_WORDS),
          }) as SkillSummary,
      ),
    );
  let index = indexWith({});
  let words: 'none' | 'loading' | 'ready' = 'none';
  function loadWords(): void {
    if (words !== 'none') return;
    words = 'loading';
    fetch(document.body.dataset.search!)
      .then((res) => (res.ok ? (res.json() as Promise<Record<string, Words>>) : Promise.reject(new Error(String(res.status)))))
      .then((more) => {
        index = indexWith(more);
      })
      // Offline or blocked: names and descriptions still answer.
      .catch(() => undefined)
      .finally(() => {
        words = 'ready';
        if (box.value.trim()) render();
      });
  }

  /** The one place a phrase names and nothing else ("Canada", "in the UK"). */
  function onlyPlace(text: string): JurisdictionId | undefined {
    const read = parseSituation(text);
    return read.terms.length === 0 && read.jurisdictions.length === 1 ? read.jurisdictions[0] : undefined;
  }

  /**
   * Skills matching every word, best first in score. A country in the query
   * means where, not what: "UK redundancy" is the UK's redundancy skills. A
   * place inside a country ("Texas") is searched as a word when skills name it.
   */
  function search(query: string): Found {
    const asked = query.split(/\s+/).filter(Boolean);
    const where = new Set<JurisdictionId>();
    const what: string[] = [];
    let inside = false;
    for (let i = 0; i < asked.length; i++) {
      const word = asked[i];
      const pair = asked[i + 1] ? `${word} ${asked[i + 1]}` : '';
      // "us" is usually a pronoun; at either end of a short search it is the country.
      const country = /^us$/i.test(word) && asked.length <= 3 && (i === 0 || i === asked.length - 1);
      const one = country ? 'us' : onlyPlace(word);
      const two = one || !pair ? undefined : onlyPlace(pair);
      const named = one ?? two;
      if (!named) {
        what.push(word);
        continue;
      }
      where.add(named);
      if (!country && Object.keys(parseSituation(two ? pair : word).placeNames).length > 0) inside = true;
      if (two) i++;
    }
    const literal = matchQuery(index, query);
    if (where.size === 0 || (inside && literal.length > 0)) return { scores: scoresOf(literal) };
    const [first, ...others] = where;
    return {
      scores: scoresOf(matchQuery(index, what.join(' ')).filter((r) => where.has(r.skill.jurisdiction))),
      onlyWhere: what.length === 0 && others.length === 0 ? first : undefined,
    };
  }

  const scoresOf = (results: SearchResult[]) => new Map(results.map((r) => [r.skill.id, r.score]));

  /**
   * The skills nearest to a described situation, best first, as the home
   * page's finder ranks them. A place chosen counts as if it had been typed,
   * so its own skills lead.
   */
  function closest(typed: string): Found {
    const query = isCountry(place) ? `${typed} ${nameOf(place)}` : typed;
    const ranked = closestMatches(
      index.filter((e) => e.skill.id !== BRIEF_ID),
      query,
    );
    return {
      scores: scoresOf(ranked.slice(0, CLOSEST_LIMIT)),
      approximate: ranked.length > 0,
      weak: isWeakFit(ranked, query),
    };
  }

  // ------------------------------------------------------------ showing it

  const inPlace = (r: Row) => place === 'all' || r.place === place || (withGlobal && r.place === 'global');
  const isCountry = (id: Place) => id !== 'all' && id !== 'global' && id !== 'cross';
  const nameOf = (id: Place) => places.find((p) => p.id === id)?.name ?? '';
  /** "for the United States", as it follows "12 skills". */
  function inWords(id: Place): string {
    if (id === 'global') return 'that work in any country';
    if (id === 'cross') return 'that span several countries';
    return `for ${/^(United|European)/.test(nameOf(id)) ? 'the ' : ''}${nameOf(id)}`;
  }

  function setAction(label: string | null, run?: () => void): void {
    action.hidden = label === null;
    action.textContent = label ?? '';
    action.onclick = run ?? null;
  }

  let sorted = false;
  function render(): void {
    const query = box.value.trim();
    let found = query ? search(query) : null;
    // With no match for every word, the closest skills stand in, and are shown
    // and counted the same way. They wait for the full words, or they would
    // change under the reader.
    const near = query.length > 2 && words === 'ready' ? closest(query) : null;
    if (near && found?.scores.size === 0) found = near;
    const approximate = found?.approximate ?? false;
    const scores = found?.scores;
    const hits = scores ? rows.filter((r) => scores.has(r.id)) : rows;
    const shown = hits.filter(inPlace);
    const shownIds = new Set(shown.map((r) => r.id));
    // A country's own skills come before the Global ones added to them.
    const score = (r: Row) => (scores?.get(r.id) ?? 0) + (withGlobal && r.place === place ? 1e6 : 0);

    // Few matches here, or none, are backed up by the closest others.
    const also =
      near && !near.weak && !approximate && shown.length < FEW
        ? [...near.scores]
            .filter(([, value]) => value >= ALSO_SHARE * Math.max(...near.scores.values()))
            .map(([id]) => rowById.get(id)!)
            .filter((r) => !shownIds.has(r.id) && (inPlace(r) || r.place === 'global'))
            .slice(0, ALSO_LIMIT)
        : [];

    // Best practice area first, and best skill first within it. Without a
    // search, back to the page's own order.
    const sort = scores !== undefined || withGlobal;
    if (sort || sorted) {
      const best = (g: Group) => Math.max(-1, ...g.rows.filter((r) => shownIds.has(r.id)).map(score));
      const order = scores ? [...groups].sort((a, b) => best(b) - best(a)) : groups;
      for (const g of order) {
        const list = sort ? [...g.rows].sort((a, b) => score(b) - score(a)) : g.rows;
        g.rowsEl.append(...list.map((r) => r.el));
      }
      groupsEl.append(...order.map((g) => g.el));
      sorted = sort;
    }

    for (const r of rows) r.el.hidden = !shownIds.has(r.id);
    for (const g of groups) {
      const n = g.rows.filter((r) => shownIds.has(r.id)).length;
      g.el.hidden = n === 0;
      g.countEl.textContent = String(n);
      find('small', g.link).textContent = String(n);
      g.link.classList.toggle('rail__item--none', n === 0);
      if (n === 0) g.link.setAttribute('aria-disabled', 'true');
      else g.link.removeAttribute('aria-disabled');
    }
    for (const p of places) {
      const n = p.id === 'all' ? hits.length : hits.filter((r) => r.place === p.id).length;
      p.countEl.textContent = String(n);
      p.el.setAttribute('aria-pressed', String(p.id === place));
      p.el.classList.toggle('places__item--none', n === 0 && p.id !== place);
    }

    // Large screens show everything. Small ones fold, unless the list is short.
    const filtered = query !== '' || place !== 'all';
    groupsEl.classList.toggle('groups--narrowed', filtered);
    const visible = [...groupsEl.children].filter((el): el is HTMLDetailsElement => !(el as HTMLElement).hidden);
    visible.forEach((el, i) => {
      el.open = !narrow.matches || (filtered && (shown.length <= OPEN_UP_TO || i === 0));
    });

    clear.hidden = box.value === '';
    placeChip.hidden = place === 'all';
    if (place !== 'all') {
      const flag = places.find((p) => p.id === place)!.el.querySelector('.flag')!.cloneNode(true);
      const cross = clear.firstElementChild!.cloneNode(true);
      placeChip.replaceChildren(flag, nameOf(place), cross);
      placeChip.setAttribute('aria-label', `${nameOf(place)}: show all places`);
    }

    say(query, hits, shown.length, found);
    brief.hidden = !(near?.weak && (approximate || hits.length === 0));
    nearEl.hidden = also.length === 0 && (!approximate || !brief.hidden);
    nearEl.classList.toggle('near--bare', also.length === 0);
    nearRows.replaceChildren(
      ...also.map((r) => {
        const copy = r.el.cloneNode(true) as HTMLAnchorElement;
        copy.hidden = false;
        const area = document.createElement('small');
        area.textContent = groups.find((g) => g.id === r.area)!.name;
        find('b', copy).append(area);
        return copy;
      }),
    );
    highlight(query);
    track();
  }

  /** One line on what is shown, and the one most useful next step. */
  function say(query: string, hits: Row[], shown: number, found: Found | null): void {
    const where = withGlobal ? ` ${inWords(place)} or any country` : place === 'all' ? '' : ` ${inWords(place)}`;
    const typed = `“${query}”`;
    const approximate = found?.approximate ?? false;
    if (!query) {
      status.textContent = where ? `${shown} ${skillsWord(shown)}${where}` : `${rows.length} skills in ${groups.length} practice areas`;
    } else if (shown > 0 && approximate) {
      const missing = found?.weak ? 'is a close fit' : /\s/.test(query) ? 'has all of those words' : `mentions ${typed}`;
      status.textContent = `No skill${where} ${missing}. ${shown === 1 ? 'The closest:' : `The ${shown} closest:`}`;
    } else if (shown > 0) {
      status.textContent = found?.onlyWhere && place === 'all'
        ? `${shown} ${skillsWord(shown)} ${inWords(found.onlyWhere)}`
        : `${shown} ${skillsWord(shown)}${where} ${shown === 1 ? 'matches' : 'match'} ${typed}`;
    } else if (hits.length > 0) {
      status.textContent = `Nothing${where} ${approximate ? 'comes close to' : 'matches'} ${typed}`;
    } else {
      status.textContent = words === 'ready' ? `Nothing matches ${typed}. Try fewer words, or name the document or the problem.` : 'Searching…';
    }

    const global = hits.filter((r) => r.place === 'global').length;
    if (query && shown === 0 && hits.length > 0) {
      setAction(`See ${hits.length} for other places`, () => choose('all'));
    } else if (withGlobal || (isCountry(place) && global > 0)) {
      setAction(withGlobal ? 'Hide Global skills' : `Add ${global} Global ${skillsWord(global)}, for any country`, () => {
        withGlobal = !withGlobal;
        render();
      });
    } else if (query && shown < hits.length) {
      setAction(`See all ${hits.length}, for every place`, () => choose('all'));
    } else if (query && hits.length === 0 && words === 'ready') {
      setAction('Clear search', clearSearch);
    } else {
      setAction(null);
    }
  }

  /** Marks the words typed where they appear. Paint only: the page is not changed. */
  function highlight(query: string): void {
    if (typeof Highlight === 'undefined' || !CSS.highlights) return;
    CSS.highlights.delete('found');
    const typed = query.split(/[^\p{L}\p{N}&]+/u).filter((w) => w.length > 1);
    if (typed.length === 0) return;
    const pattern = new RegExp(
      typed.map((w) => (w.length > 3 ? '' : '\\b') + w.replace(/[&]/g, '\\$&') + (w.length > 3 ? '' : '\\b')).join('|'),
      'gi',
    );
    const ranges: Range[] = [];
    for (const el of findAll('.row:not([hidden]) > b, .row:not([hidden]) > span')) {
      const text = el.firstChild;
      if (!text?.nodeValue) continue;
      for (const match of text.nodeValue.matchAll(pattern)) {
        const range = document.createRange();
        range.setStart(text, match.index);
        range.setEnd(text, match.index + match[0].length);
        ranges.push(range);
      }
    }
    CSS.highlights.set('found', new Highlight(...ranges));
  }

  // ------------------------------------------------------------ acting on it

  /** When the list changes under a reader who has scrolled into it, start it from the top. */
  function toTop(): void {
    const top = cols.getBoundingClientRect().top;
    if (top < REST - 40) window.scrollBy({ top: top - (REST - 40), behavior: 'instant' });
  }

  function choose(next: Place): void {
    place = next;
    withGlobal = false;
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

  function goTo(area: string): void {
    const group = groups.find((g) => g.id === area);
    if (!group || group.el.hidden) return;
    group.el.open = true;
    // Smooth to a neighbour, where it shows the way; a jump across the page is
    // only a blur.
    const distance = Math.abs(group.el.getBoundingClientRect().top);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    group.el.scrollIntoView({ block: 'start', behavior: calm || distance > window.innerHeight * 2 ? 'instant' : 'smooth' });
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
  for (const g of groups) {
    g.link.addEventListener('click', (e) => {
      e.preventDefault();
      goTo(g.id);
      find('summary', g.el).focus({ preventScroll: true });
    });
  }

  // "/" reaches the search box from anywhere; the arrow keys walk the results.
  const reachable = () => findAll<HTMLAnchorElement>('.row').filter((el) => el.offsetParent !== null);
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    const at = document.activeElement;
    if (e.key === '/' && at !== box) {
      e.preventDefault();
      box.focus({ preventScroll: true });
      box.select();
      return;
    }
    if (at === box) {
      if (e.key === 'Escape' && box.value) {
        e.preventDefault();
        clearSearch();
      } else if (e.key === 'ArrowDown' || e.key === 'Enter') {
        const first = reachable()[0];
        if (!first) return;
        e.preventDefault();
        first.focus();
      }
      return;
    }
    if (!(at instanceof HTMLAnchorElement) || !at.classList.contains('row')) return;
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const down = e.key === 'ArrowDown';
    const list = down ? reachable() : reachable().reverse();
    const from = at.getBoundingClientRect();
    const beyond = list.filter((el) => {
      const top = el.getBoundingClientRect().top;
      return down ? top > from.top + 4 : top < from.top - 4;
    });
    const next = beyond.find((el) => Math.abs(el.getBoundingClientRect().left - from.left) < 4) ?? beyond[0];
    if (next) next.focus();
    else if (!down) box.focus({ preventScroll: true });
  });

  // ------------------------------------------------------------ where the reader is

  let current = '';
  function track(): void {
    bar.classList.toggle('finder-bar--stuck', bar.getBoundingClientRect().top <= 59);
    if (narrow.matches) return;
    const seen = [...groupsEl.children].filter((el) => !(el as HTMLElement).hidden) as HTMLElement[];
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    const passed = seen.filter((el) => el.getBoundingClientRect().top <= REST + 8);
    const now = (atEnd && window.scrollY > 0 ? seen.at(-1) : (passed.at(-1) ?? seen[0]))?.dataset.area ?? '';
    if (now === current) return;
    current = now;
    for (const g of groups) {
      if (g.id === now) g.link.setAttribute('aria-current', 'true');
      else g.link.removeAttribute('aria-current');
    }
  }
  let waiting = false;
  window.addEventListener(
    'scroll',
    () => {
      if (waiting) return;
      waiting = true;
      requestAnimationFrame(() => {
        waiting = false;
        track();
      });
    },
    { passive: true },
  );
  narrow.addEventListener('change', render);

  /** `#j-ca`, `#j-ca-tax` and `#a-tax`: links from the skill pages and elsewhere. */
  function readAddress(): void {
    const [, kind, first, area] = /^#(j|a)-([a-z]+)(?:-([a-z]+))?$/.exec(window.location.hash) ?? [];
    if (kind === 'j' && places.some((p) => p.id === first)) {
      place = first as Place;
      withGlobal = false;
      render();
      keepInView();
      if (area) goTo(area);
    } else if (kind === 'a') {
      goTo(first);
    }
  }
  window.addEventListener('hashchange', readAddress);
  // Coming back to the page, the browser may put the search text back.
  window.addEventListener('pageshow', () => {
    if (!box.value) return;
    loadWords();
    render();
  });

  track();
  readAddress();
}
