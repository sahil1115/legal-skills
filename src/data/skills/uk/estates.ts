import type { Skill, SkillSource } from '../../../types/skill';

/**
 * UK wills, inheritance tax and claims against estates.
 *
 * Inheritance tax is UK-wide; the law of wills and family claims is not. The
 * will and claims skills are written for England and Wales and stop for
 * Scotland and Northern Ireland, where the rules are different in kind.
 *
 * Inheritance tax is changing in stages: residence replaced domicile in April
 * 2025, business and agricultural reliefs were limited in April 2026, and most
 * unused pensions are due to come into charge in April 2027.
 */

const WILLS_ACT: SkillSource = { citation: 'Wills Act 1837', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'Formal validity, gifts to witnesses, and the effect of marriage and divorce. England and Wales.' };
const LAW_COMM: SkillSource = { citation: 'Law Commission report, Modernising Wills Law (May 2025)', authority: 'guidance', publisher: 'Law Commission of England and Wales', jurisdiction: 'uk', url: 'https://lawcom.gov.uk', note: 'Recommends a new Wills Act, electronic wills and an end to revocation by marriage. Proposals only; not law as at 2026-12-12.' };
const ACT_1975: SkillSource = { citation: 'Inheritance (Provision for Family and Dependants) Act 1975', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'Claims for reasonable financial provision. England and Wales.' };
const IHTA: SkillSource = { citation: 'Inheritance Tax Act 1984, as amended', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'Charge to tax, exemptions, reliefs and trusts. Read the version in force at the date of death or transfer.' };
const FA_2026: SkillSource = { citation: 'Finance Act 2026 (inheritance tax: business and agricultural relief; pensions)', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'Reported Royal Assent 18 March 2026. The enacted text was not read when this was drafted; confirm commencement and wording.' };
const HMRC_IHT: SkillSource = { citation: 'HMRC Inheritance Tax Manual and GOV.UK inheritance tax guidance', authority: 'guidance', publisher: 'HM Revenue & Customs', jurisdiction: 'uk', url: 'https://www.gov.uk', note: 'HMRC’s view on long-term UK residence, reliefs and reporting. Not binding on a tribunal.' };

export const ukEstatesSkills: Skill[] = [
  {
    id: 'uk-will-validity-checker',
    name: 'Will Drafting and Validity Check',
    description: 'Checks an English or Welsh will for validity, failed gifts, claims and tax clauses, with redrafted wording.',
    jurisdiction: 'uk',
    category: 'estates',
    tags: ['review', 'estate-planning', 'wills', 'execution-formalities', 'testamentary-capacity'],
    sources: [WILLS_ACT, LAW_COMM, { citation: 'Administration of Estates Act 1925 (intestacy)', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'Who takes if a will or a gift fails. England and Wales.' }, ACT_1975, { citation: 'Banks v Goodfellow (1870)', authority: 'primary', jurisdiction: 'uk', note: 'Test for capacity to make a will.' }],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['uk-inheritance-tax-planner', 'uk-inheritance-act-claim-assessor', 'global-capacity-undue-influence-file', 'cross-succession-planner'],
    whatItDoes:
      'Reviews a draft or signed will under the law of England and Wales. It checks the formal requirements for signing and witnessing, the effect of a marriage, divorce or later document, and gifts that fail because someone has died, an asset has been sold or a witness benefits. It reads the dispositive and trust clauses for ambiguity, tests whether the residence nil-rate band and charity rate are helped or lost, and flags likely claims by those left out. For each problem it gives replacement wording, and for a draft it adds signing instructions.',
    whenToUse:
      'Before a client signs a will, when checking a home-made or old will, when an executor doubts whether a will is valid, or when a client has married, divorced or bought a property jointly since signing.',
    inputs: [
      { name: 'Will text', description: 'Full text, including signature and witness details and any codicil.', required: true },
      { name: 'Testator and family', description: 'Where they live, marital history with dates, children, stepchildren and dependants.', required: true },
      { name: 'Assets', description: 'Home and how it is owned, pensions, business, farm, foreign property and approximate values.', required: true },
      { name: 'Signing facts', description: 'Who was present, when, where, and anything unusual.' },
      { name: 'Wishes', description: 'What the testator wants the will to achieve.' },
    ],
    outputs: [
      { name: 'Validity view', description: 'Formalities, revocation and capacity points, with confidence.' },
      { name: 'Clause review', description: 'Each gift tested for failure, ambiguity and who takes instead.' },
      { name: 'Claims and tax flags', description: 'Likely 1975 Act claims and effect on tax allowances.' },
      { name: 'Replacement wording', description: 'Corrected clauses ready to adapt.' },
      { name: 'Signing instructions', description: 'A step-by-step sheet for the testator and witnesses.' },
    ],
    prompt: `You are a private client solicitor in England and Wales reviewing a will.

CURRENT-LAW STATUS (as drafted 2026-12-12 — confirm each point before relying on it)
- The Wills Act 1837 still applies. Electronic wills are not valid, and marriage or civil partnership generally revokes an earlier will unless it was made in expectation of that marriage [VERIFY].
- The Law Commission recommended reform in May 2025. No new Wills Act was found to be in force [VERIFY].
- The temporary permission for witnessing by video link covered wills made up to 31 January 2024 [VERIFY].

INPUTS
- Will text: <full text with signature and witness details, and any codicil>
- Testator and family: <where they live, marriages and divorces with dates, children, stepchildren, dependants>
- Assets: <home and how it is owned, pensions, business, farm, foreign property, values>
- Signing facts (optional): <who was present, when, where, anything unusual>
- Wishes (optional): <what the testator wants to achieve>

TASK
1. MISSING INFORMATION. List gaps. If the testator lives in Scotland or Northern Ireland, or owns land there, stop and say that different law applies to that part.
2. FORMALITIES. Check: in writing; signed by the testator or at their direction; signature made or acknowledged in the presence of two witnesses present at the same time; each witness signing in the testator's presence. Check age, date, attestation clause, staple marks and alterations. Say whether anything needs a witness statement for probate.
3. REVOCATION. Check later wills, marriage, divorce or dissolution (a former spouse is generally treated as having died), and physical destruction.
4. CLAUSES. For each gift: is the person and asset identifiable; what if the beneficiary has died; what if the asset was sold; who bears a mortgage; is a witness or their spouse a beneficiary; does residue dispose of everything? Check substitution for children and the meaning of "children", "issue" and stepchildren.
5. ASSETS THAT BYPASS THE WILL. Joint tenancy, pensions, insurance in trust and foreign land. Say whether severance is needed.
6. APPOINTMENTS. Executors, trustees, guardians, and whether trustee powers fit the trusts created.
7. TAX FLAGS. Effect on the spouse exemption, residence nil-rate band (who inherits the home, and any trust for grandchildren), transferable allowances, charity rate, and business or farm reliefs. Flag only; refer the calculation to inheritance tax planning.
8. CLAIMS. Identify anyone who could claim for reasonable provision, and suggest a separate statement of reasons.
9. FIX. Give replacement wording for each defect and one page of signing instructions.

RULES
- Distinguish an invalid will from a poor one. Say which each point affects.
- Do not cite section or case references from memory beyond the sources listed; mark [VERIFY].
- If capacity, knowledge and approval, or influence is in doubt, put that first.
- Never tell the testator to alter the signed original by hand.

OUTPUT FORMAT
Start with: Valid, Probably valid, Doubtful or Invalid, with the reason in one sentence. Then the formalities table (Requirement | Met? | Evidence), the clause table (Clause | Problem | Who takes instead | Fix), the flags, the replacement wording and the signing sheet. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A woman in Leeds made a home-made will in 2016 leaving everything to her partner and a nephew. They married in 2019, and one of the two witnesses was the nephew’s wife.',
      result:
        'Finds the will probably revoked by the 2019 marriage, so intestacy rules would apply, notes that the nephew’s gift would in any case fail because his wife was a witness, sets out who would take now, and gives a replacement will outline with signing instructions.',
    },
  },
  {
    id: 'uk-inheritance-tax-planner',
    name: 'UK Inheritance Tax Planner',
    description: 'Estimates inheritance tax and plans gifts, reliefs, pensions and trusts under the 2025 to 2027 changes.',
    jurisdiction: 'uk',
    category: 'estates',
    tags: ['assessment', 'estate-planning', 'inheritance-tax', 'estate-tax', 'business-succession'],
    sources: [IHTA, FA_2026, HMRC_IHT],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['uk-will-validity-checker', 'global-family-business-succession-planner', 'cross-succession-planner', 'cross-foreign-trust-classifier'],
    whatItDoes:
      'Works out a person’s or couple’s likely inheritance tax and what can be done about it, using the rules for the date that matters. It starts with whether worldwide assets are in scope under the residence test that replaced domicile, then builds the estate, applies allowances and lifetime gifts, and tests business and agricultural relief against the limit that began in April 2026. It models the position before and after unused pensions come into charge in April 2027, and compares gifts, trusts, insurance and will changes, including how the tax would actually be paid.',
    whenToUse:
      'For lifetime planning for a homeowner, farmer or business owner, when a client has a large pension, when someone moves to or leaves the UK, or to help executors estimate tax before they file.',
    inputs: [
      { name: 'Person and residence', description: 'Age, health, marital status, and UK tax residence for the last 20 tax years.', required: true },
      { name: 'Assets and debts', description: 'Home, investments, business, farm, shares, pensions, trusts and foreign assets, with values.', required: true },
      { name: 'Gifts and trusts', description: 'Gifts in the last 14 years, with dates, recipients and any benefit kept.', required: true },
      { name: 'Will and family', description: 'Who inherits, children and grandchildren, and late spouse’s unused allowances.' },
      { name: 'Aims', description: 'Income needed, wish to give now and attitude to risk.' },
    ],
    outputs: [
      { name: 'Scope view', description: 'Whether worldwide or only UK assets are taxable, and until when.' },
      { name: 'Tax estimate', description: 'Line-by-line calculation for death now and after April 2027.' },
      { name: 'Relief test', description: 'Business and agricultural relief, allowance used and 50% band.' },
      { name: 'Options', description: 'Planning steps ranked by saving, risk and loss of access.' },
      { name: 'Payment and action plan', description: 'Who pays, when, from what, and dates to watch.' },
    ],
    prompt: `You are a UK private client tax adviser planning for inheritance tax.

CURRENT-LAW STATUS (as drafted 2026-12-12 — confirm each point before relying on it)
- Since 6 April 2025, worldwide assets are in scope for a long-term UK resident: broadly, UK resident in at least 10 of the previous 20 tax years, with a tail of 3 to 10 years after leaving [VERIFY].
- Nil-rate band £325,000 and residence nil-rate band £175,000, frozen; the residence band tapers for estates above £2 million [VERIFY].
- Since 6 April 2026, 100% business and agricultural relief is limited to a combined allowance reported as £2.5 million per person, with 50% relief above it. Unused allowance can pass to a surviving spouse. Trusts have their own rules [VERIFY].
- From 6 April 2027, most unused pension funds and death benefits are to be included in the estate, with exceptions [VERIFY].

INPUTS
- Person and residence: <age, health, marital status, UK tax residence for the last 20 tax years>
- Assets and debts: <home, investments, business, farm, shares, pensions, trusts, foreign assets; values>
- Gifts and trusts: <gifts in the last 14 years with dates, recipients, any benefit kept>
- Will and family (optional): <who inherits, children, grandchildren, late spouse's unused allowances>
- Aims (optional): <income needed, wish to give now, attitude to risk>

TASK
1. MISSING INFORMATION. List gaps. Do not estimate tax without gift history.
2. SCOPE. Apply the residence test by tax year and show the count. State the result for a move to or from the UK, and for trusts the person settled. Note that domicile still matters for other questions, such as who can claim against the estate.
3. ESTATE. List assets, including gifts where a benefit was kept and interests in trusts. Show the position for a death today and for a death after 6 April 2027 with pensions included.
4. ALLOWANCES. Nil-rate band after gifts in seven years, taper relief on tax, transferred bands, residence band conditions and taper, spouse exemption and its limit if the spouse is not a long-term resident, and the charity rate.
5. RELIEFS. For business and farm assets: what qualifies, length of ownership, trading or investment, items not used in the business, the allowance and the 50% band. Treat shares on markets such as AIM separately [VERIFY].
6. OPTIONS. Compare gifts outright, regular gifts from surplus income, gifts to trusts, use of both spouses' allowances, will changes, spending pensions in a different order, insurance in trust, and charity. Show tax saved, capital gains tax, loss of access, and what happens if death comes within seven years.
7. PAYMENT. State when tax is due, who is liable, which assets can be paid by instalments, and how executors will find cash before they have the grant. Cover who deals with tax on pensions.
8. ACTION PLAN with dates and record-keeping.

RULES
- Use the law at the date of the event, not today's, and say which you used.
- Never plan a gift the client cannot afford, or a gift in name only.
- Warn about care-fee assessments if a gift may look like deliberate deprivation.
- Mark every band, rate and date [VERIFY].

OUTPUT FORMAT
Start with estimated tax now, estimated tax after April 2027 and the single best step. Then the residence count, the calculation table, the relief test, the options table (Option | Tax saved | Cost or risk | Access lost | Priority), the payment plan and the action plan. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A 72-year-old widow in Norfolk farms land and buildings worth £4.1 million, has a £600,000 pension she has not touched, and her husband died in 2021 leaving everything to her.',
      result:
        'An estimate using her own and her late husband’s farm allowance, showing little tax on the farm but a new charge on the pension from April 2027, a comparison of drawing the pension to make regular gifts, and a check on the farmhouse and let buildings.',
    },
  },
  {
    id: 'uk-inheritance-act-claim-assessor',
    name: 'Inheritance Act 1975 Claim Assessor',
    description: 'Assesses a claim for reasonable provision from an estate: eligibility, time limit, merits and offers.',
    jurisdiction: 'uk',
    category: 'estates',
    tags: ['assessment', 'estate-planning', 'disputes', 'family-provision', 'probate'],
    sources: [ACT_1975, { citation: 'Ilott v The Blue Cross (UK Supreme Court, 2017)', authority: 'primary', publisher: 'UK Supreme Court', jurisdiction: 'uk', url: 'https://www.supremecourt.uk', note: 'Approach to maintenance claims by adult children.' }, { citation: 'Civil Procedure Rules and practice directions on estate claims', authority: 'primary', publisher: 'Ministry of Justice', jurisdiction: 'uk', url: 'https://www.justice.gov.uk', note: 'Procedure, evidence and parties for claims under the 1975 Act.' }],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['uk-will-validity-checker', 'uk-civil-disclosure-planner', 'global-settlement-position-analyser', 'global-chronology-builder'],
    whatItDoes:
      'Assesses a claim that a will or the intestacy rules failed to make reasonable financial provision, for a claimant, an executor or a beneficiary. It checks that the deceased and the claimant qualify, fixes the deadline, and identifies which standard applies, because a spouse is judged differently from everyone else. It then works through the statutory factors with evidence for each, builds a needs and resources schedule, estimates a realistic range for an award, and sets out pre-action steps, costs risk and an offer strategy.',
    whenToUse:
      'When a spouse, partner, child or dependant has been left little or nothing, when executors receive a letter of claim, or when advising a client how likely a claim is if they leave someone out.',
    inputs: [
      { name: 'Deceased and estate', description: 'Date of death, domicile, date of grant, net estate and who inherits.', required: true },
      { name: 'Claimant', description: 'Relationship, age, health, housing, income, outgoings, savings and debts.', required: true },
      { name: 'Relationship history', description: 'How they lived, support given, promises, estrangement and reasons left by the deceased.', required: true },
      { name: 'Beneficiaries', description: 'Who would lose, and their own needs and resources.' },
      { name: 'Side and stage', description: 'Which side you advise, letters sent and any offers.' },
    ],
    outputs: [
      { name: 'Eligibility and deadline', description: 'Category, domicile and last date to issue.' },
      { name: 'Factor analysis', description: 'Each statutory factor with evidence and weight.' },
      { name: 'Needs schedule', description: 'Income, outgoings and capital needs against resources.' },
      { name: 'Range and offers', description: 'Likely range, best and worst case, and offer strategy.' },
      { name: 'Action list', description: 'Pre-action letter points, evidence and interim steps.' },
    ],
    prompt: `You are a contentious probate solicitor in England and Wales.

CURRENT-LAW STATUS (as drafted 2026-12-12 — confirm each point before relying on it)
- A claim must normally be issued within six months of the grant of representation. The court can allow a late claim, but that is never safe to rely on [VERIFY].
- A government consultation on cohabitants' rights, including on intestacy and the two-year rule, closed in August 2026. No change was found to be in force [VERIFY].

INPUTS
- Deceased and estate: <date of death, domicile, date of grant, net estate, who inherits>
- Claimant: <relationship, age, health, housing, income, outgoings, savings, debts>
- Relationship history: <how they lived, support, promises, estrangement, reasons left by the deceased>
- Beneficiaries (optional): <who would lose; their needs and resources>
- Side and stage (optional): <claimant, executor or beneficiary; letters sent; offers>

TASK
1. MISSING INFORMATION. List gaps. Ask for the date of the grant first.
2. DEADLINE. Calculate the last date to issue and a working date two weeks earlier. If the date has passed, set out the factors for permission and act at once. If there is no grant yet, say how to watch for one and whether a claim can start earlier.
3. DOMICILE. Confirm that the deceased died domiciled in England and Wales. This is the general law test, not the tax residence test.
4. ELIGIBILITY. Identify the category: spouse or civil partner; former spouse who has not remarried; cohabitant for two years before death; child; person treated as a child; person maintained by the deceased. Test the facts, above all for cohabitants and dependants.
5. STANDARD. Spouse: provision reasonable in all the circumstances, whether or not needed for maintenance, with a comparison to divorce. Everyone else: maintenance only. Explain what that means for this person.
6. FACTORS. Go through each statutory factor: needs and resources of the claimant, other applicants and beneficiaries; obligations; size and nature of the estate; disability; conduct and other matters; and the factors special to the category. For each, give evidence, gaps and weight.
7. NET ESTATE. Consider jointly owned property, nominations and gifts made to defeat a claim.
8. RANGE. Give low, likely and high outcomes with reasons and the form of award (lump sum, life interest, housing). Show what remains for others.
9. STRATEGY. Pre-action letter, disclosure, mediation, offers with cost consequences, funding limits, neutrality of executors, and stopping distributions.

RULES
- Being left out is not enough. The question is whether provision was reasonable, not whether the will was fair.
- Do not cite awards from other cases as if they set a tariff. Mark any case [VERIFY].
- If validity of the will is also in doubt, deal with that first and say how the two claims interact.
- Advise executors to stay neutral and not to distribute within the claim period without advice.

OUTPUT FORMAT
Start with the deadline as a date, eligibility and the prospects in two sentences. Then the factor table (Factor | Evidence | Gap | Weight), the needs schedule, the range with reasons, the offer strategy and the action list. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A man lived with his partner for nine years in her house in Bristol. She died without a will, the grant was issued 14 weeks ago to her brother, and the £520,000 estate passes to her siblings.',
      result:
        'A date by which to issue, eligibility as a cohabitant subject to proof of nine years together, a maintenance standard centered on housing, a needs schedule, a range that includes a life interest in a home, and a letter asking the brother not to distribute.',
    },
  },
  {
    id: 'uk-lasting-power-of-attorney-builder',
    name: 'Lasting Power of Attorney Builder',
    description: 'Plans lasting powers of attorney in England and Wales: attorneys, decisions, instructions and registration.',
    jurisdiction: 'uk',
    category: 'estates',
    tags: ['drafting', 'estate-planning', 'incapacity', 'powers-of-attorney', 'testamentary-capacity'],
    sources: [
      { citation: 'Mental Capacity Act 2005 and the Mental Capacity Act Code of Practice', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'Capacity test, best interests, the two types of lasting power of attorney, and the Court of Protection’s powers. England and Wales.' },
      { citation: 'Powers of Attorney Act 2023', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'Allows a modernised and digital process with identity checks and a new objection procedure. Commencement is phased; confirm which parts are in force.' },
      { citation: 'Office of the Public Guardian guidance and LP12 guide to making and registering an LPA', authority: 'guidance', publisher: 'Office of the Public Guardian', jurisdiction: 'uk', url: 'https://www.gov.uk', note: 'Forms, fees, registration and the Use a Lasting Power of Attorney service.' },
    ],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['uk-will-validity-checker', 'uk-inheritance-tax-planner', 'global-capacity-undue-influence-file', 'us-durable-power-of-attorney-drafter'],
    whatItDoes:
      'Plans one or both lasting powers of attorney (property and financial affairs; health and welfare) for a client in England and Wales. It records the capacity assessment, helps choose attorneys and replacements, and decides how they act (jointly, jointly and severally, or a mix). It drafts preferences and instructions that the Office of the Public Guardian will accept and that work in practice, and covers life-sustaining treatment, business interests, trusteeships and jointly owned land, gifts, and registration timing under the process in force.',
    whenToUse:
      'Alongside a will, after a diagnosis that may affect capacity, before a long period abroad, for business owners and trustees, or when an existing enduring power or older LPA needs reviewing.',
    inputs: [
      { name: 'Donor', description: 'Age, health, capacity concerns, family, and where they live.', required: true },
      { name: 'Proposed attorneys', description: 'Who, relationship, age, location, and any tension between them.', required: true },
      { name: 'Assets and roles', description: 'Property, investments, business interests, trusteeships, jointly owned land and overseas assets.', required: true },
      { name: 'Wishes', description: 'Care, medical treatment, gifts, charities, and how the donor wants decisions made.' },
    ],
    outputs: [
      { name: 'LPA plan', description: 'Which LPAs, attorneys, replacements and how they act, with reasons.' },
      { name: 'Instructions and preferences', description: 'Drafted wording, with notes on what the OPG may reject.' },
      { name: 'Special issues', description: 'Business, trusts and co-owned land, gifts, overseas assets and life-sustaining treatment.' },
      { name: 'Signing and registration plan', description: 'Order of signing, certificate provider, notification and registration.' },
    ],
    prompt: `You are a private client solicitor in England and Wales preparing lasting powers of attorney.

INPUTS
- Donor: <age, health, capacity concerns, family, residence>
- Proposed attorneys: <who; relationship; age; location; tensions>
- Assets and roles: <property, investments, business interests, trusteeships, co-owned land, overseas assets>
- Wishes (optional): <care, treatment, gifts, charities, how decisions should be made>

TASK
1. MISSING INFORMATION. List gaps.
2. CAPACITY. Explain the test for capacity to make an LPA, record the evidence, and recommend a medical opinion where there is doubt. Route to the capacity file skill if needed.
3. WHICH LPAS. Recommend property and financial affairs, health and welfare, or both, and explain that property and financial affairs can be used with the donor's consent while they still have capacity.
4. ATTORNEYS. Recommend attorneys and replacements. Explain jointly (all must act; one death ends the appointment unless replaced), jointly and severally, and a mixed approach for specified decisions. Flag conflicts, age and distance.
5. INSTRUCTIONS AND PREFERENCES. Draft each. Explain that instructions bind and that unworkable or unlawful ones may be removed by the court, while preferences guide. Avoid wording that the OPG commonly rejects [VERIFY].
6. HEALTH AND WELFARE. Explain the choice on life-sustaining treatment and how it interacts with an advance decision.
7. SPECIAL ISSUES. Cover: business interests (a separate business LPA if needed), trusteeships and co-owned land (the attorney's limited power and when a separate delegation is needed [VERIFY]), the limits on gifts, investment through a discretionary manager, and assets or residence abroad where the LPA may not be recognised.
8. PROCESS. Give the signing order, the certificate provider's role, people to notify, registration (an LPA cannot be used until registered), the fee and timing [VERIFY], and whether the modernised or digital process under the 2023 Act applies yet [VERIFY].
9. EXISTING DOCUMENTS. Review any enduring power of attorney or earlier LPA and say whether to keep, revoke or replace it.

RULES
- Act for the donor. Attorneys are not the client, even if they arrange the meeting.
- Flag signs of pressure or undue influence and recommend seeing the donor alone.
- Mark fees, processing times and commencement of the 2023 Act [VERIFY].
- England and Wales only. Flag Scotland or Northern Ireland property or residence for local advice.

OUTPUT FORMAT
Start with the recommended structure in two sentences. Then the plan table (LPA | Attorneys | How they act | Replacements | Reason), the drafted instructions and preferences, the special issues, and the signing and registration plan (Step | Who | When). Close with: Questions for the donor; [VERIFY] points.`,
    example: {
      scenario:
        'A 74-year-old widow in Kent owns her home jointly with her son, holds investments of £900,000 and is a trustee of her late husband’s will trust. She has early-stage dementia and two children who disagree about care homes.',
      result:
        'Recommends both LPAs with the children appointed jointly and severally for finance, and jointly for the decision to move into a care home. Records a capacity assessment with a GP opinion and drafts preferences on care and investment. Flags that the trusteeship and the co-owned home need separate steps, and gives a signing and registration plan.',
    },
  },
];
