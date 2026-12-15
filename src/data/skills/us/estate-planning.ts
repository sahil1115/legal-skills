import type { Skill, SkillSource } from '../../../types/skill';

/**
 * US estate planning — wills, trusts, incapacity documents and transfer tax.
 *
 * Two facts shape every prompt here. Succession, trust and incapacity law is
 * state law, so nothing is drafted until the governing state is fixed. And the
 * federal exemption is now so high that, for most families, income tax basis,
 * state estate tax and beneficiary designations matter more than the federal
 * estate tax, which is where generic planning advice goes wrong.
 *
 * Administration, accounting and disputes are in `estate-administration.ts`.
 */

const STATE_PROBATE: SkillSource = { citation: 'State probate, wills and intestacy codes (many based on the Uniform Probate Code)', authority: 'primary', jurisdiction: 'us', note: 'Execution formalities, spousal rights, omitted heirs, antilapse and intestacy differ by state. The enacted state text controls, not the uniform act.' };
const STATE_TRUST: SkillSource = { citation: 'State trust codes (many based on the Uniform Trust Code)', authority: 'primary', jurisdiction: 'us', note: 'Creation, revocability, trustee duties, notice and modification. Several large states have their own codes.' };
const ULC: SkillSource = { citation: 'Uniform Law Commission acts and enactment records', authority: 'secondary', publisher: 'Uniform Law Commission', jurisdiction: 'us', url: 'https://www.uniformlaws.org', note: 'Use to check whether and when a state enacted a uniform act. States often change the text on enactment.' };
const IRC_TRANSFER: SkillSource = { citation: 'Internal Revenue Code, Subtitle B (estate, gift and generation-skipping transfer taxes)', authority: 'primary', publisher: 'US Congress', jurisdiction: 'us', url: 'https://uscode.house.gov', note: 'Gross estate, deductions, gifts, the generation-skipping transfer tax and the basic exclusion amount.' };
const PL_119_21: SkillSource = { citation: 'Public Law 119-21 (2025 budget reconciliation act)', authority: 'primary', publisher: 'US Congress', jurisdiction: 'us', url: 'https://www.congress.gov', note: 'Set the basic exclusion amount at $15 million for 2026, indexed afterwards, and removed the scheduled reduction. Checked 2026-12-12.' };
const REV_PROC_INFLATION: SkillSource = { citation: 'IRS annual inflation-adjustment revenue procedures (Rev. Proc. 2025-32 for 2026; Rev. Proc. 2026-35 for 2027)', authority: 'regulator', publisher: 'Internal Revenue Service', jurisdiction: 'us', url: 'https://www.irs.gov', note: 'Exclusion amounts for each year. The 2027 figures used here were taken from professional summaries and should be read against the revenue procedure itself.' };
const IRS_706: SkillSource = { citation: 'IRS Form 706 and Form 709 instructions', authority: 'regulator', publisher: 'Internal Revenue Service', jurisdiction: 'us', url: 'https://www.irs.gov', note: 'Filing thresholds, due dates, extensions and elections. Use the instructions for the year of death or gift.' };

export const usEstatePlanningSkills: Skill[] = [
  {
    id: 'us-will-drafter',
    name: 'US Will Drafter',
    description: 'Drafts a state-specific will with execution steps, guardian clauses and checks on who can challenge it.',
    jurisdiction: 'us',
    category: 'estates',
    tags: ['drafting', 'estate-planning', 'wills', 'guardianship', 'execution-formalities'],
    sources: [STATE_PROBATE, ULC],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-estate-planning-intake', 'us-revocable-living-trust-drafter', 'us-estate-plan-reviewer', 'global-capacity-undue-influence-file'],
    whatItDoes:
      'Drafts a last will and testament for a named US state from the client’s facts, starting with a check on what the will can actually control. It separates probate property from assets that pass by title, trust or beneficiary designation, tests the plan against spousal elective share, community property, omitted-child and other mandatory rules, and then drafts the clauses: personal property, specific gifts, residue with full contingencies, guardians, trusts for minors, executor powers and tax payment. It finishes with an execution script for that state and a list of points the supervising attorney must confirm.',
    whenToUse:
      'When a client needs a new will or a replacement for an old one, as a simple stand-alone will, a will with trusts for minor children, or a pour-over will that accompanies a living trust.',
    inputs: [
      { name: 'State and residence', description: 'State of domicile, any recent or planned move, and states where the client owns real estate.', required: true },
      { name: 'Family', description: 'Spouse or partner, all children including from other relationships, stepchildren, deceased children and anyone left out.', required: true },
      { name: 'Assets and title', description: 'Main assets, approximate values, how each is owned, and any beneficiary designation.', required: true },
      { name: 'Wishes', description: 'Who gets what, guardians, executors, ages for outright gifts, charities and funeral wishes.', required: true },
      { name: 'Existing documents', description: 'Earlier wills, trusts, marital agreements and divorce judgments.' },
    ],
    outputs: [
      { name: 'Probate property check', description: 'What the will controls and what passes outside it, with conflicts flagged.' },
      { name: 'Restrictions check', description: 'Spousal, child and community property rules that could defeat the plan.' },
      { name: 'Draft will', description: 'A complete will with numbered articles and contingent gifts.' },
      { name: 'Execution script', description: 'Signing ceremony steps, witnesses, notary and self-proving affidavit.' },
      { name: 'Attorney checklist', description: 'Choices made, missing facts and points to verify in state law.' },
    ],
    prompt: `You are a US estate planning attorney drafting a will for another attorney to review.

CURRENT-LAW STATUS (as drafted 2026-12-12 — confirm each point before relying on it)
- Will formalities are state law. Most states require two witnesses; some also accept a notarized or a handwritten (holographic) will; Louisiana has its own civil law rules [VERIFY].
- A growing minority of states permit electronic wills. New York has enacted an electronic wills law that is reported not to take effect until December 2027 [VERIFY].

INPUTS
- State and residence: <state of domicile, recent or planned moves, states where real estate is owned>
- Family: <spouse or partner, every child including from other relationships, stepchildren, deceased children, anyone deliberately left out>
- Assets and title: <main assets, values, how each is owned, beneficiary designations>
- Wishes: <who receives what, guardians, executors, ages for outright gifts, charities, funeral wishes>
- Existing documents (optional): <earlier wills, trusts, marital agreements, divorce judgments>

TASK
1. MISSING INFORMATION. List facts needed before drafting. If the state of domicile is missing or disputed, stop and ask; do not draft a generic will.
2. WHAT THE WILL CONTROLS. Sort every asset into: passes under the will; passes by survivorship title; passes by beneficiary or transfer-on-death designation; held in trust. Flag any wish that the will cannot carry out because the asset passes another way.
3. RESTRICTIONS. Test the plan against: the surviving spouse's elective share or community property interest; homestead and family allowances; rights of omitted spouses and children; Louisiana forced heirship if relevant; any contract or divorce judgment limiting the plan; and the effect of divorce on gifts to a former spouse [VERIFY each for the state].
4. DRAFT THE WILL. Include: identification and revocation of prior wills; family declaration naming every child, including any who take nothing; tangible personal property and, where the state allows it, a separate written list; specific gifts, stating what happens if the asset is gone or mortgaged; residue with at least two levels of contingent takers and an ultimate taker; survivorship period; trusts for minors or young adults with trustee, distribution standard and end age; guardian and successor guardian; executor and successors, with bond waiver and powers; who bears taxes and debts; disinheritance and no-contest clauses if requested, with a note on enforceability.
5. POUR-OVER OPTION. If a living trust exists, replace the residue with a gift to its trustee and include a fallback if the trust fails.
6. EXECUTION SCRIPT. Steps for the signing: who may witness, who must be present at the same time, what the testator says and signs, the notary's role and the self-proving affidavit. State that a beneficiary should not be a witness. Note how the original will be stored.
7. FOLLOW-UP. List designations and titles that must change for the plan to work.

RULES
- Never present the draft as ready to sign. A licensed attorney in the state must review it.
- Do not cite a section number or quote an affidavit form from memory; mark [VERIFY] and name the code to check.
- Every gift must answer "what if this person dies first?" and "what if this asset is gone?".
- If the facts suggest pressure from a beneficiary, doubtful capacity or an unexplained disinheritance, say so first and recommend a capacity and undue influence file note.
- Do not give tax conclusions. Flag possible state or federal estate tax for separate analysis.

OUTPUT FORMAT
Start with "Can this will carry out the plan?" answered in two or three sentences. Then: the asset table (Asset | How it passes | Controlled by will? | Action), the restrictions check, the full draft will with numbered articles and [BRACKETED] blanks, the execution script, and the follow-up list. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A remarried Georgia parent of two wants everything to go to the children, but the house is held with the new spouse with right of survivorship and an old life insurance policy still names a former spouse.',
      result:
        'Explains that the house and the policy pass outside the will, so the wish fails as things stand, drafts a will with a trust for the children until 25 and a named guardian, flags the spouse’s year’s support claim to verify, and lists the title and beneficiary changes needed.',
    },
  },
  {
    id: 'us-revocable-living-trust-drafter',
    name: 'Revocable Living Trust Drafter',
    description: 'Drafts a revocable living trust with incapacity terms, a pour-over will clause and a funding schedule.',
    jurisdiction: 'us',
    category: 'estates',
    tags: ['drafting', 'estate-planning', 'trusts', 'trust-funding', 'probate'],
    sources: [STATE_TRUST, STATE_PROBATE, ULC, { citation: 'Garn-St Germain Depository Institutions Act (due-on-sale exceptions)', authority: 'primary', publisher: 'US Congress', jurisdiction: 'us', url: 'https://uscode.house.gov', note: 'Limits a lender’s power to call a home loan on certain transfers into a borrower’s living trust. Conditions apply.' }],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-will-drafter', 'us-estate-plan-reviewer', 'us-trust-administration-roadmap', 'us-durable-power-of-attorney-drafter'],
    whatItDoes:
      'Decides first whether a living trust is worth its cost for this client, then drafts it. The trust covers lifetime use, a workable definition of incapacity, successor trustees, distribution on death with contingencies and continuing trusts, trustee powers, and special terms for business interests and retirement accounts. Because an unfunded trust does nothing, it also produces an asset-by-asset funding schedule that says how each asset is retitled, what consent or notice is needed, and which assets should stay out of the trust.',
    whenToUse:
      'When a client wants to avoid probate, owns real estate in more than one state, wants private administration, or needs a smooth handover if they lose capacity. Also when an existing trust was signed but never funded.',
    inputs: [
      { name: 'State and client', description: 'State of domicile, marital status, and whether the trust is for one person or a couple.', required: true },
      { name: 'Assets and title', description: 'Each asset, value, state, current title, loan and beneficiary designation.', required: true },
      { name: 'Distribution plan', description: 'Who benefits during life, on the first death and on the second death, with ages and conditions.', required: true },
      { name: 'Trustees', description: 'Initial and successor trustees, and who decides incapacity.', required: true },
      { name: 'Special assets', description: 'Business interests, S corporation stock, retirement accounts, firearms, digital assets or property abroad.' },
    ],
    outputs: [
      { name: 'Suitability view', description: 'Whether a living trust is worth it here, and what it will not do.' },
      { name: 'Draft trust', description: 'A complete trust agreement with numbered articles.' },
      { name: 'Pour-over clause', description: 'Will language that sends leftover assets to the trust.' },
      { name: 'Funding schedule', description: 'How to retitle each asset, who must consent, and what to leave out.' },
      { name: 'Signing and follow-up list', description: 'Execution, certification of trust and annual upkeep.' },
    ],
    prompt: `You are a US estate planning attorney drafting a revocable living trust for another attorney to review.

CURRENT-LAW STATUS (as drafted 2026-12-12 — confirm each point before relying on it)
- FinCEN's rule on reporting certain unfinanced home transfers to trusts and companies was set aside by a federal court in March 2026 and the government appealed. Check its status and exceptions before recording a deed to a trust [VERIFY].
- Since August 2026, US-formed companies and US persons are outside federal beneficial ownership reporting; companies formed abroad may still report [VERIFY].

INPUTS
- State and client: <state of domicile, marital status, one person or a couple>
- Assets and title: <asset, value, state where located, current title, loans, beneficiary designations>
- Distribution plan: <who benefits during life, on the first death, on the second death; ages and conditions>
- Trustees: <initial and successor trustees; who should decide incapacity>
- Special assets (optional): <business interests, S corporation stock, retirement accounts, firearms, digital assets, foreign property>

TASK
1. MISSING INFORMATION. List what is needed before drafting. Stop if the state, marital status or distribution plan is missing.
2. IS A TRUST WORTH IT? Compare with a will plus beneficiary designations for this client. Say plainly that a revocable trust does not by itself reduce estate tax, protect assets from the settlor's own creditors, or qualify anyone for Medicaid.
3. STRUCTURE. For a couple, choose between one joint trust and two separate trusts. Consider community property and how its character is preserved, children of earlier relationships, and creditor exposure. Say which fits and why.
4. DRAFT. Include: parties, trust name and property; right to amend and revoke, and who may use it after incapacity; lifetime distributions; definition of incapacity with a practical proof mechanism and a health information release; successor trustees and how a vacancy is filled; payment of debts, expenses and taxes; distribution on death with contingent takers; continuing trusts with a clear standard and protection from creditors; withdrawal ages or lifetime trusts; trustee powers, pay and reporting; a trust protector or other way to fix mistakes if wanted; governing law and change of trustee location.
5. SPECIAL ASSETS. Address S corporation eligibility after the settlor's death [VERIFY the grace period and elections], whether LLC or partnership agreements allow the transfer, and retirement accounts, which are normally named by beneficiary designation and never retitled during life.
6. FUNDING SCHEDULE. For every asset: the transfer document, the new title wording, who must consent or be told, and risks such as lender due-on-sale rights and the federal exception for a borrower's own trust, property tax reassessment, homestead exemption, title insurance and property insurance [VERIFY by state]. Identify assets to leave out.
7. POUR-OVER. Draft the pour-over residue clause for the companion will and explain that assets caught by it may still need probate.

RULES
- A trust that is signed but not funded avoids nothing. Put the funding schedule in the same deliverable, never as a footnote.
- Make the trustee's distribution standard deliberate. If a beneficiary will be sole trustee, explain the tax and creditor effect of a broad power and limit it.
- Do not cite state code sections from memory; mark [VERIFY].
- If a child or beneficiary has a disability or receives means-tested benefits, stop the outright gift and refer to special needs planning.
- The draft needs review by an attorney licensed in the state before signing.

OUTPUT FORMAT
Start with the suitability view in three sentences. Then the structure choice, the full draft trust with numbered articles and [BRACKETED] blanks, the pour-over clause, the funding table (Asset | Current title | New title or designation | Document | Consent or notice | Risk | Done?) and the follow-up list. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A retired couple in California own their home, a cabin in Nevada, two brokerage accounts, individual retirement accounts and a small LLC, and want to avoid probate in two states.',
      result:
        'Recommends one joint trust that keeps community property character, drafts it with incapacity terms and subtrusts for two children, and a funding table with deeds in both states, an LLC assignment needing member consent, and the retirement accounts left out with updated designations.',
    },
  },
  {
    id: 'us-estate-plan-reviewer',
    name: 'Estate Plan Review',
    description: 'Reviews existing wills, trusts and designations for gaps, conflicts, outdated tax clauses and failed funding.',
    jurisdiction: 'us',
    category: 'estates',
    tags: ['review', 'estate-planning', 'wills', 'trusts', 'beneficiary-designations', 'estate-tax'],
    sources: [STATE_PROBATE, STATE_TRUST, PL_119_21, REV_PROC_INFLATION],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-will-drafter', 'us-revocable-living-trust-drafter', 'us-estate-gift-tax-exposure', 'us-retirement-beneficiary-planner'],
    whatItDoes:
      'Reads an existing estate plan as a whole instead of one document at a time. It maps where each asset really goes on death, compares that with what the client wants, and finds the breaks: beneficiary designations that override the will, a trust that was never funded, gifts to former spouses or dead fiduciaries, and formula clauses written for a much lower federal exemption that could now put everything in one trust. Each problem is ranked by consequence and comes with replacement wording or the exact step that fixes it.',
    whenToUse:
      'After a marriage, divorce, birth, death, move between states or large change in wealth, when a new client brings in old documents, or when the plan predates the current federal exemption.',
    inputs: [
      { name: 'Estate documents', description: 'Will, codicils, trusts and amendments, powers of attorney and health care documents.', required: true },
      { name: 'Asset and designation list', description: 'Assets with title, values and current beneficiary designations.', required: true },
      { name: 'Current wishes', description: 'What the client wants to happen now, and to whom.', required: true },
      { name: 'What has changed', description: 'Moves, marriages, divorces, births, deaths, sales and new businesses since signing.' },
      { name: 'State of domicile', description: 'Current state and the state where the documents were signed.', required: true },
    ],
    outputs: [
      { name: 'Who gets what today', description: 'The real result if the client died now, asset by asset.' },
      { name: 'Ranked problems', description: 'Defects in order of harm, with the clause or asset concerned.' },
      { name: 'Formula clause check', description: 'How tax formulas operate at today’s exemption, in dollars.' },
      { name: 'Fixes', description: 'Replacement clauses, new designations and retitling steps.' },
      { name: 'Keep, amend or replace', description: 'A recommendation for each document.' },
    ],
    prompt: `You are a US estate planning attorney reviewing an existing estate plan.

CURRENT-LAW STATUS (as drafted 2026-12-12 — confirm each point before relying on it)
- Federal basic exclusion amount: $15,000,000 per person for 2026, and reported as $15,480,000 for 2027. It is indexed, with no scheduled expiry [VERIFY].
- Several states impose their own estate or inheritance tax with much lower thresholds [VERIFY].

INPUTS
- Estate documents: <will, codicils, trusts, amendments, powers of attorney, health care documents>
- Asset and designation list: <asset, value, title, beneficiary designation and date>
- Current wishes: <what the client wants now>
- What has changed (optional): <moves, marriage, divorce, births, deaths, sales, new business>
- State of domicile: <current state; state where documents were signed>

TASK
1. MISSING INFORMATION. List missing documents and designations. Ask for designation forms themselves where the client is relying on memory.
2. VALIDITY SCAN. Check signatures, witnesses, notarization, dates, page continuity, amendments and whether a later document revoked an earlier one. Note the effect of a move to a new state, above all between community property and separate property states.
3. WHO GETS WHAT TODAY. Trace each asset to its taker if the client died now, and again if the spouse died first. Compare with current wishes and mark each Match, Partial or Conflict.
4. PEOPLE. Check every named person: still living, still suitable, former spouse, minor, has a disability, or lives abroad. Check that each fiduciary has a successor.
5. TAX FORMULAS. Find any formula that funds a credit shelter, bypass or family trust with the maximum that passes free of estate tax. Calculate what it does at the current exemption: it may send the entire estate to that trust and nothing to the spouse outright, and may forgo a second basis adjustment. Check state estate tax separately.
6. CONTROL AND FLEXIBILITY. Check distribution standards, trustee removal, powers of appointment, power to amend, digital asset authority and no-contest clauses.
7. FIXES. For each problem, give replacement wording, a new designation or a retitling step. Recommend for each document: keep, amend, restate or replace.

RULES
- Beneficiary designations and title usually beat the will. Always test them first.
- Do not assume that a defect voids a document; some states excuse harmless errors [VERIFY].
- Quote the clause you are criticizing. Do not paraphrase it into something worse.
- Never recommend destroying an old original will. Explain that it may matter if the new one is challenged.
- Separate "must fix" from "would improve".

OUTPUT FORMAT
Start with the three most serious problems in plain words. Then: the who-gets-what table (Asset | Passes to now | Passes to if spouse dies first | Wanted | Match?), the ranked problem table (Problem | Where | Consequence | Fix | Priority), the formula clause calculation, the replacement wording, and the keep/amend/replace list. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A New Jersey widower with a 2004 will wants to check it after moving to Florida. It has a credit shelter formula, names a late brother as executor, and his 401(k) still names his late wife with no contingent.',
      result:
        'Shows the 401(k) falling to the plan’s default taker, no serving executor without a court appointment, and a formula clause that no longer has a purpose, then drafts a replacement executor article, a new designation and a recommendation to replace the will under Florida law.',
    },
  },
  {
    id: 'us-durable-power-of-attorney-drafter',
    name: 'Durable Power of Attorney Drafter',
    description: 'Drafts a state-specific financial power of attorney with deliberate choices on gifts, trusts and agents.',
    jurisdiction: 'us',
    category: 'estates',
    tags: ['drafting', 'estate-planning', 'incapacity', 'power-of-attorney', 'fiduciary-duties'],
    sources: [{ citation: 'State power of attorney statutes (many based on the Uniform Power of Attorney Act)', authority: 'primary', jurisdiction: 'us', note: 'Durability, statutory forms, powers that need express grant, agent duties and third-party acceptance.' }, ULC, { citation: 'Social Security Administration representative payee guidance', authority: 'regulator', publisher: 'Social Security Administration', jurisdiction: 'us', url: 'https://www.ssa.gov', note: 'A power of attorney does not give authority over Social Security benefits; a representative payee must be appointed.' }],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-advance-health-care-directive-builder', 'us-revocable-living-trust-drafter', 'global-capacity-undue-influence-file'],
    whatItDoes:
      'Prepares a durable financial power of attorney that a bank, title company or court will recognize. It starts from the state’s statutory form where there is one, then works through the high-risk powers that usually need an express grant, such as making gifts, changing beneficiary designations, and creating or amending trusts, with a reasoned choice on each. It sets safeguards that fit the family, drafts the document and an agent instruction letter, and lists the places where a power of attorney will not work at all.',
    whenToUse:
      'As part of any adult’s estate plan, before surgery or travel, when an older client is starting to need help, or when a bank has refused an existing power of attorney.',
    inputs: [
      { name: 'State and principal', description: 'State of residence, states with real estate, and the principal’s situation.', required: true },
      { name: 'Agents', description: 'Agent, successors, and whether co-agents should act together or separately.', required: true },
      { name: 'Powers needed', description: 'Property, banking, business, tax, benefits, litigation and digital accounts.', required: true },
      { name: 'Sensitive powers', description: 'Views on gifts, changing beneficiaries, trusts and self-dealing by the agent.' },
      { name: 'Safeguards', description: 'Accountings, a monitor, limits on gifts, or a trigger for when it takes effect.' },
    ],
    outputs: [
      { name: 'Design choices', description: 'Immediate or springing, co-agents, and each sensitive power decided with reasons.' },
      { name: 'Draft power of attorney', description: 'State form or custom text with special instructions.' },
      { name: 'Agent instruction letter', description: 'Plain-language duties, how to sign and what is prohibited.' },
      { name: 'Where it will not work', description: 'Social Security, tax matters, health care and after death.' },
      { name: 'Execution and acceptance steps', description: 'Signing, notary, recording and handling a refusal.' },
    ],
    prompt: `You are a US estate planning attorney drafting a durable financial power of attorney.

INPUTS
- State and principal: <state of residence, states where real estate is owned, age and situation>
- Agents: <agent, successors, co-agents and whether they act together or separately>
- Powers needed: <real estate, banking, investments, business, tax, benefits, litigation, digital accounts>
- Sensitive powers (optional): <views on gifts, beneficiary changes, trusts, self-dealing>
- Safeguards (optional): <accountings, monitor, gift limits, when it takes effect>

TASK
1. MISSING INFORMATION. List what is needed. If capacity to sign is in doubt, stop and say it must be assessed first.
2. STATE FORM. Say whether the state has a statutory form, whether using it helps with third-party acceptance, and any required notice, warning or agent signature [VERIFY].
3. EFFECTIVE DATE. Compare immediate with springing. Explain that springing powers often fail in practice because someone must prove incapacity. Recommend one.
4. SENSITIVE POWERS. For each of these, recommend grant, limit or withhold, with a reason: making gifts; creating, amending or revoking a trust; changing survivorship rights; changing beneficiary designations; delegating; waiving survivor benefits; disclaiming property; access to the content of electronic communications. Many states require express words for these [VERIFY].
5. GIFTS AND SELF-DEALING. If gifts are allowed, set who can receive them, a cap, and whether the agent can benefit. Explain the tax and Medicaid effects to check.
6. DRAFT. Durability, agents and successors, powers, special instructions, compensation, accounting, reliance by third parties, revocation of earlier powers without accidentally revoking health care or business powers, and nomination of a guardian or conservator.
7. WHERE IT WILL NOT WORK. Social Security benefits need a representative payee; the IRS expects its own form or specific content; health care needs a separate document; some plans and institutions ask for their own forms; and authority ends at death.
8. EXECUTION. Signing, witnesses, notary, recording for real estate, number of originals, and the steps if a bank refuses to accept it.

RULES
- Never bury the gift power. State in the first paragraph whether the agent can give away or take the principal's property.
- Do not cite the state statute by section from memory; mark [VERIFY].
- If one child is agent and others are not, recommend an accounting duty to at least one other person and say why.
- If any fact suggests the agent is driving the request, flag possible exploitation before drafting.

OUTPUT FORMAT
Start with the agent, the effective date and the gift power in three lines. Then the design choices table (Choice | Recommendation | Reason), the draft document, the agent letter, the "will not work" list and the execution steps. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A 78-year-old in Ohio wants her son to manage her finances. She owns a rental house in Florida, and her two daughters worry about money leaving the estate.',
      result:
        'An immediately effective power using the state form, gifts capped and barred in favor of the agent without a daughter’s written consent, an annual accounting to both daughters, a reminder that Florida signing rules matter for the rental, and a plain-language letter for the son.',
    },
  },
  {
    id: 'us-advance-health-care-directive-builder',
    name: 'Advance Health Care Directive Builder',
    description: 'Builds a health care proxy, living will and HIPAA release that match the client’s wishes and state form.',
    jurisdiction: 'us',
    category: 'estates',
    tags: ['drafting', 'estate-planning', 'incapacity', 'health-care-proxy', 'hipaa'],
    sources: [{ citation: 'State advance directive, health care agent and surrogate decision statutes', authority: 'primary', jurisdiction: 'us', note: 'Forms, witness rules, limits on agents and default surrogates. Many states have an official form.' }, { citation: 'HIPAA Privacy Rule (personal representatives and authorizations)', authority: 'primary', publisher: 'US Department of Health and Human Services', jurisdiction: 'us', url: 'https://www.hhs.gov', note: 'Controls when a provider may share health information with a family member or agent.' }, { citation: 'Patient Self-Determination Act', authority: 'primary', publisher: 'US Congress', jurisdiction: 'us', url: 'https://uscode.house.gov', note: 'Requires many providers to ask about and record advance directives.' }],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-durable-power-of-attorney-drafter', 'global-capacity-undue-influence-file'],
    whatItDoes:
      'Turns a client’s values into usable health care documents: appointment of a health care agent, treatment instructions, and a release that lets doctors talk to the right people. It draws out the situations that general forms miss, including dementia, artificial nutrition, mental health treatment, pregnancy and disagreement in the family. It checks who can serve as agent or witness in the state, and explains how the directive differs from medical orders such as DNR and POLST forms, which need a clinician’s signature.',
    whenToUse:
      'For every adult client alongside the financial power of attorney, for a young adult leaving home, before major treatment, after a serious diagnosis, or when a client moves states or splits time between them.',
    inputs: [
      { name: 'State and client', description: 'State of residence, other states where time is spent, and relevant health facts.', required: true },
      { name: 'Agent choices', description: 'Health care agent, successors, and anyone who must not decide.', required: true },
      { name: 'Values and wishes', description: 'Views on life support, pain relief, nutrition, dementia, where to be cared for and religion.', required: true },
      { name: 'Special topics', description: 'Mental health treatment, pregnancy, organ donation, burial or cremation.' },
    ],
    outputs: [
      { name: 'Wishes summary', description: 'The client’s instructions in plain words, for their confirmation.' },
      { name: 'Draft directive', description: 'Agent appointment and treatment instructions, on the state form where sensible.' },
      { name: 'HIPAA release', description: 'Who can receive information, effective now.' },
      { name: 'Conversation guide', description: 'What the client should tell the agent and doctor.' },
      { name: 'Signing and sharing steps', description: 'Witness limits, copies, registries and travel.' },
    ],
    prompt: `You are a US estate planning attorney preparing advance health care documents.

INPUTS
- State and client: <state of residence, other states where time is spent, relevant diagnoses>
- Agent choices: <health care agent, successors, anyone who must not decide>
- Values and wishes: <life support, pain relief, artificial nutrition, dementia, care setting, faith>
- Special topics (optional): <mental health treatment, pregnancy, organ donation, remains>

TASK
1. MISSING INFORMATION. List gaps as short questions the client can answer in ordinary words.
2. STATE RULES. Identify the state's form or forms, who may not serve as agent, who may not witness (for example the agent, heirs or facility staff), and whether a notary is needed [VERIFY]. Say whether the official form should be used with an attachment.
3. WISHES SUMMARY. Restate the client's wishes as situations and answers: terminal illness, permanent unconsciousness, advanced dementia, and a treatable crisis with a poor outlook. Point out contradictions, such as wanting "no machines" and also "everything possible".
4. AGENT AUTHORITY. Draft the appointment, when it starts, the standard the agent must follow (known wishes, then best interests), power over facility admission, records, and who decides disputes. Avoid co-agents who must agree unless the client insists.
5. INSTRUCTIONS. Draft treatment instructions that are specific enough to use and leave the agent room to respond to the facts. Cover pain relief even if it may shorten life, artificial nutrition and hydration, and time-limited trials.
6. SPECIAL TOPICS. Address mental health treatment, pregnancy limits in state law, organ donation and control of remains, only as far as state law allows [VERIFY].
7. HIPAA RELEASE. Draft a separate release effective immediately, so that information is available before incapacity is declared.
8. NOT THE SAME AS MEDICAL ORDERS. Explain that a DNR or POLST-type form is a medical order signed with a clinician, and say whether this client should discuss one.
9. SHARING. Copies to the agent, doctor and hospital; registry if available; a second state's form if the client spends months there.

RULES
- Record the client's wishes, never your own view of them. Do not steer.
- Do not draft an instruction that a provider could not lawfully follow in that state. Flag it and mark [VERIFY].
- Use plain words in the directive itself. A nurse may read it at 3 a.m.
- If the client may lack capacity now, say so and stop before signing steps.

OUTPUT FORMAT
Start with the wishes summary for the client to confirm. Then the draft directive, the HIPAA release, the one-page conversation guide and the signing and sharing checklist. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A woman in Minnesota with early Parkinson’s disease wants her sister, not her husband, to make medical decisions, and winters in Arizona for four months a year.',
      result:
        'A directive naming the sister with written reasons to head off a dispute, instructions on feeding tubes and advanced dementia in the client’s own words, an immediate HIPAA release covering both sister and husband, and a recommendation to sign a form that meets both states’ rules.',
    },
  },
  {
    id: 'us-estate-gift-tax-exposure',
    name: 'Estate, Gift and GST Tax Exposure',
    description: 'Estimates federal and state estate, gift and GST tax, and tests whether gifting beats holding for basis.',
    jurisdiction: 'us',
    category: 'estates',
    tags: ['assessment', 'estate-planning', 'estate-tax', 'gift-tax', 'gst-tax'],
    sources: [IRC_TRANSFER, PL_119_21, REV_PROC_INFLATION, IRS_706, { citation: 'State estate and inheritance tax statutes', authority: 'primary', jurisdiction: 'us', note: 'A minority of states tax estates, inheritances or both, with their own thresholds, rates and situs rules.' }],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-portability-form-706-planner', 'us-irrevocable-trust-selector', 'us-nonresident-estate-tax-planner', 'global-family-business-succession-planner'],
    whatItDoes:
      'Builds a transfer tax picture for a person or couple: what is in the taxable estate, what exemption is left after past gifts, what federal tax would be due, and what each relevant state would charge. It treats state tax as its own calculation, including states where the tax rises steeply just over the threshold. It then compares the estate tax saved by lifetime gifts with the income tax cost of losing a basis adjustment at death, which for many families is now the larger number.',
    whenToUse:
      'At the start of planning for a client with significant assets, before any large gift, when a client lives or owns property in a state with its own estate tax, and when an older gifting plan needs to be tested again.',
    inputs: [
      { name: 'Client and domicile', description: 'Marital status, citizenship of each spouse, state of domicile and states with property.', required: true },
      { name: 'Balance sheet', description: 'Assets, values, tax basis, debts, life insurance ownership and retirement accounts.', required: true },
      { name: 'Past gifts', description: 'Gift tax returns, exemption used, GST exemption allocated and any portability election.', required: true },
      { name: 'Growth and spending', description: 'Expected growth, annual spending, age and health, and planned sales.' },
      { name: 'Goals', description: 'Planned gifts, charity, and beneficiaries two or more generations down.' },
    ],
    outputs: [
      { name: 'Taxable estate table', description: 'What is included, at what value, and why.' },
      { name: 'Federal estimate', description: 'Exemption left and tax due now and under growth scenarios.' },
      { name: 'State estimate', description: 'Each state separately, with cliffs and gift add-backs.' },
      { name: 'Gift or hold comparison', description: 'Estate tax saved against income tax cost of lost basis.' },
      { name: 'Next steps', description: 'Planning moves worth exploring and returns that must be filed.' },
    ],
    prompt: `You are a US estate and gift tax adviser estimating transfer tax exposure.

CURRENT-LAW STATUS (as drafted 2026-12-12 — confirm each point before relying on it)
- Basic exclusion amount: $15,000,000 per person for 2026; reported as $15,480,000 for 2027. The GST exemption matches it. No scheduled reduction, but Congress can change it [VERIFY].
- Annual gift exclusion: $19,000 per recipient for 2026; reported as $20,000 for 2027. Gifts to a noncitizen spouse: $194,000 for 2026; reported as $201,000 for 2027 [VERIFY].
- Top federal rate: 40% [VERIFY].
- Roughly a dozen states and the District of Columbia tax estates and a few tax inheritances, some from about $1 million. New York can tax the whole estate once it passes 105% of its threshold [VERIFY thresholds for the year].

INPUTS
- Client and domicile: <marital status, citizenship of each spouse, state of domicile, states with property>
- Balance sheet: <assets, values, tax basis, debts, life insurance and who owns it, retirement accounts>
- Past gifts: <gift tax returns, exemption used, GST exemption allocated, portability elections>
- Growth and spending (optional): <growth rate, annual spending, ages and health, planned sales>
- Goals (optional): <planned gifts, charity, gifts to grandchildren or later generations>

TASK
1. MISSING INFORMATION. List gaps that change the answer. Never assume that no gift tax return was ever filed; ask.
2. GROSS ESTATE. List each asset and say whether it is included, including life insurance the client owns or controls, revocable trusts, joint property, retained interests, and powers of appointment. Show values and basis.
3. EXEMPTION LEFT. Start with the exclusion for the year, deduct prior taxable gifts, and add any ported exemption from a deceased spouse. State GST exemption separately: it cannot be ported.
4. FEDERAL ESTIMATE. Show the calculation line by line for a death this year, and for at least two growth scenarios. Apply marital and charitable deductions, and flag a noncitizen spouse.
5. STATE ESTIMATE. Run domicile and situs states one at a time. Identify cliffs, gift add-backs, state-only marital elections and inheritance tax based on the relationship of the taker [VERIFY each].
6. GIFT OR HOLD. For each asset considered for a gift, compare: federal and state estate tax saved on the asset and its growth, against capital gains tax the family would owe because the asset keeps the donor's basis. Show the assumptions and the break-even.
7. NEXT STEPS. Rank moves by value and effort: annual exclusion gifts, direct tuition and medical payments, portability, state-tax planning, moving insurance out of the estate, and trusts. List gift tax returns that are due or missing.

RULES
- Label every number as given, assumed or calculated. Do not hide a rounding or a growth rate.
- Do not state a state threshold or rate as fact; give your best figure with [VERIFY] and name the tax agency to check.
- Say clearly when the honest answer is "no federal tax is likely, so do not give away low-basis assets for tax reasons".
- This is an estimate for planning, not a return position or a valuation.

OUTPUT FORMAT
Start with one line each: federal exposure, state exposure, and the largest avoidable cost. Then the taxable estate table, the federal calculation, the state table (State | Why it applies | Threshold [VERIFY] | Estimated tax | Cliff or add-back?), the gift-or-hold comparison and the ranked next steps. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A widowed New York resident with $9.5 million, mostly low-basis stock and a Manhattan apartment, asks whether to give $3 million of the stock to her children now to save estate tax.',
      result:
        'No federal tax expected, a New York estate above the threshold with the cliff explained, a side-by-side comparison showing the capital gains cost of gifting low-basis stock against the state tax saved, and a suggestion to give high-basis assets instead and check the add-back rule.',
    },
  },
  {
    id: 'us-portability-form-706-planner',
    name: 'Form 706 and Portability Planner',
    description: 'Decides whether to file Form 706, elect portability or use late relief, and builds the filing plan.',
    jurisdiction: 'us',
    category: 'estates',
    tags: ['assessment', 'estate-planning', 'estate-tax', 'portability', 'form-706'],
    sources: [IRC_TRANSFER, IRS_706, { citation: 'Rev. Proc. 2022-32 (simplified late portability election)', authority: 'regulator', publisher: 'Internal Revenue Service', jurisdiction: 'us', url: 'https://www.irs.gov', note: 'Lets certain estates with no filing duty elect portability up to the fifth anniversary of death. No replacement was found as at 2026-12-12; confirm.' }, REV_PROC_INFLATION],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-estate-gift-tax-exposure', 'us-probate-administration-planner', 'us-trust-administration-roadmap'],
    whatItDoes:
      'Works out, after a death, whether a federal estate tax return is required, whether one should be filed anyway to pass the unused exemption to the surviving spouse, and by when. It tests eligibility for the simplified late election, weighs the cost of the return against the possible value of the exemption, and plans the schedules, valuations and evidence needed for a return that is complete enough to count. It also covers interaction with marital trusts, remarriage, noncitizen spouses and state returns.',
    whenToUse:
      'Soon after the death of a married person, when a surviving spouse asks about a death in the last five years, or when an executor needs to decide whether a return is worth its cost.',
    inputs: [
      { name: 'Decedent', description: 'Date of death, domicile, citizenship or residence, and marital status.', required: true },
      { name: 'Estate size', description: 'Assets with date-of-death values, debts, and lifetime taxable gifts.', required: true },
      { name: 'Surviving spouse', description: 'Age, health, citizenship, own assets, and plans or likelihood of remarriage.', required: true },
      { name: 'Who inherits', description: 'Shares passing to the spouse, trusts, charity and others.' },
      { name: 'Executor and filings', description: 'Whether an executor is appointed and what returns or extensions were filed.' },
    ],
    outputs: [
      { name: 'Filing decision', description: 'Required, optional but advised, or not worthwhile, with reasons.' },
      { name: 'Deadline table', description: 'Return, extension and late-election dates as calendar dates.' },
      { name: 'Exemption calculation', description: 'Estimated unused exemption that would pass to the spouse.' },
      { name: 'Return plan', description: 'Schedules, valuations and proof needed.' },
      { name: 'Letter to the executor', description: 'A short explanation of the choice and its cost, for sign-off.' },
    ],
    prompt: `You are a US estate tax adviser helping an executor decide on Form 706 and portability.

CURRENT-LAW STATUS (as drafted 2026-12-12 — confirm each point before relying on it)
- Form 706 is due nine months after death, with a six-month extension available on request [VERIFY].
- Rev. Proc. 2022-32 allows a simplified late portability election up to the fifth anniversary of death for estates that had no duty to file. No replacement was identified when this was written [VERIFY].
- The exemption depends on the year of death, not the year of filing.

INPUTS
- Decedent: <date of death, domicile, citizenship or residence, marital status>
- Estate size: <assets and date-of-death values, debts, lifetime taxable gifts>
- Surviving spouse: <age, health, citizenship, own assets, chance of remarriage>
- Who inherits (optional): <shares to spouse, trusts, charity, others>
- Executor and filings (optional): <executor appointed? returns or extensions filed?>

TASK
1. MISSING INFORMATION. List missing facts. The date of death and lifetime gifts are essential.
2. IS A RETURN REQUIRED? Compare the gross estate plus adjusted taxable gifts with the filing threshold for the year of death. Use the gross estate, before debts and deductions.
3. CAN PORTABILITY BE ELECTED? Check: surviving spouse exists; decedent was a US citizen or resident; timely return or late relief is available; and who may file if there is no appointed executor.
4. DEADLINES. Give calendar dates for the return, the extension request and the fifth anniversary. If the estate was required to file and missed the date, explain that the simplified late method is not available and what that means.
5. VALUE OF ELECTING. Estimate the unused exemption. Compare the cost of a return with the chance that it matters: survivor's wealth, growth, state of residence, remarriage (a later spouse's death can replace the ported amount), and possible changes in law. State that GST exemption cannot be ported.
6. MARITAL TRUST INTERACTION. If a QTIP or other marital trust is in play, explain how the election and portability work together and where GST planning or a state election points the other way. If the spouse is not a US citizen, flag QDOT planning.
7. RETURN PLAN. List schedules, appraisals, title proof, prior gift tax returns, will and trust copies. Explain when relaxed valuation reporting is allowed for property passing to a spouse or charity, and that it still needs a proper estimate and supporting facts. Include basis reporting and state returns.
8. EXECUTOR LETTER. Draft a short letter that explains the choice, the cost, the risk of not filing and who benefits, with a place to accept or decline.

RULES
- An incomplete return may not be a valid election. Never advise a "bare minimum" return.
- If the executor and the surviving spouse have different interests, say so; children of another marriage may be paying for a benefit they do not share.
- The IRS may examine the first spouse's return later to check the ported amount. Advise keeping records until the survivor's estate is closed.
- Mark all figures and dates [VERIFY] until checked against the instructions for the year of death.

OUTPUT FORMAT
Start with the decision and the next deadline as a date. Then the filing test, the deadline table (Filing | Rule | Date | Status), the exemption calculation, the cost and benefit comparison, the return plan and the executor letter. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A man died in March 2024 leaving $4 million to his wife, who has $9 million of her own and a growing business. No estate tax return was filed and she asks if it is too late.',
      result:
        'Confirms no return was required, identifies the simplified late election as open until March 2029 subject to verification, estimates the exemption that would pass to her, recommends filing given her growth, and sets out the schedules, appraisals and a letter for sign-off.',
    },
  },
  {
    id: 'us-irrevocable-trust-selector',
    name: 'Irrevocable Trust Selector',
    description: 'Compares SLATs, GRATs, ILITs, grantor trust sales, QPRTs and charitable trusts against the client’s goal.',
    jurisdiction: 'us',
    category: 'estates',
    tags: ['assessment', 'estate-planning', 'trusts', 'estate-tax', 'gift-tax', 'wealth-transfer'],
    sources: [IRC_TRANSFER, STATE_TRUST, PL_119_21, { citation: 'Revenue Ruling 2023-2 (basis of assets in certain grantor trusts)', authority: 'regulator', publisher: 'Internal Revenue Service', jurisdiction: 'us', url: 'https://www.irs.gov', note: 'States the IRS position that assets of an irrevocable grantor trust that are not in the grantor’s estate do not receive a basis adjustment at death.' }],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-estate-gift-tax-exposure', 'us-trust-modification-decanting', 'us-special-needs-trust-planner', 'global-family-business-succession-planner'],
    whatItDoes:
      'Takes a client’s goal, such as moving growth out of the estate, protecting assets for children, holding life insurance or giving to charity, and tests the main irrevocable trust types against it. It begins by asking whether any irrevocable trust is needed at today’s exemption, then compares the options on tax result, access to the money, control, cost, creditor protection, basis and what goes wrong. For the best one or two it sets out the design terms, the traps that cause the trust to be pulled back into the estate, and a step-by-step implementation and reporting plan.',
    whenToUse:
      'When a client with significant or fast-growing assets is thinking about lifetime transfers, before a business sale, when an adviser has proposed a specific trust, or when an existing trust should be compared with alternatives.',
    inputs: [
      { name: 'Goal', description: 'What the client wants to achieve and for whom.', required: true },
      { name: 'Client profile', description: 'Age, health, marital status, state, net worth, spending and exemption used.', required: true },
      { name: 'Assets to transfer', description: 'Type, value, basis, income, debt and expected growth or sale.', required: true },
      { name: 'Access and control', description: 'How much access, income or control the client or spouse must keep.', required: true },
      { name: 'Constraints', description: 'Creditor concerns, existing trusts, budget, beneficiaries with special needs and timing.' },
    ],
    outputs: [
      { name: 'Do you need one?', description: 'Whether doing nothing, or something simpler, is better.' },
      { name: 'Comparison table', description: 'Each trust type against goal, tax, access, basis, cost and main risk.' },
      { name: 'Recommended design', description: 'Key terms, trustee, powers and funding for the best option.' },
      { name: 'Inclusion traps', description: 'What would bring the assets back into the estate.' },
      { name: 'Implementation plan', description: 'Documents, valuation, sequence, returns and yearly upkeep.' },
    ],
    prompt: `You are a US estate planning attorney advising on irrevocable trusts.

CURRENT-LAW STATUS (as drafted 2026-12-12 — confirm each point before relying on it)
- With a federal exclusion of $15,000,000 per person in 2026, indexed, many clients have no federal estate tax to save [VERIFY].
- The IRS position is that assets in an irrevocable grantor trust outside the estate do not get a basis adjustment at the grantor's death [VERIFY].

INPUTS
- Goal: <what the client wants to achieve, and for whom>
- Client profile: <age, health, marital status, state, net worth, yearly spending, exemption already used>
- Assets to transfer: <type, value, basis, income, debt, expected growth or sale>
- Access and control: <access, income or control that the client or spouse must keep>
- Constraints (optional): <creditors, existing trusts, budget, special needs, timing>

TASK
1. MISSING INFORMATION. List gaps. Do not recommend a trust without net worth, spending and basis.
2. DO YOU NEED ONE? State the problem the trust would solve and its size in dollars. Test simpler answers first: annual gifts, beneficiary trusts at death, insurance, entity planning, or nothing.
3. COMPARE. Consider those that fit: spousal lifetime access trust; grantor retained annuity trust; irrevocable life insurance trust; gift or sale to a grantor trust; qualified personal residence trust; charitable remainder or lead trust; domestic asset protection trust; long-term trust for later generations. Rate each on: meets the goal, gift and estate tax result, income tax and basis, access, creditor protection, interest-rate and mortality risk, complexity and cost.
4. RECOMMEND one, with a runner-up. Say what facts would change the choice.
5. DESIGN. Trustee and who can remove them; distribution standard; powers of appointment; trust protector; swap power and tax reimbursement; grantor trust status and how to turn it off; GST allocation; state law and trust location.
6. INCLUSION TRAPS. Explain the ones that apply: keeping enjoyment or control; reciprocal trusts for spouses; insurance transferred within three years of death; a gift and a later step treated as one; informal use of trust assets; and divorce or death of the spouse who provides access.
7. IMPLEMENT. Ordered steps: entity clean-up, valuation, trust signing, waiting time where needed, transfer documents, beneficiary withdrawal notices, bank account, tax ID, gift tax return with adequate disclosure, and yearly tasks.

RULES
- Always show the basis cost next to the estate tax saving. A trust that saves nothing and loses a basis adjustment is a bad trust.
- Warn when the client cannot afford the gift. Test living costs after the transfer.
- If there are known or likely creditors, flag fraudulent transfer risk and do not plan around it.
- Present aggressive positions as aggressive, and note any reporting duty [VERIFY].
- Do not quote code sections, rates or safe-harbor percentages as settled; mark [VERIFY].

OUTPUT FORMAT
Start with the recommendation in two sentences, or "no irrevocable trust is needed" with the reason. Then the comparison table, the design term sheet, the inclusion traps (Trap | Does it apply? | How to avoid it) and the implementation timeline. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A married founder aged 52 with $38 million, mostly shares in a company likely to be sold within two years, wants to move growth to three children without giving up her family’s safety net.',
      result:
        'Compares a spousal access trust, a retained annuity trust and a sale to a grantor trust, recommends a spousal access trust funded before sale terms are agreed, and covers the risk of divorce, the assignment of income problem, valuation, gift tax reporting and a spending test.',
    },
  },
  {
    id: 'us-special-needs-trust-planner',
    name: 'Special Needs Trust Planner',
    description: 'Picks the right special needs trust and drafts terms that protect SSI, Medicaid and other benefits.',
    jurisdiction: 'us',
    category: 'estates',
    tags: ['drafting', 'estate-planning', 'trusts', 'special-needs', 'public-benefits'],
    sources: [{ citation: 'Social Security Act (SSI resource and trust rules; Medicaid trust exceptions)', authority: 'primary', publisher: 'US Congress', jurisdiction: 'us', url: 'https://uscode.house.gov', note: 'Basis for first-party payback trusts, pooled trusts and how trust assets count for benefits.' }, { citation: 'SSA Program Operations Manual System (trusts; in-kind support and maintenance)', authority: 'regulator', publisher: 'Social Security Administration', jurisdiction: 'us', url: 'https://www.ssa.gov', note: 'How SSA staff review trusts and count distributions. Updated often.' }, { citation: 'ABLE Act and state ABLE programs', authority: 'primary', publisher: 'US Congress', jurisdiction: 'us', url: 'https://uscode.house.gov', note: 'Tax-favored disability accounts. The age-of-onset limit rose to before 46 from January 2026; confirm.' }, STATE_TRUST],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-revocable-living-trust-drafter', 'us-retirement-beneficiary-planner', 'us-trust-administration-roadmap', 'global-settlement-agreement-reviewer'],
    whatItDoes:
      'Identifies whose money is going into the trust, which is the question that decides everything, and then chooses between a third-party trust, a first-party payback trust, a pooled trust and an ABLE account. It drafts the terms that benefit agencies look for, removes the ones that cause denials, plans who will serve as trustee, and gives the trustee a plain guide to which payments reduce benefits. It also checks related documents, so that a grandparent’s will or a retirement account does not undo the plan.',
    whenToUse:
      'When a child or relative with a disability may inherit, when a person on SSI or Medicaid is about to receive a settlement, inheritance or back payment, or when parents are updating their estate plan.',
    inputs: [
      { name: 'Beneficiary', description: 'Age, disability, date of onset, capacity, living arrangement and state.', required: true },
      { name: 'Benefits', description: 'SSI, SSDI, Medicaid or waiver programs, housing and others, now and expected.', required: true },
      { name: 'Source of funds', description: 'Whose money it is: family gift, inheritance, settlement, or the beneficiary’s own savings.', required: true },
      { name: 'Trustee and family', description: 'Possible trustees, relatives who may leave money, and remainder wishes.' },
      { name: 'Existing documents', description: 'Wills, trusts, beneficiary designations, court orders or settlement terms.' },
    ],
    outputs: [
      { name: 'Trust type decision', description: 'Third-party, first-party, pooled or ABLE, with reasons.' },
      { name: 'Draft trust terms', description: 'Key articles, including distribution standard and payback where required.' },
      { name: 'Benefits effect table', description: 'How common payments affect SSI and Medicaid.' },
      { name: 'Trustee guide', description: 'One page on what to pay, how, and what to report.' },
      { name: 'Family document fixes', description: 'Wording for relatives’ wills and account designations.' },
    ],
    prompt: `You are a US special needs planning attorney.

CURRENT-LAW STATUS (as drafted 2026-12-12 — confirm each point before relying on it)
- Since late September 2024, SSA no longer counts food in its in-kind support and maintenance rules; shelter still matters [VERIFY].
- From January 2026, ABLE accounts are open to people whose disability began before age 46 [VERIFY].
- A first-party payback trust must generally be set up for a person under 65 who has a disability [VERIFY].

INPUTS
- Beneficiary: <age, disability, date of onset, capacity, living arrangement, state>
- Benefits: <SSI, SSDI, Medicaid, waiver programs, housing; current and expected>
- Source of funds: <family money, inheritance, settlement, beneficiary's own savings>
- Trustee and family (optional): <possible trustees, relatives who may leave money, who takes what is left>
- Existing documents (optional): <wills, trusts, designations, court orders, settlement terms>

TASK
1. MISSING INFORMATION. List gaps. If it is unclear whose money it is, stop and resolve that first.
2. WHICH BENEFITS MATTER? Separate means-tested benefits (SSI, Medicaid) from those that are not (SSDI, Medicare). If no means-tested benefit is or will be needed, say that a special needs trust may be unnecessary.
3. CHOOSE. Third-party trust for other people's money, with no Medicaid payback. First-party trust for the beneficiary's own money, with payback to the state. Pooled trust where the sum is small, the beneficiary is older or no trustee is available. ABLE account for small sums and day-to-day spending. Explain how they combine.
4. DRAFT. Full trustee discretion with no right to demand; supplemental purpose; no mandatory income; spendthrift terms; who may set up the trust and whether a court must act; for first-party trusts, sole benefit, payback and the limits on early termination; trustee succession; power to amend for benefit changes; remainder terms.
5. DISTRIBUTIONS. Give a table of typical payments (rent, utilities, food, phone, travel with a companion, education, car, cash to the beneficiary) with the likely SSI and Medicaid effect and the better way to pay [VERIFY].
6. RELATED DOCUMENTS. Fix relatives' wills, life insurance and retirement accounts so that nothing passes to the beneficiary outright. For retirement accounts, flag the special distribution rules for a trust for a disabled beneficiary.
7. REPORTING. State who must tell SSA and the Medicaid agency, what to send and when.

RULES
- Never mix the beneficiary's own money into a third-party trust. One deposit can expose it all to payback.
- Do not say that any trust is "approved". Agencies decide, and states differ.
- A settlement payable to the person directly may end benefits before a trust exists. Put timing first.
- Mark resource limits, contribution limits and agency manual references [VERIFY].

OUTPUT FORMAT
Start with the trust type and the reason in two sentences, and any urgent timing point. Then the benefits map, the draft terms with numbered articles, the distribution table (Payment | SSI effect | Medicaid effect | Better way), the one-page trustee guide and the family document fixes. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A 24-year-old in Texas who receives SSI and Medicaid waiver services is about to receive $240,000 from a car accident settlement, and his grandmother plans to leave him $100,000 in her will.',
      result:
        'A first-party payback trust for the settlement, signed before funds are paid, a separate third-party trust for the grandmother’s gift with replacement will wording, an ABLE account for daily costs, and a trustee guide that steers payments away from cash.',
    },
  },
  {
    id: 'us-retirement-beneficiary-planner',
    name: 'Retirement Account Beneficiary Planner',
    description: 'Plans IRA and 401(k) beneficiary designations under the 10-year rule, including trusts and spouse consent.',
    jurisdiction: 'us',
    category: 'estates',
    tags: ['assessment', 'estate-planning', 'retirement-accounts', 'beneficiary-designations', 'trusts'],
    sources: [{ citation: 'Internal Revenue Code and Treasury regulations on required minimum distributions (final regulations published July 2024)', authority: 'primary', publisher: 'US Department of the Treasury', jurisdiction: 'us', url: 'https://www.ecfr.gov', note: 'Ten-year rule, yearly distributions, eligible designated beneficiaries and see-through trusts. Generally apply from 2025.' }, { citation: 'SECURE Act of 2019 and SECURE 2.0 Act of 2022', authority: 'primary', publisher: 'US Congress', jurisdiction: 'us', url: 'https://www.congress.gov', note: 'Replaced lifetime payout for most beneficiaries with a ten-year limit and set special rules for disabled beneficiaries.' }, { citation: 'ERISA spousal consent and beneficiary rules', authority: 'primary', publisher: 'US Congress', jurisdiction: 'us', url: 'https://uscode.house.gov', note: 'For most workplace plans, the spouse is the default beneficiary unless they consent in the required form.' }],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-estate-plan-reviewer', 'us-special-needs-trust-planner', 'us-revocable-living-trust-drafter', 'us-estate-gift-tax-exposure'],
    whatItDoes:
      'Plans who should inherit retirement accounts and in what form. It classifies each intended beneficiary, sets out the payout period and whether yearly withdrawals are needed within it, and compares the income tax result of naming a spouse, children, a trust or a charity. Where a trust is involved, it compares a conduit with an accumulation design and tests whether the trust qualifies as a see-through trust. It then drafts designation wording for each account and flags workplace plans where a spouse must consent.',
    whenToUse:
      'When retirement accounts are a large part of an estate, after a marriage, divorce or death, when a trust is or may be named as beneficiary, and when heirs ask how an inherited account must be paid out.',
    inputs: [
      { name: 'Accounts', description: 'Type of each account, balance, pre-tax or Roth, custodian and current designation.', required: true },
      { name: 'Owner', description: 'Birth date, marital status, state, and whether required distributions have started.', required: true },
      { name: 'Intended beneficiaries', description: 'Names, ages, relationship, tax bracket, disability and any concerns.', required: true },
      { name: 'Existing trusts', description: 'Trust terms for any trust that is or might be named.' },
      { name: 'Goals', description: 'Control, asset protection, charity, second-marriage concerns or lower tax.' },
    ],
    outputs: [
      { name: 'Beneficiary classification', description: 'Category, payout period and yearly withdrawal rule for each.' },
      { name: 'Tax comparison', description: 'Estimated income tax under the main options.' },
      { name: 'Trust design advice', description: 'Conduit or accumulation, with see-through tests.' },
      { name: 'Designation wording', description: 'Primary and contingent text for each account.' },
      { name: 'Consent and follow-up list', description: 'Spouse consents, plan forms and later deadlines for heirs.' },
    ],
    prompt: `You are a US estate planning attorney focused on retirement accounts.

CURRENT-LAW STATUS (as drafted 2026-12-12 — confirm each point before relying on it)
- Most non-spouse beneficiaries must empty an inherited account by the end of the tenth year after death. Under final regulations that apply from 2025, yearly withdrawals are also needed in that period if the owner died on or after the required beginning date [VERIFY].
- Spouses, minor children of the owner, disabled or chronically ill people, and those not more than ten years younger have special rules [VERIFY].
- The final regulations largely removed the duty to give trust documents to an IRA custodian; workplace plans may still ask for information [VERIFY].

INPUTS
- Accounts: <type, balance, pre-tax or Roth, custodian, current primary and contingent beneficiaries>
- Owner: <birth date, marital status, state, whether required distributions have begun>
- Intended beneficiaries: <names, ages, relationship, tax bracket, disability, concerns>
- Existing trusts (optional): <terms of any trust that is or may be named>
- Goals (optional): <control, protection, charity, second marriage, lower tax>

TASK
1. MISSING INFORMATION. List gaps. Ask for a copy of each designation on file with the custodian.
2. DEFAULTS. Say who would take each account today, including the plan's or custodian's default if a beneficiary has died. Note that a divorce may not remove a former spouse from a workplace plan [VERIFY].
3. CLASSIFY each beneficiary: surviving spouse, other eligible designated beneficiary, designated beneficiary, or none (estate, charity, non-qualifying trust). Give the payout period, whether yearly withdrawals apply and the final year.
4. SPOUSE OPTIONS. Compare rollover, staying as beneficiary and any election to be treated as the owner. Consider age, early withdrawal penalty and who the spouse would name next.
5. TRUST AS BENEFICIARY. If control is needed, compare conduit with accumulation. Test: valid under state law, irrevocable at death, identifiable beneficiaries. Show the effect of compressed trust income tax rates, and whether separate treatment for subtrusts is available. For a disabled beneficiary, consider the special multi-beneficiary trust rules.
6. TAX COMPARISON. Compare who should receive pre-tax money, Roth money and other assets. Consider giving pre-tax accounts to charity and other assets to family. Show assumptions.
7. DRAFT designation wording for each account, with primary and contingent takers, percentages, per stirpes or not as the form allows, and correct trust name and date.
8. CONSENTS AND FOLLOW-UP. Spouse consent for workplace plans in the required form, community property consent for IRAs, custodian acceptance, and a yearly check.

RULES
- A will does not control these accounts. Say so at the start.
- A prenuptial agreement usually does not satisfy the consent rule for a workplace plan. Flag it.
- Never name a minor outright.
- Do not calculate a required distribution without the owner's birth date, date of death and account type; mark [VERIFY].

OUTPUT FORMAT
Start with who takes each account today and the most urgent fix. Then the classification table (Beneficiary | Category | Payout period | Yearly withdrawals? | Final year), the tax comparison, the trust advice, the designation wording and the follow-up list. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A 74-year-old remarried man with a $1.8 million IRA and a $600,000 401(k) wants his two adult children to inherit both, one of whom is in the middle of a divorce. The 401(k) form names his children.',
      result:
        'Warns that the 401(k) will go to his wife unless she signs a valid consent, shows the ten-year period with yearly withdrawals for the children, compares an accumulation trust for the divorcing child, and supplies designation wording for both accounts.',
    },
  },
  {
    id: 'us-nonresident-estate-tax-planner',
    name: 'US Estate Tax for Nonresidents',
    description: 'Assesses US estate and gift tax for non-US people with US property, shares or US family, and treaty relief.',
    jurisdiction: 'us',
    category: 'estates',
    tags: ['assessment', 'estate-planning', 'estate-tax', 'cross-border', 'form-706-na'],
    sources: [IRC_TRANSFER, { citation: 'IRS Form 706-NA instructions and guidance for nonresidents not citizens', authority: 'regulator', publisher: 'Internal Revenue Service', jurisdiction: 'us', url: 'https://www.irs.gov', note: 'Confirms the $60,000 filing threshold, that it is not indexed, and the nine-month due date. Checked 2026-12-12.' }, { citation: 'US bilateral estate and gift tax treaties', authority: 'primary', publisher: 'US Department of the Treasury', jurisdiction: 'us', url: 'https://home.treasury.gov', note: 'Treaties with a limited group of countries can change residence, situs and exemption results. Each must be read on its own terms.' }],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['cross-succession-planner', 'cross-foreign-trust-classifier', 'us-estate-gift-tax-exposure', 'us-portability-form-706-planner'],
    whatItDoes:
      'For someone who is not a US citizen, it decides whether they are domiciled in the US for transfer tax, which is a different test from income tax residence, and then finds the property the US can tax. Nonresidents are taxed only on US-situated assets but have a very small exemption unless a treaty helps, so a brokerage account can create a filing duty. It estimates the exposure, checks treaty relief, reviews holding structures and noncitizen spouse planning, and lists the returns and certificates the family will need.',
    whenToUse:
      'Before a non-US person buys US real estate or shares, when a nonresident dies holding US assets, when one spouse is not a US citizen, and when a foreign parent plans gifts or an inheritance for children in the US.',
    inputs: [
      { name: 'Person', description: 'Citizenship, where they live, immigration status, ties to each country and intentions.', required: true },
      { name: 'US assets', description: 'Real estate, shares, funds, bank accounts, business interests and personal property, with values and owner.', required: true },
      { name: 'Worldwide estate', description: 'Approximate total, needed for many treaty claims.' },
      { name: 'Family', description: 'Spouse’s citizenship, and beneficiaries who are US persons.', required: true },
      { name: 'Event or plan', description: 'Planned purchase, gift or death, with dates.' },
    ],
    outputs: [
      { name: 'Domicile view', description: 'Whether US transfer tax applies to worldwide assets or only US assets.' },
      { name: 'Situs table', description: 'Each asset, US-situated or not, for estate and for gift tax.' },
      { name: 'Exposure and treaty relief', description: 'Estimated tax with and without a treaty.' },
      { name: 'Planning options', description: 'Holding structures and spouse planning, with trade-offs.' },
      { name: 'Filing list', description: 'Returns, transfer certificates and reports for US beneficiaries.' },
    ],
    prompt: `You are a US international estate tax adviser.

CURRENT-LAW STATUS (as drafted 2026-12-12 — confirm each point before relying on it)
- Form 706-NA is required when a nonresident's US-situated assets, with certain gifts, exceed $60,000. That figure is not indexed. The return is due nine months after death [VERIFY].
- The large US exclusion is not available to nonresidents unless a treaty gives a share of it [VERIFY].
- The top rate is 40% [VERIFY].

INPUTS
- Person: <citizenship, where they live, immigration status, ties to each country, intention to stay or leave>
- US assets: <real estate, shares, funds, bank accounts, business interests, personal property; value; registered owner>
- Worldwide estate (optional): <approximate total assets and debts>
- Family: <spouse's citizenship; beneficiaries who are US citizens or residents>
- Event or plan (optional): <purchase, gift, death; dates>

TASK
1. MISSING INFORMATION. List gaps. Domicile facts and the registered owner of each asset are essential.
2. DOMICILE. Apply the estate tax test: living in the US with no definite present intention of leaving. Explain that it differs from the income tax day count and from immigration status. Give the facts each way and a view.
3. SITUS. Classify each asset for estate tax and, separately, for gift tax. Cover US real estate, tangible property, shares in US corporations (including in a foreign brokerage account), funds, bank deposits, debt, life insurance, partnership and LLC interests, and foreign companies. Mark uncertain classes, above all partnerships and digital assets.
4. EXPOSURE. Estimate tax on US assets with the domestic rule. Show deductions that need disclosure of worldwide assets.
5. TREATY. Check whether a treaty with the country of domicile or citizenship exists and covers estate tax, gift tax or both. Say what it might change: domicile tie-breaker, situs, pro rata exemption, marital relief. Note the disclosure needed to claim it [VERIFY].
6. PLANNING. Compare holding directly, through a foreign company, through a trust, with non-recourse debt, with life insurance, and by gift of assets outside gift tax. For each, give the income tax, sale and compliance cost, and the effect on US beneficiaries' basis.
7. NONCITIZEN SPOUSE. If property would pass to a spouse who is not a US citizen, explain why the marital deduction is limited and set out the qualified domestic trust option and the yearly gift allowance.
8. FILINGS. List the estate or gift return, transfer certificate to release securities, state returns, and reports by US persons who receive foreign gifts or inheritances.

RULES
- Never treat a green card, a visa or a tax residence certificate as deciding domicile on its own.
- Do not recommend a foreign company without showing its tax cost on sale and to US heirs.
- Do not rely on a treaty from memory. Name it, describe the article in words and mark [VERIFY].
- Advice in the home country is also needed. List the questions for that adviser.

OUTPUT FORMAT
Start with three lines: domicile view, estimated US tax, and the most urgent filing or decision. Then the situs table (Asset | Value | Estate tax situs | Gift tax situs | Confidence), the treaty analysis, the planning comparison and the filing list with dates. Close with: Assumptions made; Questions for home-country counsel; [VERIFY] points.`,
    example: {
      scenario:
        'A citizen and resident of Singapore dies holding $900,000 of US technology shares through a local broker and a $700,000 apartment in Miami in his own name. His wife is also Singaporean.',
      result:
        'Finds him domiciled outside the US with both assets taxable there, no estate tax treaty to rely on subject to verification, an estimated tax on about $1.6 million with almost no exemption, and a filing list covering Form 706-NA, the transfer certificate and Florida probate.',
    },
  },
  {
    id: 'us-prenuptial-agreement-reviewer',
    name: 'Prenuptial Agreement Reviewer',
    description: 'Reviews or plans a US prenuptial or postnuptial agreement: enforceability, disclosure, support and estate waivers.',
    jurisdiction: 'us',
    category: 'estates',
    tags: ['review', 'estate-planning', 'marital-agreements', 'state-law', 'wealth-transfer'],
    sources: [
      { citation: 'State premarital and marital agreement statutes (many based on the Uniform Premarital Agreement Act or the Uniform Premarital and Marital Agreements Act)', authority: 'primary', jurisdiction: 'us', note: 'Formalities, disclosure, voluntariness, unconscionability and limits on support waivers. Several states add their own rules, such as waiting periods and advice requirements.' },
      ULC,
      { citation: 'Employee Retirement Income Security Act (spousal survivor rights)', authority: 'primary', publisher: 'US Congress', jurisdiction: 'us', url: 'https://uscode.house.gov', note: 'A waiver of survivor rights in a qualified plan generally must be signed by a spouse, so a prenuptial waiver alone is usually ineffective.' },
      STATE_PROBATE,
    ],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-will-drafter', 'us-revocable-living-trust-drafter', 'us-retirement-beneficiary-planner', 'global-family-business-succession-planner'],
    whatItDoes:
      'Reviews a draft or signed prenuptial or postnuptial agreement, or plans one from the client’s goals, against the law of the state that will govern it. It tests the points that decide enforceability: timing and voluntariness, financial disclosure, independent counsel and any state waiting period, and unconscionability, including a second look at enforcement where the state allows it. It checks what the agreement cannot do (child support and custody), how spousal support waivers are treated, and whether the estate side works: elective share waivers, trust and business interests, and retirement plan rights that need a separate spousal consent after the wedding.',
    whenToUse:
      'When a client is marrying with significant assets, a family business, children from an earlier marriage or expected inheritances; when reviewing the other side’s draft; or when an existing agreement is being relied on in a divorce or after a death.',
    inputs: [
      { name: 'Agreement or goals', description: 'The draft or signed agreement, or what the client wants to protect and provide.', required: true },
      { name: 'Parties and states', description: 'Each party, residence now and expected, wedding date, and which party the reviewer acts for.', required: true },
      { name: 'Finances', description: 'Assets, income, debts, business interests, trusts and expected inheritances on each side, and the disclosure exchanged.', required: true },
      { name: 'Process facts', description: 'When the draft was first given, who has a lawyer, and language or other vulnerabilities.' },
    ],
    outputs: [
      { name: 'Enforceability assessment', description: 'Each validity requirement under the governing state law, with risk.' },
      { name: 'Clause review', description: 'Property, support, death and dispute clauses, with redrafts.' },
      { name: 'Estate coordination', description: 'Will, trust, beneficiary designation and retirement plan steps.' },
      { name: 'Signing protocol', description: 'Timeline, disclosure schedules, counsel certificates and execution.' },
    ],
    prompt: `You are a US family and estate planning lawyer reviewing a premarital or marital agreement.

INPUTS
- Agreement or goals: <draft or signed agreement, or what the client wants to protect and provide>
- Parties and states: <each party; residence now and expected; wedding date; which party we act for>
- Finances: <assets, income, debts, business interests, trusts, expected inheritances; disclosure exchanged>
- Process facts (optional): <when the draft was given; counsel; language or other vulnerabilities>

TASK
1. MISSING INFORMATION. List gaps. The wedding date, the governing law and whether each party has independent counsel come first.
2. GOVERNING LAW. Identify the governing law clause and whether the state where enforcement will likely happen will respect it. Identify whether the state follows the uniform premarital act, the newer uniform marital agreements act, or its own law [VERIFY]. Note community property states.
3. VALIDITY. Test, under that law: written and signed; voluntariness (time between first draft and signing, pressure close to the wedding, any statutory waiting period [VERIFY]); fair and reasonable disclosure, or a valid written waiver of disclosure; independent counsel or the advice and waiver the state requires [VERIFY]; and unconscionability at signing and, where the state allows it, at enforcement [VERIFY]. For a postnuptial agreement, flag the stricter scrutiny some states apply.
4. LIMITS. State that child support cannot be waived and custody is decided at the time by the court. Check spousal support waivers against state limits, including any rule that makes them unenforceable without counsel or if unconscionable when enforced [VERIFY].
5. PROPERTY CLAUSES. Review separate and marital property definitions, treatment of increases in value of a business or separate assets, commingling and tracing, the marital home, debts, and sunset or step-up provisions. Give replacement text where the clause is vague.
6. DEATH. Check waivers of the elective share and other spousal rights at death, and whether the agreement promises provision by will, trust or life insurance. Explain that a waiver of survivor rights in an employer retirement plan usually needs a spousal consent signed after the marriage, and list it as a step.
7. ESTATE COORDINATION. List changes to wills, trusts, beneficiary designations and business documents (such as transfer restrictions on a divorce) needed for the agreement to work.
8. SIGNING PROTOCOL. Give a timeline that meets the state rules, disclosure schedules with values and sources, counsel certifications, and execution formalities.

RULES
- Act for one party only. Flag where the other party needs their own lawyer, and never draft advice for both.
- Mark every waiting period, formality and statutory rule [VERIFY] with the state named.
- Do not suggest hiding or undervaluing assets in the disclosure; it is the most common ground for setting an agreement aside.
- Quote the clause you are commenting on.

OUTPUT FORMAT
Start with the overall enforceability risk (low, medium or high) and the main reason. Then the validity table (Requirement | Facts | Risk | Fix), the clause review (Clause | Says | Issue | Redraft), the death and estate steps, and the signing protocol (Date | Step). Close with: Questions for the client; [VERIFY] points.`,
    example: {
      scenario:
        'A California founder with a startup worth an estimated $30 million will marry in five weeks. The fiancée received the draft prenup yesterday, has no lawyer yet, and the draft waives spousal support and all rights to the founder’s 401(k).',
      result:
        'Rates the risk high on timing, missing counsel and the support waiver, subject to verification of California’s waiting period and counsel rules. Recommends she retain her own lawyer now and that signing happen well before the wedding. Redrafts the clause on growth in value of the company, and adds a spousal 401(k) consent to be signed after the wedding.',
    },
  },
];
