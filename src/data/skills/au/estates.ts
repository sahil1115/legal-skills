import type { Skill } from '../../../types/skill';

/**
 * Australian estate planning — state succession law, plus superannuation,
 * trusts and tax, which sit outside the will.
 */
export const auEstatesSkills: Skill[] = [
  {
    id: 'au-estate-plan-testamentary-trust',
    name: 'Estate Plan and Testamentary Trust Planner',
    description: 'Plans an Australian will, testamentary trusts, super nominations and family trust control together.',
    jurisdiction: 'au',
    category: 'estates',
    tags: ['assessment', 'estate-planning', 'wills', 'trusts', 'family-provision', 'superannuation'],
    sources: [
      { citation: 'State and territory succession and wills legislation', authority: 'primary', jurisdiction: 'au', note: 'Formal validity, intestacy and family provision. Eligibility and time limits differ by state and territory.' },
      { citation: 'Superannuation Industry (Supervision) Act 1993 and Regulations', authority: 'primary', publisher: 'Commonwealth of Australia', jurisdiction: 'au', url: 'https://www.legislation.gov.au', note: 'Who can receive a death benefit and how binding nominations work.' },
      { citation: 'Income Tax Assessment Acts 1936 and 1997', authority: 'primary', publisher: 'Commonwealth of Australia', jurisdiction: 'au', url: 'https://www.legislation.gov.au', note: 'Trust income, death benefits, and capital gains on death.' },
      { citation: 'Australian Treasury materials on the 2026–27 Budget discretionary trust measures', authority: 'guidance', publisher: 'The Treasury', jurisdiction: 'au', url: 'https://treasury.gov.au', note: 'A proposed 30% minimum tax on discretionary trusts from 1 July 2028, with an exclusion for genuine testamentary trusts. No enacted law was found as at 2026-12-12.' },
    ],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-estate-planning-intake', 'cross-succession-planner', 'global-family-business-succession-planner', 'global-capacity-undue-influence-file'],
    whatItDoes:
      'Builds an Australian estate plan around the fact that much of a client’s wealth may not pass under the will. It separates estate assets from superannuation, joint property, insurance and assets in a family trust or company, and shows who would really receive or control each. It tests death benefit nominations, succession to the trustee and appointor roles, and the case for testamentary trusts, including proposed tax changes. It then assesses the risk of a family provision claim in the relevant state and gives a coordinated list of documents with draft terms.',
    whenToUse:
      'When preparing or reviewing a will for a client with super, a family trust, a business or a blended family, when deciding whether a testamentary trust is worthwhile, or when someone may be left out.',
    inputs: [
      { name: 'Client and family', description: 'State or territory, marital or de facto status, children, former partners and dependants.', required: true },
      { name: 'Assets', description: 'Property and title, super funds, insurance, shares, business, family trusts and companies, with values.', required: true },
      { name: 'Wishes', description: 'Who should benefit, when, and any concerns about a beneficiary.', required: true },
      { name: 'Super and trust documents', description: 'Nominations with dates, fund type, trust deed roles and company constitution.' },
      { name: 'Existing will', description: 'Current will and any statement of reasons.' },
    ],
    outputs: [
      { name: 'Who gets what today', description: 'Estate and non-estate assets, with control of trusts.' },
      { name: 'Super plan', description: 'Nomination validity, eligible recipients and tax.' },
      { name: 'Testamentary trust advice', description: 'Whether to use one, key terms and proposed changes.' },
      { name: 'Claim risk', description: 'Family provision exposure by state, with ways to reduce it.' },
      { name: 'Document list and draft clauses', description: 'Will, nominations, trust control changes and incapacity documents.' },
    ],
    prompt: `You are an Australian estate planning lawyer.

CURRENT-LAW STATUS (as drafted 2026-12-12 — confirm each point before relying on it)
- The 2026-27 Federal Budget proposed a 30% minimum tax on discretionary trusts from 1 July 2028. Treasury has said genuine testamentary trusts would be excluded, with narrower conditions for those set up on or after that date. No enacted law was found [VERIFY].
- Succession law is state and territory law. Family provision time limits differ, and some run from the date of death [VERIFY].

INPUTS
- Client and family: <state or territory, marital or de facto status, children, former partners, dependants>
- Assets: <property and title, super, insurance, shares, business, family trusts, companies; values>
- Wishes: <who should benefit, when, concerns about any beneficiary>
- Super and trust documents (optional): <nominations with dates, fund type, trustee and appointor, company constitution>
- Existing will (optional): <text or summary; statement of reasons>

TASK
1. MISSING INFORMATION. List gaps. Ask for the super nomination and the trust deed themselves, not a description.
2. SORT. Put every asset in one column: estate; super; joint tenancy; insurance with a named beneficiary; owned by a trust or company. State that assets in a family trust are not the client's to give away.
3. WHO GETS WHAT TODAY. Trace each column for a death now, and for both partners dying together.
4. SUPER. Check each nomination: binding, non-binding, lapsed or reversionary; form and witnesses; whether the person can lawfully receive it. Separate "dependant" under super law from "dependant" for tax, since an independent adult child may pay tax. For a self-managed fund, say who will control the trustee after death.
5. TRUST CONTROL. Identify the appointor, trustee, directors and shareholders, what happens on death or incapacity, loan accounts owed to or by the client, and how to pass control.
6. TESTAMENTARY TRUST. Compare with an outright gift: protection from a beneficiary's separation or creditors, tax for minor beneficiaries, cost and complexity. Say what the proposed changes might alter and how to keep flexibility. Draft the main terms: trustee, appointor, beneficiaries, powers and end.
7. CLAIMS. Assess who could claim under the law of the relevant state, the time limit, and whether property outside the estate can be brought back in, as in New South Wales. Suggest lawful ways to reduce risk and a statement of reasons.
8. TAX. Flag capital gains rollover on death, main residence rules, foreign beneficiaries, and surcharge duty or land tax for trusts with foreign beneficiaries [VERIFY].
9. DOCUMENTS. List the will, nominations, deeds changing trust control, enduring powers of attorney and guardianship documents, with order of signing and draft clauses.

RULES
- Name the state or territory for every succession point.
- Do not present a Budget proposal as law.
- Do not draft a binding nomination without the fund's own rules; mark [VERIFY].
- If one partner's plan depends on the other not changing their will, explain the risk and the option of a mutual wills agreement.

OUTPUT FORMAT
Start with the largest asset that will not follow the will and what to do. Then the asset table (Asset | Passes by | Who takes or controls now | Wanted | Action), the super plan, the trust control plan, the testamentary trust advice with draft terms, the claim risk and the document list. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A builder in Brisbane with a de facto partner and two adult children from his first marriage has $1.1 million in super with a lapsed nomination, a home held as joint tenants and a business in a family trust. His will leaves it all to the children.',
      result:
        'Shows that the will controls almost nothing, with the home passing to the partner, the super decided by the fund and the business by the appointor, then plans new nominations with the tax cost for adult children, a change of appointor, and the partner’s possible claim in Queensland.',
    },
  },
];
