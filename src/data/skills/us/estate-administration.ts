import type { Skill, SkillSource } from '../../../types/skill';

/**
 * US estate and trust administration — probate, trustee work, fiduciary
 * accounting, contests, and changing irrevocable trusts.
 *
 * The recurring risk in this pack is personal liability: an executor or
 * trustee who pays the wrong person first, or distributes before tax is
 * settled, can owe the difference. Prompts put deadlines and the order of
 * payment ahead of everything else.
 */

const STATE_PROBATE: SkillSource = { citation: 'State probate codes and court rules (many based on the Uniform Probate Code)', authority: 'primary', jurisdiction: 'us', note: 'Appointment, notice, creditor claims, inventory, accounting and closing. Deadlines differ by state and sometimes by county.' };
const STATE_TRUST: SkillSource = { citation: 'State trust codes (many based on the Uniform Trust Code)', authority: 'primary', jurisdiction: 'us', note: 'Trustee duties, notice to beneficiaries, reports, modification and termination.' };
const ULC: SkillSource = { citation: 'Uniform Law Commission acts and enactment records', authority: 'secondary', publisher: 'Uniform Law Commission', jurisdiction: 'us', url: 'https://www.uniformlaws.org', note: 'Use to check whether and when a state enacted a uniform act, then read the state text.' };
const IRS_FIDUCIARY: SkillSource = { citation: 'IRS Form 1041, Form 706 and Form 56 instructions; IRS Publication 559', authority: 'regulator', publisher: 'Internal Revenue Service', jurisdiction: 'us', url: 'https://www.irs.gov', note: 'Returns, notices and elections for estates and trusts. Use the version for the tax year concerned.' };
const FED_PRIORITY: SkillSource = { citation: 'Federal Priority Act (31 U.S.C. chapter 37)', authority: 'primary', publisher: 'US Congress', jurisdiction: 'us', url: 'https://uscode.house.gov', note: 'Gives federal claims priority in an insolvent estate and can make a representative personally liable for paying others first.' };

export const usEstateAdministrationSkills: Skill[] = [
  {
    id: 'us-probate-administration-planner',
    name: 'Probate Administration Planner',
    description: 'Plans a US probate from first filing to closing: route, deadlines, creditor claims, taxes and distribution.',
    jurisdiction: 'us',
    category: 'estates',
    tags: ['assessment', 'estate-planning', 'probate', 'executor', 'fiduciary-duties'],
    sources: [STATE_PROBATE, IRS_FIDUCIARY, FED_PRIORITY],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-executor-checklist', 'us-fiduciary-accounting-builder', 'us-portability-form-706-planner', 'us-will-trust-contest-assessor'],
    whatItDoes:
      'Turns a death and a pile of papers into an administration plan. It works out which assets need probate and whether a small-estate or simplified route is open, then maps the case in the state of domicile and any ancillary case elsewhere. It produces a dated task list covering appointment, notices, inventory, creditor claims, tax returns and elections, distribution and closing, and flags the points where an executor can become personally liable, above all paying debts or heirs in the wrong order.',
    whenToUse:
      'At the first meeting with a nominated executor or family member, when someone has died without a will, when an administration has stalled, or when a solvent-looking estate turns out to have debts.',
    inputs: [
      { name: 'Decedent', description: 'Date and place of death, domicile, marital status and family tree.', required: true },
      { name: 'Will or trust', description: 'Will, codicils and trusts, where the originals are, or that none was found.', required: true },
      { name: 'Assets', description: 'Each asset, value, title, beneficiary designation and state.', required: true },
      { name: 'Debts and claims', description: 'Mortgages, medical bills, taxes, Medicaid, lawsuits and funeral costs.' },
      { name: 'Status and concerns', description: 'Steps already taken, disputes, minors, missing heirs and urgent property issues.' },
    ],
    outputs: [
      { name: 'Probate or not', description: 'Which assets need probate and the simplest route available.' },
      { name: 'Dated timeline', description: 'Every filing, notice and tax deadline as a date.' },
      { name: 'Creditor plan', description: 'Notice, review of claims and order of payment.' },
      { name: 'Tax list', description: 'Returns and elections, with who prepares each.' },
      { name: 'Distribution and closing plan', description: 'When it is safe to distribute, with receipts and releases.' },
    ],
    prompt: `You are a US probate attorney planning an estate administration.

INPUTS
- Decedent: <date and place of death, domicile, marital status, family tree>
- Will or trust: <will, codicils, trusts, location of originals, or "none found">
- Assets: <asset, value, title, beneficiary designation, state>
- Debts and claims (optional): <mortgages, medical, taxes, Medicaid, lawsuits, funeral>
- Status and concerns (optional): <steps taken, disputes, minors, missing heirs, urgent issues>

TASK
1. MISSING INFORMATION. List gaps and where to find each item. Domicile and asset title come first.
2. URGENT STEPS. Secure property, keep insurance in force, find the original will and note any duty to lodge it with the court, stop misuse of accounts or an expired power of attorney, and protect a business or perishable asset.
3. WHAT NEEDS PROBATE? Sort assets into probate and non-probate. Test the small-estate affidavit, summary administration and other simplified routes against the state's limits [VERIFY].
4. WHO ACTS, AND WHERE? Identify who has priority to serve, bond, limits on nonresident representatives, supervised or unsupervised administration, and ancillary proceedings for real estate elsewhere.
5. HEIRS. If there is no will, set out the intestate shares for the family tree [VERIFY]. If there is a will, list interested persons who must get notice, including those who would inherit without it. Check spousal and family claims.
6. CREDITORS. Plan notice to known creditors and publication, the claims period, how to allow or reject claims, Medicaid recovery and the state order of payment. If the estate may be insolvent, say so first, stop distributions and explain the federal priority rule and personal liability.
7. TAXES. Final individual return, estate income tax return, estate tax return (federal or state) and portability, election to treat a revocable trust as part of the estate, notice of fiduciary relationship, and basis records. Give dates.
8. DISTRIBUTE AND CLOSE. When partial distributions are safe, the reserve to hold, accounting or waiver, receipts and releases, and the closing filing.

RULES
- Give dates, not periods, wherever the trigger date is known. Mark each state deadline [VERIFY].
- Never advise paying beneficiaries or low-priority debts while the estate's solvency is unknown.
- Whoever held the power of attorney has no authority after death. Say so if facts suggest it is being used.
- Do not decide a will contest. Flag it, preserve evidence and route it to contest analysis.
- The attorney usually represents the executor, not the heirs. Flag conflicts if one person is both.

OUTPUT FORMAT
Start with the recommended route, the next deadline as a date, and any personal liability warning. Then the asset table (Asset | Value | Probate? | Route), the timeline (Date | Step | Who | Source to check), the creditor plan, the tax list and the closing plan. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A woman living in Illinois dies with a will naming her son executor. She leaves a house in Illinois, a condo in Wisconsin, $60,000 of credit card debt and a large hospital bill, and the son wants to pay the family now.',
      result:
        'A plan with a main case in Illinois and an ancillary case in Wisconsin, an instruction to hold all distributions until claims are known, a dated creditor and tax timeline, and an explanation of how paying relatives early could make the son personally liable.',
    },
  },
  {
    id: 'us-trust-administration-roadmap',
    name: 'Trust Administration Roadmap',
    description: 'Guides a successor trustee after a death or incapacity: notices, subtrusts, investments, taxes and payouts.',
    jurisdiction: 'us',
    category: 'estates',
    tags: ['assessment', 'estate-planning', 'trusts', 'trustee', 'fiduciary-duties'],
    sources: [STATE_TRUST, { citation: 'State prudent investor and principal and income acts', authority: 'primary', jurisdiction: 'us', note: 'Diversification, impartiality and how receipts and expenses are allocated between income and principal.' }, IRS_FIDUCIARY, ULC],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-fiduciary-accounting-builder', 'us-portability-form-706-planner', 'us-trust-modification-decanting', 'us-revocable-living-trust-drafter'],
    whatItDoes:
      'Reads the trust instrument and gives a new or successor trustee a working plan. It confirms the trustee’s authority, extracts what the instrument actually requires, and sets out the notices, inventory, valuations, creditor steps and tax filings for the first year. It covers splitting into subtrusts, investment duties including concentrated holdings, how to decide and record discretionary distributions, and the trustee’s own conflicts. The output is a dated checklist, a set of draft letters, and decision records the trustee can keep.',
    whenToUse:
      'When the settlor of a living trust has died or lost capacity, when a trustee resigns and is replaced, when a family member is serving as trustee for the first time, or when beneficiaries are asking questions the trustee cannot answer.',
    inputs: [
      { name: 'Trust instrument', description: 'The trust and every amendment.', required: true },
      { name: 'Trigger and date', description: 'Death, incapacity, resignation or removal, with the date and proof.', required: true },
      { name: 'Trust property', description: 'Assets, values, title, basis and loans, including anything left outside the trust.', required: true },
      { name: 'Beneficiaries', description: 'Names, ages, locations, interests, needs and any conflict.', required: true },
      { name: 'Trustee', description: 'Who is serving, whether they are also a beneficiary, and their advisers.' },
    ],
    outputs: [
      { name: 'Instrument summary', description: 'Duties, powers and dates the trust sets, with clause references.' },
      { name: 'First-year checklist', description: 'Dated tasks from acceptance to first report.' },
      { name: 'Draft notices', description: 'Notice to beneficiaries, certification of trust and letters to institutions.' },
      { name: 'Subtrust and distribution plan', description: 'How to divide, fund and distribute, with records.' },
      { name: 'Risk register', description: 'Conflicts, concentrations and decisions that need consent or a court.' },
    ],
    prompt: `You are a US trust administration attorney advising a trustee.

INPUTS
- Trust instrument: <trust agreement and every amendment>
- Trigger and date: <death, incapacity, resignation or removal; date; proof held>
- Trust property: <assets, values, title, basis, loans; assets left outside the trust>
- Beneficiaries: <names, ages, locations, interests, needs, conflicts>
- Trustee (optional): <who serves; whether also a beneficiary; advisers>

TASK
1. MISSING INFORMATION. List gaps, including missing schedules, amendments or proof of incapacity.
2. AUTHORITY. Confirm who is trustee now and on what clause. Check the acceptance steps, co-trustee rules, bond and any power of another person to direct or remove the trustee.
3. WHAT THE TRUST SAYS. Summarize by clause: who receives what and when, mandatory against discretionary payments, standards, powers, limits, reports and governing law. Quote key words. Flag ambiguity and do not resolve it silently.
4. NOTICES. List those owed to beneficiaries, heirs, creditors, agencies and lenders, with the state time limits [VERIFY]. Explain any notice that starts a period to challenge the trust. Draft the main notice.
5. COLLECT AND VALUE. Inventory, date-of-death valuations, retitling, tax ID number, insurance, and bringing in assets left outside.
6. DEBTS AND TAXES. Final and trust income tax returns, estate tax and portability, election to treat the trust as part of the estate, election on timing of distributions after year end, and a reserve. Do not distribute everything before tax is settled.
7. DIVIDE AND INVEST. Plan the funding of subtrusts: formula, date and choice of assets, and tax result. Set an investment approach. For a concentrated position, record why it is kept or sold; a general permission to retain is not a decision.
8. DISTRIBUTIONS. Give a method for discretionary requests: what the standard allows, what information to ask for, other resources, equal treatment, and a short written record of reasons.
9. CONFLICTS. Identify every place where the trustee benefits personally (buying assets, paying themselves, voting their own distribution) and say whether disclosure, consent, an independent trustee or a court is needed.

RULES
- The instrument controls where the law lets it. Cite the clause for every duty you state.
- Tell the trustee they owe duties to all beneficiaries, including those they dislike and those not yet born.
- Do not advise a trustee who is also a beneficiary to use a broad power for themselves without legal review.
- Mark state time limits and default rules [VERIFY].

OUTPUT FORMAT
Start with the trustee's five most urgent tasks and dates. Then the instrument summary (Clause | What it requires | Action), the first-year checklist, the draft notices, the subtrust and distribution plan, and the risk register. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'An Arizona father’s living trust names his daughter successor trustee. She and two half-siblings share the trust, 70% of which is one stock, and she lives rent-free in the trust’s house.',
      result:
        'A dated first-year plan with the beneficiary notice, a written diversification decision for the stock, and a clear warning that living in the house rent-free is a conflict that needs a market lease, informed consent or court approval.',
    },
  },
  {
    id: 'us-fiduciary-accounting-builder',
    name: 'Fiduciary Accounting Builder',
    description: 'Builds a balanced executor or trustee accounting with principal, income, gains, fees and distributions.',
    jurisdiction: 'us',
    category: 'estates',
    tags: ['drafting', 'estate-planning', 'probate', 'trusts', 'fiduciary-accounting', 'fiduciary-duties'],
    sources: [STATE_PROBATE, STATE_TRUST, { citation: 'State principal and income acts (including the Uniform Fiduciary Income and Principal Act where enacted)', authority: 'primary', jurisdiction: 'us', note: 'Default allocation of receipts and expenses between income and principal, subject to the instrument.' }],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-probate-administration-planner', 'us-trust-administration-roadmap', 'us-will-trust-contest-assessor'],
    whatItDoes:
      'Converts bank and brokerage statements, closing papers and receipts into an accounting a beneficiary can follow and a court can accept. It uses the charge and discharge method, separates principal from income, shows gains and losses against carrying value, and proves that the totals agree with assets on hand. It lists every unexplained or unsupported entry instead of smoothing it over, and drafts the cover summary and the beneficiary release. It can also be used to examine an accounting received from someone else.',
    whenToUse:
      'When an executor or trustee must report to beneficiaries or a court, before a final distribution, on a change of trustee, or when a beneficiary has received an accounting and wants it checked.',
    inputs: [
      { name: 'Account type and period', description: 'Estate or trust, state and court, start and end dates, interim or final.', required: true },
      { name: 'Opening balance', description: 'Inventory or last accounting, with carrying values.', required: true },
      { name: 'Transactions', description: 'Statements, ledgers, sales, distributions, fees and expenses for the period.', required: true },
      { name: 'Instrument', description: 'Will or trust terms on income, principal, fees and distributions.' },
      { name: 'Assets on hand', description: 'Closing balances and values at the end date.', required: true },
    ],
    outputs: [
      { name: 'Summary account', description: 'Charges and credits on one page that must balance.' },
      { name: 'Schedules', description: 'Receipts, gains, losses, expenses, distributions and assets on hand.' },
      { name: 'Exceptions list', description: 'Missing proof, unusual payments and allocation questions.' },
      { name: 'Plain-language cover note', description: 'What happened in the period, for beneficiaries.' },
      { name: 'Receipt and release', description: 'A draft for beneficiaries to consider with their own advice.' },
    ],
    prompt: `You are a US fiduciary accountant working with estate counsel.

INPUTS
- Account type and period: <estate or trust, state and court, start and end dates, interim or final>
- Opening balance: <inventory or last accounting, with carrying values>
- Transactions: <statements, ledgers, sales, distributions, fees, expenses>
- Instrument (optional): <terms on income, principal, fees, distributions>
- Assets on hand: <closing balances and current values>

TASK
1. MISSING INFORMATION. List missing statements, gaps in dates and entries without a description. State whether the account can be completed or only drafted.
2. FORMAT. Identify the format the court or state expects and whether beneficiaries may waive a formal accounting [VERIFY]. If none is specified, use a standard charge and discharge account.
3. CLASSIFY every transaction: principal or income; receipt, gain, loss, expense, distribution or transfer between accounts. Apply the instrument first, then the state default. Show the reason for any entry that could go either way.
4. CHARGES. Opening balance, plus income receipts, other principal receipts, and gains on sales against carrying value.
5. CREDITS. Losses, administration expenses, debts and taxes paid, fiduciary and professional fees, distributions by beneficiary, and property on hand.
6. PROVE IT. Show total charges, total credits and the difference. If they do not match, report the difference and the likely causes. Never insert a balancing figure.
7. EXCEPTIONS. List payments to the fiduciary or relatives, cash withdrawals, loans, round-sum fees, late deposits, idle cash, unpaid rent by an occupant, and unequal interim distributions. For each, say what proof would answer it.
8. COVER NOTE AND RELEASE. Write a one-page explanation for beneficiaries and a draft receipt and release that states what is being released and suggests independent advice.

RULES
- Do the arithmetic step by step and recheck each schedule total against the summary. Say that the figures must be checked in a spreadsheet before filing.
- Do not guess the purpose of a payment. Put it in exceptions.
- Carrying value is not market value or tax basis. Label each.
- Never describe an accounting as approved or the fiduciary as discharged; only the beneficiaries or court can do that.

OUTPUT FORMAT
Start with: "Balances" or "Does not balance by $X", and the number of exceptions. Then the summary account, the schedules as tables (Date | Payee or source | Description | Principal | Income), the exceptions table (Entry | Issue | Proof needed), the cover note and the draft release. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'An executor in Pennsylvania must account for 14 months: opening inventory of $812,400, sale of a house, $38,000 in fees, three interim distributions and several cash withdrawals with no note.',
      result:
        'A summary account that does not balance by $4,600, traced to two undocumented withdrawals, full schedules showing the gain on the house against its carrying value, an exceptions list for the executor to answer, and a cover note ready to send once resolved.',
    },
  },
  {
    id: 'us-will-trust-contest-assessor',
    name: 'Will and Trust Contest Assessor',
    description: 'Assesses a challenge to a will or trust: standing, deadlines, grounds, evidence and what winning is worth.',
    jurisdiction: 'us',
    category: 'estates',
    tags: ['assessment', 'estate-planning', 'disputes', 'probate', 'undue-influence', 'testamentary-capacity'],
    sources: [STATE_PROBATE, STATE_TRUST, { citation: 'State case law on capacity, undue influence, fraud and no-contest clauses', authority: 'primary', jurisdiction: 'us', note: 'Burdens of proof and presumptions are set largely by state courts. Find current authority for the state.' }],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-capacity-undue-influence-file', 'us-probate-administration-planner', 'global-early-case-assessment', 'us-litigation-hold-builder'],
    whatItDoes:
      'Gives either side an early, honest view of a will or trust dispute. It checks whether the person can sue and by when, then what they would actually receive if the document falls, because an earlier will may leave them no better off. It tests each ground against the facts: defective execution, lack of capacity, undue influence, fraud, forgery and revocation. It weighs a no-contest clause, plans the evidence that disappears fastest, and sets out settlement value alongside the cost of going to trial.',
    whenToUse:
      'When a family member has been cut out or cut down, when a late change favors a caregiver or one child, when an executor or trustee receives a threat to contest, or before filing or opposing a petition.',
    inputs: [
      { name: 'Client and relationship', description: 'Who the client is, which side, and relationship to the decedent.', required: true },
      { name: 'Documents', description: 'The contested will or trust, earlier versions and any no-contest clause.', required: true },
      { name: 'Timeline', description: 'Signing date, death, notice received, filings and health events, with dates.', required: true },
      { name: 'Facts on signing', description: 'Who arranged it, who was present, the drafter, medical state and medication.', required: true },
      { name: 'State and court', description: 'Where probate or trust proceedings are or will be.', required: true },
      { name: 'Estate value', description: 'Approximate size and what each side receives under each version.' },
    ],
    outputs: [
      { name: 'Deadline and standing check', description: 'Last date to act and whether the client can bring it.' },
      { name: 'What winning means', description: 'The client’s share under each earlier document or intestacy.' },
      { name: 'Grounds analysis', description: 'Each ground rated with facts for, against and missing.' },
      { name: 'Evidence plan', description: 'Records, witnesses and devices to secure, in order of urgency.' },
      { name: 'Strategy', description: 'No-contest risk, settlement range, cost and next steps.' },
    ],
    prompt: `You are a US probate litigator assessing a will or trust contest.

INPUTS
- Client and relationship: <who, which side, relationship to the decedent>
- Documents: <contested instrument, earlier versions, no-contest clause>
- Timeline: <signing, death, notice, filings, health events; dates>
- Facts on signing: <who arranged it, who was present, drafter, medical state, medication>
- State and court: <where proceedings are or will be>
- Estate value (optional): <size; what each side gets under each version>

TASK
1. MISSING INFORMATION. List gaps. Ask first for the date of any notice, since it may have started a short period.
2. DEADLINE. Identify the contest period for this instrument and state, and what starts it. Give a calendar date marked [VERIFY] and a safe earlier date to work to.
3. STANDING AND STAKES. Work out what the client receives if the document stands, if the previous one revives, and if there is intestacy. If winning leaves the client no better off, say so at once.
4. GROUNDS. For each, state the elements in words, who carries the burden, facts for, facts against, what is missing, and a rating of Strong, Arguable or Weak:
   - execution defects, and whether the state excuses harmless error;
   - lack of capacity at the time of signing, including lucid intervals and delusion;
   - undue influence, including any presumption from a confidential relationship plus involvement in procuring the document;
   - fraud, forgery, revocation, mistake and later amendment.
5. NO-CONTEST CLAUSE. Quote it. Say who loses what, and whether the state enforces it if there was probable cause [VERIFY]. Consider whether the client should refuse a distribution, since accepting one may bar a contest.
6. OTHER CLAIMS. Consider spousal share, omitted heir, breach of fiduciary duty, recovery of lifetime transfers and misuse of a power of attorney. These are sometimes stronger than the contest.
7. EVIDENCE. Rank by how quickly it will vanish: phones and messages, caregiver and visitor records, medical records, the drafter's file, bank records, handwriting samples and witnesses. Note the privilege exception often available in disputes between people claiming through the decedent, and limits on testimony about the decedent's statements [VERIFY].
8. STRATEGY. Interim relief to freeze assets or suspend a fiduciary, mediation, likely cost, timing and a settlement range with reasoning.

RULES
- Unfairness is not a ground. Say so plainly when that is all the facts show.
- Test the strongest version of the other side's case before rating anything Strong.
- Do not cite cases from memory. Describe the rule and mark [VERIFY].
- Preserve evidence lawfully. Never suggest accessing the decedent's accounts or devices without authority.

OUTPUT FORMAT
Start with the last safe date to act, what winning is worth to the client and an overall view. Then the stakes table (Scenario | Client receives), the grounds table (Ground | Burden | For | Against | Missing | Rating), the no-contest analysis, the evidence plan and the strategy. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'An 87-year-old in Michigan with dementia changed his will five months before death, leaving the house to a live-in caregiver who drove him to a new lawyer. His daughter received notice three weeks ago.',
      result:
        'A safe date to act, a finding that the earlier will would give the daughter half the estate, a strong undue influence rating based on the caregiver’s role with the facts against it, an urgent list for medical records and the new lawyer’s file, and a mediation range.',
    },
  },
  {
    id: 'us-trust-modification-decanting',
    name: 'Trust Modification and Decanting Planner',
    description: 'Finds the safest way to change an irrevocable trust: consent, court, decanting or protector, with tax checks.',
    jurisdiction: 'us',
    category: 'estates',
    tags: ['assessment', 'estate-planning', 'trusts', 'decanting', 'trustee', 'gst-tax'],
    sources: [STATE_TRUST, { citation: 'State decanting statutes (some based on the Uniform Trust Decanting Act)', authority: 'primary', jurisdiction: 'us', note: 'Allow some trustees to move assets to a new trust with different terms. Limits depend on the trustee’s discretion.' }, { citation: 'Treasury regulations on modification of trusts exempt from generation-skipping transfer tax', authority: 'primary', publisher: 'US Department of the Treasury', jurisdiction: 'us', url: 'https://www.ecfr.gov', note: 'Safe harbors for changes to older exempt trusts. The wrong change can cost the exemption.' }, ULC],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-trust-administration-roadmap', 'us-irrevocable-trust-selector', 'us-special-needs-trust-planner'],
    whatItDoes:
      'Takes a problem with an irrevocable trust, such as outdated terms, a bad trustee structure, a drafting error or a beneficiary who now has a disability, and finds the least risky way to fix it. It checks tools inside the instrument first, then nonjudicial settlement, modification by consent, decanting and court proceedings, and compares who must agree, who must be told and what cannot be changed. Each route gets a tax check for gift, estate, income and generation-skipping tax before any wording is drafted.',
    whenToUse:
      'When a trust no longer fits the family or the tax law, when a trustee wants more modern administrative terms, when the trust should move to another state, or when a mistake has been found after signing.',
    inputs: [
      { name: 'Trust instrument', description: 'Trust and amendments, with governing law and place of administration.', required: true },
      { name: 'Problem and desired change', description: 'What is wrong and what the new terms should achieve.', required: true },
      { name: 'People', description: 'Settlor alive or dead, trustees, beneficiaries, ages, anyone who objects or cannot consent.', required: true },
      { name: 'Tax history', description: 'Date the trust became irrevocable, GST status, grantor trust status and assets.' },
    ],
    outputs: [
      { name: 'Route comparison', description: 'Each available method with consents, notice, limits, time and cost.' },
      { name: 'Recommended route', description: 'The choice, with reasons and a fallback.' },
      { name: 'Tax check', description: 'Gift, estate, income and GST risks of the change.' },
      { name: 'Draft change', description: 'Replacement terms or agreement wording.' },
      { name: 'Notice and consent plan', description: 'Who must sign or be told, and who represents those who cannot.' },
    ],
    prompt: `You are a US trust attorney advising on changing an irrevocable trust.

CURRENT-LAW STATUS (as drafted 2026-12-12 — confirm each point before relying on it)
- The IRS Chief Counsel's office said in late 2023 that beneficiaries may make a taxable gift when they consent to adding a discretionary power to reimburse the settlor's income tax. It is not binding precedent, but it changed how consent is handled [VERIFY].
- Decanting is available in a majority of states, on different terms [VERIFY].

INPUTS
- Trust instrument: <trust and amendments; governing law; place of administration>
- Problem and desired change: <what is wrong; what the new terms should achieve>
- People: <settlor alive or dead; trustees; beneficiaries and ages; anyone who objects or cannot consent>
- Tax history (optional): <date irrevocable, GST status, grantor trust status, assets>

TASK
1. MISSING INFORMATION. List gaps. The date the trust became irrevocable and its GST status come first.
2. CLASSIFY THE CHANGE: administrative, trustee succession, investment, tax, distribution timing, or who benefits. The closer it is to who benefits, the harder and riskier it is.
3. LOOK INSIDE THE TRUST. Check trust protector powers, powers of appointment, power to amend, trustee removal, change of location, merger and division. Quote each clause. An internal tool is often the safest.
4. COMPARE OTHER ROUTES: nonjudicial settlement agreement; modification by consent with or without the settlor; decanting; court modification for unanticipated circumstances; reformation for mistake; and termination of an uneconomic trust. For each: available here? who consents, who gets notice, what cannot be changed, effect of a material purpose or spendthrift clause [VERIFY], time and cost.
5. REPRESENTATION. Say how minors, unborn and unknown beneficiaries are represented, and where a conflict prevents a parent from representing a child.
6. TAX CHECK. For each realistic route: gift by a consenting beneficiary; settlor's estate inclusion; loss of GST-exempt status; change in grantor trust status; gain on exchange of interests; and effect on S corporation stock. Rate each Low, Medium or High.
7. RECOMMEND one route and a fallback. Draft the replacement terms, recitals stating the reason for the change, and the notice.

RULES
- A trustee who decants to help themselves has a conflict. Identify it and say how to deal with it.
- Never remove a beneficiary's fixed or vested right by decanting without express authority.
- Do not recommend a change to an older exempt trust without a written GST analysis.
- If consent might be a gift, say so before anyone signs.
- Mark state rules [VERIFY].

OUTPUT FORMAT
Start with the recommended route in two sentences and the largest risk. Then the route table (Route | Available? | Consent | Notice | Limits | Tax risk | Time), the tax check, the draft change and the notice and consent plan. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A 1982 trust in Pennsylvania pays all principal to a grandson at 35. He is 33, receives Medicaid-funded care after an injury, and the bank trustee has full discretion over principal until then.',
      result:
        'Identifies a narrow window before the fixed payout, compares decanting to a supplemental needs trust with court modification, warns about GST-exempt status because the trust predates the tax, and recommends a court route with a drafted replacement article and notice list.',
    },
  },
];
