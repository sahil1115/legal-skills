/**
 * A practice area's page, written to dist/areas/<area>/index.html by
 * build-share-pages.mjs. It opens on what is happening: each situation leads
 * to one skill, and choosing a place changes which one. Below are the area's
 * skills by place, with the agent for the whole matter beside them.
 *
 * It shares the search box, places and rows of the "All skills" page
 * (skill-index.mjs, skill-index.css). Everything is plain links in the HTML;
 * src/skill-page/area-page.ts adds the search and the places.
 *
 * Addresses: `#j-<jurisdiction>` opens the page on one place. Every skill
 * page links to its own.
 */
import { CHEVRON, CLOSE_ICON, FOLD, SEARCH_ICON } from './skill-index.mjs';

const isCountry = (id) => id !== 'global' && id !== 'cross';

/**
 * `parts` are the pieces every static page shares; `flag(id)` and
 * `areaIcon(id, size)` return the app's own SVGs as markup.
 */
export function areaPage(area, parts) {
  const { siteUrl, files, head, topbar, footer, escape, flag, areaIcon, jurisdictions, agentPath, areaChips, packLink, fileSize } = parts;
  const root = '../../';
  const { c, slug, copy, list, situations, places } = area;
  const url = `${siteUrl}areas/${slug}/`;
  const nameOf = new Map(jurisdictions.map((j) => [j.id, j.name]));
  const description = `${list.length} free, open-source legal AI skills for ${copy.who}. ${copy.intro} Each is a ready-to-run prompt with its sources listed.`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': url,
        url,
        name: `${c.name} legal AI skills`,
        description,
        inLanguage: 'en',
        isPartOf: { '@type': 'WebSite', name: 'Legal Skills', url: siteUrl },
        about: c.name,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: list.length,
          itemListElement: list.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: `${siteUrl}s/${s.id}/`, name: s.name })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Legal Skills', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Practice areas', item: `${siteUrl}areas/` },
          { '@type': 'ListItem', position: 3, name: c.name, item: url },
        ],
      },
    ],
  };

  // Every flag, not only this area's: a search can answer from another area.
  const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${jurisdictions
    .map((j) => `<symbol id="f-${j.id}" viewBox="0 0 24 24">${flag(j.id)}</symbol>`)
    .join('')}</svg>`;
  const flagMark = (id, size, label) =>
    `<svg class="flag" width="${size}" height="${size}" ${label ? `role="img" aria-label="${escape(label)}"` : 'aria-hidden="true"'}><use href="#f-${id}"/></svg>`;

  const skillLink = (s) =>
    `<a href="${root}s/${s.id}/">${flagMark(s.jurisdiction, 16, nameOf.get(s.jurisdiction))}<span>${escape(s.name)}</span></a>`;
  /** Until a place is chosen: the best skill, and the countries with a version of their own. */
  const situation = (it) => {
    const [lead, ...rest] = it.skills;
    const own = rest.filter(
      (s, i) => isCountry(s.jurisdiction) && s.jurisdiction !== lead.jurisdiction && rest.findIndex((o) => o.jurisdiction === s.jurisdiction) === i,
    );
    return `              <li class="sit" data-skills="${it.skills.map((s) => s.id).join(' ')}"${it.only ? ` data-only="${it.only}"` : ''}>
                <h3>${escape(it.label)}</h3>
                <div class="sit__skills">${skillLink(lead)}</div>${
                  own.length
                    ? `
                <p class="sit__own">Also for ${own
                        .map((s) => {
                          const label = escape(`${nameOf.get(s.jurisdiction)}: ${s.name}`);
                          return `<a href="${root}s/${s.id}/" title="${label}" aria-label="${label}">${flagMark(s.jurisdiction, 18)}</a>`;
                        })
                        .join('')}</p>`
                    : ''
                }
              </li>`;
  };
  const names = Object.fromEntries(situations.flatMap((it) => it.skills).map((s) => [s.id, [s.name, s.jurisdiction]]));

  const row = (s) =>
    `<a class="row" href="${root}s/${s.id}/">${flagMark(s.jurisdiction, 20)}<b>${escape(s.name)}</b><span>${escape(s.description)}</span></a>`;

  // The agent whose result belongs to this area first; the others only pass through it.
  const [main, ...others] = [...area.agents].sort((a, b) => Number(b.category === c.id) - Number(a.category === c.id));
  const agentNote = (a) => `${a.steps.length} stages, ending with ${/^[aeiou]/i.test(a.deliverable.name) ? 'an' : 'a'} ${a.deliverable.name.toLowerCase()}`;

  return `${head({
    title: `${c.name}: ${list.length} free legal AI skills | Legal Skills`,
    ogTitle: `${c.name} · ${list.length} free legal AI skills`,
    description,
    url,
    root,
    jsonLd,
    card: `areas/${slug}`,
    styles: [files.indexCss, files.css],
  })}
  <body class="index area" data-search="${root}s/${files.data}" data-area="${c.id}" data-root="${root}">
    <noscript><style>.finder-bar,.places,.found{display:none}</style></noscript>
    <script>if(matchMedia('${FOLD}').matches)document.documentElement.classList.add('folding')</script>
    ${sprite}${topbar(root, 'areas')}
    <main>
      <section class="index-band">
        <div class="wrap">
          <nav class="crumbs" aria-label="Breadcrumb">
            <a href="${root}">Legal Skills</a><span aria-hidden="true">/</span>
            <a href="${root}areas/">Practice areas</a><span aria-hidden="true">/</span>
            <span aria-current="page">${escape(c.name)}</span>
          </nav>
          <h1><span class="area-mark">${areaIcon(c.id, 26)}</span>${escape(c.name)}</h1>
          <p>${escape(copy.intro)}</p>
        </div>
      </section>

      <div class="wrap index-body">
        <div class="finder-bar" role="search">
          <div class="finder-bar__box">
            ${SEARCH_ICON}
            <input type="search" id="q" aria-label="Say what happened, or search ${escape(c.name)} skills" aria-describedby="found" placeholder="Say what happened, in your own words…" autocapitalize="off" spellcheck="false" enterkeyhint="search" />
            <button type="button" class="finder-bar__place" hidden></button>
            <button type="button" class="finder-bar__clear" aria-label="Clear search" hidden>${CLOSE_ICON}</button>
            <kbd title="Press / to search">/</kbd>
          </div>
        </div>

        <div class="places" role="group" aria-label="Where your matter is">
          <button type="button" class="places__item" data-place="all" aria-pressed="true"><span class="places__name">All places</span><span class="places__count">${list.length}</span></button>
          ${places
            .map(
              ({ j, list: l }) =>
                `<button type="button" class="places__item" data-place="${j.id}" data-name="${escape(j.name)}" aria-pressed="false">${flagMark(j.id, 22)}<span class="places__name">${escape(j.name)}</span><span class="places__count">${l.length}</span></button>`,
            )
            .join('\n          ')}
        </div>

        <div class="area-cols">
          <div class="found">
            <p id="found" role="status">Choose where your matter is to see the skills that apply there.</p>
            <button type="button" class="found__action" hidden></button>
          </div>

          <section class="answers" aria-label="Skills for what you typed" hidden>
            <a class="brief" href="${root}s/global-situation-brief/" hidden><b>Start with the Situation Brief <span aria-hidden="true">→</span></b><span>It works for any legal matter, in any country: what kind of problem it is, the deadlines, your options and who can help.</span></a>
            <div class="answers__list"></div>
          </section>
${
  situations.length
    ? `
          <section class="sits" aria-labelledby="situations">
            <h2 id="situations">What is happening?</h2>
            <ul>
${situations.map(situation).join('\n')}
            </ul>
          </section>
`
    : ''
}
          <aside class="area-side" aria-label="More for this area">
${
  main
    ? `            <section class="run-all">
              <h2>Run the whole matter</h2>
              <a class="run-all__main" href="${agentPath(root, main)}">
                <b>${escape(main.name)}</b>
                <span>${escape(main.description)}</span>
                <small>${escape(agentNote(main))}</small>
                <i>Open the agent <span aria-hidden="true">→</span></i>
              </a>
${others.length ? `              <ul>\n${others.map((a) => `                <li><a href="${agentPath(root, a)}"><b>${escape(a.name)}</b><span aria-hidden="true">→</span></a></li>`).join('\n')}\n              </ul>\n` : ''}            </section>
`
    : ''
}            <section class="take">
              <h2>Take all ${list.length} with you</h2>
              <p>${packLink(root, area)} <span>ZIP, ${fileSize(area.pack.size)}, with a README on adding them to your AI tool.</span></p>
              <p><a href="${root}?area=${escape(c.id)}">Browse them in the app</a> <span>to filter by task and industry.</span></p>
            </section>
          </aside>

          <section class="area-skills" aria-labelledby="skills">
            <h2 id="skills">All ${list.length} skills</h2>
            <div class="groups">
${places
  .map(
    ({ j, list: l }) => `              <details class="group" id="j-${j.id}" data-place="${j.id}" open>
                <summary>${flagMark(j.id, 24)}<h3>${escape(j.name)}</h3><span class="group__count">${l.length}</span>${CHEVRON}</summary>
                <div class="rows">
${l.map((s) => `                  ${row(s)}`).join('\n')}
                </div>
              </details>`,
  )
  .join('\n')}
            </div>
          </section>
        </div>

        <div class="notice">
          <p><strong>How these skills work.</strong> Each one is a structured prompt you fill in and run in the AI tool you already use: free, no sign-up, and what you type stays in your browser. Every prompt forbids invented law, labels each claim and lists the sources it was drafted against.</p>
          <p><strong>Not legal advice.</strong> Skills are reviewed against their sources but most are not yet signed off by a qualified lawyer; each page shows its review status. Check the output before relying on it.</p>
        </div>

        <section class="more">
          <h2>Other practice areas</h2>
          <nav class="lost__places" aria-label="Practice areas">
          ${areaChips(root, c.id)}
          </nav>
        </section>
      </div>
    </main>
    <script>if(document.documentElement.classList.contains('folding')){document.querySelectorAll('.group').forEach(function(g){g.open=false});document.documentElement.classList.remove('folding')}</script>${footer(root)}
    <script type="application/json" id="names">${JSON.stringify(names).replaceAll('<', '\\u003c')}</script>
    <script src="${root}s/${files.js}" defer></script>
  </body>
</html>
`;
}
