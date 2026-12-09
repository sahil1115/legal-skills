import type { Skill } from '../../types/skill';

/**
 * Global finance skills — derivatives, lending, credit, investment funds and
 * financial crime onboarding.
 *
 * Market-standard documentation (ISDA, LMA, LSTA, ILPA) is named as the
 * frame of reference, never reproduced. Every prompt treats the governing
 * law and the actual negotiated text as the authority.
 */
export const globalFinanceSkills: Skill[] = [
  {
    id: 'global-isda-schedule-reviewer',
    name: 'ISDA Schedule Reviewer',
    description: 'Reviews an ISDA Schedule and credit support terms against your institution\'s positions and drafts counter-elections.',
    jurisdiction: 'global',
    category: 'contracts',
    tags: ['review', 'financial-services', 'derivatives', 'isda', 'credit-support', 'negotiation'],
    industries: ['financial-services'],
    sources: [
      { citation: '2002 ISDA Master Agreement', authority: 'secondary', publisher: 'International Swaps and Derivatives Association', url: 'https://www.isda.org', note: 'The standard form the Schedule modifies. The skill works from the user\'s copy and never reproduces the form.' },
      { citation: 'ISDA Credit Support Annex and Credit Support Deed forms', authority: 'secondary', publisher: 'International Swaps and Derivatives Association', url: 'https://www.isda.org', note: 'Collateral terms differ between the English-law and New York-law forms and between variation and initial margin documents.' },
      { citation: 'Uncleared margin rules of the relevant regulators', authority: 'regulator', note: 'Whether regulatory margin applies depends on the parties\' status and thresholds under their own regimes. Flagged for verification, not applied.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-facility-agreement-reviewer', 'global-smart-redline', 'global-playbook-maker', 'eu-dora-third-party-reviewer'],
    whatItDoes:
      'Works through the elections and amendments in an ISDA Schedule and its credit support document, and compares each one with the institution\'s stated positions or, failing those, a described market-standard baseline. It covers the provisions where risk actually sits: which Events of Default and Termination Events apply and to whom, cross-default thresholds and the definition of Specified Indebtedness, Automatic Early Termination, Additional Termination Events such as NAV or ratings triggers, set-off, tax representations and gross-up, and transfer. On the collateral side it covers eligible collateral, haircuts, thresholds, Minimum Transfer Amounts and dispute mechanics. It also flags whether netting and collateral enforceability opinions cover the counterparty\'s type and jurisdiction.',
    whenToUse:
      'When onboarding a new trading counterparty, when a counterparty returns a marked-up Schedule, when re-papering for regulatory margin, and when a credit event makes it urgent to know exactly what termination rights exist.',
    inputs: [
      { name: 'Schedule and markup', description: 'The draft Schedule (and the counterparty\'s markup, if any), with Part numbers preserved.', required: true },
      { name: 'Credit support document', description: 'The CSA, CSD or other collateral terms, with Paragraph 11 or 13 elections.', required: true },
      { name: 'Counterparty profile', description: 'Entity type, jurisdiction of incorporation, credit quality, and regulatory status for margin purposes.', required: true },
      { name: 'House positions', description: 'Your institution\'s standard elections, thresholds and red lines.' },
      { name: 'Trading context', description: 'Products to be traded, expected exposure and any guarantor or credit support provider.' },
    ],
    outputs: [
      { name: 'Elections table', description: 'Every election and amendment with the house position, the deviation and a rating.' },
      { name: 'Termination rights map', description: 'Which events give whom a right to terminate, and the thresholds that trigger them.' },
      { name: 'Collateral terms review', description: 'Eligible collateral, haircuts, thresholds and dispute mechanics, compared with the positions.' },
      { name: 'Counter-elections', description: 'Drafted replacement elections and amendment wording for each rejected point.' },
      { name: 'Opinion and regulatory flags', description: 'Netting and collateral opinion coverage and margin-rule questions to check.' },
    ],
    prompt: `You are a derivatives documentation lawyer reviewing an ISDA Schedule and credit support document for your institution. Each election allocates risk; treat none as boilerplate.

INPUTS
- Schedule and markup: <draft Schedule and any counterparty markup, Part numbers preserved>
- Credit support document: <CSA / CSD terms and elections>
- Counterparty profile: <entity type, jurisdiction, credit quality, regulatory status for margin>
- House positions (optional): <standard elections, thresholds, red lines>
- Trading context (optional): <products, expected exposure, guarantor or credit support provider>

TASK
1. INVENTORY. List every election and amendment in the Schedule by Part, and every elective term in the credit support document.
2. COMPARE. For each, state the house position (or, if none was supplied, a described market-typical baseline marked [BASELINE — confirm with desk]), the deviation, and a rating: ACCEPT, NEGOTIATE or REJECT, with a one-line reason tied to credit, operational or legal risk.
3. TERMINATION RIGHTS. Map which Events of Default and Termination Events apply to each party, including cross-default threshold, Specified Entities, Specified Indebtedness definition, Additional Termination Events and Automatic Early Termination. Explain the practical effect if the counterparty deteriorates.
4. COLLATERAL. Review eligible collateral, valuation percentages, thresholds, Independent Amounts, Minimum Transfer Amount, rounding, transfer timing, dispute resolution and interest. Flag where the English-law and New York-law forms work differently (title transfer versus security interest).
5. TAX AND TRANSFER. Review payer and payee tax representations, gross-up and transfer restrictions; flag points for tax review.
6. OPINIONS AND REGULATION. State whether industry netting and collateral opinions are likely to be needed for the counterparty type and jurisdiction, and list margin-rule questions to confirm [VERIFY].
7. DRAFT. For every NEGOTIATE and REJECT, draft the counter-election or amendment wording.

RULES
- Do not reproduce standard-form text. Refer to provisions by their section and defined-term names.
- Never state a regulatory margin threshold, phase-in date or opinion conclusion from memory; mark [VERIFY].
- Distinguish the 1992 and 2002 forms where they differ (for example, payment measures and grace periods), and ask which applies if unclear.
- Keep commercial calls (thresholds, haircuts) separate from legal-risk calls; label each.

OUTPUT FORMAT
Open with a summary of the five most significant issues. Then: 1. Elections table (Part | Provision | Proposed | House position | Deviation | Rating | Reason). 2. Termination rights map. 3. Collateral review table. 4. Tax and transfer. 5. Opinion and regulatory flags. 6. Drafted counter-elections.`,
    example: {
      scenario:
        'A fund counterparty returns a markup deleting the NAV-decline Additional Termination Event, raising the cross-default threshold, and asking for corporate bonds as eligible collateral at a 2% haircut.',
      result:
        'An elections table with the NAV trigger deletion marked REJECT and a drafted compromise with a monthly test, the cross-default threshold marked NEGOTIATE against house limits, the haircut flagged for the collateral desk, and a flag that the fund\'s domicile needs confirmation against the netting opinion.',
    },
  },
  {
    id: 'global-facility-agreement-reviewer',
    name: 'Facility Agreement Reviewer',
    description: 'Reviews a loan facility agreement clause by clause for borrower or lender and drafts priority amendments.',
    jurisdiction: 'global',
    category: 'contracts',
    tags: ['review', 'financial-services', 'banking', 'loan-documentation', 'covenants', 'negotiation'],
    industries: ['financial-services'],
    sources: [
      { citation: 'Loan Market Association recommended form documentation', authority: 'secondary', publisher: 'Loan Market Association', url: 'https://www.lma.eu.com', note: 'The frame of reference for English-law syndicated and bilateral facilities. Not reproduced.' },
      { citation: 'Loan Syndications and Trading Association documentation', authority: 'secondary', publisher: 'Loan Syndications and Trading Association', url: 'https://www.lsta.org', note: 'The frame of reference for New York-law credit agreements, which are structured differently.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-guarantee-reviewer', 'global-conditions-precedent-tracker', 'global-credit-paper-builder', 'global-negotiation-issues-list'],
    whatItDoes:
      'Reviews a term, revolving or acquisition facility agreement from the side you act for. It concentrates on the provisions that decide what happens when things go wrong: financial covenant definitions and the add-backs inside EBITDA, permitted debt, liens and disposals baskets, mandatory prepayment and change of control, events of default and their grace periods and materiality qualifiers, cross-default, information undertakings, the representations that repeat, transfer restrictions and lender voting thresholds. It tests the covenants against the borrower\'s projections when they are provided, ranks every issue, and drafts the amendment for each priority point.',
    whenToUse:
      'On receipt of a first draft or a lender markup, when advising on an amendment and extension, before a covenant test date that looks tight, and when diligencing a target\'s existing financing for change-of-control and prepayment consequences.',
    inputs: [
      { name: 'Facility agreement', description: 'The draft or executed agreement with clause numbers, and the term sheet if available.', required: true },
      { name: 'Side represented', description: 'Borrower, sponsor, arranger, agent or lender, and its priorities.', required: true },
      { name: 'Business context', description: 'The borrower group, the purpose of the facility, and any planned acquisitions, disposals or dividends.', required: true },
      { name: 'Financial projections', description: 'Forecast EBITDA, leverage and cash flow to test covenant headroom.' },
      { name: 'Governing law and form', description: 'English, New York or other law, and whether it follows a market-standard form.' },
    ],
    outputs: [
      { name: 'Issues table', description: 'Every material clause with the issue, its effect on your side, a priority and a proposed fix.' },
      { name: 'Covenant headroom test', description: 'Covenant definitions explained and tested against projections, with headroom by test date.' },
      { name: 'Default trigger map', description: 'Every event of default with grace periods, thresholds and cure rights.' },
      { name: 'Basket and flexibility summary', description: 'What the group can do without consent: debt, liens, disposals, distributions, acquisitions.' },
      { name: 'Drafted amendments', description: 'Replacement wording for each high-priority issue.' },
    ],
    prompt: `You are a banking and finance lawyer reviewing a facility agreement. Your job is to protect the side you act for in the scenarios that matter: underperformance, a transaction the business wants to do, and default.

INPUTS
- Facility agreement: <draft or executed agreement with clause numbers; term sheet if available>
- Side represented: <borrower / sponsor / arranger / agent / lender, and its priorities>
- Business context: <group structure, purpose, planned acquisitions, disposals or distributions>
- Financial projections (optional): <forecast EBITDA, leverage, cash flow>
- Governing law and form (optional): <English / New York / other; market form followed>

TASK
1. MAP THE DOCUMENT. List the facilities, pricing mechanics (margin ratchet, fees, benchmark and fallback), tenor, repayment, and the security and guarantee package.
2. COVENANTS. Extract each financial covenant and its definitions. Explain the adjustments and add-backs in EBITDA and debt, any equity cure, and the test dates. If projections are supplied, compute headroom per test date and show the working.
3. FLEXIBILITY. Summarise permitted debt, liens, disposals, acquisitions, distributions and investments baskets, including grower or builder baskets, and say whether the planned transactions in the business context fit.
4. TRIGGERS. Map events of default, grace periods, materiality qualifiers, cross-default scope and thresholds, material adverse change, change of control and mandatory prepayment events.
5. REPRESENTATIONS AND INFORMATION. Identify repeating representations and information undertakings that could cause an inadvertent default.
6. LENDER MECHANICS. Review transfer restrictions (including disqualified lender or competitor lists), voting thresholds for amendments and waivers, and yank-the-bank and snooze-you-lose provisions.
7. ISSUES AND FIXES. For each issue, give the effect on your side, a priority (HIGH / MEDIUM / LOW), and drafted replacement wording for every HIGH item.

RULES
- Quote the operative words of every clause you criticise.
- Do not assume market practice; where you describe something as typical, say "commonly seen" and mark [VERIFY against current precedents].
- Never compute covenant headroom without showing the definition applied; if a definition is ambiguous, show both readings.
- Flag points that need tax, regulatory or local-security counsel instead of answering them.

OUTPUT FORMAT
Start with a one-page summary: the top ten issues ranked, and the covenant headroom headline. Then: 1. Facility map. 2. Covenant analysis and headroom table (Test date | Covenant | Level | Projected | Headroom). 3. Basket summary. 4. Default trigger map (table). 5. Representations and information risks. 6. Lender mechanics. 7. Issues table (Clause | Issue | Effect | Priority | Fix). 8. Drafted amendments.`,
    example: {
      scenario:
        'A sponsor-backed borrower receives the lenders\' first draft of a term loan and revolving facility with a leverage covenant, a narrow EBITDA definition and no equity cure.',
      result:
        'A ranked issues list led by an EBITDA definition with no add-back for synergies or one-off costs, headroom shown falling to 6% at the third test date, drafted equity-cure and add-back language, a request to widen the permitted acquisitions basket for the planned bolt-on, and a cross-default threshold flagged as too low.',
    },
  },
  {
    id: 'global-guarantee-reviewer',
    name: 'Guarantee Reviewer',
    description: 'Reviews a guarantee or guarantee-and-indemnity for scope, defences waived, limits and release, from either side.',
    jurisdiction: 'global',
    category: 'contracts',
    tags: ['review', 'financial-services', 'guarantees', 'credit-support', 'contract-lifecycle'],
    sources: [
      { citation: 'Guarantee and suretyship practice', authority: 'secondary', note: 'A method. Whether an instrument is a guarantee or an indemnity, the defences available to a guarantor and the formalities for enforceability differ significantly by governing law.' },
      { citation: 'Statute of Frauds 1677 (England and Wales)', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'An example of a writing requirement for guarantees. Formalities in other jurisdictions differ.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-facility-agreement-reviewer', 'global-liability-indemnity-analyser', 'global-conditions-precedent-tracker'],
    whatItDoes:
      'Works out what the guarantor is actually on the hook for and when. It classifies the instrument as a guarantee (secondary liability), an indemnity (primary liability), a performance bond or a hybrid; maps the guaranteed obligations, caps and duration; and goes through the protections a guarantor would normally have — discharge by variation, time given to the debtor, release of co-guarantors or security — and whether each has been waived. It checks the formalities, the corporate benefit and authority of the guarantor, and any upstream or cross-stream limits, and drafts amendments for the side represented.',
    whenToUse:
      'When a parent company guarantee, personal guarantee, upstream guarantee or performance guarantee is requested or offered, when a lender or landlord sends its standard form, and before a demand is made or resisted.',
    inputs: [
      { name: 'Guarantee', description: 'The full instrument, and the underlying contract or facility it supports.', required: true },
      { name: 'Side represented', description: 'Guarantor, beneficiary or principal debtor, and the commercial deal.', required: true },
      { name: 'Guarantor details', description: 'Who the guarantor is (individual, parent, subsidiary), its jurisdiction and its relationship to the debtor.', required: true },
      { name: 'Governing law', description: 'The law governing the guarantee and the underlying contract.' },
      { name: 'Negotiating limits', description: 'Acceptable cap, duration and any must-haves.' },
    ],
    outputs: [
      { name: 'Characterisation', description: 'Guarantee, indemnity, demand bond or hybrid, with the wording that decides it.' },
      { name: 'Exposure summary', description: 'What is guaranteed, the cap, duration, release and demand mechanics.' },
      { name: 'Defences analysis', description: 'Each guarantor protection, whether waived, and the effect.' },
      { name: 'Enforceability flags', description: 'Formalities, corporate benefit, authority and capacity points to verify.' },
      { name: 'Drafted amendments', description: 'Replacement wording for the priority points.' },
    ],
    prompt: `You are a finance lawyer reviewing a guarantee. You must establish precisely what liability the guarantor takes on, how it can be triggered, and how it ends.

INPUTS
- Guarantee: <full instrument, plus the underlying contract or facility>
- Side represented: <guarantor / beneficiary / principal debtor; the commercial deal>
- Guarantor details: <individual, parent, subsidiary; jurisdiction; relationship to the debtor>
- Governing law (optional): <of the guarantee and the underlying contract>
- Negotiating limits (optional): <acceptable cap, duration, must-haves>

TASK
1. CHARACTERISE. Decide whether the instrument operates as a guarantee, an indemnity, an on-demand bond or a hybrid. Quote the wording that decides it (for example "as principal obligor", "on first demand", "conclusive evidence") and explain the practical difference for the side represented. Mark the conclusion [VERIFY under governing law].
2. SCOPE. Identify the guaranteed obligations (all monies, specific contract, future obligations), the cap (and whether interest and costs sit outside it), duration, continuing-security wording and any release conditions.
3. DEMAND. Set out how a demand is made, any preconditions (prior demand on the debtor, notice, time to pay), and whether the beneficiary must pursue the debtor or security first.
4. PROTECTIONS. Check each protection a guarantor would normally rely on: discharge by variation of the underlying contract, giving time, release of other guarantors or security, set-off and counterclaim, subrogation and contribution (and any deferral), and limitation. State whether each is preserved, waived or modified, quoting the clause.
5. ENFORCEABILITY. List formalities (writing, signature, deed or witnessing), corporate benefit, authority and capacity, financial assistance and upstream or cross-stream limits, and consumer or personal guarantor protections that may apply [VERIFY].
6. AMEND. For the side represented, rank issues and draft replacement wording for the top items.

RULES
- Quote the clause for every conclusion about liability.
- Do not assume a waiver is effective because it is drafted; mark effectiveness [VERIFY under governing law].
- If the underlying contract is not supplied, say that scope cannot be fully assessed and list what to obtain.
- For an individual guarantor, flag the need for independent advice and any jurisdiction-specific protections.

OUTPUT FORMAT
Open with a three-line verdict: characterisation, real exposure, and the single most important change. Then: 1. Characterisation. 2. Exposure summary table (Item | Position | Clause). 3. Demand mechanics. 4. Defences table (Protection | Preserved/Waived/Modified | Clause | Effect). 5. Enforceability flags. 6. Ranked issues with drafted amendments.`,
    example: {
      scenario:
        'A parent company is asked to give a landlord an all-monies guarantee and indemnity for its subsidiary\'s lease, with full waiver of defences and no cap or expiry.',
      result:
        'Characterised as a guarantee with a primary indemnity limb, exposure unlimited in amount and surviving assignment of the lease, six protections waived including discharge by variation, and drafted amendments capping liability at a multiple of annual rent, releasing on a permitted assignment, and excluding variations made without consent.',
    },
  },
  {
    id: 'global-conditions-precedent-tracker',
    name: 'Conditions Precedent Tracker',
    description: 'Turns a transaction document\'s conditions precedent into an owned, dated checklist with drafting and status fields.',
    jurisdiction: 'global',
    category: 'corporate',
    tags: ['extraction', 'corporate-transactions', 'conditions-precedent', 'closing', 'financial-services'],
    sources: [
      { citation: 'Transaction closing and conditions precedent practice', authority: 'secondary', note: 'A method. Whether a condition is satisfied, and who can waive it, depends on the document\'s own wording and governing law.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-closing-checklist-builder', 'global-facility-agreement-reviewer', 'global-board-minutes-drafter', 'global-guarantee-reviewer'],
    whatItDoes:
      'Reads the conditions precedent schedule of a facility agreement, acquisition agreement or other transaction document and turns it into a working checklist. Every condition becomes a row with the clause reference, the exact deliverable, who produces it, who must be satisfied with it, the form required (certified copy, original, "in form and substance satisfactory"), its dependencies and the deadline. It also catches what a CP schedule hides: conditions that refer to documents not yet drafted, items that need board or shareholder approval first, long-lead items such as regulatory consents and legal opinions, and conditions subsequent that are easy to forget after closing.',
    whenToUse:
      'As soon as a draft with a CP schedule is agreed in principle, at every all-parties call before signing or closing, and when a deadline moves and the critical path needs to be rebuilt.',
    inputs: [
      { name: 'Transaction document', description: 'The agreement or the CP schedule and the clauses it cross-refers to.', required: true },
      { name: 'Parties and counsel', description: 'Each party, its counsel, and who is responsible for what.', required: true },
      { name: 'Target date', description: 'The intended signing, closing or first utilisation date, and any long-stop date.', required: true },
      { name: 'Existing checklist', description: 'A prior version, to merge status into.' },
      { name: 'Known constraints', description: 'Board meeting dates, regulator timetables, holidays, and opinions that need foreign counsel.' },
    ],
    outputs: [
      { name: 'CP checklist', description: 'One row per deliverable with owner, approver, form, dependency, deadline and status.' },
      { name: 'Critical path', description: 'Long-lead and dependent items in sequence, with the latest safe start date.' },
      { name: 'Drafting list', description: 'Documents that must be drafted, and by whom, to satisfy the conditions.' },
      { name: 'Conditions subsequent', description: 'Post-closing obligations with deadlines.' },
      { name: 'Ambiguities', description: 'Conditions whose deliverable or approver is unclear, with a proposed clarification.' },
    ],
    prompt: `You are a transaction lawyer converting a conditions precedent schedule into a closing checklist that people will actually work from.

INPUTS
- Transaction document: <agreement or CP schedule plus the clauses it refers to>
- Parties and counsel: <each party, its counsel, and responsibilities>
- Target date: <signing / closing / first utilisation date; long-stop date>
- Existing checklist (optional): <previous version to merge status into>
- Known constraints (optional): <board dates, regulator timetables, holidays, foreign counsel opinions>

TASK
1. EXTRACT. List every condition precedent, splitting compound conditions into separate deliverables. Quote the clause wording for each.
2. DEFINE THE DELIVERABLE. For each row, state exactly what must be delivered, in what form (original, certified copy, PDF, executed version) and to whom, and whose satisfaction is required ("satisfactory to the Agent", "in agreed form").
3. ASSIGN. Name the responsible party and counsel. Where the document is silent, propose an owner and mark [PROPOSED].
4. DEPENDENCIES. Identify items that depend on others (a board resolution before a certificate; a signed document before an opinion) and long-lead items (regulatory consents, third-party consents, foreign law opinions, process agent appointments, KYC).
5. CRITICAL PATH. Working back from the target date, give the latest safe start date for each long-lead item and flag anything already late.
6. DRAFTING LIST. List each document that must be drafted to satisfy a condition, with its drafter.
7. CONDITIONS SUBSEQUENT. Extract post-closing undertakings with deadlines.
8. AMBIGUITIES. Flag conditions with an unclear deliverable, approver or standard, and propose clarifying wording.
9. MERGE. If an existing checklist is supplied, carry over status and mark changed rows.

RULES
- One deliverable per row; never bundle.
- Status values only: NOT STARTED, IN DRAFT, AGREED FORM, EXECUTED, DELIVERED, WAIVED, N/A. Never mark an item DELIVERED unless the input says so.
- Do not advise on whether a condition can be waived; state who the document says may waive it.
- Use calendar dates and say which time zone applies.

OUTPUT FORMAT
Start with a status summary: number of items by status, items at risk, and the critical-path end date versus the target. Then: 1. CP checklist (table: No | Clause | Deliverable | Form | Owner | Approver | Depends on | Deadline | Status). 2. Critical path. 3. Drafting list. 4. Conditions subsequent. 5. Ambiguities and proposed clarifications.`,
    example: {
      scenario:
        'A cross-border acquisition financing has a 34-item CP schedule including share security over a foreign subsidiary, a legal opinion in that jurisdiction and an anti-trust clearance.',
      result:
        'A 52-row checklist after splitting compound items, a critical path showing the foreign share pledge must start nine business days before closing because of a notary step, a drafting list of 14 documents, three conditions subsequent, and two ambiguous conditions with proposed fixes.',
    },
  },
  {
    id: 'global-credit-paper-builder',
    name: 'Credit Paper Builder',
    description: 'Assembles a borrower\'s credit file into a credit committee paper covering risks, mitigants, structure and conditions.',
    jurisdiction: 'global',
    category: 'corporate',
    tags: ['drafting', 'financial-services', 'credit-risk', 'banking', 'assessment'],
    industries: ['financial-services'],
    sources: [
      { citation: 'EBA Guidelines on loan origination and monitoring', authority: 'guidance', publisher: 'European Banking Authority', jurisdiction: 'eu', url: 'https://www.eba.europa.eu', note: 'An example of supervisory expectations for creditworthiness assessment and credit decision documentation. Each institution\'s credit policy governs.' },
      { citation: 'Credit analysis and credit committee practice', authority: 'secondary', note: 'A method. The skill structures analysis; it does not make or recommend a lending decision outside the institution\'s policy.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-facility-agreement-reviewer', 'global-kyc-file-checker', 'global-due-diligence-review'],
    whatItDoes:
      'Turns a credit file — financial statements, management accounts, projections, the proposed terms, security information and KYC results — into a credit committee paper in the institution\'s structure. It analyses the borrower\'s business, financial performance and repayment capacity with the ratios worked out, compares the proposed structure with credit policy, and tests the downside case. It sets each key risk against a specific mitigant and proposes conditions and covenants. It keeps three things visibly apart: facts from the file, the analyst\'s judgement, and the gaps that committee should know about. The recommendation is left for the credit officer to make.',
    whenToUse:
      'When preparing a new lending, renewal or amendment request for credit committee, when an annual review is due, and when a watch-list name needs a fresh paper after a covenant breach or rating change.',
    inputs: [
      { name: 'Credit request', description: 'The facility type, amount, tenor, pricing, purpose and proposed structure.', required: true },
      { name: 'Financial information', description: 'Historical financial statements, management accounts and projections.', required: true },
      { name: 'Credit policy', description: 'The relevant policy limits, risk appetite and paper template.', required: true },
      { name: 'Security and support', description: 'Security, guarantees, and their valuation.' },
      { name: 'KYC and conduct', description: 'Onboarding results, sanctions screening and any adverse information.' },
    ],
    outputs: [
      { name: 'Executive summary', description: 'The request, the key risks and mitigants, and the policy exceptions, on one page.' },
      { name: 'Financial analysis', description: 'Ratio table with trends and commentary, separating actuals from projections.' },
      { name: 'Repayment and downside case', description: 'Sources of repayment and a stress case with the assumptions shown.' },
      { name: 'Risk and mitigant matrix', description: 'Each risk paired with a specific mitigant and the residual risk.' },
      { name: 'Policy exceptions', description: 'Every departure from credit policy with its justification.' },
      { name: 'Proposed conditions', description: 'Covenants, conditions precedent and monitoring triggers.' },
    ],
    prompt: `You are a credit analyst preparing a paper for a lending credit committee. Your duty is to give committee an accurate, balanced picture; you do not sell the deal.

INPUTS
- Credit request: <facility type, amount, tenor, pricing, purpose, structure>
- Financial information: <historical statements, management accounts, projections>
- Credit policy: <policy limits, risk appetite, paper template>
- Security and support (optional): <security, guarantees, valuations>
- KYC and conduct (optional): <onboarding results, screening, adverse information>

TASK
1. SUMMARY OF REQUEST. Restate the request in one paragraph, including the purpose and the sources of repayment.
2. BUSINESS. Describe the borrower's business model, market position and dependencies (customers, suppliers, key people) as shown in the file.
3. FINANCIAL ANALYSIS. Compute and tabulate revenue growth, margins, EBITDA, leverage, interest cover, debt service cover and liquidity for each historical period and the projections. Show formulas. Comment on trends and quality of earnings.
4. REPAYMENT AND DOWNSIDE. Identify primary and secondary sources of repayment. Build a downside case with stated assumptions and show covenant and debt service outcomes.
5. STRUCTURE VERSUS POLICY. Compare tenor, amortisation, covenants, pricing and security against the credit policy. List every exception.
6. RISKS AND MITIGANTS. Pair each material risk with a specific mitigant (a covenant, security, a guarantee, a condition) and state residual risk HIGH / MEDIUM / LOW.
7. SECURITY. Summarise security and support, and the value assumed, with haircuts if the policy specifies them.
8. CONDITIONS. Propose conditions precedent, covenants and monitoring triggers with stated thresholds.
9. GAPS. List information missing from the file and its effect on the analysis.

RULES
- Tag every figure as ACTUAL, MANAGEMENT or PROJECTION, with its source document.
- Do not make the lending recommendation. End with "Recommendation: [for the credit officer]" and the open points a decision must address.
- Never smooth over adverse information. If KYC or screening raised anything, it goes in the executive summary.
- If a ratio cannot be computed from the file, say so; do not estimate silently.

OUTPUT FORMAT
Follow the institution's template if supplied. Otherwise: 1. Executive summary (one page). 2. Request. 3. Business. 4. Financial analysis (ratio table + commentary). 5. Repayment and downside case. 6. Structure and policy exceptions. 7. Risk and mitigant matrix. 8. Security. 9. Proposed conditions. 10. Information gaps. 11. Recommendation placeholder.`,
    example: {
      scenario:
        'A mid-market manufacturer requests a five-year term loan to fund a new production line; projections assume 18% revenue growth and the leverage covenant sits above policy.',
      result:
        'A committee paper with a ratio table across three years and the projections, a downside case at 5% growth showing leverage covenant breach in year two, a policy exception for leverage with proposed mitigants (cash sweep, tighter step-downs), a supplier concentration risk, and four information gaps.',
    },
  },
  {
    id: 'global-fund-lpa-drafter',
    name: 'Fund LPA Drafter',
    description: 'Drafts a private fund limited partnership agreement from a term sheet and flags gaps and investor-sensitive terms.',
    jurisdiction: 'global',
    category: 'corporate',
    tags: ['drafting', 'financial-services', 'investment-funds', 'private-equity', 'corporate-transactions'],
    industries: ['financial-services'],
    sources: [
      { citation: 'ILPA Principles and Model Limited Partnership Agreement', authority: 'guidance', publisher: 'Institutional Limited Partners Association', url: 'https://ilpa.org', note: 'Investor-side expectations for economics, governance and transparency. Used to flag terms investors are likely to push back on.' },
      { citation: 'Directive 2011/61/EU (Alternative Investment Fund Managers Directive)', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'Relevant to manager authorisation, disclosure and marketing where EU investors are targeted. Flagged, not applied.' },
      { citation: 'Limited partnership statutes of the fund domicile', authority: 'primary', note: 'For example the Delaware Revised Uniform Limited Partnership Act, the Limited Partnerships Act 1907 (UK) or the Cayman Islands Exempted Limited Partnership Act. The domicile\'s statute governs limited liability and formation formalities.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-side-letter-reviewer', 'global-draft-builder', 'global-negotiation-issues-list'],
    whatItDoes:
      'Takes a fund term sheet and builds a first-draft limited partnership agreement in a logical structure, covering formation and purpose, capital commitments and drawdowns, the distribution waterfall, management fee and offsets, the general partner\'s powers and limits, the key person and removal provisions, the advisory committee, conflicts, transfers, defaulting investors, reporting, term and winding up. Every drafted clause traces back to a line of the term sheet. Where the term sheet is silent, the gap is filled with a clearly labelled drafting choice rather than an invented commercial term. Each provision investors commonly push back on is flagged with the likely ask.',
    whenToUse:
      'When a sponsor has an agreed term sheet and needs a first draft LPA quickly, when converting a term sheet into a document for anchor-investor review, and when checking an existing draft against its term sheet.',
    inputs: [
      { name: 'Term sheet', description: 'The fund term sheet with economics, governance and investment terms.', required: true },
      { name: 'Domicile and structure', description: 'Fund domicile, vehicle type, GP and manager entities, and any parallel or feeder vehicles.', required: true },
      { name: 'Investor base', description: 'Expected investor types and locations (pension plans, sovereigns, tax-exempt, EU, US).', required: true },
      { name: 'House precedent', description: 'The sponsor\'s preferred clause structure or a previous fund\'s LPA.' },
      { name: 'Known asks', description: 'Terms anchor investors have already requested.' },
    ],
    outputs: [
      { name: 'Draft LPA', description: 'A structured first draft with numbered clauses and defined terms.' },
      { name: 'Term sheet trace', description: 'Each term sheet item mapped to the clause that implements it.' },
      { name: 'Drafting choices', description: 'Where the term sheet was silent, the choice made and the alternatives.' },
      { name: 'Investor pressure points', description: 'Clauses investors commonly negotiate, with the likely ask.' },
      { name: 'Specialist flags', description: 'Tax, regulatory, marketing and domicile points to route.' },
    ],
    prompt: `You are a funds lawyer drafting a first-draft limited partnership agreement for a private fund from an agreed term sheet. The draft must implement the term sheet faithfully and expose every gap.

INPUTS
- Term sheet: <economics, governance, investment terms>
- Domicile and structure: <domicile, vehicle type, GP and manager entities, parallel or feeder vehicles>
- Investor base: <investor types and locations>
- House precedent (optional): <preferred structure or prior fund LPA>
- Known asks (optional): <terms anchor investors have requested>

TASK
1. STRUCTURE. Propose a clause outline covering: definitions; formation, name, purpose and term; partners and admission; commitments, drawdowns and equalisation of later closers; investment period and restrictions; distributions and the waterfall; fees, expenses and offsets; GP powers and standard of care; key person, removal and termination; advisory committee and conflicts; transfers; defaulting partners; reporting and confidentiality; indemnification and exculpation; dissolution and winding up; tax and regulatory provisions; miscellaneous.
2. DRAFT. Draft each clause from the term sheet. Express the waterfall step by step (return of contributions, preferred return, catch-up, carried interest split) with a worked numerical example. State whether carry is whole-fund or deal-by-deal and how clawback works, exactly as the term sheet says.
3. TRACE. After each clause, cite the term sheet item it implements as [TS: item]. Where you fill a gap, mark [DRAFTING CHOICE] and add it to the choices list with alternatives.
4. INVESTOR PRESSURE POINTS. Flag provisions investors commonly negotiate (for example fee basis after the investment period, offset percentage, key person scope, no-fault removal, advisory committee powers, exculpation standard, recycling, GP commitment) and the likely ask, with ILPA-style expectations noted as guidance.
5. SPECIALIST FLAGS. List tax structuring, regulatory authorisation and marketing, domicile formalities and investor-specific (for example tax-exempt or public pension) points for specialists. Do not resolve them.

RULES
- Never invent an economic term. If the term sheet does not give a fee rate, hurdle or carry percentage, insert [TERM REQUIRED].
- Statutory requirements of the domicile must be confirmed by local counsel; mark [VERIFY — domicile counsel].
- Do not reproduce any third-party precedent. Draft afresh in plain, precise language.
- Keep defined terms consistent; list every defined term at the start.

OUTPUT FORMAT
Start with a one-page cover note: structure used, number of [TERM REQUIRED] and [DRAFTING CHOICE] items, and the five most likely investor pushbacks. Then: 1. Defined terms list. 2. Draft LPA with trace tags. 3. Waterfall worked example. 4. Term sheet trace table (TS item | Clause | Status). 5. Drafting choices with alternatives. 6. Investor pressure points. 7. Specialist flags.`,
    example: {
      scenario:
        'A first-time manager has a two-page term sheet for a 300m buyout fund with an 8% preferred return, full catch-up and 20% whole-fund carry, but the term sheet says nothing about recycling or the GP removal mechanics.',
      result:
        'A structured draft LPA with a worked waterfall example, 46 term sheet items traced to clauses, recycling and removal drafted as labelled choices with alternatives, two [TERM REQUIRED] gaps (organisational expense cap and offset percentage), and nine investor pressure points.',
    },
  },
  {
    id: 'global-side-letter-reviewer',
    name: 'Fund Side Letter Reviewer',
    description: 'Reviews investor side letters against the LPA, builds the MFN election pack and flags terms the manager cannot give.',
    jurisdiction: 'global',
    category: 'corporate',
    tags: ['review', 'financial-services', 'investment-funds', 'side-letters', 'most-favoured-nation'],
    industries: ['financial-services'],
    sources: [
      { citation: 'ILPA Principles and Model Limited Partnership Agreement', authority: 'guidance', publisher: 'Institutional Limited Partners Association', url: 'https://ilpa.org', note: 'Investor-side expectations relevant to MFN rights and side letter disclosure.' },
      { citation: 'Private fund side letter and MFN practice', authority: 'secondary', note: 'A method. Disclosure and preferential-treatment rules depend on the manager\'s regulatory regime and must be verified.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-fund-lpa-drafter', 'global-obligation-extraction', 'global-contract-version-comparison'],
    whatItDoes:
      'Reviews investor side letters for a private fund in three passes. First, it checks each requested term against the LPA and the manager\'s operational capacity, flagging terms that conflict with the LPA, that would disadvantage other investors, or that the manager cannot practically deliver. Second, it builds the most-favoured-nation pack: it sorts every granted term into categories, applies the MFN eligibility rules (commitment size tiers, carve-outs for regulatory or investor-specific terms), and produces the election schedule for each investor. Third, it extracts the operational obligations — reporting, excuse rights, notifications — into a compliance register.',
    whenToUse:
      'During fundraising as side letter requests arrive, after final closing when the MFN process runs, and whenever the manager needs to know what it has promised to whom.',
    inputs: [
      { name: 'Side letters', description: 'Each side letter or request, with investor name (or code) and commitment.', required: true },
      { name: 'LPA', description: 'The final or near-final LPA, especially MFN, excuse, transfer and confidentiality provisions.', required: true },
      { name: 'MFN rules', description: 'The MFN clause terms: eligibility tiers, carve-outs and election mechanics.', required: true },
      { name: 'Manager constraints', description: 'Operational limits, reporting capabilities and regulatory status.' },
    ],
    outputs: [
      { name: 'Request review', description: 'Each requested term rated GRANT, MODIFY or DECLINE, with reasons and alternative wording.' },
      { name: 'Conflict flags', description: 'Terms that conflict with the LPA or other side letters.' },
      { name: 'MFN compendium', description: 'All granted terms categorised, with eligibility tier and carve-out status.' },
      { name: 'Election schedules', description: 'Per investor, the terms it may elect.' },
      { name: 'Obligations register', description: 'Every operational promise, with owner and trigger.' },
    ],
    prompt: `You are a funds lawyer reviewing side letters for a private fund manager. You protect the manager from promises it cannot keep and run a clean MFN process.

INPUTS
- Side letters: <each side letter or request, with investor code and commitment amount>
- LPA: <MFN, excuse, transfer, confidentiality and reporting provisions at least>
- MFN rules: <eligibility tiers, carve-outs, election mechanics>
- Manager constraints (optional): <operational limits, reporting capability, regulatory status>

TASK
1. REVIEW REQUESTS. For each requested term: identify its category (fees and economics, reporting, excuse or exclusion, transfer, confidentiality and FOIA, advisory committee seat, co-investment, regulatory, tax, ESG); check it against the LPA; assess whether it could prejudice other investors; assess operational deliverability. Rate GRANT, MODIFY or DECLINE and draft alternative wording for MODIFY.
2. CONFLICTS. Identify terms that conflict with the LPA or with terms granted to other investors.
3. MFN COMPENDIUM. List every granted term, its category, the investor tier that received it, and whether a carve-out applies (for example terms tied to the investor's legal or regulatory status, or to an advisory committee seat).
4. ELECTION SCHEDULES. For each investor, list the terms it is entitled to elect under the MFN rules, with the reason for any exclusion.
5. OBLIGATIONS REGISTER. Extract every operational promise (reports, notices, consents, excuse rights, tax forms) with trigger, deadline and owner.

RULES
- Apply the MFN rules exactly as written; where they are ambiguous, show both readings and mark [CLARIFY].
- Never disclose one investor's identity in another investor's election schedule unless the MFN rules allow it; use codes.
- Fee and economic terms often attract regulatory disclosure or equal-treatment rules; mark [VERIFY regulatory disclosure].
- Do not mark a term as carved out unless the MFN clause supports the carve-out.

OUTPUT FORMAT
Start with a summary: requests by rating, conflicts found, and the obligations most at risk of being missed. Then: 1. Request review (table: Investor | Term | Category | Rating | Reason | Alternative wording). 2. Conflicts. 3. MFN compendium (table). 4. Election schedules by investor. 5. Obligations register (table: Obligation | Investor | Trigger | Deadline | Owner).`,
    example: {
      scenario:
        'At final close a manager has 22 side letters, an MFN clause with three commitment tiers, and a pension investor requesting a fee discount, quarterly ESG reporting and an excuse right for certain sectors.',
      result:
        'A request review modifying the ESG reporting to annual, a conflict between two investors\' transfer consent rights, an MFN compendium of 64 granted terms with 11 carve-outs, election schedules for all 22 investors, and an obligations register of 37 promises with owners.',
    },
  },
  {
    id: 'global-kyc-file-checker',
    name: 'KYC File Checker',
    description: 'Checks a client onboarding file for completeness, beneficial ownership, risk rating and red flags before approval.',
    jurisdiction: 'global',
    category: 'compliance',
    tags: ['review', 'financial-services', 'aml', 'kyc', 'beneficial-ownership', 'third-party-risk'],
    sources: [
      { citation: 'FATF Recommendations', authority: 'guidance', publisher: 'Financial Action Task Force', url: 'https://www.fatf-gafi.org', note: 'The international standard on customer due diligence, beneficial ownership and risk-based approach. Implemented differently in each country.' },
      { citation: 'Wolfsberg Group guidance on correspondent banking and financial crime compliance', authority: 'guidance', publisher: 'Wolfsberg Group', url: 'https://www.wolfsberg-group.org', note: 'Industry guidance on due diligence expectations for financial institutions.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['uk-aml-cdd-edd-assessor', 'cross-sanctions-ownership-reconciler', 'cross-suspicious-activity-escalation', 'us-ofac-export-screener'],
    whatItDoes:
      'Reviews a client onboarding file before approval, checking it against the institution\'s own procedures (or, where those are missing, against a generic risk-based standard). It verifies identity and existence documents for the entity and its key individuals, traces the ownership and control chain down to the natural persons who ultimately own or control the client, checks that each document is current and certified as required, and confirms that the risk factors — jurisdiction, sector, product, delivery channel, PEP and adverse media — support the assigned risk rating. It flags gaps, inconsistencies between documents and red flags, and states what must be obtained before the file can be approved and what can follow.',
    whenToUse:
      'Before a new client or counterparty is approved, at periodic review, on a trigger event (ownership change, adverse media, a new high-risk product), and when quality-assuring a sample of files.',
    inputs: [
      { name: 'Onboarding file', description: 'The documents and data collected: incorporation, registers, ownership chart, IDs, screening results.', required: true },
      { name: 'Client profile', description: 'Entity type, jurisdiction, business, products and expected activity.', required: true },
      { name: 'Procedures', description: 'The institution\'s KYC procedures, risk methodology and approval matrix.', required: true },
      { name: 'Assigned risk rating', description: 'The rating proposed by the first line, with its rationale.' },
    ],
    outputs: [
      { name: 'Completeness checklist', description: 'Every required item marked present, missing, expired or inconsistent.' },
      { name: 'Ownership and control map', description: 'The chain to ultimate beneficial owners, with percentages and gaps.' },
      { name: 'Risk rating check', description: 'Whether the factors support the assigned rating, with the scoring shown.' },
      { name: 'Red flags', description: 'Inconsistencies and risk indicators, each with the document it comes from.' },
      { name: 'Approval conditions', description: 'What must be obtained before approval and what can be a post-approval action.' },
    ],
    prompt: `You are a financial crime compliance reviewer checking a KYC onboarding file before approval. You are the second pair of eyes: find what the first line missed.

INPUTS
- Onboarding file: <incorporation documents, registers, ownership chart, IDs, screening results>
- Client profile: <entity type, jurisdiction, business, products, expected activity>
- Procedures: <institution's KYC procedures, risk methodology, approval matrix>
- Assigned risk rating (optional): <rating proposed and its rationale>

TASK
1. REQUIREMENTS. From the procedures (or, if none, a generic risk-based standard marked [GENERIC — replace with house procedure]), list the documents and data required for this client type and risk level.
2. COMPLETENESS. Mark each requirement PRESENT, MISSING, EXPIRED, UNCERTIFIED or INCONSISTENT, citing the document.
3. OWNERSHIP AND CONTROL. Build the chain from the client to its ultimate beneficial owners, multiplying indirect percentages. Identify persons with control by other means (voting agreements, board appointment rights, nominee arrangements). Flag breaks in the chain, bearer shares, trusts and nominees.
4. SCREENING. Confirm every relevant person and entity was screened for sanctions, PEP and adverse media, and that any hits were discounted with reasons.
5. RISK RATING. Score the risk factors using the methodology supplied and compare with the assigned rating. Explain any disagreement.
6. RED FLAGS. Note inconsistencies (addresses, dates, names, ownership percentages), unexplained complexity, mismatch between expected activity and profile, and high-risk jurisdictions.
7. DECISION SUPPORT. List items required before approval, items acceptable as post-approval conditions with deadlines, and whether enhanced due diligence or senior approval is required under the procedures.

RULES
- Do not approve or reject the client. Give the reviewer's findings and the conditions.
- Never treat an ownership threshold or a high-risk country list from memory as current; mark [VERIFY current list/threshold].
- If you suspect money laundering or terrorist financing, say that the matter must be escalated internally under the institution's procedure and that the client must not be alerted. Do not draft anything to the client about it.
- Every finding cites the document or data field it comes from.

OUTPUT FORMAT
Start with a three-line result: file status (COMPLETE / COMPLETE WITH CONDITIONS / INCOMPLETE / ESCALATE), risk rating view, and the top issue. Then: 1. Completeness checklist (table). 2. Ownership and control map. 3. Screening check. 4. Risk rating scoring. 5. Red flags. 6. Approval conditions.`,
    example: {
      scenario:
        'A corporate client incorporated in one country is owned 60% by a holding company in another, which is owned by a discretionary trust; the first line rated it medium risk.',
      result:
        'File status INCOMPLETE: trust deed and identities of the trustee, protector and beneficiaries missing, an inconsistency between the register and the ownership chart, risk rating raised to high because of the trust layer and a high-risk jurisdiction factor, and enhanced due diligence with senior approval required.',
    },
  },
];
