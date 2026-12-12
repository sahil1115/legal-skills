import type { Skill } from '../../types/skill';

/**
 * Canadian estate planning — provincial succession law over federal income tax.
 *
 * Canada has no estate tax, which leads advisers from elsewhere to think that
 * death is tax-free. It is not: property is treated as sold at fair value, and
 * provinces charge probate fees on top.
 */
export const caEstatesSkills: Skill[] = [
  {
    id: 'ca-estate-probate-trust-planner',
    name: 'Estate, Probate Fee and Trust Planner',
    description: 'Plans a Canadian estate: tax on death, probate fees, spousal claims, trusts and the 21-year rule.',
    jurisdiction: 'ca',
    category: 'estates',
    tags: ['assessment', 'estate-planning', 'probate', 'trusts', 'trust-reporting', 'business-succession'],
    sources: [
      { citation: 'Income Tax Act (Canada)', authority: 'primary', publisher: 'Parliament of Canada', jurisdiction: 'ca', url: 'https://laws-lois.justice.gc.ca', note: 'Deemed disposition on death, spousal rollover, the 21-year rule for trusts and trust reporting.' },
      { citation: 'Provincial and territorial wills, estates, family property and probate fee legislation; Civil Code of Québec', authority: 'primary', jurisdiction: 'ca', note: 'Validity, intestacy, dependant and spousal claims, and probate. Quebec is a civil law system with its own rules.' },
      { citation: 'Bill C-15 (Budget 2025 implementation; trust reporting)', authority: 'primary', publisher: 'Parliament of Canada', jurisdiction: 'ca', url: 'https://www.parl.ca', note: 'Reported Royal Assent 26 March 2026. Bare trust reporting applies to tax years ending on or after 31 December 2026, with exceptions.' },
      { citation: 'Canada Revenue Agency guidance on T3 returns and bare trusts', authority: 'regulator', publisher: 'Canada Revenue Agency', jurisdiction: 'ca', url: 'https://www.canada.ca', note: 'Who must file and the administrative position for each year.' },
    ],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-family-business-succession-planner', 'global-executor-checklist', 'cross-foreign-trust-classifier', 'us-nonresident-estate-tax-planner'],
    whatItDoes:
      'Builds a Canadian estate plan that deals with provincial succession law and federal income tax together. It estimates the income tax triggered by the deemed sale of property at death, the provincial probate fee, and what is left to pay them with. It checks the will or intestacy result against spousal, dependant and child claims in the province, and compares common tools, such as beneficiary designations, joint ownership, multiple wills, spousal and family trusts, and an estate freeze. It also covers the 21-year rule, bare trust reporting and links to the United States.',
    whenToUse:
      'When planning for a client with a private company, a cottage, rental property or a blended family, when a family trust is close to its 21st anniversary, when a parent has added a child to title, or when an executor needs a first tax estimate.',
    inputs: [
      { name: 'Client and province', description: 'Province or territory, marital or common-law status, citizenship and US links.', required: true },
      { name: 'Assets', description: 'Type, value, cost, title and location, including company shares, registered plans and real estate.', required: true },
      { name: 'Family', description: 'Spouse or partner, children of each relationship, dependants and who works in any business.', required: true },
      { name: 'Wishes', description: 'Who should receive what and when.', required: true },
      { name: 'Existing structure', description: 'Wills, trusts with dates, freezes, shareholder agreements, joint accounts and insurance.' },
    ],
    outputs: [
      { name: 'Tax and fee estimate', description: 'Income tax on death and probate fee, with working.' },
      { name: 'Claims check', description: 'Spousal, dependant and child rights in the province.' },
      { name: 'Tool comparison', description: 'Wills, designations, joint title, trusts and freeze, with trade-offs.' },
      { name: 'Trust calendar', description: '21-year dates and T3 or bare trust filings.' },
      { name: 'Action plan', description: 'Documents, valuations, elections and liquidity.' },
    ],
    prompt: `You are a Canadian estate planning lawyer working with a tax adviser.

CURRENT-LAW STATUS (as drafted 2026-12-12 — confirm each point before relying on it)
- There is no federal estate tax. Capital property is generally treated as sold at fair market value immediately before death, with a deferral for property passing to a spouse or a qualifying spousal trust [VERIFY].
- Bare trusts: new reporting rules enacted in March 2026 apply to tax years ending on or after 31 December 2026, with exceptions. First returns are reported as due 31 March 2027 [VERIFY].
- 21-year rule: a proposal to extend the anti-avoidance rule to indirect transfers between trusts was before Parliament in 2026. Its final status was not confirmed [VERIFY].

INPUTS
- Client and province: <province or territory, marital or common-law status, citizenship, US links>
- Assets: <type, value, cost, title, location; company shares, registered plans, real estate>
- Family: <spouse or partner, children of each relationship, dependants, who works in the business>
- Wishes: <who should receive what, and when>
- Existing structure (optional): <wills, trusts with dates, freezes, shareholder agreements, joint accounts, insurance>

TASK
1. MISSING INFORMATION. List gaps. Cost base and province are essential. If Quebec law applies, say that notarial wills, family patrimony, matrimonial regimes and civil law trusts need a Quebec adviser, and do not import common law rules.
2. WHO GETS WHAT TODAY. Trace each asset by will, intestacy, survivorship or designation. For joint accounts and title with an adult child, ask what was intended; a court may treat the child as holding for the estate unless a gift is proved.
3. TAX ON DEATH. Estimate by asset: gain on deemed sale, registered plans taken into income, recapture on rental property, principal residence claim and spousal deferral. Show assumptions. For private company shares, identify the risk of tax being paid twice and the planning that executors must do within time limits [VERIFY].
4. PROBATE. Estimate the provincial fee or tax. Say whether designations, multiple wills or trusts are recognized in the province, and compare the saving with the legal and family risk.
5. CLAIMS. Check spouse property elections, dependant support and, where the province allows it, a child's right to challenge an unfair will. Check whether marriage or separation affects the will [VERIFY by province].
6. TOOLS. Compare: simple will; spousal trust; testamentary trusts, including for a person with a disability; alter ego or joint partner trust; family trust with estate freeze; insurance. Cover tax, control, cost and claims.
7. 21-YEAR RULE. For each trust, give the settlement date, the 21st anniversary and the options before it: distribute to resident beneficiaries, pay tax, or restructure. Flag non-resident beneficiaries.
8. REPORTING. List T3 returns, beneficial ownership schedule, bare trust filings (including a parent on a child's title) and any provincial land ownership register [VERIFY].
9. CROSS-BORDER. Flag US citizens, US real estate and shares, non-resident executors and beneficiaries.
10. ACTION PLAN with dates, documents, valuations and cash to pay tax.

RULES
- Name the province for every succession point. Never give a "Canadian" rule for a provincial issue.
- Do not recommend adding a child to title to save probate fees without listing the tax, creditor, family and reporting risks.
- Do not state fee rates, tax brackets or inclusion rates as fact; mark [VERIFY].
- Label estimates as estimates and show the working.

OUTPUT FORMAT
Start with estimated tax on death, estimated probate fee and the largest risk, one line each. Then the asset table (Asset | Passes by | Cost | Value | Tax on death | In probate?), the claims check, the tool comparison, the trust calendar and the action plan. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'An Ontario widow has a $2.4 million private company, a cottage bought in 1988, a family trust settled in June 2007 and a bank account held jointly with one of three children.',
      result:
        'An estimate of tax on the shares and cottage, a 21-year date in June 2028 with options laid out, a warning that the joint account may be fought over without proof of intention, a second will compared for the company shares, and a bare trust filing check.',
    },
  },
];
