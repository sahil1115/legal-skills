/**
 * The "All skills" page, written to dist/s/index.html by build-share-pages.mjs:
 * every skill on one page, by practice area, as a directory to search and
 * narrow rather than a wall to scroll.
 *
 * Every skill is a plain link in the HTML, so search engines and visitors
 * without JavaScript get the whole list. src/skill-page/skill-index.ts adds the
 * search box, the places and the folding on small screens. It answers with the
 * app's own search code, over the words written by `skillIndexData`.
 *
 * Addresses: `#j-<jurisdiction>` opens the page on one place (every skill page
 * and the 404 page link to these) and `#a-<area>` on one practice area.
 */

/** Widths up to this fold the practice areas. Matches skill-index.css and skill-index.ts. */
export const FOLD = '(max-width: 920px)';

export const SEARCH_ICON = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>`;
export const CLOSE_ICON = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>`;
export const CHEVRON = `<svg class="group__chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** What a practice area's own page adds: "common situations, agents and a skill pack". */
function guide(area) {
  const parts = [area.situations.length && 'common situations', area.agents.length && 'agents', 'a skill pack'].filter(Boolean);
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0];
}

/**
 * What the search on this page and the practice area pages reads, by skill id.
 * `areaName(category)` is what a result from another area is labelled with.
 */
export function skillIndexData(skills, areaName) {
  return JSON.stringify(
    Object.fromEntries(
      skills.map((s) => [
        s.id,
        {
          name: s.name,
          description: s.description,
          jurisdiction: s.jurisdiction,
          category: s.category,
          area: areaName(s.category),
          tags: s.tags,
          whatItDoes: s.whatItDoes,
          whenToUse: s.whenToUse,
          deliverables: s.outputs.map((o) => o.name),
        },
      ]),
    ),
  );
}

/**
 * `flag(id)` and `areaIcon(id)` return the app's own SVGs as markup; `files`
 * are the page's fingerprinted assets, relative to dist/s/.
 */
export function skillIndexPage({
  skills,
  areas,
  jurisdictions,
  siteUrl,
  files,
  head,
  topbar,
  footer,
  escape,
  flag,
  areaIcon,
}) {
  const root = '../';
  const url = `${siteUrl}s/`;
  const places = jurisdictions
    .map((j) => ({ j, count: skills.filter((s) => s.jurisdiction === j.id).length }))
    .filter((p) => p.count > 0);
  const nameOf = new Map(jurisdictions.map((j) => [j.id, j.name]));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': url,
    url,
    name: 'All legal AI skills',
    description: `${skills.length} free, open-source legal AI prompts, by practice area and jurisdiction.`,
    isPartOf: { '@type': 'WebSite', name: 'Legal Skills', url: siteUrl },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: skills.length,
      itemListElement: skills.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: `${siteUrl}s/${s.id}/`, name: s.name })),
    },
  };

  // One drawing per flag, reused by every row.
  const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${places
    .map(({ j }) => `<symbol id="f-${j.id}" viewBox="0 0 24 24">${flag(j.id)}</symbol>`)
    .join('')}</svg>`;
  const flagMark = (id, size, label) =>
    `<svg class="flag" width="${size}" height="${size}" ${label ? `role="img" aria-label="${escape(label)}"` : 'aria-hidden="true"'}><use href="#f-${id}"/></svg>`;

  const row = (s) =>
    `<a class="row" href="${s.id}/" data-id="${s.id}" data-j="${s.jurisdiction}">${flagMark(s.jurisdiction, 20, nameOf.get(s.jurisdiction))}<b>${escape(s.name)}</b><span>${escape(s.description)}</span></a>`;

  return `${head({
    title: `All ${skills.length} legal AI skills by practice area and jurisdiction — Legal Skills`,
    description: `Browse and search ${skills.length} free, open-source legal AI prompts for ${places.length} jurisdictions: contracts, privacy, employment, disputes, regulatory, compliance, corporate, tax, estates and trusts, and health and car insurance claims.`,
    url,
    root,
    jsonLd,
    styles: [files.css],
  })}
  <body class="index" data-search="${files.data}">
    <noscript><style>.finder-bar,.places,.found{display:none}</style></noscript>
    <script>if(matchMedia('${FOLD}').matches)document.documentElement.classList.add('folding')</script>
    ${sprite}${topbar(root, 's')}
    <main>
      <section class="index-band">
        <div class="wrap">
          <h1>All ${skills.length} legal skills</h1>
          <p>Free prompts for the AI tool you already use, each with its sources listed. Search by name or topic, or say what happened.</p>
        </div>
      </section>

      <div class="wrap index-body">
        <div class="finder-bar" role="search">
          <div class="finder-bar__box">
            ${SEARCH_ICON}
            <input type="search" id="q" aria-label="Search all skills" aria-describedby="found" placeholder="NDA, UK redundancy, insurer denied my claim…" autocapitalize="off" spellcheck="false" enterkeyhint="search" />
            <button type="button" class="finder-bar__place" hidden></button>
            <button type="button" class="finder-bar__clear" aria-label="Clear search" hidden>${CLOSE_ICON}</button>
            <kbd title="Press / to search">/</kbd>
          </div>
        </div>

        <div class="places" role="group" aria-label="Where your matter is">
          <button type="button" class="places__item" data-place="all" aria-pressed="true"><span class="places__name">All places</span><span class="places__count">${skills.length}</span></button>
          ${places
            .map(
              ({ j, count }) =>
                `<button type="button" class="places__item" data-place="${j.id}" data-name="${escape(j.name)}" aria-pressed="false">${flagMark(j.id, 22)}<span class="places__name">${escape(j.name)}</span><span class="places__count">${count}</span></button>`,
            )
            .join('\n          ')}
        </div>

        <div class="index-cols">
          <nav class="rail" aria-label="Practice areas">
            <p class="rail__title">Practice areas</p>
            ${areas
              .map(
                (a) =>
                  `<a class="rail__item" href="#a-${a.c.id}" data-area="${a.c.id}"><span>${escape(a.c.name)}</span><small>${a.list.length}</small></a>`,
              )
              .join('\n            ')}
          </nav>

          <div class="index-list">
            <div class="found">
              <p id="found" role="status">${plural(skills.length, 'skill')} in ${plural(areas.length, 'practice area')}</p>
              <button type="button" class="found__action" hidden></button>
            </div>

            <a class="brief" href="global-situation-brief/" hidden><b>Start with the Situation Brief <span aria-hidden="true">→</span></b><span>It works for any legal matter, in any country: what kind of problem it is, the deadlines, your options and who can help.</span></a>

            <div class="groups">
${areas
  .map(
    (a) => `              <details class="group" id="a-${a.c.id}" data-area="${a.c.id}" data-name="${escape(a.c.name)}" open>
                <summary><span class="group__icon">${areaIcon(a.c.id)}</span><h2>${escape(a.c.name)}</h2><span class="group__count">${a.list.length}</span>${CHEVRON}</summary>
                <div class="rows">
${a.list.map((s) => `                  ${row(s)}`).join('\n')}
                </div>
                <a class="group__more" href="${root}areas/${a.slug}/">${escape(a.c.name)} guide: ${guide(a)} <span aria-hidden="true">→</span></a>
              </details>`,
  )
  .join('\n')}
            </div>

            <section class="near" aria-labelledby="near-title" hidden>
              <h2 id="near-title">Close to what you typed</h2>
              <div class="rows"></div>
              <p class="near__else">None of these? The <a href="global-situation-brief/">Situation Brief</a> works for any legal matter, in any country.</p>
            </section>
          </div>
        </div>
      </div>
    </main>
    <script>if(document.documentElement.classList.contains('folding')){document.querySelectorAll('.group').forEach(function(g){g.open=false});document.documentElement.classList.remove('folding')}</script>${footer(root)}
    <script src="${files.js}" defer></script>
  </body>
</html>
`;
}
