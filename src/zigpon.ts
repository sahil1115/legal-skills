/**
 * zigpon.com hosts a second copy of this site, built from the same source with
 * VITE_SITE_URL set to the address below. It is a trial of whether people look
 * for these skills in a search engine.
 *
 * A search engine should find each page at one address, so the two copies share
 * the pages out: see `zigponPages` in scripts/build-share-pages.mjs.
 */
export const ZIGPON_URL = 'https://zigpon.com/legal-skills/';

/**
 * The link back to Zigpon in the header of its own copy, and null on any other.
 * The utm parameters are how Zigpon tells which of its visitors came from here.
 */
export const ZIGPON_LINK =
  import.meta.env.VITE_SITE_URL === ZIGPON_URL
    ? 'https://zigpon.com/?utm_source=legal-skills&utm_medium=referral'
    : null;
