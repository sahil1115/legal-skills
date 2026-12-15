import type { Skill, SkillSource } from '../../../types/skill';

/**
 * US business formation, venture financing, trade secrets and sales tax.
 *
 * The common thread is that the expensive mistakes here are made early and
 * found late: a missed 83(b) election, an option pool that quietly dilutes
 * only the founders, an employee agreement without the whistleblower notice,
 * or years of uncollected sales tax that can no longer be recovered from
 * customers. Each prompt puts that trap first.
 */

const STATE_ENTITY: SkillSource = { citation: 'State corporation and LLC statutes (including the Delaware General Corporation Law and Delaware LLC Act)', authority: 'primary', jurisdiction: 'us', url: 'https://delcode.delaware.gov', note: 'Formation, governance, franchise tax and foreign qualification. Delaware amended the DGCL in 2025; read the current text.' };
const IRC_ENTITY: SkillSource = { citation: 'Internal Revenue Code: subchapter S, section 83 and section 1202 (qualified small business stock)', authority: 'primary', publisher: 'US Congress', jurisdiction: 'us', url: 'https://uscode.house.gov', note: 'S corporation eligibility, the 83(b) election and the QSBS exclusion, which was expanded for stock issued after 4 July 2025.' };
const FINCEN_BOI: SkillSource = { citation: 'FinCEN beneficial ownership information reporting rule (Corporate Transparency Act)', authority: 'regulator', publisher: 'Financial Crimes Enforcement Network', jurisdiction: 'us', url: 'https://www.fincen.gov', note: 'FinCEN has exempted domestic companies from reporting; foreign companies registered in a state may still report. Check the current rule.' };
const SEC_REG_D: SkillSource = { citation: 'Securities Act of 1933 and Regulation D', authority: 'primary', publisher: 'US Securities and Exchange Commission', jurisdiction: 'us', url: 'https://www.sec.gov', note: 'Private placement exemptions, accredited investors, bad actor rules and Form D.' };
const NVCA: SkillSource = { citation: 'NVCA model venture capital financing documents', authority: 'secondary', publisher: 'National Venture Capital Association', jurisdiction: 'us', url: 'https://nvca.org', note: 'Market-standard term sheet, charter, stock purchase, investors’ rights, voting and ROFR/co-sale forms. Updated in October 2025 and reportedly again in November 2026.' };

export const usBusinessSkills: Skill[] = [
  {
    id: 'us-entity-formation-selector',
    name: 'Entity Formation and Structure Selector',
    description: 'Chooses LLC, S corporation or C corporation and the state of formation, then lists every founder step.',
    jurisdiction: 'us',
    category: 'corporate',
    tags: ['assessment', 'corporate-transactions', 'corporate-governance', 'entity-formation', 'startups'],
    sources: [STATE_ENTITY, IRC_ENTITY, FINCEN_BOI],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-priced-equity-round-reviewer', 'us-safe-convertible-note-reviewer', 'us-delaware-corporate-approval-planner', 'global-shareholders-agreement-reviewer'],
    whatItDoes:
      'Takes a new business’s plans (owners, funding, exit and tax position) and recommends an entity type and state, with the reasons and the trade-offs. It tests S corporation eligibility, whether a C corporation is needed for venture money or the qualified small business stock exclusion, and what Delaware costs compared with the home state. It then produces the founder checklist that is usually done badly: stock issuance and vesting, the 83(b) election, IP assignment, foreign qualification, franchise tax and beneficial ownership reporting.',
    whenToUse:
      'When someone is starting a company, converting an LLC before a financing, bringing in co-founders, or cleaning up a company formed online without advice.',
    inputs: [
      { name: 'Business and owners', description: 'What the business does, where it operates, each owner, their residence and citizenship, and planned ownership.', required: true },
      { name: 'Funding and exit plan', description: 'Self-funded, loans, angels or venture capital; expected sale, dividends or long-term hold.', required: true },
      { name: 'Tax position', description: 'Expected early losses or profits, owners’ other income, and whether owners want losses passed through.' },
      { name: 'Existing entity', description: 'Anything already formed, issued or signed, including IP created before formation.' },
    ],
    outputs: [
      { name: 'Recommendation', description: 'Entity type and state, with reasons and what would change the answer.' },
      { name: 'Comparison table', description: 'LLC, S corporation and C corporation side by side on tax, investors, equity and cost.' },
      { name: 'Founder checklist', description: 'Dated steps from formation to first equity grants, including the 83(b) deadline.' },
      { name: 'Ongoing obligations', description: 'Annual reports, franchise tax, qualification and reporting by state.' },
    ],
    prompt: `You are a US startup and small business lawyer advising founders on entity choice.

INPUTS
- Business and owners: <activity, states of operation, each owner with residence, citizenship and intended percentage>
- Funding and exit plan: <self-funded, debt, angels, venture capital; sale, dividends or long-term hold>
- Tax position (optional): <expected losses or profits; owners' other income; wish to pass losses through>
- Existing entity (optional): <anything formed, issued or signed; IP created before formation>

TASK
1. MISSING FACTS. List what would change the answer, such as a non-US owner, an entity owner, or a plan to raise venture money.
2. TAX SCREEN. Compare pass-through (LLC, S corporation) and C corporation treatment on these facts. For an S corporation, test eligibility one item at a time: number and type of shareholders, nonresident alien owners, one class of stock, and the election deadline [VERIFY]. For a C corporation, test whether the qualified small business stock exclusion could apply: an original issuance, gross assets at issuance, an active business that is not an excluded field, and the holding period. Give the current dollar limits and percentages only as [VERIFY].
3. INVESTOR FIT. If venture investment is likely, say plainly that most venture funds invest only in C corporations, and explain the cost of converting later.
4. STATE. Compare Delaware with the home state: legal predictability, investor expectations, formation and annual cost, and the need to qualify as a foreign entity where the business operates. Warn that Delaware franchise tax calculated on authorized shares can produce a large bill, and that the alternative method usually lowers it [VERIFY]. Mention other states companies now consider only if the facts suggest it.
5. FOUNDER EQUITY. Lay out stock issuance at a low price, vesting with acceleration choices, and the 83(b) election. State that the 83(b) deadline is 30 days from the transfer and cannot be extended. Cover consideration for shares, including assignment of IP created before formation.
6. IP AND PEOPLE. List founder IP assignment, confidentiality and invention assignment agreements for everyone who builds the product, and contractor agreements with present-tense assignment wording.
7. REPORTING. State the current federal beneficial ownership position [VERIFY] and check whether any state where the company is formed or registered has its own ownership disclosure law [VERIFY].
8. CHECKLIST. Turn the plan into dated steps: formation, EIN, governing documents, board consent, stock issuance, 83(b) filing, bank account, registrations and first-year filings.

RULES
- Give a recommendation, not only a survey, and say what fact would reverse it.
- Every dollar threshold, percentage, fee and deadline other than the 30-day 83(b) rule is [VERIFY].
- Do not give personal tax advice to individual founders. Flag where each founder needs their own adviser, especially if interests diverge.
- Do not recommend an S corporation where any owner may be ineligible.

OUTPUT FORMAT
Start with the recommendation in two sentences. Then the comparison table (Factor | LLC | S corporation | C corporation), the state analysis, the founder equity plan, the checklist (Date | Step | Who | Done?) and the annual obligations. Close with: Questions for the founders; [VERIFY] points.`,
    example: {
      scenario:
        'Two founders in Texas, one a US citizen and one on an H-1B visa, are building software, plan to raise a seed round from venture funds within a year, and have already written code before forming anything.',
      result:
        'Recommends a Delaware C corporation qualified in Texas and explains why an LLC would need converting before the round. Notes that the qualified small business stock exclusion could apply, subject to verification. Sets out vesting with an 83(b) election due 30 days from issuance, adds an IP assignment covering the code already written, and flags a separate immigration check before the visa holder takes a role.',
    },
  },
  {
    id: 'us-priced-equity-round-reviewer',
    name: 'Venture Term Sheet and Financing Reviewer',
    description: 'Reviews a Series A or other priced round: valuation, option pool, preferences, control and the NVCA documents.',
    jurisdiction: 'us',
    category: 'corporate',
    tags: ['review', 'corporate-transactions', 'negotiation', 'startups', 'securities'],
    sources: [NVCA, STATE_ENTITY, SEC_REG_D, IRC_ENTITY],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-safe-convertible-note-reviewer', 'us-private-offering-exemption', 'us-entity-formation-selector', 'global-negotiation-issues-list'],
    whatItDoes:
      'Reads a Series A or later term sheet, or the full financing documents, and shows what the terms do to the company and to each class of holder. It builds a pro forma cap table that converts SAFEs and notes, shows the real pre-money price once the option pool increase is counted, and models what common holders receive at several exit values. It compares each economic and control term with market-standard positions, and lists the closing and securities filings.',
    whenToUse:
      'When a company receives a term sheet, when counsel circulates the long-form documents, or when an investor wants to check that its terms are standard before signing.',
    inputs: [
      { name: 'Term sheet or documents', description: 'The term sheet, or the charter, stock purchase, investors’ rights, voting and ROFR/co-sale agreements.', required: true },
      { name: 'Current cap table', description: 'Common, options and pool, SAFEs and notes with caps and discounts, and warrants.', required: true },
      { name: 'Side', description: 'Company, founders, lead investor or another investor, and its priorities.', required: true },
      { name: 'Context', description: 'Competing offers, runway, earlier rounds and any foreign or strategic investor.' },
    ],
    outputs: [
      { name: 'Pro forma cap table', description: 'Before and after, with SAFEs converted and the pool increase shown.' },
      { name: 'Exit waterfall', description: 'What each class receives at low, middle and high exit values.' },
      { name: 'Term-by-term review', description: 'Each term against market position, with the ask and the fallback.' },
      { name: 'Closing and filings list', description: 'Approvals, consents, Form D, state notices and post-closing tasks.' },
    ],
    prompt: `You are a US venture financing lawyer reviewing a priced equity round.

INPUTS
- Term sheet or documents: <paste>
- Current cap table: <common, options, pool, SAFEs and notes with caps and discounts, warrants>
- Side: <company, founders, lead investor or other investor; priorities>
- Context (optional): <competing offers, runway, prior rounds, foreign or strategic investor>

TASK
1. MISSING INFORMATION. List anything needed to build the cap table, such as SAFE type (pre-money or post-money) and whether the pool increase sits in the pre-money.
2. PRICE. Compute the price per share. Show the effective pre-money valuation once the option pool increase is counted, and who bears the dilution of the pool and of the SAFE conversion. Show the arithmetic.
3. CONVERSION. Convert each SAFE and note under its own terms, showing which of the cap price and the discount wins. Flag when SAFE holders own more than the founders expected.
4. ECONOMICS. Review liquidation preference (multiple, participating or not, seniority), dividends, anti-dilution (broad-based weighted average or full ratchet), redemption and pay-to-play. Build a waterfall at three exit values.
5. CONTROL. Review board composition and who appoints the independent director, protective provisions (whether they need the series to vote separately), drag-along conditions, information and inspection rights, and founder vesting resets.
6. TRANSFER AND FUTURE ROUNDS. Review ROFR and co-sale, pro rata rights and any major investor threshold, most-favored-nation clauses and the no-shop period.
7. MARKET COMPARISON. For each term, state whether it is market, investor-favorable or company-favorable, measured against the current NVCA forms [VERIFY version], and give the ask and a fallback for the client's side.
8. SECURITIES AND OTHER FILINGS. Identify the exemption, accredited investor checks, Form D timing and state notices [VERIFY], whether a foreign investor triggers a CFIUS question, and whether the round affects the qualified small business stock position.
9. CLOSING. List board and stockholder approvals, waivers of existing rights, a new 409A valuation before the next option grants, and post-closing tasks.

RULES
- Show every calculation. If a number cannot be computed from the inputs, say which input is missing.
- Separate what changes value (price, pool, preference) from what changes control; clients trade one for the other.
- Do not describe a term as market without saying what it is being compared with.
- Mark dates, dollar thresholds and filing deadlines [VERIFY].

OUTPUT FORMAT
Start with the three terms that matter most for this client and the effective pre-money valuation. Then the cap table (Holder | Before | After | %), the waterfall (Exit value | Preferred | Common | Per common share), the term table (Term | Says | Market? | Ask | Fallback) and the closing list. Close with: Questions for the client; [VERIFY] points.`,
    example: {
      scenario:
        'A startup gets a Series A term sheet at a $40 million pre-money valuation with the option pool raised to 15% inside the pre-money, a 1x participating preference and $3 million of post-money SAFEs still to convert.',
      result:
        'Shows an effective pre-money of about $34 million once the pool and SAFE conversion are counted. Builds a waterfall showing participation takes most of the common holders’ share in a $60 million sale. Recommends asking for non-participating preferred, or a cap on participation, before arguing about price, and lists Form D and the 409A refresh.',
    },
  },
  {
    id: 'us-trade-secret-protection-audit',
    name: 'Trade Secret Protection Audit',
    description: 'Audits whether a company’s secrets would survive a lawsuit: inventory, reasonable measures, agreements and exits.',
    jurisdiction: 'us',
    category: 'compliance',
    tags: ['assessment', 'programme-design', 'trade-secrets', 'intellectual-property', 'confidentiality'],
    sources: [
      { citation: 'Defend Trade Secrets Act of 2016', authority: 'primary', publisher: 'US Congress', jurisdiction: 'us', url: 'https://uscode.house.gov', note: 'Federal civil claim, reasonable measures requirement, ex parte seizure and the whistleblower immunity notice.' },
      { citation: 'State trade secret statutes (most based on the Uniform Trade Secrets Act) and state common law', authority: 'primary', jurisdiction: 'us', note: 'Definitions and remedies vary; New York relies on common law. Non-compete and non-solicit rules differ widely by state.' },
      { citation: 'Federal Trade Commission non-compete rule litigation and withdrawal', authority: 'secondary', publisher: 'Federal Trade Commission', jurisdiction: 'us', url: 'https://www.ftc.gov', note: 'The 2024 rule was set aside and the FTC abandoned its appeal in 2025. State law governs non-competes.' },
    ],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-non-compete-mapper', 'global-employment-contract-reviewer', 'global-ip-chain-of-title-audit', 'global-policy-drafter'],
    whatItDoes:
      'Tests whether the information a business relies on would qualify as a trade secret if it had to sue tomorrow. It builds an inventory of secrets, scores the reasonable measures protecting each, and checks employee and contractor agreements, including the whistleblower immunity notice whose absence limits remedies under the federal statute. It reviews onboarding and exit procedures, access and AI tool use, and produces a remediation plan ranked by the value of what is at risk.',
    whenToUse:
      'Before a key employee leaves for a competitor, before due diligence or a financing, after a suspected leak, when rolling out generative AI tools to staff, or when a company has never written down what its secrets are.',
    inputs: [
      { name: 'Business and valuable information', description: 'What gives the business its edge: formulas, code, data, pricing, customer information, processes.', required: true },
      { name: 'Current measures', description: 'Access controls, marking, policies, training, monitoring, device and AI tool rules.', required: true },
      { name: 'Agreements', description: 'Employee and contractor confidentiality, invention assignment and restrictive covenant agreements, with states of employment.', required: true },
      { name: 'Trigger', description: 'Departing employee, leak, deal or routine review.' },
    ],
    outputs: [
      { name: 'Trade secret register', description: 'Each secret, owner, location, value and who has access.' },
      { name: 'Reasonable measures scorecard', description: 'Each measure rated, with the gap a defendant would exploit.' },
      { name: 'Agreement review', description: 'Missing clauses, the whistleblower notice and state enforceability.' },
      { name: 'Remediation plan', description: 'Ranked fixes, plus onboarding and exit protocols.' },
    ],
    prompt: `You are a US trade secret lawyer auditing a company's protection program.

INPUTS
- Business and valuable information: <what gives the edge and where it lives>
- Current measures: <access controls, marking, policies, training, monitoring, device and AI tool rules>
- Agreements: <employee and contractor agreements; states where people work>
- Trigger (optional): <departing employee, leak, deal, routine review>

TASK
1. MISSING INFORMATION. List gaps, especially secrets nobody has identified and agreements not seen.
2. INVENTORY. Build a register of candidate trade secrets. For each, ask whether it is actually secret (not public, not reverse-engineerable, not in a patent filing) and whether it has value because it is secret. Remove items that are general skill and knowledge, and say why.
3. REASONABLE MEASURES. Score each secret's protection: need-to-know access, logging, marking (and the risk of marking everything, which courts discount), policies, training, departure procedures, vendor NDAs, and rules on pasting company information into public AI tools. For each weakness, say how a defendant would use it.
4. AGREEMENTS. Check confidentiality definitions, return and destruction duties, present-tense invention assignment, and whether state law limits assignment of inventions made on the employee's own time [VERIFY]. Check that agreements made or updated after the federal statute took effect carry the whistleblower immunity notice, and explain the loss of exemplary damages and fees without it. Check non-compete and non-solicit enforceability in each state [VERIFY].
5. PEOPLE PROCESSES. Draft an onboarding protocol that stops new hires bringing a former employer's information in, and an exit protocol: interview, device return, account shutdown, reminder letter and forensic review for high-risk departures.
6. INCIDENT READINESS. If a leak is suspected, list immediate steps: preserve logs and devices, avoid self-help that taints evidence, and assess injunction timing. Route to the injunction and litigation hold skills.
7. REMEDIATION. Rank fixes by value at risk and effort.

RULES
- A trade secret claim fails if the owner did not protect it. Be blunt about weaknesses.
- Do not recommend monitoring that breaches state privacy, labor or wiretap laws; flag where consent or notice is needed [VERIFY].
- Non-compete law changes often and differs by state. Never state that a covenant is enforceable without a [VERIFY] tag and the state named.
- Do not suggest reclaiming information through hacking or deception.

OUTPUT FORMAT
Start with the three biggest gaps. Then the register (Secret | Location | Access | Value | Qualifies?), the scorecard (Measure | Status | Gap | Fix), the agreement findings, the two protocols and the ranked plan. Close with: Questions for the client; [VERIFY] points.`,
    example: {
      scenario:
        'A food manufacturer’s head of R&D is leaving for a competitor. The recipes sit on a shared drive everyone can open, employee agreements date from 2014, and staff have been pasting formulations into a public AI tool.',
      result:
        'Finds the recipes probably still qualify but that open drive access and AI use are the first things a defendant would attack. Notes the 2014 agreements predate the federal whistleblower notice requirement but must still be checked. Gives an exit protocol for this week, an access lockdown and AI policy, and new agreements with the notice for current staff.',
    },
  },
  {
    id: 'us-sales-tax-nexus-tester',
    name: 'Sales Tax Nexus and Taxability Tester',
    description: 'Tests where a seller must collect US sales tax, whether its products are taxable, and how to fix past exposure.',
    jurisdiction: 'us',
    category: 'tax',
    tags: ['assessment', 'multi-state', 'state-law', 'sales-tax', 'remediation'],
    sources: [
      { citation: 'South Dakota v. Wayfair, Inc. (US Supreme Court, 2018)', authority: 'primary', publisher: 'Supreme Court of the United States', jurisdiction: 'us', url: 'https://www.supremecourt.gov', note: 'Allows states to require remote sellers to collect without physical presence.' },
      { citation: 'State sales and use tax statutes, economic nexus and marketplace facilitator laws', authority: 'primary', jurisdiction: 'us', note: 'Thresholds, measurement periods and taxability differ by state and change often; several states dropped the 200-transaction test in 2025 and 2026.' },
      { citation: 'Streamlined Sales and Use Tax Agreement and state revenue department guidance', authority: 'guidance', publisher: 'Streamlined Sales Tax Governing Board', jurisdiction: 'us', url: 'https://www.streamlinedsalestax.org', note: 'Uniform definitions, taxability matrices and voluntary disclosure programs in member states.' },
    ],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-state-residency-audit-defense', 'us-fifty-state-survey', 'us-penalty-abatement-request', 'us-irs-notice-triage'],
    whatItDoes:
      'Maps a seller’s sales, people and property by state and works out where it has to register and collect sales tax, under both economic nexus thresholds and physical presence such as remote staff or inventory in third-party warehouses. It sorts what the seller sells into taxable and exempt by state, including software and digital products, and removes sales already handled by marketplaces. Where the seller should have been collecting, it estimates past exposure and compares voluntary disclosure with registering now.',
    whenToUse:
      'When an online or software business grows past a few states, before a financing or sale where buyers will check sales tax, after hiring remote staff, after a state sends a nexus questionnaire, or when moving inventory into fulfillment centers.',
    inputs: [
      { name: 'Sales by state', description: 'Gross sales and number of transactions per state for the current and prior years, split by channel.', required: true },
      { name: 'Products and services', description: 'What is sold and how it is delivered: physical goods, SaaS, downloads, services, bundles.', required: true },
      { name: 'Presence', description: 'Offices, remote employees, contractors, inventory and warehouse locations by state.', required: true },
      { name: 'Current registrations and history', description: 'States where already registered, when collection began, and any notices received.' },
    ],
    outputs: [
      { name: 'Nexus map', description: 'Each state: economic and physical nexus, the date it began, and status.' },
      { name: 'Taxability matrix', description: 'Each product type by state: taxable, exempt or partly taxable.' },
      { name: 'Exposure estimate', description: 'Uncollected tax, interest and penalties for each state with past nexus.' },
      { name: 'Remediation plan', description: 'Register, voluntary disclosure or no action, by state, in order.' },
    ],
    prompt: `You are a US state and local tax adviser testing sales tax nexus and taxability.

INPUTS
- Sales by state: <gross sales and transaction count per state, current and prior years, by channel (direct, marketplace)>
- Products and services: <what is sold and how delivered: goods, SaaS, downloads, services, bundles>
- Presence: <offices, remote employees, contractors, inventory and warehouses by state>
- Current registrations and history (optional): <where registered, since when, notices received>

TASK
1. MISSING INFORMATION. List gaps. The most common are marketplace sales mixed into totals and inventory held by a fulfillment service.
2. PHYSICAL PRESENCE. For each state, list presence that creates nexus regardless of sales: employees (including one remote employee), inventory, property, and agents. Give the date it began.
3. ECONOMIC NEXUS. For each state, apply its threshold and measurement period [VERIFY each]: dollar amount, any transaction-count test, which sales count (gross, retail or taxable; with or without marketplace sales), and the calendar or rolling period. Note states that have dropped the transaction test [VERIFY]. Give the date nexus began.
4. MARKETPLACES. Remove sales where a marketplace facilitator collects, but say whether those sales still count towards the threshold in that state [VERIFY].
5. TAXABILITY. Build a matrix of product type by state for every state with nexus. Software as a service, digital goods and bundles are the usual errors. Mark each cell [VERIFY] unless the user supplies a source.
6. LOCAL TAX. Flag states with locally administered sales tax or special sourcing rules that need a separate registration [VERIFY].
7. EXPOSURE. For states where nexus began before collection, estimate tax at the combined rate, interest and penalties. Note that tax not collected from customers usually cannot be recovered from them later, and that exemption certificates should be gathered now.
8. REMEDIATION. For each state choose: register going forward, voluntary disclosure (limited look-back, penalty relief, must come forward before contact), or no action needed. Give the order of filing, since contact from a state usually ends eligibility for a disclosure agreement.

RULES
- Every threshold, rate, look-back period and taxability conclusion is [VERIFY] with the state revenue department named.
- Never advise waiting to see whether a state notices. State the risk of continued non-collection plainly.
- Keep sales tax separate from income and franchise tax nexus, which use different tests. Flag them only.
- Show the arithmetic for every exposure figure.

OUTPUT FORMAT
Start with the states where action is needed now and the estimated total exposure. Then the nexus map (State | Physical? | Economic? | Since | Registered? | Action), the taxability matrix, the exposure table (State | Period | Tax | Interest | Penalty) and the plan. Close with: Questions for the client; [VERIFY] points.`,
    example: {
      scenario:
        'A SaaS company in Colorado sells to customers in all 50 states, has $4 million of revenue, remote engineers in Texas and Washington, has never collected sales tax anywhere and is about to be acquired.',
      result:
        'Finds physical nexus in Texas and Washington from the start of each person’s employment and economic nexus in several more states. Flags SaaS as taxable in some of them and exempt in others, pending verification. Estimates exposure by state and recommends voluntary disclosure in the largest states before closing, plus a buyer-facing summary for the purchase agreement.',
    },
  },
];
