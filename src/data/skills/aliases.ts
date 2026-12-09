/**
 * Retired ids, mapped to their replacements.
 *
 * A skill id is a published deep link, so renaming one breaks every URL anyone
 * has shared. When a rename is genuinely warranted, the old id is recorded here
 * and `getSkill()` keeps resolving it. Never delete an entry from this map.
 */
export const ID_ALIASES: Record<string, string> = {
  // Renamed 2026-08-26: "DSAR" is UK/EU vocabulary, but the skill always
  // covered US, Singapore and Australian rights regimes too.
  'global-dsar-handler': 'global-data-rights-request-handler',
};
