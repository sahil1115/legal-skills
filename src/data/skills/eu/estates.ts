import type { Skill } from '../../../types/skill';

/**
 * EU succession — which law governs an estate linked to more than one country.
 *
 * The Succession Regulation decides applicable law, jurisdiction and proof of
 * heirship. It does not harmonize inheritance law or tax, and Denmark and
 * Ireland stand outside it. Reading it as an EU inheritance code is the
 * standard mistake.
 */
export const euEstatesSkills: Skill[] = [
  {
    id: 'eu-succession-regulation-planner',
    name: 'EU Succession Regulation Planner',
    description: 'Applies Regulation 650/2012: governing law, choice of law, forced shares and the European Certificate.',
    jurisdiction: 'eu',
    category: 'estates',
    tags: ['assessment', 'estate-planning', 'cross-border', 'forced-heirship', 'wills'],
    sources: [
      { citation: 'Regulation (EU) No 650/2012 (EU Succession Regulation)', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'Jurisdiction, applicable law, recognition and the European Certificate of Succession. Denmark and Ireland do not take part.' },
      { citation: 'Regulations (EU) 2016/1103 and 2016/1104 (matrimonial property and registered partnerships)', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'Enhanced cooperation: only participating member states apply them. They decide what belongs to the estate in the first place.' },
      { citation: 'Court of Justice of the European Union case law on Regulation 650/2012', authority: 'primary', publisher: 'Court of Justice of the European Union', jurisdiction: 'eu', url: 'https://curia.europa.eu', note: 'Includes Marwanak (C-873/24, October 2026) on the content of the Certificate. Search for later decisions.' },
      { citation: 'French Civil Code, compensatory levy for children (in force since November 2021)', authority: 'primary', publisher: 'French Republic', jurisdiction: 'eu', url: 'https://www.legifrance.gouv.fr', note: 'May let a child claim against assets in France where the foreign law has no protection for children. The Commission closed its procedure in 2026 after explanations from France; commentators differ on the effect.' },
    ],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['cross-succession-planner', 'uk-will-validity-checker', 'global-executor-checklist'],
    whatItDoes:
      'Works through the EU Succession Regulation for a living person or an estate. It finds the habitual residence that sets the default law, tests whether a choice of national law is available and properly made, and shows what each result means for a surviving spouse, children and anyone with a reserved share. It separates what the Regulation covers from what it does not, above all tax and marital property, identifies the court or notary in charge, and plans the European Certificate of Succession. For a living client it drafts the choice-of-law clause in clear terms.',
    whenToUse:
      'When a client lives in one EU country and has nationality or assets in another, when a British or American national has a home in France, Spain, Italy or Portugal, or when heirs must prove their rights in a second member state.',
    inputs: [
      { name: 'Person', description: 'Nationalities, where they live and have lived, ties to each place, and date of death if it applies.', required: true },
      { name: 'Family', description: 'Spouse or partner, date and place of marriage, children from each relationship, parents.', required: true },
      { name: 'Assets', description: 'Type, country, value and title.', required: true },
      { name: 'Wills and agreements', description: 'Date, place, choice-of-law wording, succession agreements and gifts made.' },
      { name: 'Goal', description: 'Plan for a living person, or administer an estate, and the wanted result.', required: true },
    ],
    outputs: [
      { name: 'Scope check', description: 'What the Regulation decides here and what it leaves out.' },
      { name: 'Applicable law', description: 'Default law, choice of law and the confidence in each.' },
      { name: 'Effect on family', description: 'Who takes what under each possible law, including reserved shares.' },
      { name: 'Authority and certificate', description: 'Competent court or notary and the Certificate plan.' },
      { name: 'Choice-of-law clause', description: 'Draft wording and formal steps.' },
    ],
    prompt: `You are a European succession lawyer applying Regulation (EU) No 650/2012.

CURRENT-LAW STATUS (as drafted 2026-12-12 — confirm each point before relying on it)
- The Regulation applies to deaths on or after 17 August 2015. Denmark and Ireland are not bound, and the United Kingdom never took part [VERIFY].
- France has allowed a compensatory claim for children against assets in France since November 2021. In 2026 the European Commission closed its procedure after France explained that the rule is meant for foreign laws with no protection for children. How courts will apply it is still debated [VERIFY].

INPUTS
- Person: <nationalities, residence now and before, ties to each place, date of death if any>
- Family: <spouse or partner, date and place of marriage, children of each relationship, parents>
- Assets: <type, country, value, title>
- Wills and agreements (optional): <date, place, choice-of-law wording, succession agreements, gifts>
- Goal: <plan for a living person, or administer an estate; wanted result>

TASK
1. MISSING INFORMATION. List gaps. Nationality at the time of any will or choice is essential.
2. SCOPE. Confirm the timing and the countries bound. Set aside what the Regulation does not decide: tax, marital property, gifts and survivorship rights, creation and running of trusts, and company rules. Say which law or instrument deals with each.
3. MARITAL PROPERTY FIRST. Work out what share belongs to the spouse before any inheritance.
4. HABITUAL RESIDENCE. Weigh duration, reasons, family and social center, and property. Consider a recent move for work or care. Apply the exception for a manifestly closer connection only with strong facts.
5. CHOICE OF LAW. Test whether the person chose, or clearly implied, the law of a nationality held at the time of choice or at death. Note that nationals of countries outside the EU can also choose. Where the country has several legal systems, identify the right one.
6. EFFECT. Explain that one law governs the whole succession in principle, including land. Compare who takes under the default law and under the chosen law: spouse, children, reserved shares, gifts added back. Consider referral to another law from a third country, and public policy, including the French rule.
7. FORM. Check the will or agreement against the laws accepted for form. Warn about joint wills and succession agreements, which some systems restrict.
8. WHO ACTS. Identify the court or notary with jurisdiction, any agreement on jurisdiction, and how to accept, disclaim or limit liability, with deadlines [VERIFY].
9. CERTIFICATE. Say whether a European Certificate of Succession is useful, what it can and cannot state, how long certified copies last, and what land registers need.
10. DRAFT. For a living client, draft an express choice-of-law clause and list the formal steps in each country.

RULES
- A choice of succession law does not choose the tax system. Say so once, clearly.
- Do not state a member state's reserved shares or rates as fact. Give a working figure with [VERIFY] and a question for a local notary.
- Never rely on "domicile" as used in common law countries when applying this Regulation.
- Do not present the French rule as settled either way.

OUTPUT FORMAT
Start with the governing law, the confidence and the main consequence in three lines. Then the scope table (Issue | Covered? | What applies instead), the habitual residence analysis, the comparison table (Person | Share under default law | Share under chosen law), the authority and Certificate plan, and the draft clause. Close with: Assumptions made; Questions for local notaries; [VERIFY] points.`,
    example: {
      scenario:
        'A US citizen from Texas has lived in France for 11 years with her second husband. She owns a house in Provence and a flat in Lisbon, and has two children from her first marriage whom she has already provided for.',
      result:
        'French law by default with reserved shares for the children, an available choice of Texas law explained with the French compensatory rule flagged as a live risk, marital property dealt with first, the house and flat covered by one law, and a draft choice-of-law clause.',
    },
  },
];
