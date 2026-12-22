import type {
  FacetId,
  FilterState,
  IndustryId,
  JurisdictionId,
  SkillDetails,
  SkillSummary,
  SortId,
} from '../types/skill';
import { industries } from '../data/industries';
import { isWorkflowTag } from '../data/tags';
import { readSituation } from '../data/intents';

/**
 * Client-side search and filtering. Deliberately dependency-free: the whole
 * registry is a few dozen objects, so a scored linear scan is instant and
 * avoids shipping an index library.
 */

/** Weighting per field. Name matches should always outrank prompt-body matches. */
const WEIGHTS = {
  name: 100,
  tag: 40,
  description: 25,
  category: 15,
  whatItDoes: 8,
  whenToUse: 8,
  body: 3,
} as const;

export interface IndexedSkill {
  skill: SkillSummary;
  name: string;
  description: string;
  tags: string[];
  whatItDoes: string;
  whenToUse: string;
  body: string;
}

/**
 * Lowercased haystacks, built once so keystrokes don't re-lowercase the corpus.
 * The prompt body joins the index once the details file has loaded; until
 * then, a skill is found by everything else.
 */
export function buildIndex(
  skills: SkillSummary[],
  details?: Record<string, SkillDetails> | null,
): IndexedSkill[] {
  return skills.map((skill) => {
    const d = details?.[skill.id];
    return {
      skill,
      name: skill.name.toLowerCase(),
      description: skill.description.toLowerCase(),
      tags: skill.tags.map((t) => t.toLowerCase()),
      whatItDoes: skill.whatItDoes.toLowerCase(),
      whenToUse: skill.whenToUse.toLowerCase(),
      // Until the details arrive, the output names stand in for the body.
      body: d
        ? [
            d.prompt,
            d.example.scenario,
            d.example.result,
            ...d.inputs.map((i) => `${i.name} ${i.description}`),
            ...d.outputs.map((o) => `${o.name} ${o.description}`),
          ]
            .join(' ')
            .toLowerCase()
        : skill.deliverables.join(' ').toLowerCase(),
    };
  });
}

/** Splits a query into terms. Every term must match somewhere (AND semantics). */
function terms(query: string): string[] {
  return query.trim().toLowerCase().split(/\s+/).filter(Boolean);
}

type Matcher = (haystack: string) => boolean;

/** Terms this short match inside too many unrelated words to use as substrings. */
const SHORT_TERM = 3;

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * How a term is matched. Longer terms match anywhere, so "notif" finds
 * "notification". A short term as a substring is noise: "ai" sits inside
 * "claim" and "maintain" and matched nearly every skill. So a short term must
 * be a whole word ("AI", "UK", "NDA"), allowing simple inflections of
 * three-letter terms ("taxes", "taxation", "laws") but not unrelated words that
 * merely start the same way ("sec" is not "section"), when the corpus has it
 * as one. Otherwise it may be
 * the start of a word, so a half-typed "gd" still finds "gdpr".
 */
function makeMatcher(index: IndexedSkill[], term: string): Matcher {
  if (term.length > SHORT_TERM || !/^[a-z0-9]+$/.test(term)) return (h) => h.includes(term);
  // Inflections only from three letters: "us" + "es" is "uses", not a form of "US".
  const inflections = term.length === SHORT_TERM ? '(?:s|es|ed|ations?)?' : '';
  const whole = new RegExp(`\\b${escapeRegExp(term)}${inflections}\\b`);
  const corpusHasWord = index.some(
    (e) => whole.test(e.name) || whole.test(e.description) || whole.test(e.body),
  );
  const re = corpusHasWord ? whole : new RegExp(`\\b${escapeRegExp(term)}`);
  return (h) => re.test(h);
}

function scoreTerm(entry: IndexedSkill, term: string, matches: Matcher): number {
  let score = 0;
  if (matches(entry.name)) {
    score += WEIGHTS.name;
    // A prefix match on the name is a stronger signal than a match mid-word.
    if (entry.name.startsWith(term)) score += 40;
  }
  if (entry.tags.some((t) => matches(t))) score += WEIGHTS.tag;
  if (matches(entry.description)) score += WEIGHTS.description;
  if (matches(entry.skill.category)) score += WEIGHTS.category;
  if (matches(entry.whatItDoes)) score += WEIGHTS.whatItDoes;
  if (matches(entry.whenToUse)) score += WEIGHTS.whenToUse;
  if (matches(entry.body)) score += WEIGHTS.body;
  return score;
}

export interface SearchResult {
  skill: SkillSummary;
  score: number;
}

/**
 * Scores every skill against the text query, in registry order. An empty
 * query matches everything with a score of zero.
 */
export function matchQuery(index: IndexedSkill[], query: string): SearchResult[] {
  const queryTerms = terms(query);
  if (queryTerms.length === 0) return index.map(({ skill }) => ({ skill, score: 0 }));
  const matchers = queryTerms.map((term) => makeMatcher(index, term));

  const results: SearchResult[] = [];
  for (const entry of index) {
    let total = 0;
    let matchedAll = true;
    for (const [i, term] of queryTerms.entries()) {
      const termScore = scoreTerm(entry, term, matchers[i]);
      if (termScore === 0) {
        matchedAll = false;
        break;
      }
      total += termScore;
    }
    if (matchedAll) results.push({ skill: entry.skill, score: total });
  }
  return results;
}

const FACETS: FacetId[] = ['jurisdictions', 'categories', 'industries', 'tasks', 'tags'];

const ALL_INDUSTRIES: IndustryId[] = industries.map((i) => i.id);

function passesFacet(skill: SkillSummary, filters: FilterState, facet: FacetId): boolean {
  switch (facet) {
    case 'jurisdictions':
      return filters.jurisdictions.length === 0 || filters.jurisdictions.includes(skill.jurisdiction);
    case 'categories':
      return filters.categories.length === 0 || filters.categories.includes(skill.category);
    case 'industries':
      // A skill with no declared industries is industry-agnostic and matches
      // every industry filter, so the dimension is additive over old skills.
      return (
        filters.industries.length === 0 ||
        !skill.industries?.length ||
        skill.industries.some((i) => filters.industries.includes(i))
      );
    case 'tasks':
      return filters.tasks.length === 0 || filters.tasks.some((t) => skill.tags.includes(t));
    case 'tags':
      return filters.tags.every((t) => skill.tags.includes(t));
  }
}

/** True when the skill passes every facet, optionally ignoring one of them. */
function passesFacets(skill: SkillSummary, filters: FilterState, except?: FacetId): boolean {
  return FACETS.every((facet) => facet === except || passesFacet(skill, filters, facet));
}

export function applyFacets(results: SearchResult[], filters: FilterState): SearchResult[] {
  return results.filter(({ skill }) => passesFacets(skill, filters));
}

/** The values a skill contributes to a facet's counts. */
function facetValues(skill: SkillSummary, facet: FacetId): string[] {
  switch (facet) {
    case 'jurisdictions':
      return [skill.jurisdiction];
    case 'categories':
      return [skill.category];
    case 'industries':
      // Counted the same way the filter treats it: agnostic counts everywhere.
      return skill.industries?.length ? skill.industries : ALL_INDUSTRIES;
    case 'tasks':
      return skill.tags.filter(isWorkflowTag);
    case 'tags':
      // Workflow tags have their own facet, so they are not repeated here.
      return skill.tags.filter((t) => !isWorkflowTag(t));
  }
}

export type FacetCounts = Record<FacetId, Map<string, number>>;

/**
 * Live counts for every facet value, given the query and the other filters.
 *
 * Each facet is counted with its own selection ignored, so choosing "US" does
 * not zero out "UK" — the count beside each option is the number of results
 * you would get by ticking it. Tags narrow rather than widen, so tag counts
 * are taken over the fully filtered results instead.
 */
export function facetCounts(matched: SearchResult[], filters: FilterState): FacetCounts {
  const counts: FacetCounts = {
    jurisdictions: new Map(),
    categories: new Map(),
    industries: new Map(),
    tasks: new Map(),
    tags: new Map(),
  };
  for (const { skill } of matched) {
    for (const facet of FACETS) {
      const passes =
        facet === 'tags' ? passesFacets(skill, filters) : passesFacets(skill, filters, facet);
      if (!passes) continue;
      for (const value of facetValues(skill, facet)) {
        counts[facet].set(value, (counts[facet].get(value) ?? 0) + 1);
      }
    }
  }
  return counts;
}

/**
 * Orders results. Sorting is stable, so equal scores — including every skill
 * when there is no query — keep registry order and the grid does not shuffle
 * while typing.
 */
export function sortResults(results: SearchResult[], sort: SortId): SearchResult[] {
  const sorted = [...results];
  switch (sort) {
    case 'name':
      return sorted.sort((a, b) => a.skill.name.localeCompare(b.skill.name));
    case 'reviewed':
      return sorted.sort((a, b) => b.skill.lastReviewed.localeCompare(a.skill.lastReviewed));
    case 'relevance':
      return sorted.sort((a, b) => b.score - a.score);
  }
}

/* --------------------------------------------------------------------------
   Situation search

   `matchQuery` is a keyword filter: every term must match, which is right for
   the catalogue's search box and wrong for a person describing a problem.
   "A supplier sent us a statutory demand" matches nothing there, because
   "a", "sent" and "us" appear in no skill.

   `findSkills` ranks instead of filtering. It drops filler words, matches word
   stems, widens everyday words to the legal terms skills use, and reads place
   names as a jurisdiction preference rather than as text to find. A skill that
   matches more of the query outranks one that matches a single word strongly.
   -------------------------------------------------------------------------- */

const STOPWORDS = new Set(
  (
    'a an the and or but if then than so of to in on at by for from with without into onto over ' +
    'under about after before during between i me my mine we our ours us you your yours they them ' +
    'their it its this that these those is are was were be been being am do does did done doing ' +
    'have has had having can could should would will shall may might must need needs needed want ' +
    'wants wanted how what which who whom whose when where why help please just some any all one ' +
    'two get got getting make made making new now also very really still yet out up down off there ' +
    'here not no yes like want trying try sent send sending received receive our just company ' +
    'business someone something thing things lot lots much many more most ok okay people person ' +
    'threatening threatened threat six three four five ten month months week weeks day days year years'
  ).split(/\s+/),
);

/**
 * Everyday words widened to the vocabulary skills are written in. Keys are
 * matched against the raw, lowercased word; values are searched as well as
 * the word itself.
 */
const SYNONYMS: Record<string, string[]> = {
  fired: ['dismissal', 'termination'],
  fire: ['dismissal', 'termination', 'force majeure'],
  flood: ['force majeure', 'hardship'],
  earthquake: ['force majeure', 'hardship'],
  strike: ['force majeure', 'industrial action'],
  firing: ['dismissal', 'termination'],
  sacked: ['dismissal', 'termination'],
  dismiss: ['dismissal'],
  hiring: ['recruit', 'applicant', 'offer letter', 'employment contract'],
  hire: ['recruit', 'applicant', 'offer letter', 'employment contract'],
  hired: ['recruit', 'applicant', 'offer letter', 'employment contract'],
  compel: ['discovery'],
  layoff: ['redundancy', 'retrenchment', 'warn'],
  layoffs: ['redundancy', 'retrenchment', 'warn'],
  laid: ['redundancy', 'retrenchment'],
  lay: ['redundancy', 'retrenchment', 'warn'],
  redundancies: ['redundancy', 'collective redundancy'],
  restructuring: ['redundancy', 'retrenchment'],
  hacked: ['breach', 'incident'],
  hack: ['breach', 'incident'],
  hacker: ['breach', 'incident'],
  leak: ['breach', 'incident'],
  leaked: ['breach', 'incident'],
  cyberattack: ['breach', 'incident', 'ransomware'],
  sue: ['litigation', 'claim', 'tribunal'],
  sued: ['litigation', 'complaint', 'claim', 'tribunal'],
  suing: ['litigation', 'claim'],
  lawsuit: ['litigation', 'complaint', 'claim'],
  contractor: ['worker classification', 'independent contractor', 'ir35', 'worker status'],
  contractors: ['worker classification', 'independent contractor', 'ir35', 'worker status'],
  freelancer: ['worker classification', 'independent contractor', 'ir35'],
  gig: ['worker classification', 'platform work'],
  visa: ['immigration', 'work pass'],
  buy: ['acquisition', 'transaction', 'target', 'm&a'],
  buying: ['acquisition', 'transaction', 'target', 'm&a'],
  acquire: ['acquisition', 'transaction', 'target', 'm&a'],
  acquiring: ['acquisition', 'transaction', 'target', 'm&a'],
  takeover: ['acquisition', 'merger'],
  selling: ['sale', 'disposal'],
  invest: ['investment'],
  investor: ['investment'],
  nda: ['nda', 'confidentiality'],
  ads: ['advertising', 'marketing'],
  ad: ['advertising', 'marketing'],
  advert: ['advertising', 'marketing'],
  emails: ['marketing', 'spam', 'direct marketing'],
  texts: ['tcpa', 'marketing', 'spam'],
  sms: ['tcpa', 'marketing', 'spam'],
  calls: ['tcpa', 'do not call'],
  cookie: ['cookies', 'pecr'],
  debt: ['debt', 'payment', 'demand'],
  owe: ['debt', 'payment', 'demand'],
  owed: ['debt', 'payment', 'demand'],
  unpaid: ['debt', 'payment'],
  whistleblower: ['whistleblowing'],
  crypto: ['crypto', 'mica', 'digital payment token'],
  bitcoin: ['crypto', 'mica'],
  supplier: ['supplier', 'vendor', 'third-party'],
  vendor: ['vendor', 'supplier', 'third-party'],
  landlord: ['lease'],
  tenant: ['lease'],
  brand: ['trademark'],
  copyright: ['copyright', 'dmca'],
  bribe: ['bribery', 'anti-corruption', 'fcpa'],
  bribery: ['bribery', 'anti-corruption', 'fcpa'],
  sanction: ['sanctions', 'ofac'],
  deadline: ['deadline', 'limitation'],
  deadlines: ['deadline', 'limitation'],
  overtime: ['flsa', 'overtime', 'wage'],
  wages: ['wage', 'pay'],
  salary: ['pay', 'wage'],
  minutes: ['minutes', 'board'],
  privacy: ['privacy', 'data protection', 'personal data'],
  gdpr: ['gdpr', 'data protection'],
  ai: ['ai', 'artificial intelligence'],
  irs: ['irs', 'tax'],
  hmrc: ['hmrc', 'tax'],
  ato: ['ato', 'tax'],
  cra: ['cra', 'tax'],
  reassessment: ['reassessment', 'objection', 'tax'],
  testament: ['wills', 'estate planning'],
  inherited: ['succession', 'probate', 'inherited'],
  inheritance: ['inheritance', 'succession', 'estate planning'],
  heirs: ['heir', 'succession', 'probate'],
  executor: ['executor', 'probate'],
  intestate: ['intestacy', 'probate'],
  deceased: ['probate', 'executor', 'decedent'],
  trustee: ['trustee', 'trusts'],
  disinherited: ['will contest', 'undue influence', 'family provision'],
  ira: ['retirement account', 'beneficiary designation'],
  franchise: ['franchise'],
  monitor: ['monitoring'],
  monitoring: ['monitoring', 'surveillance'],
  pandemic: ['force majeure', 'hardship'],
  eco: ['green', 'environmental', 'sustainab'],
  green: ['green', 'environmental'],
  sustainable: ['green', 'environmental', 'sustainab'],
  refund: ['refund', 'lemon law', 'consumer guarantee', 'consumer rights'],
  defective: ['defect', 'lemon law', 'consumer guarantee', 'product safety'],
  faulty: ['defect', 'lemon law', 'consumer guarantee'],
  disruption: ['force majeure', 'hardship'],
  car: ['car', 'motor', 'vehicle'],
  auto: ['car insurance', 'motor'],
  vehicle: ['vehicle', 'car'],
  van: ['car', 'vehicle'],
  crash: ['crash', 'car accident', 'collision'],
  totaled: ['total loss', 'write-off'],
  totalled: ['total loss', 'write-off'],
  excess: ['excess', 'deductible'],
  deductible: ['deductible', 'excess'],
  whiplash: ['whiplash', 'car accident'],
  liable: ['liability'],
  dealer: ['lemon law', 'consumer guarantee', 'consumer rights'],
};

/**
 * Phrases whose meaning is more than their words. Each adds one search term.
 * A phrase marked `true` also replaces its words, so they are not searched
 * one by one: in "motion to dismiss", "dismiss" is not about an employee.
 */
const PHRASES: [RegExp, string[], boolean?][] = [
  [/\bmo(?:tion|ve|ving)s? to dismiss\b/g, ['motion to dismiss', 'move to dismiss', 'pleading'], true],
  [/\bwork(?:ing)? (?:from|in|remotely)\b/, ['abroad', 'remote work']],
  [/\b(?:move|moving|relocate|relocating) to\b/, ['abroad', 'relocat']],
  [/\bprivacy (?:policy|policies)\b/, ['privacy notice']],
  [/\b(?:hire|hired|rental|rented) (?:car|vehicle|van)s?\b/g, ['rental car', 'hire car'], true],
  [/\bhit[- ]and[- ]run\b/g, ['hit-and-run', 'untraced'], true],
  [/\bauto(?:matic(?:ally)?)?[- ]?renew\w*/g, ['auto-renew', 'automatic renewal', 'renewal'], true],
  [/\b(?:software|website|site|app|system|server|platform)s? (?:\w+ )?crash\w*/g, ['service level', 'limitation of liability'], true],
  [/\bcompany cars?\b/g, ['benefit in kind', 'tax'], true],
  [/\b(?:home|house|household|contents|building|property) insur\w*/g, ['insurance coverage'], true],
  [/\b(?:written|wrote|writing) (?:it |my car |the car )?off\b/, ['write-off', 'total loss']],
  [/\bfire (?:and|&) theft\b/g, ['fire and theft'], true],
  [/\bterms (?:and conditions|of (?:service|use|sale))\b/, ['unfair terms', 'consumer terms']],
  [/\b(?:cannot|can't|unable to|could not|couldn't) (?:deliver|perform|supply|ship)\b/, ['force majeure', 'hardship', 'frustration']],
];

/** Place words read as a jurisdiction preference. Multi-word phrases first. */
const PLACE_PHRASES: [string, JurisdictionId][] = [
  ['united states', 'us'],
  ['new york', 'us'],
  ['united kingdom', 'uk'],
  ['great britain', 'uk'],
  ['british columbia', 'ca'],
  ['new south wales', 'au'],
  ['european union', 'eu'],
];

/**
 * Places inside a jurisdiction, as people name them. The finder shows the
 * place typed ("Germany · EU") rather than silently swapping in the
 * jurisdiction its skills are written for.
 */
const PLACE_NAMES: Record<string, string> = {
  'new york': 'New York', california: 'California', texas: 'Texas', florida: 'Florida',
  delaware: 'Delaware', illinois: 'Illinois', washington: 'Washington', massachusetts: 'Massachusetts',
  england: 'England', english: 'England', wales: 'Wales', scotland: 'Scotland', london: 'London',
  germany: 'Germany', german: 'Germany', france: 'France', french: 'France', spain: 'Spain',
  italy: 'Italy', ireland: 'Ireland', irish: 'Ireland', netherlands: 'Netherlands',
  dutch: 'Netherlands', belgium: 'Belgium', portugal: 'Portugal', poland: 'Poland',
  sweden: 'Sweden', austria: 'Austria', denmark: 'Denmark', finland: 'Finland',
  luxembourg: 'Luxembourg',
  'british columbia': 'British Columbia', ontario: 'Ontario', quebec: 'Quebec', alberta: 'Alberta',
  toronto: 'Toronto',
  'new south wales': 'New South Wales', nsw: 'New South Wales', victoria: 'Victoria',
  queensland: 'Queensland', sydney: 'Sydney', melbourne: 'Melbourne',
};

const PLACE_WORDS: Record<string, JurisdictionId> = {
  usa: 'us', america: 'us', american: 'us', federal: 'us', california: 'us', texas: 'us',
  florida: 'us', delaware: 'us', illinois: 'us', washington: 'us', massachusetts: 'us',
  uk: 'uk', britain: 'uk', british: 'uk', england: 'uk', english: 'uk', wales: 'uk',
  scotland: 'uk', london: 'uk',
  eu: 'eu', europe: 'eu', european: 'eu', germany: 'eu', german: 'eu', france: 'eu',
  french: 'eu', spain: 'eu', italy: 'eu', ireland: 'eu', irish: 'eu', netherlands: 'eu',
  dutch: 'eu', belgium: 'eu', portugal: 'eu', poland: 'eu', sweden: 'eu', austria: 'eu',
  denmark: 'eu', finland: 'eu', luxembourg: 'eu',
  canada: 'ca', canadian: 'ca', ontario: 'ca', quebec: 'ca', alberta: 'ca', toronto: 'ca',
  australia: 'au', australian: 'au', nsw: 'au', victoria: 'au', queensland: 'au', sydney: 'au',
  melbourne: 'au',
  singapore: 'sg', singaporean: 'sg',
};

/**
 * Some authorities name a country without naming a place: "HMRC opened an
 * enquiry" is a UK question, and so is "the NHS won't fund it".
 * They count as a place preference and are still searched as words, so the
 * authority's own skills keep their match. "Medicare" is left out: the US and
 * Australia both have one.
 */
const AUTHORITY_PLACES: Record<string, JurisdictionId> = {
  irs: 'us', hmrc: 'uk', cra: 'ca', ato: 'au',
  medicaid: 'us', nhs: 'uk', ohip: 'ca', ramq: 'ca', medishield: 'sg', medisave: 'sg',
  afca: 'au', nrma: 'au', geico: 'us', icbc: 'ca', saaq: 'ca', mib: 'uk', fidrec: 'sg',
};

/** Suffixes stripped so "redundancies" finds "redundancy" and "notified" finds "notification". */
const SUFFIXES = ['ations', 'ation', 'ments', 'ment', 'ings', 'ing', 'ies', 'ied', 'ers', 'es', 'ed', 's'];

function stem(word: string): string {
  for (const suffix of SUFFIXES) {
    if (word.endsWith(suffix) && word.length - suffix.length >= 4) {
      return word.slice(0, -suffix.length);
    }
  }
  return word;
}

export interface ParsedSituation {
  /** Each entry is one query word and the alternatives that count for it. */
  terms: string[][];
  jurisdictions: JurisdictionId[];
  /** Places named inside a jurisdiction, e.g. { eu: ['Germany'] }. */
  placeNames: Partial<Record<JurisdictionId, string[]>>;
}

/** Splits free text into searchable terms and a jurisdiction preference. */
export function parseSituation(query: string): ParsedSituation {
  const places = new Set<JurisdictionId>();
  const placeNames: Partial<Record<JurisdictionId, string[]>> = {};
  const note = (id: JurisdictionId, key: string) => {
    places.add(id);
    const name = PLACE_NAMES[key];
    if (!name) return;
    const names = (placeNames[id] ??= []);
    if (!names.includes(name)) names.push(name);
  };
  // "US" in capitals is the country; "us" in lower case is a pronoun.
  if (/\bU\.?S\.?A?\b/.test(query)) places.add('us');

  let text = query.toLowerCase();
  for (const [phrase, id] of PLACE_PHRASES) {
    if (text.includes(phrase)) {
      note(id, phrase);
      text = text.split(phrase).join(' ');
    }
  }

  const terms: string[][] = [];
  for (const [pattern, alternatives, replaces] of PHRASES) {
    pattern.lastIndex = 0;
    if (!pattern.test(text)) continue;
    terms.push(alternatives);
    if (replaces) text = text.replace(pattern, ' ');
  }
  const seen = new Set<string>();
  for (const word of text.split(/[^a-z0-9&]+/)) {
    if (!word || seen.has(word) || /^d+$/.test(word)) continue;
    seen.add(word);
    const place = PLACE_WORDS[word];
    if (place) {
      note(place, word);
      continue;
    }
    const authority = AUTHORITY_PLACES[word];
    if (authority) places.add(authority);
    if (STOPWORDS.has(word)) continue;
    const synonyms = SYNONYMS[word];
    if (word.length < 3 && !synonyms) continue;
    terms.push([stem(word), ...(synonyms ?? [])]);
  }
  return { terms, jurisdictions: [...places], placeNames };
}

const wordPatterns = new Map<string, RegExp>();

/**
 * Longer words that must still match whole: a "SAFE" is not "safety", and a
 * "motion" is not a "promotion". A plural still counts.
 */
const WHOLE_WORDS = new Set(['safe', 'motion']);

/** Short terms match whole words only, so "ai" does not match "claim". */
function contains(haystack: string, term: string): boolean {
  if (term.length > 3 && !WHOLE_WORDS.has(term)) return haystack.includes(term);
  let re = wordPatterns.get(term);
  if (!re) {
    re = new RegExp(`\\b${term.replace(/[^a-z0-9]/g, '')}${WHOLE_WORDS.has(term) ? 's?' : ''}\\b`);
    wordPatterns.set(term, re);
  }
  return re.test(haystack);
}

function scoreSituationTerm(entry: IndexedSkill, term: string): number {
  let score = 0;
  if (contains(entry.name, term)) score += WEIGHTS.name;
  if (entry.tags.some((t) => contains(t.replace(/-/g, ' '), term))) score += WEIGHTS.tag;
  if (contains(entry.description, term)) score += WEIGHTS.description;
  if (contains(entry.whatItDoes, term)) score += WEIGHTS.whatItDoes;
  if (contains(entry.whenToUse, term)) score += WEIGHTS.whenToUse;
  if (contains(entry.body, term)) score += WEIGHTS.body;
  return score;
}

const rarityCache = new WeakMap<IndexedSkill[], Map<string, number>>();

/**
 * How telling a term is: a word that appears in most skills ("employee",
 * "review") says little about which one is wanted, while a rare one
 * ("ransomware", "franchise") says a lot. A standard inverse document
 * frequency, floored at 1 so common words still count.
 */
function rarity(index: IndexedSkill[], term: string): number {
  let cache = rarityCache.get(index);
  if (!cache) {
    cache = new Map();
    rarityCache.set(index, cache);
  }
  let weight = cache.get(term);
  if (weight === undefined) {
    let df = 0;
    for (const entry of index) if (scoreSituationTerm(entry, term) > 0) df++;
    weight = 1 + Math.log((index.length + 1) / (df + 1));
    cache.set(term, weight);
  }
  return weight;
}

/**
 * Ranks skills against a description of a situation. Never filters on
 * jurisdiction: a place word lifts matching skills and the global and
 * cross-border ones that also apply, and sinks the rest.
 */
/**
 * Closest matches keep results scoring at least this share of the best. When
 * a place is named, the first MIN_SHOWN are kept regardless if they apply
 * there, so one runaway match cannot hide the place's other skills.
 */
const SHOWN_SHARE = 0.15;
const MIN_SHOWN = 6;

/** Whether a skill's law can answer for the places named. */
function appliesTo(j: JurisdictionId, places: JurisdictionId[]): boolean {
  return places.includes(j) || j === 'global' || j === 'cross';
}

export function findSkills(index: IndexedSkill[], query: string): SearchResult[] {
  const { terms: queryTerms, jurisdictions: places } = parseSituation(query);
  const { intents } = readSituation(query);
  if (queryTerms.length === 0 && places.length === 0 && intents.length === 0) return [];

  // Skills a recognised situation calls for, in the order its intents list them.
  const curated = new Map<string, number>();
  for (const intent of intents) {
    for (const id of intent.skills) if (!curated.has(id)) curated.set(id, curated.size);
  }

  const scored: { entry: IndexedSkill; base: number }[] = [];
  let best = 0;
  for (const entry of index) {
    let total = 0;
    let matched = 0;
    for (const alternatives of queryTerms) {
      // The word itself counts in full; a widened synonym counts a little less.
      let top = 0;
      alternatives.forEach((alt, i) => {
        const s = scoreSituationTerm(entry, alt) * rarity(index, alt) * (i === 0 ? 1 : 0.8);
        if (s > top) top = s;
      });
      if (top > 0) matched++;
      total += top;
    }

    let base: number;
    if (queryTerms.length === 0) base = 1;
    else if (matched === 0 && !curated.has(entry.skill.id)) continue;
    else base = matched === 0 ? 0 : total * Math.pow(matched / queryTerms.length, 1.5);
    if (base > best) best = base;
    scored.push({ entry, base });
  }

  const results: (SearchResult & { fits: boolean })[] = [];
  for (const { entry, base } of scored) {
    let score = base;
    // A curated skill outranks every keyword-only match; among curated skills
    // the intent's order and the words typed both count.
    const rank = curated.get(entry.skill.id);
    if (rank !== undefined) score = base + (best + 1) * (1 + 0.08 * (curated.size - rank));

    const j = entry.skill.jurisdiction;
    if (places.length > 0) {
      if (places.includes(j)) score *= 1.8;
      else if (j === 'cross') score *= places.length > 1 ? 1.7 : 1.1;
      else if (j !== 'global') score *= 0.3;
      if (queryTerms.length === 0 && rank === undefined && !places.includes(j)) continue;
    }
    results.push({ skill: entry.skill, score, fits: appliesTo(j, places) });
  }

  // Another country's law does not answer a question about the place named,
  // however well its words match: "hiring in Germany" should not lead with a
  // Singapore work-pass skill. When skills that apply there (the place's own,
  // global and cross-border) match, every other skill is scaled to sit below
  // the weakest of them, keeping its own order. With none, nothing changes.
  if (places.length > 0) {
    let minFit = Infinity;
    let topOther = 0;
    for (const r of results) {
      if (r.fits && r.score < minFit) minFit = r.score;
      if (!r.fits && r.score > topOther) topOther = r.score;
    }
    if (minFit !== Infinity && topOther >= minFit) {
      const scale = (minFit * 0.98) / topOther;
      for (const r of results) if (!r.fits) r.score *= scale;
    }
  }

  return results
    .map(({ skill, score }) => ({ skill, score }))
    .sort((a, b) => b.score - a.score);
}

/**
 * The skill for situations no other skill is built for. The finder keeps it
 * out of the ranking, since its wording is deliberately general and would
 * match almost anything, and offers it on its own row instead.
 */
export const BRIEF_ID = 'global-situation-brief';

/**
 * Below this score, the best match for a situation that no recognised intent
 * covers shares a word or two with it and little else: "custody of my kids"
 * finds a guardianship clause, "divorce in Ontario" a succession planner.
 * Every right answer in the finder eval scores well above it.
 */
const WEAK_FIT = 45;

/**
 * Whether the finder's best match is too weak to lead with, so the Situation
 * Brief goes first. Deliberately conservative: a recognised situation is never
 * weak, and below the bar the brief still sits under the matches. Scores
 * assume the prompt bodies are indexed; ask only once the details have loaded.
 */
export function isWeakFit(results: SearchResult[], query: string): boolean {
  if (results.length === 0) return true;
  if (readSituation(query).intents.length > 0) return false;
  return results[0].score < WEAK_FIT;
}

/**
 * The catalogue's fallback when a keyword search matches nothing: the closest
 * situation matches, trimmed to those within reach of the best one so a long
 * question does not return the whole registry.
 */
export function closestMatches(index: IndexedSkill[], query: string): SearchResult[] {
  const ranked = findSkills(index, query);
  if (ranked.length === 0) return ranked;
  const floor = ranked[0].score * SHOWN_SHARE;
  const places = parseSituation(query).jurisdictions;
  return ranked
    .filter(
      (r, i) =>
        r.score >= floor || (places.length > 0 && i < MIN_SHOWN && appliesTo(r.skill.jurisdiction, places)),
    )
    .slice(0, 48);
}
