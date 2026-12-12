/** Works out which skill a broken link was meant for. Pure functions, no DOM. */

export interface SkillRef {
  id: string;
  name: string;
}

/** Path words that are part of the site's addresses rather than a skill's name. */
const NOISE = new Set(['s', 'index', 'html', 'htm', 'the', 'and', 'of', 'for', 'a', 'to', 'legal', 'skills', 'skill']);
/** Words that only say where a skill applies. They rank matches but can't make one. */
const PLACES = new Set(['uk', 'us', 'eu', 'au', 'ca', 'sg', 'global', 'cross']);
/** How much of the link, by weight, a skill has to account for to be suggested. */
const ENOUGH = 0.4;

function decode(path: string): string {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}

function words(text: string): string[] {
  return text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}

/**
 * The current id a link points at once capitals, separators and stray
 * punctuation are ignored, or the replacement for a retired id.
 */
export function resolveSkill(
  path: string,
  skills: readonly SkillRef[],
  aliases: Readonly<Record<string, string>>,
): string | undefined {
  const ids = new Set(skills.map((s) => s.id));
  for (const part of decode(path).split(/[/#?]/).reverse()) {
    const id = words(part.replace(/\.html?$/i, '')).join('-');
    if (ids.has(id)) return id;
    if (Object.hasOwn(aliases, id)) return aliases[id];
  }
  return undefined;
}

/** Edits needed to turn one word into the other, counting a swap of neighbours as one. */
function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

/** 1 for the same word, less for a typo or a shared stem, 0 otherwise. */
function likeness(asked: string, word: string): number {
  if (asked === word) return 1;
  const shorter = Math.min(asked.length, word.length);
  if (shorter < 4) return 0;
  if (asked.startsWith(word) || word.startsWith(asked)) return 0.8;
  const allowed = shorter >= 8 ? 2 : 1;
  if (Math.abs(asked.length - word.length) > allowed) return 0;
  return distance(asked, word) <= allowed ? 0.8 : 0;
}

/** The skills whose names best fit the words in a link, best first. */
export function closestSkills<T extends SkillRef>(path: string, skills: readonly T[], limit = 4): T[] {
  const asked = [...new Set(words(decode(path)))].filter((w) => !NOISE.has(w));
  if (asked.length === 0) return [];
  const known = skills.map((skill) => ({ skill, words: [...new Set([...words(skill.id), ...words(skill.name)])] }));

  const scores = known.map(() => ({ score: 0, named: false }));
  let total = 0;
  for (const word of asked) {
    const fits = known.map((k) => Math.max(0, ...k.words.map((w) => likeness(word, w))));
    // A word few skills use says more about which one was meant.
    const weight = Math.log(1 + skills.length / (1 + fits.filter(Boolean).length));
    total += weight;
    fits.forEach((fit, i) => {
      scores[i].score += fit * weight;
      if (fit > 0 && !PLACES.has(word)) scores[i].named = true;
    });
  }
  return known
    .map(({ skill, words: own }, i) => ({ skill, size: own.length, ...scores[i] }))
    .filter((m) => m.named && m.score / total >= ENOUGH)
    .sort((a, b) => b.score - a.score || a.size - b.size)
    .slice(0, limit)
    .map((m) => m.skill);
}
