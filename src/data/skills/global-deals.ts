import type { Skill, SkillSource } from '../../types/skill';

/**
 * Global deal and contract skills: letters of intent, joint ventures, equity
 * incentives, technology licences and construction contracts.
 *
 * These apply whichever law governs, so each prompt asks for the governing law
 * first and marks the points where common law systems, civil law systems and
 * the US differ. Statute-specific traps are named but tagged for checking.
 */

const PRACTICE: SkillSource = { citation: 'Commercial practice and the governing law of the contract', authority: 'secondary', note: 'Workflow skill. The legal tests depend on the governing law, which the prompt asks for first.' };
const UNIDROIT: SkillSource = { citation: 'UNIDROIT Principles of International Commercial Contracts', authority: 'secondary', publisher: 'UNIDROIT', jurisdiction: 'global', url: 'https://www.unidroit.org', note: 'Neutral reference for pre-contractual good faith, hardship and interpretation in cross-border deals.' };

export const globalDealsSkills: Skill[] = [
  {
    id: 'global-loi-heads-of-terms-drafter',
    name: 'LOI and Heads of Terms Drafter',
    description: 'Drafts a letter of intent or heads of terms for a deal, keeping binding and non-binding terms clearly apart.',
    jurisdiction: 'global',
    category: 'corporate',
    tags: ['drafting', 'mergers-acquisitions', 'corporate-transactions', 'negotiation', 'term-sheet'],
    sources: [
      PRACTICE,
      UNIDROIT,
      { citation: 'Case law on preliminary agreements and duties to negotiate in the governing law (for example English, New York and Delaware decisions)', authority: 'primary', note: 'Whether a letter of intent binds, and whether a promise to negotiate in good faith is enforceable, differs sharply between legal systems.' },
    ],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-due-diligence-review', 'global-spa-warranty-disclosure-reviewer', 'cross-merger-filing-matrix', 'global-closing-checklist-builder'],
    whatItDoes:
      'Turns agreed commercial points into a letter of intent or heads of terms that does what the parties intend and no more. It separates the commercial terms that should not bind (price, structure, conditions, timetable) from the terms that should (exclusivity, confidentiality, costs, governing law), and drafts language that keeps them apart. It flags the ways a letter of intent can become binding by accident, and the points that are expensive to leave open, such as the price mechanism, earn-outs and regulatory conditions.',
    whenToUse:
      'After the first commercial agreement on an acquisition, investment, joint venture or major commercial deal, before exclusivity starts, or when reviewing the other side’s draft letter of intent.',
    inputs: [
      { name: 'Deal and parties', description: 'Who is buying or investing, what is being acquired, and each party’s role.', required: true },
      { name: 'Agreed points', description: 'Price, structure, consideration, conditions, timetable and anything else agreed.', required: true },
      { name: 'Governing law and side', description: 'The governing law and which party the drafter acts for.', required: true },
      { name: 'Open issues', description: 'Points still in dispute and anything the client wants to keep flexible.' },
    ],
    outputs: [
      { name: 'Draft letter of intent', description: 'Full text with binding and non-binding parts clearly separated.' },
      { name: 'Binding-risk notes', description: 'Wording and conduct that could make the letter binding by accident.' },
      { name: 'Issues list', description: 'Points to settle now because they are hard to change later.' },
      { name: 'Regulatory and disclosure flags', description: 'Merger control, foreign investment, gun-jumping and public announcement points.' },
    ],
    prompt: `You are a deal lawyer drafting a letter of intent or heads of terms.

INPUTS
- Deal and parties: <buyer or investor; target or asset; roles>
- Agreed points: <price, structure, consideration, conditions, timetable, other agreed terms>
- Governing law and side: <governing law; which party we act for>
- Open issues (optional): <disputed points; what the client wants to keep flexible>

TASK
1. MISSING INFORMATION. List gaps that should be closed before signing, not after.
2. BINDING OR NOT. Explain the governing law's approach: whether an agreement to agree or to negotiate in good faith is enforceable, and when a preliminary agreement can bind on all terms [VERIFY]. Recommend the structure: a wholly non-binding letter with a short set of binding clauses.
3. COMMERCIAL TERMS. Draft the non-binding terms: parties, structure (shares or assets), price and price mechanism (completion accounts or locked box), form of consideration, deferred or contingent consideration with its metric, escrow or holdback, warranty and indemnity approach including insurance, key conditions (regulatory approvals, financing, third-party consents), employees and management, and timetable.
4. BINDING TERMS. Draft exclusivity (length, scope, what counts as a breach, and termination), confidentiality (or a reference to an existing NDA), costs, no-poach if needed, governing law and jurisdiction, and a clause stating that only these clauses bind.
5. ACCIDENTAL BINDING. Flag wording and conduct that risk a binding contract: "agreed", "will", signatures without a non-binding statement, part performance, or treating the letter as final in emails [VERIFY].
6. ISSUES TO SETTLE NOW. Identify terms that give leverage away if left open: price adjustments, earn-out definitions, the cap on liability, and who bears regulatory risk.
7. FLAGS. Note merger control and foreign investment filings that may be needed, rules against implementing before clearance (including what information can be shared between competitors), and disclosure obligations for listed companies [VERIFY].

RULES
- Every sentence must be clearly either binding or non-binding.
- Do not invent agreed terms. Put [TO AGREE] where a point is open.
- Draft from the client's side, and note the fallback the other side will ask for.
- Mark legal positions by governing law [VERIFY].

OUTPUT FORMAT
Start with three sentences on structure and the main risk. Then the full draft letter, the binding-risk notes, the issues list (Issue | Our position | Likely counter | Why settle now) and the flags. Close with: Questions for the client; [VERIFY] points.`,
    example: {
      scenario:
        'A private equity buyer has agreed in principle to buy a German software company for €80 million on a locked-box basis with a €10 million earn-out. It wants eight weeks of exclusivity, and the deal is governed by English law.',
      result:
        'A heads of terms draft where only exclusivity, confidentiality, costs and governing law bind. It explains that an agreement to negotiate in good faith is generally unenforceable under English law, subject to verification, and defines the earn-out metric now rather than leaving it open. It flags German foreign investment screening and merger control as possible conditions and warns against sharing competitively sensitive data before clearance.',
    },
  },
  {
    id: 'global-joint-venture-agreement-reviewer',
    name: 'Joint Venture Agreement Reviewer',
    description: 'Reviews a joint venture agreement: contributions, governance, deadlock, exit, IP and competition law limits.',
    jurisdiction: 'global',
    category: 'corporate',
    tags: ['review', 'corporate-transactions', 'corporate-governance', 'joint-ventures', 'competition'],
    sources: [
      PRACTICE,
      { citation: 'Merger control and competition law in the relevant markets (for example the EU Merger Regulation and Article 101 TFEU)', authority: 'primary', note: 'A full-function joint venture can need merger clearance, and non-compete and information-sharing terms must be limited to what the venture needs.' },
      { citation: 'Company law of the venture’s place of incorporation', authority: 'primary', note: 'Directors’ duties, reserved matters and minority protections in a corporate venture depend on local company law.' },
    ],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-shareholders-agreement-reviewer', 'cross-merger-filing-matrix', 'cross-competition-theory-of-harm', 'global-ip-technology-licence-reviewer'],
    whatItDoes:
      'Reviews a joint venture agreement, whether corporate or contractual, for whether it works when the partners disagree or one wants out. It checks contributions and funding calls with the dilution or default consequences, board and reserved matters, and deadlock mechanisms that will actually be used. It also covers transfer restrictions and exits, IP contributed to and created by the venture, related-party dealings between the partners and the venture, and competition law limits on non-competes and information flows. It gives redrafts and a negotiation list.',
    whenToUse:
      'When forming a joint venture, reviewing the other partner’s draft, a partner wanting to exit or fund less, or a deadlock that the existing agreement does not resolve.',
    inputs: [
      { name: 'Agreement', description: 'The joint venture or shareholders’ agreement and related agreements (licences, services, supply).', required: true },
      { name: 'Venture and partners', description: 'Business of the venture, each partner, stakes, contributions and where the venture is incorporated.', required: true },
      { name: 'Side and priorities', description: 'Which partner we act for and what matters most to them.', required: true },
      { name: 'Markets', description: 'Whether the partners compete, and the markets and countries the venture covers.' },
    ],
    outputs: [
      { name: 'Clause review', description: 'Each key area with the risk and a redraft.' },
      { name: 'Stress tests', description: 'How the agreement plays out in deadlock, default, change of control and exit.' },
      { name: 'Competition law flags', description: 'Filings, non-compete scope and information-sharing safeguards.' },
      { name: 'Negotiation list', description: 'Asks, fallbacks and trade-offs in priority order.' },
    ],
    prompt: `You are a corporate lawyer reviewing a joint venture agreement.

INPUTS
- Agreement: <JV or shareholders' agreement and related licences, services and supply agreements>
- Venture and partners: <business; partners; stakes; contributions; place of incorporation>
- Side and priorities: <which partner we act for; priorities>
- Markets (optional): <whether partners compete; markets and countries covered>

TASK
1. MISSING INFORMATION. List gaps, including governing law, the venture's company law and the related agreements.
2. STRUCTURE. Identify corporate or contractual structure, the purpose clause and its limits, and how the business plan binds the venture.
3. MONEY. Review initial contributions (and valuation of non-cash contributions), future funding calls, the consequence of failing to fund (dilution formula, default loan, loss of rights) and distribution policy. Model one funding default.
4. GOVERNANCE. Review board composition, quorum and whether it can be defeated by absence, chair and casting vote, reserved matters (too many paralyse; too few leave a minority exposed), management appointments and information rights.
5. DEADLOCK. Test whether the deadlock mechanism will work: definition of deadlock, escalation, mediation, and the final step (buy-sell offer, put or call options, sale, winding up). Explain who a buy-sell offer favours when the partners have unequal resources.
6. EXIT AND TRANSFERS. Review lock-ups, rights of first refusal or offer, tag and drag, change of control of a partner, default events with call options at a discount, and termination. Test enforceability of discounted default prices under the governing law [VERIFY].
7. IP AND RELATED AGREEMENTS. Check who owns what is contributed and created, licences back to the partners on exit, and whether related-party agreements are on arm's-length terms with a process for the non-conflicted partner to enforce them.
8. COMPETITION LAW. Flag whether the venture may need merger clearance [VERIFY thresholds], whether non-competes are limited to what is needed for the venture in scope, territory and duration, and safeguards on sharing information between competing partners.
9. NEGOTIATION LIST. Prioritise asks and fallbacks for the client.

RULES
- Quote the clause before commenting. Give replacement text.
- Separate legal risks from commercial choices.
- Mark company law and competition law points [VERIFY] with the jurisdiction named.
- Do not assume the partners will cooperate; the agreement matters when they do not.

OUTPUT FORMAT
Start with the three biggest risks for the client. Then the clause table (Area | Clause | Risk | Redraft), the stress tests (Scenario | What happens | Problem | Fix), the competition law flags and the negotiation list. Close with: Questions for the client; [VERIFY] points.`,
    example: {
      scenario:
        'A US chemicals company and a Saudi industrial group are forming a 60/40 venture in Saudi Arabia. The draft gives each side a veto over 25 reserved matters and uses a Russian roulette clause as the only deadlock solution. The US partner contributes process technology.',
      result:
        'Flags that 25 vetoes will paralyse the venture and proposes a shorter list. Shows the Russian roulette clause favours the better-funded partner and proposes escalation, mediation and a put option first. Requires a perpetual licence back of improvements to the contributed technology, limits the non-compete to the venture’s products and region, and flags merger control review.',
    },
  },
  {
    id: 'global-equity-incentive-plan-reviewer',
    name: 'Equity Incentive Plan Reviewer',
    description: 'Reviews option and share award plans and grants: vesting, leavers, change of control and tax traps by country.',
    jurisdiction: 'global',
    category: 'employment',
    tags: ['review', 'workforce', 'equity-compensation', 'startups', 'multi-jurisdiction'],
    sources: [
      { citation: 'US Internal Revenue Code provisions on stock options and deferred compensation, and Securities Act Rule 701', authority: 'primary', publisher: 'US Congress and US Securities and Exchange Commission', jurisdiction: 'us', url: 'https://www.sec.gov', note: 'Incentive and non-qualified options, fair market value pricing for deferred compensation rules, the 83(b) election and the disclosure threshold for private company grants.' },
      { citation: 'UK Enterprise Management Incentives and other tax-advantaged share schemes (Income Tax (Earnings and Pensions) Act 2003, as amended)', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'From 6 April 2026 the EMI company limits rose (reported as £120 million gross assets, 500 employees, £6 million of options) and exercise periods were extended. Check HMRC guidance.' },
      { citation: 'HMRC Employee Tax Advantaged Share Scheme User Manual', authority: 'guidance', publisher: 'HM Revenue & Customs', jurisdiction: 'uk', url: 'https://www.gov.uk', note: 'Qualifying conditions, notification and transitional rules for options granted before 6 April 2026.' },
      { citation: 'Local employee share scheme tax and securities rules in each country of grant', authority: 'primary', note: 'Taxing point, withholding, social security, securities exemptions and exchange controls vary by country.' },
    ],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['technology'],
    relatedSkills: ['us-priced-equity-round-reviewer', 'global-employment-contract-reviewer', 'us-entity-formation-selector', 'cross-remote-work-abroad-assessor'],
    whatItDoes:
      'Reviews an equity incentive plan, award agreement or grant schedule from the company’s or the employee’s side. It checks plan mechanics (pool, eligibility, vesting, exercise price and post-termination exercise window), good and bad leaver terms, change of control treatment, and clawback. It then tests the tax and securities position in each country where grantees work: US incentive and non-qualified options and fair market value pricing, UK EMI qualification under the limits in force since April 2026, and the local taxing point, withholding and filings elsewhere.',
    whenToUse:
      'When adopting or amending a plan, before a grant round, when hiring abroad, before a financing or sale that will trigger vesting or repricing questions, or when an employee asks what their grant is really worth.',
    inputs: [
      { name: 'Plan and award documents', description: 'The plan, award agreements, board approvals and any sub-plans.', required: true },
      { name: 'Company facts', description: 'Place of incorporation, share classes, latest valuation, and size measures such as gross assets and headcount.', required: true },
      { name: 'Grantees', description: 'Countries where grantees live and work, roles, and planned grant sizes.', required: true },
      { name: 'Side and event', description: 'Company or employee, and any upcoming financing, sale or termination.' },
    ],
    outputs: [
      { name: 'Plan mechanics review', description: 'Pool, vesting, exercise, leaver and change of control terms with redrafts.' },
      { name: 'Country matrix', description: 'Tax treatment, withholding, securities and filing duties by country.' },
      { name: 'Compliance gaps', description: 'Pricing, approval, notification and disclosure gaps, with fixes.' },
      { name: 'Employee explainer', description: 'Plain-language summary of what a grantee receives and when tax is due.' },
    ],
    prompt: `You are an employee equity incentives lawyer reviewing a share plan and grants.

INPUTS
- Plan and award documents: <plan, award agreements, board approvals, sub-plans>
- Company facts: <incorporation; share classes; latest valuation; gross assets; headcount>
- Grantees: <countries of residence and work; roles; planned grant sizes>
- Side and event (optional): <company or employee; upcoming financing, sale or termination>

TASK
1. MISSING INFORMATION. List gaps, especially the valuation date and the countries of grantees.
2. MECHANICS. Review the pool and its refresh, eligibility (employees, contractors, advisers), vesting and cliff, exercise price, term, post-termination exercise window, early exercise, and transfer restrictions. Give redrafts.
3. LEAVERS. Review good and bad leaver definitions and what happens to vested and unvested awards. Flag terms that may be unenforceable or penalty-like under employment law in the grantee's country [VERIFY].
4. CHANGE OF CONTROL. Review assumption, substitution or cash-out, single or double trigger acceleration, and US golden parachute rules for large payments [VERIFY].
5. US. If US grantees: incentive versus non-qualified options, incentive option limits and shareholder approval, exercise price at least fair market value supported by an independent valuation to avoid deferred compensation penalties, the 83(b) election for restricted stock or early exercise (30 days), and the private company securities exemption and its disclosure threshold [VERIFY amounts].
6. UK. If UK grantees: test EMI qualification (independence, trading activities, gross assets, employee numbers, company and individual option limits, working time), applying the higher limits from 6 April 2026 to new grants and the old limits to earlier grants [VERIFY], and notification deadlines [VERIFY]. Compare with CSOP and unapproved options.
7. OTHER COUNTRIES. For each other country, give the taxing point (grant, vest or exercise), withholding and social security, securities exemption or filing, and exchange control, all marked [VERIFY]. Flag employees who move countries during vesting.
8. EXPLAINER. Write a short plain-language explanation for a grantee.

RULES
- Every tax rate, limit, threshold and filing deadline is [VERIFY], except the 30-day 83(b) period.
- Do not give personal tax advice to an individual; tell grantees to get their own advice.
- Quote the plan clause before commenting.
- Separate legal requirements from market practice.

OUTPUT FORMAT
Start with the three most important fixes. Then the mechanics table (Term | Plan says | Issue | Redraft), the country matrix (Country | Taxing point | Withholding | Securities | Filing), the compliance gaps and the explainer. Close with: [VERIFY] points.`,
    example: {
      scenario:
        'A Delaware startup with UK and US staff wants to grant options to 30 people, half of them in London. Its plan has a 90-day post-termination exercise window, its last valuation is 14 months old, and it has £95 million of gross assets and 320 employees.',
      result:
        'Recommends a new independent valuation before any US grants. Finds the UK grants can now qualify for EMI under the higher April 2026 limits, subject to the independence and trading tests, and drafts an EMI sub-plan. Suggests a longer exercise window as a retention benefit, and gives a country matrix and a one-page explainer for staff.',
    },
  },
  {
    id: 'global-ip-technology-licence-reviewer',
    name: 'IP and Technology Licence Reviewer',
    description: 'Reviews a patent, software, trademark or know-how licence: grant scope, royalties, improvements, escrow and exit.',
    jurisdiction: 'global',
    category: 'contracts',
    tags: ['review', 'contract-lifecycle', 'intellectual-property', 'licensing', 'competition'],
    sources: [
      PRACTICE,
      { citation: 'EU technology transfer rules: the Technology Transfer Block Exemption Regulation and guidelines', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'Limits on exclusivity, grant-backs and no-challenge clauses between competitors and non-competitors. The 2014 regulation was due to expire in April 2026; check its replacement.' },
      { citation: 'US Bankruptcy Code protection for licensees of intellectual property, and US rules on post-expiry patent royalties', authority: 'primary', publisher: 'US Congress', jurisdiction: 'us', url: 'https://uscode.house.gov', note: 'A licensee may keep using licensed IP if the licensor files for bankruptcy; royalties for use of a patent after it expires are unenforceable in the US.' },
    ],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['technology', 'healthcare'],
    relatedSkills: ['global-ip-chain-of-title-audit', 'global-open-source-licence-auditor', 'global-liability-indemnity-analyser', 'global-freedom-to-operate-triage'],
    whatItDoes:
      'Reviews a licence of patents, software, trademarks, data or know-how from the licensor’s or licensee’s side. It tests whether the grant covers what the licensee actually needs (field, territory, exclusivity, sublicensing, affiliates), how royalties are calculated and audited, who owns improvements, and the warranties and infringement indemnities. It checks what happens if either party is acquired, becomes insolvent or ends the licence, and flags competition law limits and tax withholding. It gives redrafts and a negotiation list.',
    whenToUse:
      'When licensing technology in or out, settling an IP dispute with a licence, acquiring a business whose products rely on licensed IP, or renewing a licence that has become commercially important.',
    inputs: [
      { name: 'Licence', description: 'The licence and any related development, supply or escrow agreements.', required: true },
      { name: 'What the licensee needs', description: 'Products, markets, channels and plans for the next five years.', required: true },
      { name: 'Side and governing law', description: 'Licensor or licensee, and the governing law.', required: true },
      { name: 'IP details', description: 'Patents or registrations with expiry dates, software and data involved, and the licensor’s chain of title.' },
    ],
    outputs: [
      { name: 'Grant gap analysis', description: 'What the licensee needs against what the grant gives.' },
      { name: 'Clause review', description: 'Royalties, improvements, warranties, indemnities, change of control and exit, with redrafts.' },
      { name: 'Regulatory flags', description: 'Competition law, export controls and tax withholding.' },
      { name: 'Negotiation list', description: 'Asks and fallbacks in priority order.' },
    ],
    prompt: `You are a technology transactions lawyer reviewing an IP licence.

INPUTS
- Licence: <licence and related development, supply or escrow agreements>
- What the licensee needs: <products, markets, channels, five-year plans>
- Side and governing law: <licensor or licensee; governing law>
- IP details (optional): <patents or registrations with expiry dates; software and data; chain of title>

TASK
1. MISSING INFORMATION. List gaps, including the licensed IP schedule and expiry dates.
2. GRANT. Test the grant against needs: rights granted (make, use, sell, import, copy, modify, distribute), exclusive, sole or non-exclusive, field of use, territory, term, affiliates, sublicensing and its conditions, and have-made rights. Identify every planned activity the grant does not cover.
3. ROYALTIES. Review the base (net sales definition and deductions), rates and stacking, minimums, milestones, reports, audit rights and the consequence of underpayment. Flag royalties that continue after the licensed patents expire, which are unenforceable in the US and need restructuring [VERIFY for other laws].
4. IMPROVEMENTS. Review who owns improvements made by each party, grant-back obligations (exclusive grant-backs can raise competition concerns [VERIFY]) and access to the licensor's improvements.
5. WARRANTIES AND INDEMNITIES. Review title, validity and non-infringement warranties, knowledge qualifiers, the infringement indemnity and its caps, control of defence, and the licensee's remedies (modify, replace, refund).
6. ENFORCEMENT. Who may sue infringers, who controls and pays, and how recoveries are split. Review no-challenge clauses and termination on challenge against competition law [VERIFY].
7. CHANGE AND EXIT. Review assignment and change of control, insolvency of the licensor (including the US licensee protection right and source code escrow with release triggers), termination rights, sell-off periods and survival.
8. FLAGS. Competition law limits where the parties compete [VERIFY], export controls on technology transfer, and withholding tax on cross-border royalties with treaty relief [VERIFY].
9. NEGOTIATION LIST. Prioritise for the client's side.

RULES
- Quote each clause before commenting and give replacement text.
- Do not assume IP exists or is valid. Flag where chain of title or validity needs checking.
- Mark competition law and tax points [VERIFY] with the jurisdiction named.
- Keep licensor and licensee interests separate; draft for the client.

OUTPUT FORMAT
Start with the three biggest issues for the client. Then the grant gap table (Activity | Needed? | Covered? | Fix), the clause table (Clause | Says | Risk | Redraft), the flags and the negotiation list. Close with: Questions for the client; [VERIFY] points.`,
    example: {
      scenario:
        'A medical device company is taking an exclusive licence of a university’s patents for a surgical robot, limited to “orthopaedic procedures in North America,” with a 4% royalty on net sales of the whole robot for 20 years.',
      result:
        'Finds the field and territory too narrow for the company’s plans for spinal procedures and Europe, and proposes wider grants. Flags that royalties on the whole robot that run past patent expiry need a step-down, and proposes apportioning royalties between licensed and other components. Adds sublicensing rights and an improvement licence from the university.',
    },
  },
  {
    id: 'global-construction-contract-reviewer',
    name: 'Construction Contract Reviewer',
    description: 'Reviews a building contract (JCT, NEC, FIDIC, AIA or bespoke): payment, time, variations, defects and risk.',
    jurisdiction: 'global',
    category: 'contracts',
    tags: ['review', 'contract-lifecycle', 'construction', 'real-estate', 'risk-assessment'],
    sources: [
      { citation: 'Standard form construction contracts: JCT, NEC, FIDIC, AIA and ConsensusDocs, and Australian Standards forms', authority: 'secondary', note: 'Each form allocates risk differently and is usually heavily amended. Identify the edition used.' },
      { citation: 'Construction payment legislation, such as the UK Housing Grants, Construction and Regeneration Act 1996 and Australian security of payment acts', authority: 'primary', note: 'Payment notices, adjudication and bans on pay-when-paid clauses that override the contract.' },
      { citation: 'UK Building Safety Act 2022', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'Duty holder roles, higher-risk building controls and longer limitation periods for some defects claims.' },
      PRACTICE,
    ],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['energy-infrastructure'],
    relatedSkills: ['au-security-of-payment-claim-planner', 'global-liability-indemnity-analyser', 'global-guarantee-reviewer', 'global-force-majeure-hardship-assessor'],
    whatItDoes:
      'Reviews a construction or engineering contract from the employer’s, contractor’s or subcontractor’s side. It identifies the form and edition and the amendments made, then tests payment mechanics against any statutory payment regime, and time, extension of time and liquidated damages, including notice provisions that bar claims. It also covers variations, design responsibility and fitness for purpose, ground conditions, defects, insurance, security, termination and caps on liability, with redrafts and a negotiation list.',
    whenToUse:
      'Before signing a main contract, subcontract or appointment, when a project hits delay or cost overrun and the team needs to know its notice obligations, or when bidding and pricing risk.',
    inputs: [
      { name: 'Contract', description: 'The form, edition and schedule of amendments, or the full bespoke contract, with key appendices.', required: true },
      { name: 'Project', description: 'What is being built, where, value, programme and procurement route.', required: true },
      { name: 'Side and governing law', description: 'Employer, contractor or subcontractor, and the governing law.', required: true },
      { name: 'Concerns', description: 'Known risks: ground conditions, design status, supply chain, prices.' },
    ],
    outputs: [
      { name: 'Risk allocation summary', description: 'Who bears each main risk under the contract as amended.' },
      { name: 'Notice and time-bar register', description: 'Every notice the client must give, with the trigger and period.' },
      { name: 'Clause review', description: 'Payment, time, variations, design, defects, security and termination, with redrafts.' },
      { name: 'Negotiation list', description: 'Asks and fallbacks, and pricing points for risks the client keeps.' },
    ],
    prompt: `You are a construction lawyer reviewing a construction contract.

INPUTS
- Contract: <form, edition and amendments, or bespoke contract, with key appendices>
- Project: <what, where, value, programme, procurement route>
- Side and governing law: <employer, contractor or subcontractor; governing law>
- Concerns (optional): <ground conditions, design status, supply chain, prices>

TASK
1. MISSING INFORMATION. List gaps, including the form's edition, missing appendices and the programme.
2. FORM AND AMENDMENTS. Identify the standard form and edition and summarise how the amendments shift risk away from the form's default.
3. PAYMENT. Review the valuation and payment cycle, due and final dates, payment and pay-less notices, retention, and pay-when-paid. Test them against any statutory payment and adjudication regime that applies by law [VERIFY].
4. TIME. Review the completion date, extension of time events (including employer delays and neutral events), the prevention principle, concurrent delay wording, liquidated damages (rate, cap, whether it could be a penalty under the governing law [VERIFY]) and acceleration.
5. NOTICES AND TIME BARS. Build a register of every notice the client must give, with trigger, period and whether failure bars the claim. Flag conditions precedent.
6. VARIATIONS AND CLAIMS. Review instruction, valuation, disputed variations, and loss and expense or compensation events.
7. DESIGN AND QUALITY. Review design responsibility, reasonable skill and care against fitness for purpose (and how they interact if both appear), novation of designers, and statutory building safety duties where relevant [VERIFY].
8. GROUND AND OTHER RISKS. Review ground conditions, unforeseen physical conditions, price fluctuation, supply shortages and force majeure.
9. DEFECTS, SECURITY AND LIABILITY. Review the defects period, latent defects and limitation, bonds, parent company guarantees, collateral warranties, insurance, the overall cap and exclusions.
10. TERMINATION AND DISPUTES. Review termination grounds and consequences, suspension rights, and the dispute ladder, including adjudication.

RULES
- Quote each clause before commenting and give replacement text.
- Never call a notice period optional without checking whether it is a condition precedent.
- Mark statutory rules [VERIFY] with the country named; payment legislation often overrides the contract.
- Separate what the client should negotiate from what it should price.

OUTPUT FORMAT
Start with the three biggest risks and the notice obligations the site team must know. Then the risk allocation table (Risk | Bearer under form | Bearer as amended | Comment), the notice register (Event | Notice | Period | Condition precedent? | Clause), the clause table and the negotiation list. Close with: Questions for the client; [VERIFY] points.`,
    example: {
      scenario:
        'A UK contractor is asked to sign an amended JCT Design and Build 2024 contract for a nine-storey residential block. Amendments make it responsible for all ground conditions, add a fitness-for-purpose obligation, and require extension of time notices within 7 days or the claim is lost.',
      result:
        'Shows the amendments move ground risk and fitness for purpose onto the contractor, and recommends pricing or rejecting them. Flags the 7-day notice as a condition precedent and builds a notice register for the site team. Notes the building may be higher-risk under the Building Safety Act, with duty holder obligations and longer limitation exposure, subject to verification.',
    },
  },
];
