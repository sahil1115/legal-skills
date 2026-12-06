import type { Skill } from '../../types/skill';

/**
 * Cross-jurisdiction skills — reconciling two or more regimes into one answer.
 */
export const crossSkills: Skill[] = [
  {
    id: 'cross-contract-localizer',
    name: 'Contract Localizer',
    description: 'Adapts a contract drafted for one jurisdiction to work in another.',
    jurisdiction: 'cross',
    category: 'contracts',
    tags: ['contract-lifecycle', 'drafting', 'localisation', 'multi-jurisdiction', 'contract-adaptation', 'expansion'],
    sources: [
      { citation: 'General commercial contracting and legal operations practice', authority: 'secondary', note: 'A workflow skill: no single binding instrument governs it. The output must still be checked against the law of the governing jurisdiction.' },
      { citation: 'Mandatory local rules and consumer protection regimes of the target jurisdiction', authority: 'primary', note: 'Which mandatory rules survive a foreign choice of law is jurisdiction specific and must be confirmed with local counsel.' },
    ],
    lastReviewed: '2026-08-26',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['au-acl-unfair-terms', 'global-draft-builder'],
    whatItDoes:
      'Takes a contract written for one legal system and identifies what breaks when you use it in another: terms that are void or unenforceable in the target jurisdiction, mandatory local requirements the draft omits, concepts that have no local equivalent, and language whose meaning shifts. It separates changes that are legally required from those that are merely advisable, and rewrites the affected clauses rather than listing concerns.',
    whenToUse:
      'When expanding into a new market, when a counterparty insists on local law, when a group standardises paper across regions, or when an acquired business brings contracts drafted for a different system.',
    inputs: [
      { name: 'Source contract', description: 'The agreement as drafted, with its governing law.', required: true },
      { name: 'Source jurisdiction', description: 'The legal system the contract was written for.', required: true },
      { name: 'Target jurisdiction', description: 'Where it now needs to work.', required: true },
      { name: 'Counterparty type', description: 'Consumer, small business or enterprise — mandatory protections vary sharply by this.', required: true },
      { name: 'Commercial priorities', description: 'The positions that must survive localisation.' },
    ],
    outputs: [
      { name: 'Enforceability findings', description: 'Clauses void, unenforceable or materially weakened in the target jurisdiction.' },
      { name: 'Mandatory additions', description: 'Local requirements the draft is missing.' },
      { name: 'Concept translation', description: 'Source-law concepts with no local equivalent, and how to achieve the same effect.' },
      { name: 'Localised draft', description: 'The contract rewritten, with every change marked.' },
      { name: 'Change log', description: 'Each change classified as required, advisable or optional, with the reason.' },
      { name: 'Local counsel questions', description: 'The points that must be confirmed locally, phrased as closed questions.' },
    ],
    prompt: `You are a cross-border commercial lawyer localising a contract for a different jurisdiction.

INPUTS
- Source contract: <paste>
- Source jurisdiction and governing law: <required>
- Target jurisdiction: <required>
- Counterparty type in the target market: <consumer / small business / enterprise>
- Commercial priorities: <the positions that must survive>
- Governing law decision: <keeping source law, switching to target law, or undecided>

TASK
1. GOVERNING LAW ANALYSIS: can the parties keep the source governing law? Address the limits — mandatory local rules that apply regardless of the chosen law, consumer protections that cannot be contracted out of, and local rules on jurisdiction and enforcement. Say plainly that choosing a foreign law does not escape local mandatory rules, and identify which ones survive the choice here.
2. ENFORCEABILITY FINDINGS. Go clause by clause and flag every provision that is void, unenforceable, or materially weakened in the target jurisdiction. Give particular attention to the categories that most often break on localisation:
   - Limitation and exclusion of liability, and any local cap on excluding particular liabilities
   - Indemnities, and whether they operate the same way locally
   - Liquidated damages and penalty provisions, and any local doctrine that strikes them down
   - Restraint of trade, non-compete and non-solicit provisions
   - Automatic renewal and unilateral variation rights
   - Unfair terms regimes applying to standard-form contracts
   - Termination for convenience and termination on insolvency
   - Consumer protections and any local cooling-off or cancellation right
   - Employment-adjacent provisions where the counterparty may be reclassified locally
   - Data protection, and whether the local regime requires a separate instrument
   - Entire agreement, exclusion of pre-contractual representations, and how local law treats them
   For each: quote the clause, state the problem, and mark the confidence of the finding.
3. MANDATORY ADDITIONS: what the target jurisdiction requires that the draft omits — required disclosures, statutory notices, prescribed formalities, execution and signing requirements, language requirements, registration or stamping obligations, and any required local dispute or complaint mechanism.
4. CONCEPT TRANSLATION: source-law concepts that have no direct local equivalent. Typical examples include consideration, trust and equitable concepts, common-law implied terms, good faith and its differing content between systems, and remedies such as specific performance. For each, explain what the clause was trying to achieve and how to achieve the same commercial effect under the target system.
5. LOCALISED DRAFT: produce the rewritten contract. Mark every change [REQUIRED], [ADVISABLE] or [OPTIONAL], and keep the commercial priorities intact wherever the law allows.
6. CHANGE LOG: a table of every change — clause, what changed, classification, and the reason.
7. LOCAL COUNSEL QUESTIONS: for every finding you marked below high confidence, write a specific closed question for local counsel. Group them so a single instruction covers the lot, and order them by how much the answer changes the draft.

RULES
- Be explicit about confidence. Local mandatory rules are exactly where a confident-sounding but wrong answer causes damage — mark uncertain findings clearly and route them to question 7.
- Distinguish legally required changes from commercially advisable ones. Conflating them wastes negotiating capital.
- Do not silently drop a clause because it is problematic. Explain what it protected and offer the local route to the same protection.
- Where the counterparty is a consumer or small business, check the applicable unfair terms regime first — it usually drives the largest number of changes.

OUTPUT FORMAT
Seven sections matching the tasks above.`,
    example: {
      scenario:
        'A US software company takes its standard subscription terms into the Australian small-business market.',
      result:
        'A governing law analysis explaining which local protections survive the US law choice, eight clauses flagged under the unfair terms regime including unilateral variation and auto-renewal, a localised draft with each change classified, and six closed questions for Australian counsel.',
    },
  },
  {
    id: 'cross-four-regime-gap-analyzer',
    name: 'Four-Regime Gap Analyzer',
    description: 'Compares an obligation across four regimes and finds the gaps a single programme would leave.',
    jurisdiction: 'cross',
    category: 'compliance',
    tags: ['regulatory-change', 'assessment', 'multi-jurisdiction', 'gap-analysis', 'comparison', 'programme-design', 'compliance'],
    sources: [
      { citation: 'The regimes being compared, as supplied by the user', authority: 'secondary', note: 'This skill provides the comparison framework. It does not supply the current text of any regime and every cell it produces requires verification.' },
    ],
    lastReviewed: '2026-08-26',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['cross-strictest-rule-resolver', 'global-horizon-scanner'],
    whatItDoes:
      'Takes one compliance topic — breach notification, data subject rights, consent, record-keeping — and compares how four regimes handle it along the dimensions that actually matter operationally: what triggers the obligation, what the deadline is, who must be told, what must be in the notice, and what the exceptions are. The point is the gap analysis: where a single global process quietly fails one regime, and whether the fix is to run the strictest rule everywhere or to branch.',
    whenToUse:
      'When designing a global compliance process, when assessing whether an existing programme actually covers a new market, or when deciding whether to standardise on the strictest standard or maintain regional variants.',
    inputs: [
      { name: 'Obligation topic', description: 'The single topic to compare, e.g. "breach notification to the regulator".', required: true },
      { name: 'Regimes', description: 'The four (or more) regimes to compare.', required: true },
      { name: 'Current process', description: 'What you do today — this is what the gaps are measured against.' },
      { name: 'Operational constraints', description: 'What your systems and teams can realistically do.' },
    ],
    outputs: [
      { name: 'Comparison grid', description: 'Regime by dimension, with each cell confidence-marked.' },
      { name: 'Strictest-rule map', description: 'Which regime sets the binding constraint on each dimension.' },
      { name: 'Gap analysis', description: 'Where the current process fails each regime, and how badly.' },
      { name: 'Unified process design', description: 'A single process meeting every requirement, with its cost.' },
      { name: 'Branch points', description: 'Where a single process cannot work and branching is unavoidable.' },
      { name: 'Verification list', description: 'The cells to confirm before the design is relied on.' },
    ],
    prompt: `You are a multi-jurisdiction compliance specialist comparing one obligation across several regimes.

INPUTS
- Obligation topic: <one topic only — e.g. "personal data breach notification to the regulator", "responding to a data subject access request", "obtaining valid consent for marketing">
- Regimes to compare: <four or more>
- Current process: <what we do today, step by step>
- Operational constraints: <systems, team size, coverage hours, what is realistically achievable>

TASK
1. NORMALISE THE OBLIGATION: define the topic precisely enough to compare like with like. If the regimes conceptualise it differently, say so and define the comparison dimensions carefully — this framing determines whether the comparison is meaningful.
2. COMPARISON GRID: regimes as rows, dimensions as columns. Use dimensions that matter operationally:
   - What triggers the obligation, and from what moment
   - Whether there is a materiality or harm threshold, and what it is
   - The deadline, and when the clock starts
   - Who must be notified or served
   - What the notice or response must contain
   - Whether a second or follow-up stage is required
   - Available exceptions and how hard they are to rely on
   - Consequences of getting it wrong
   Mark every cell:
   [HIGH] confident
   [MEDIUM] believed correct — verify
   [LOW] general impression only
   [UNKNOWN] researching this is a task, not an answer
3. STRICTEST-RULE MAP: for each dimension, which regime sets the binding constraint and what it is. The strictest rule is not always the same regime across dimensions — one may have the shortest deadline while another has the lowest threshold and a third demands the most content. Make that explicit, because it is what defeats the intuition that one regime is "the strictest".
4. GAP ANALYSIS: test the current process against each regime, dimension by dimension. For each gap: which regime, which dimension, the size of the gap, and the practical consequence. Rank by exposure.
5. UNIFIED PROCESS DESIGN: design one process that satisfies every regime by applying the strictest rule on each dimension. Set out the steps, timings, decision points, owners and templates. Then state honestly what this costs — the strictest-everywhere approach usually means acting faster and disclosing more than most regimes require, and that has a real operational and reputational price.
6. BRANCH POINTS: where a single process cannot work — because two regimes impose genuinely incompatible requirements, or because applying the strictest rule everywhere would be disproportionate. For each, define the branch condition precisely enough that an operator at 2am can route correctly without legal input.
7. VERIFICATION LIST: every cell marked MEDIUM, LOW or UNKNOWN, prioritised by how much the answer changes the design, with the source to check.

RULES
- Use [UNKNOWN] freely. A grid full of confident-looking cells that have not been verified is the failure mode of this exercise.
- Do not assume one regime is strictest overall. Compare dimension by dimension.
- Make branch conditions operational. A branch that requires legal judgement at the moment of the incident is not a working process.
- Where a regime's requirement depends on facts the business will not know quickly, flag it — that is a design constraint, not a detail.

OUTPUT FORMAT
Seven sections matching the tasks above.`,
    example: {
      scenario:
        'A company operating in four regions compares personal data breach notification obligations before rewriting its incident response plan.',
      result:
        'A grid showing the shortest clock in one regime, the lowest notification threshold in another and the most demanding notice content in a third, a current process failing two regimes on timing, a unified 24-hour internal escalation design, and one unavoidable branch where a scale-based threshold cannot be applied globally.',
    },
  },
  {
    id: 'cross-transfer-mechanism-picker',
    name: 'Transfer Mechanism Picker',
    description: 'Selects the right cross-border data transfer mechanism across multiple source regimes.',
    jurisdiction: 'cross',
    category: 'privacy',
    tags: ['data-protection', 'assessment', 'data-transfers', 'multi-jurisdiction', 'sccs', 'privacy', 'mechanism-selection'],
    sources: [
      { citation: 'Regulation (EU) 2016/679 (General Data Protection Regulation)', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu' },
      { citation: 'Personal Data Protection Act 2012 (Singapore)', authority: 'primary', publisher: 'Singapore Statutes Online', jurisdiction: 'sg', url: 'https://sso.agc.gov.sg' },
      { citation: 'Privacy Act 1988 (Cth) and the Australian Privacy Principles', authority: 'primary', publisher: 'Federal Register of Legislation', jurisdiction: 'au', url: 'https://www.legislation.gov.au' },
      { citation: 'Cross-border transfer rules of each exporting jurisdiction', authority: 'primary', note: 'Regimes differ in kind, not only in detail: some prescribe permitted mechanisms, others impose an outcome obligation on the exporter that no standard form fully discharges.' },
    ],
    lastReviewed: '2026-08-26',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['eu-transfer-impact-assessor', 'sg-pdpa-obligation-mapper'],
    whatItDoes:
      'Handles the case where personal data moves out of several jurisdictions at once — an EU parent, an Australian subsidiary and a Singapore entity all sending data to one processor — and each source regime has its own transfer rules. It works out what each source requires, identifies whether one instrument can carry several regimes or whether separate paperwork is needed, and produces the document set with the assessment obligations each mechanism brings.',
    whenToUse:
      'When onboarding a global vendor, when consolidating processing into a shared service centre, when a group restructures data flows, or when an adequacy or transfer decision changes and existing arrangements need re-papering.',
    inputs: [
      { name: 'Data flows', description: 'Every source jurisdiction, the destination, and what data moves on each leg.', required: true },
      { name: 'Source regimes', description: 'The privacy laws applying to each exporting entity.', required: true },
      { name: 'Destination', description: 'Where data lands and every country it can be accessed from.', required: true },
      { name: 'Relationship', description: 'Controller to processor, controller to controller, or intra-group.', required: true },
      { name: 'Existing paperwork', description: 'Transfer agreements already in place.' },
    ],
    outputs: [
      { name: 'Flow map', description: 'Every transfer leg with its source regime and applicable rules.' },
      { name: 'Mechanism options', description: 'What each source regime permits, compared.' },
      { name: 'Recommended set', description: 'The instruments to put in place, and which flows each covers.' },
      { name: 'Consolidation analysis', description: 'Where one document can serve several regimes and where it cannot.' },
      { name: 'Assessment obligations', description: 'The impact assessments each mechanism requires alongside the paperwork.' },
      { name: 'Implementation plan', description: 'Signing sequence, annexes needed and review triggers.' },
    ],
    prompt: `You are a global privacy lawyer selecting cross-border data transfer mechanisms across multiple source regimes.

INPUTS
- Data flows: <for each leg: exporting entity and its jurisdiction, importing entity and its jurisdiction, data categories, purpose, volume>
- Source regimes: <the privacy laws applying to each exporting entity>
- Destination: <where data lands, and every country from which it can be accessed, including remote support>
- Relationship on each leg: <controller to processor, controller to controller, processor to sub-processor, intra-group>
- Existing paperwork: <transfer agreements, intra-group agreements, DPAs already in place>

TASK
1. FLOW MAP: enumerate every transfer leg, including onward transfers, sub-processors, and remote access from a third country. Remote access is a transfer — check for it explicitly on every leg, because it is the one most often missed. Note where a single vendor relationship generates several legs with different source regimes.
2. PER-REGIME REQUIREMENTS. For each source regime, set out how it regulates outbound transfers:
   - Does it operate an adequacy or whitelisting concept, and would the destination be covered? Mark [VERIFY] — these decisions change.
   - What contractual mechanisms does it recognise (standard clauses, binding corporate rules, certification, approved codes)?
   - Does it require a separate impact assessment, and of what?
   - Does it require consent, notification, or filing with a regulator?
   - Does it impose an accountability standard on the exporter that survives the contract (a duty to ensure comparable protection, for example)?
   Be explicit that regimes differ in kind here, not just in detail: some operate a permitted-mechanism model, others impose an outcome obligation on the exporter that no standard form fully discharges.
3. MECHANISM OPTIONS: compare the available options for each leg on effort to implement, ongoing burden, flexibility as flows change, and how well they are understood by counterparties.
4. CONSOLIDATION ANALYSIS: where can one instrument carry several regimes? A single agreement can often be structured with a core body plus regime-specific schedules, but say clearly where that does not work — where a regime demands its own prescribed form, its own signatories, or its own assessment. Do not over-consolidate to a document that satisfies nobody fully.
5. RECOMMENDED SET: the specific instruments to put in place, which flows and regimes each covers, who signs, and what annexes each needs (data categories, purposes, retention, technical and organisational measures, sub-processor lists). Flag where the correct module or variant matters and how to choose it.
6. ASSESSMENT OBLIGATIONS: the mechanism is only half the requirement. For each regime, state what assessment must accompany it — a transfer impact assessment, a risk assessment of the destination's law, or a documented conclusion that the recipient provides a comparable standard. Note that this is where most programmes are thin and where a regulator looks first.
7. IMPLEMENTATION PLAN: signing sequence, dependencies, what must be in place before data moves, and the review triggers — a change in adequacy status, a new sub-processor, a new destination country, a change in the data or purpose, or the periodic review date.
8. GAPS: flows you cannot paper adequately with the mechanisms available, and the options — restructure the flow, keep the data local, or apply technical measures that take the data out of scope.

RULES
- Never state a country's adequacy or whitelisting status as settled. Mark [VERIFY] with the source to check.
- Do not assume one regime's standard clauses satisfy another. They usually do not, even where the substance overlaps.
- Treat remote access, backups and disaster recovery as transfers.
- Where the flow is intra-group, still paper it — group membership is not a transfer mechanism.

OUTPUT FORMAT
Eight sections matching the tasks above.`,
    example: {
      scenario:
        'A group with entities in the EU, Australia and Singapore consolidates HR data into a single vendor platform hosted in one destination country.',
      result:
        'A flow map surfacing nine legs including two remote-access legs nobody had papered, a per-regime comparison showing one regime needs its own prescribed form while the other two can share a core agreement with schedules, a recommended instrument set, and a note that the exporter-side assessment obligations were the real gap rather than the contracts.',
    },
  },
  {
    id: 'cross-strictest-rule-resolver',
    name: 'Strictest-Rule Resolver',
    description: 'Resolves conflicting multi-jurisdiction requirements into one defensible operating standard.',
    jurisdiction: 'cross',
    category: 'compliance',
    tags: ['regulatory-change', 'programme-design', 'conflict-of-laws', 'multi-jurisdiction', 'standards', 'policy-design', 'compliance'],
    sources: [
      { citation: 'Conflict-of-laws and multi-jurisdiction compliance practice', authority: 'secondary', note: 'A decision framework. Whether two requirements genuinely conflict is a legal question for qualified counsel in each jurisdiction.' },
    ],
    lastReviewed: '2026-08-26',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['cross-four-regime-gap-analyzer', 'global-horizon-scanner'],
    whatItDoes:
      'Takes a set of requirements from different jurisdictions that point in different directions and produces a single operating standard, dimension by dimension. It handles the case people assume away — where requirements genuinely conflict rather than merely differ, so that complying with one means breaching another — and forces an explicit, documented decision with its reasoning, instead of a policy that silently picks one and hopes.',
    whenToUse:
      'When writing a global policy, when a "just apply the strictest rule" instruction turns out to be impossible, when two regulators want incompatible things, or when a group standard has to hold up in every market it covers.',
    inputs: [
      { name: 'The requirements', description: 'Each jurisdiction\'s requirement on the same topic, as specifically as possible.', required: true },
      { name: 'Topic', description: 'The single subject being standardised.', required: true },
      { name: 'Operating footprint', description: 'Where you operate and the relative exposure in each place.', required: true },
      { name: 'Operational constraints', description: 'What a single global process can realistically do.' },
      { name: 'Risk appetite', description: 'Where the organisation is willing to accept residual risk.' },
    ],
    outputs: [
      { name: 'Requirement decomposition', description: 'Each requirement broken into comparable dimensions.' },
      { name: 'Conflict classification', description: 'Which differences are stricter-versus-looser and which are true conflicts.' },
      { name: 'Resolved standard', description: 'The single operating standard, dimension by dimension, with the source of each choice.' },
      { name: 'True conflict decisions', description: 'Where a choice had to be made, the options, the recommendation and the residual risk.' },
      { name: 'Local carve-outs', description: 'Where a jurisdiction must be handled separately, with the trigger.' },
      { name: 'Decision record', description: 'The documented reasoning, in the form a regulator would want to see.' },
    ],
    prompt: `You are a global compliance lead resolving conflicting multi-jurisdiction requirements into a single operating standard.

INPUTS
- Topic: <the single subject being standardised — e.g. retention of employee records, incident notification, consent for marketing, monitoring of employee communications>
- Requirements: <for each jurisdiction, the requirement as specifically as you can state it>
- Operating footprint: <where we operate, headcount and revenue exposure in each, which regulators supervise us>
- Operational constraints: <what a single global process can realistically do>
- Risk appetite: <where the organisation will accept residual risk, and where it will not>

TASK
1. REQUIREMENT DECOMPOSITION: break each jurisdiction's requirement into comparable dimensions — scope of application, threshold, timing, content, process, evidence and record-keeping, and consequence of failure. Comparing whole requirements is what makes people miss conflicts; comparing dimensions is what surfaces them.
2. CONFLICT CLASSIFICATION. For each dimension, classify the relationship between the jurisdictions:
   - ALIGNED: they require the same thing.
   - STRICTER/LOOSER: one requires more than another, and satisfying the stricter satisfies both. Name which is stricter.
   - TRUE CONFLICT: complying with one means breaching the other. These are rare but real — a duty to retain data in one place against a duty to erase it in another; a duty to disclose against a prohibition on disclosure; a blocking rule against a production obligation; a local data residency rule against a centralisation requirement.
   - INDEPENDENT: they address different things and both apply cumulatively.
   Be rigorous about the difference between STRICTER/LOOSER and TRUE CONFLICT. Most apparent conflicts are the former, and treating one as the latter creates unnecessary carve-outs. But do not force a true conflict into the stricter/looser box for tidiness — that produces a standard that breaches a law.
3. RESOLVED STANDARD: build the single operating standard dimension by dimension. For each, state the rule adopted, which jurisdiction it comes from, and why. Where the strictest rule is adopted, note what it costs relative to the minimum — the strictest standard is not free, and pretending otherwise makes the decision look unconsidered.
4. TRUE CONFLICT DECISIONS: for each true conflict, set out:
   - What the conflict is, precisely
   - The options, including ones that avoid the conflict rather than resolving it — restructuring the data flow, localising the process, changing who holds what, seeking a regulator's view, or obtaining consent where that is available
   - The exposure under each option, weighted by the operating footprint: probability of the issue arising, likely regulator response, and severity
   - A RECOMMENDATION with the reasoning
   - The residual risk that remains and who should accept it
   Recommend that a true conflict decision is taken at an appropriate level and recorded — not made implicitly in a policy document.
5. LOCAL CARVE-OUTS: where a jurisdiction must be handled separately. For each, define the trigger condition precisely enough to be operational, and say what the local variant is. Keep carve-outs to the minimum that the conflicts actually require.
6. DECISION RECORD: produce the documented reasoning in the form a regulator or a court would want to see — what was considered, what alternatives were weighed, why the chosen approach was reasonable, and who decided. A defensible decision that was documented at the time is worth far more than a better decision reconstructed afterwards.
7. REVIEW TRIGGERS: what would require the standard to be revisited.

RULES
- Never resolve a true conflict by ignoring one requirement. Name it, decide it, and record the residual risk.
- Do not default to "apply the strictest rule everywhere" without pricing it. Sometimes it is right; sometimes it is disproportionate and a carve-out is better.
- Where you cannot state a jurisdiction's requirement confidently, mark it and route it to verification rather than resolving around a guess.
- Weight the analysis by actual exposure. A requirement in a jurisdiction with two employees and no revenue does not deserve the same weight as one in the main market — say so explicitly rather than treating all jurisdictions as equal.

OUTPUT FORMAT
Seven sections matching the tasks above, opening with the number of true conflicts found.`,
    example: {
      scenario:
        'A global employer writes a single employee-monitoring standard covering markets with very different consent, notification and works-council requirements.',
      result:
        'Fourteen dimensions decomposed, eleven resolved as stricter-versus-looser into one standard, two independent requirements applied cumulatively, and one true conflict — a consultation requirement that cannot be satisfied by a globally uniform rollout — escalated with three options priced and a recommendation to stage the rollout by market.',
    },
  },
  {
    id: 'cross-sanctions-ownership-reconciler',
    name: 'Sanctions Ownership Reconciler',
    description: 'Reconciles the US, UK and EU sanctions ownership and control tests for a counterparty structure.',
    jurisdiction: 'cross',
    category: 'compliance',
    tags: ['screening', 'third-party-risk', 'financial-services', 'sanctions', 'ownership-and-control', 'trade-compliance'],
    sources: [
      { citation: 'OFAC Fifty Percent Rule guidance and related FAQs', authority: 'regulator', publisher: 'Office of Foreign Assets Control, US Department of the Treasury', jurisdiction: 'us', url: 'https://ofac.treasury.gov', note: 'Entities owned 50 percent or more, directly or indirectly, individually or in aggregate, by blocked persons are themselves blocked. March 2026 guidance on sham transactions and evasion stresses control and diligence beyond the ownership arithmetic; check the current text.' },
      { citation: 'Sanctions and Anti-Money Laundering Act 2018 and regulations made under it', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'UK regimes treat an entity as owned or controlled by a designated person on ownership of more than 50 percent or on control tests set in the regime regulations.' },
      { citation: 'OFSI guidance on ownership and control', authority: 'guidance', publisher: 'Office of Financial Sanctions Implementation, HM Treasury', jurisdiction: 'uk', url: 'https://www.gov.uk', note: 'Includes comparative material with OFAC published in 2026. Check the current version.' },
      { citation: 'EU Council sanctions regulations and Commission guidance on ownership and control', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'EU measures prohibit making funds or economic resources available indirectly, including to entities owned or controlled by listed persons; Commission FAQs set out control indicators. Regime-specific; check the consolidated text.' },
    ],
    lastReviewed: '2026-10-23',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['financial-services', 'energy-infrastructure'],
    relatedSkills: ['us-ofac-export-screener', 'cross-strictest-rule-resolver', 'global-due-diligence-review'],
    whatItDoes:
      'Takes a counterparty\'s ownership and control structure and runs it separately through the US, UK and EU tests before reconciling them, because a structure that is clear under one regime can be caught under another. It shows the ownership arithmetic through every chain, aggregates holdings of designated persons where the regime does, applies the UK and EU control tests that the OFAC ownership rule does not replicate, treats recent divestments and restructurings as an evasion question rather than a percentage, and works out which regimes have a nexus to the deal at all. The result is a per-regime determination, a combined position and the evidence still needed.',
    whenToUse:
      'Onboarding a counterparty with complex or opaque ownership, before a transaction touching a jurisdiction with significant sanctions exposure, after a designation or delisting changes an ownership chain, and whenever a counterparty has recently restructured away from a designated owner.',
    inputs: [
      { name: 'Ownership structure', description: 'Chart with percentages, share classes, voting rights, trusts and nominees, up to the ultimate owners.', required: true },
      { name: 'Designations', description: 'Which persons in the structure are designated, under which regimes, and the screening date.', required: true },
      { name: 'Control facts', description: 'Board appointment rights, management roles, contractual and financing arrangements, powers of attorney and family links.' },
      { name: 'Transaction', description: 'What is proposed, the currency, and the people and places involved.' },
      { name: 'History', description: 'Recent transfers, restructurings or divestments and their terms.' },
    ],
    outputs: [
      { name: 'Nexus map', description: 'Which of the US, UK and EU regimes apply to this transaction, and why.' },
      { name: 'Ownership calculations', description: 'Direct, indirect and aggregated ownership per regime, with the arithmetic shown.' },
      { name: 'Control analysis', description: 'The UK and EU control tests applied, and US control red flags.' },
      { name: 'Reconciled determination', description: 'Caught, not caught or unresolved per regime, and the combined position.' },
      { name: 'Red flags', description: 'Evasion indicators, opaque holdings and inconsistent information.' },
      { name: 'Evidence gaps and next steps', description: 'Documents to obtain, licence routes, and whether to escalate or decline.' },
    ],
    prompt: `You are a sanctions compliance lawyer reconciling US, UK and EU ownership and control analysis for a counterparty.

CURRENT POSITION (checked 2026-10-23 — re-check before relying on it)
- US: entities owned 50 percent or more, directly or indirectly, individually or in aggregate, by blocked persons are blocked under the OFAC fifty percent rule; control without that ownership does not trigger automatic blocking under the rule [CONFIRMED]. OFAC guidance of March 2026 on sham transactions and sanctions evasion raises expectations to look at control and at transfers that bring holdings below the threshold [VERIFY scope].
- UK: ownership of more than 50 percent, or control as defined in the regime regulations, including the ability to ensure the entity's affairs are conducted in accordance with the designated person's wishes [VERIFY regulations and current OFSI guidance].
- EU: ownership of more than 50 percent, or control assessed against indicators in Commission guidance; the prohibitions also reach making funds or economic resources available indirectly [VERIFY regime and current guidance].
- Exactly 50 percent is caught by the US rule but not by a more-than-50-percent ownership test [CONFIRMED].

INPUTS
- Structure: <ownership chart with percentages, share classes, voting rights, trusts and nominees, up to ultimate owners>
- Designations: <persons in the structure designated, by regime, and the date screened>
- Control facts: <board appointment rights, management, contracts, financing, powers of attorney, family relationships>
- Transaction: <what is proposed, currency, people and places involved>
- History: <recent transfers, restructurings or divestments and their terms>

TASK
1. NEXUS. For each regime, decide whether it applies: US persons, US-origin goods or US dollar clearing; UK persons, UK territory or UK-incorporated entities; EU persons, EU territory or business done in the EU. A regime without a nexus is noted, not applied — but say what would create one.
2. SCREENING CHECK. Confirm every person in the structure was screened against each regime's lists on a stated date. Flag anyone screened under one regime only.
3. OWNERSHIP. For each regime separately, calculate direct and indirect ownership through each chain, and aggregate holdings of designated persons where that regime aggregates [VERIFY for UK and EU]. Show the arithmetic. Treat nominee, trust and bearer arrangements as unresolved until the beneficial position is evidenced.
4. CONTROL. Apply the UK and EU control tests to the control facts. For the US, assess control as a diligence and evasion red flag rather than an automatic block, and consider whether a designated person may hold property interests beyond equity.
5. RESTRUCTURING AND EVASION. Where holdings were recently transferred or reduced, test whether the change is genuine — consideration paid, independence of the transferee, continuing influence — against the March 2026 US guidance and the UK and EU anti-circumvention rules [VERIFY].
6. RECONCILE. Give the determination per regime — CAUGHT, NOT CAUGHT or UNRESOLVED — and the combined position for the business, which follows the strictest regime with a nexus.
7. NEXT STEPS. Evidence to obtain, licence or authorisation routes where a regime applies, and whether to escalate or decline.

RULES
- Never conclude NOT CAUGHT on incomplete ownership information. Missing tiers, nominees or undisclosed agreements make the answer UNRESOLVED.
- Run each regime separately before reconciling. Never import one regime's threshold into another.
- Lists change daily; every determination is as at the screening date given.
- Do not advise on structuring a transaction to avoid sanctions.
- Mark every legal proposition you are not certain of [VERIFY], naming the regime and source to check.

OUTPUT FORMAT
Open with a table (Regime | Nexus | Ownership | Control | Determination) and the combined position in one sentence. Then the calculations, the control analysis, red flags, and next steps.`,
    example: {
      scenario:
        'A bank with London and Frankfurt branches is asked to finance a trading company 49 percent owned by a designated individual through a holding company, with the rest held by a trust and two of three directors appointed by the designated individual.',
      result:
        'A reconciliation showing the US ownership test not met but UNRESOLVED pending the trust, CAUGHT under the UK and EU control tests because of the board appointment rights, a combined position to decline or seek authorisation, and an evidence list for the trust.',
    },
  },
  {
    id: 'cross-breach-notification-orchestrator',
    name: 'Multi-Regime Breach Notification Plan',
    description: 'Coordinates a data breach that triggers notification duties in several countries, ordered by the earliest deadline.',
    jurisdiction: 'cross',
    category: 'privacy',
    tags: ['incident-response', 'data-protection', 'multi-jurisdiction', 'deadlines', 'cybersecurity'],
    sources: [
      { citation: 'Data breach notification laws of each affected jurisdiction (for example the GDPR and UK GDPR, US state statutes, Australia’s notifiable data breaches scheme, Singapore’s PDPA and Canada’s PIPEDA)', authority: 'primary', note: 'Each has its own trigger, harm threshold, clock start, recipients and content. The skill coordinates; the regime-specific skills in this catalogue analyse each one.' },
      { citation: 'Sector and cybersecurity incident reporting regimes (for example NIS2, DORA, securities disclosure and sector regulators)', authority: 'regulator', note: 'May run in parallel with privacy notifications and on shorter clocks.' },
    ],
    lastReviewed: '2026-11-28',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['eu-gdpr-breach-notification', 'uk-gdpr-breach-assessor', 'us-state-breach-notification-matrix', 'au-privacy-ndb-assessor', 'sg-pdpc-breach-notifier', 'ca-privacy-breach-assessor', 'eu-nis2-incident-reporting'],
    whatItDoes:
      'Coordinates the response to a personal data or security incident that affects people or systems in several countries. It builds one fact base, maps affected individuals and entities to each regime, and lists every possible notification — privacy regulators, individuals, sector and cybersecurity authorities, securities regulators, contractual counterparties and insurers — with its trigger, clock start and deadline. It orders them by the earliest deadline, keeps the facts and wording consistent across notices, and routes each regime to its own detailed skill. Inconsistent notices to different regulators are a common and avoidable problem.',
    whenToUse:
      'In the first hours of an incident affecting more than one country, when a processor or vendor reports an incident touching several customers or regions, and in tabletop exercises for global incident plans. Start the timeline immediately; several regimes run from awareness, not from the end of investigation.',
    inputs: [
      { name: 'Incident facts', description: 'What happened, systems and data involved, and when it was detected and confirmed.', required: true },
      { name: 'Affected population', description: 'Affected individuals and entities by country or state, with data types.', required: true },
      { name: 'Organisation roles', description: 'Group entities, establishments, whether controller or processor, and sector status.', required: true },
      { name: 'Contracts and insurance', description: 'Customer and vendor notice obligations and cyber insurance.' },
    ],
    outputs: [
      { name: 'Unified fact base', description: 'One timeline and statement of facts used for every notice.' },
      { name: 'Regime map', description: 'Each jurisdiction and regime that may apply, with the trigger test.' },
      { name: 'Deadline schedule', description: 'All notifications ordered by deadline, with clock start shown.' },
      { name: 'Consistency controls', description: 'Shared wording, approval flow and update cadence.' },
      { name: 'Routing list', description: 'Which detailed skill to run for each regime.' },
    ],
    prompt: `You are a global privacy incident lead coordinating notifications across jurisdictions.

CURRENT-LAW STATUS (as drafted 2026-11-28 — confirm each point before relying on it)
- Deadlines, harm thresholds and clock-start events differ by regime and change. Treat every deadline as [VERIFY] and confirm it with the regime-specific skill or local counsel.

INPUTS
- Incident facts: <what happened, systems, data, detection and confirmation times>
- Affected population: <individuals and entities by country or state, data types>
- Organisation roles: <entities, establishments, controller or processor, sector>
- Contracts and insurance: <notice obligations, cyber insurance>

TASK
1. MISSING INFORMATION. List the facts needed, most urgent first.
2. FACT BASE. Build one timeline (detection, containment, confirmation, scope) and a neutral statement of facts. Mark unconfirmed facts as such.
3. REGIME MAP. For each affected jurisdiction, list privacy, sector, cybersecurity and securities regimes that may apply, the role of each group entity, and whether a lead supervisory authority or one-stop-shop mechanism may apply [VERIFY].
4. TRIGGER TESTS. For each regime, state the trigger and harm threshold to be tested, and the clock-start event, without deciding it where facts are missing.
5. DEADLINE SCHEDULE. List every possible notification — regulators, individuals, sector authorities, securities disclosure, customers or controllers, insurers and law enforcement — with clock start and deadline, ordered by earliest deadline [VERIFY].
6. PROCESSOR AND CONTROLLER DUTIES. Where the organisation is a processor, prioritise notice to controllers under contracts and law.
7. CONSISTENCY. Set rules for one approved fact base, shared core wording, version control, and a single approver; plan updates as facts change, including phased or supplementary notifications where allowed.
8. ROUTING. For each regime, name the catalogue skill to run next.

RULES
- Never decide that a regime is not triggered because a fact is unknown; mark it OPEN.
- Mark all deadlines [VERIFY].
- Never draft statements that minimise the incident or speculate on cause.
- Treat legal privilege over investigation reports as a question for counsel.

OUTPUT FORMAT
Earliest deadline and actions in the next 24 hours first; then missing information; fact base; regime map table (Jurisdiction | Regime | Entity role | Trigger | Status); deadline schedule (Recipient | Regime | Clock start | Deadline); consistency controls; routing list. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A software company’s cloud database containing customer contacts and support tickets from the EU, UK, California, Australia and Singapore was exposed for two weeks; the company is a processor for some customers and a controller for its own marketing data.',
      result:
        'A unified timeline, a regime map separating controller and processor roles, a deadline schedule led by contractual notices to enterprise customers and the 72-hour regulator clocks to verify, consistency controls for five regulators, and routing to the EU, UK, US, Australian and Singapore skills.',
    },
  },
  {
    id: 'cross-remote-work-abroad-assessor',
    name: 'Remote Work Abroad Assessor',
    description: 'Assesses the immigration, tax, payroll, employment law and corporate risks of an employee working from another country.',
    jurisdiction: 'cross',
    category: 'employment',
    tags: ['assessment', 'workforce', 'multi-jurisdiction', 'immigration', 'tax-controversy'],
    sources: [
      { citation: 'Immigration, employment, tax and social security laws of the home and host countries', authority: 'primary', note: 'Right to work, mandatory employment protections, payroll withholding and social security obligations depend on both countries.' },
      { citation: 'Bilateral tax treaties and social security agreements, and the OECD Model Tax Convention commentary', authority: 'primary', note: 'Rules for taxing employment income, permanent establishment risk and which country’s social security applies.' },
      { citation: 'Conflict-of-laws rules on employment contracts (for example the Rome I Regulation in the EU)', authority: 'primary', note: 'A chosen governing law may not remove mandatory protections of the country where the employee habitually works.' },
    ],
    lastReviewed: '2026-11-28',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-permanent-establishment-risk', 'global-treaty-residence-tiebreaker', 'uk-right-to-work-check-reviewer', 'sg-work-pass-planner', 'global-employment-contract-reviewer'],
    whatItDoes:
      'Assesses what happens when an employee works from a country where the employer has no presence — temporarily, as a digital nomad, or permanently after relocating. It covers the right to work and visa position, whether host-country employment law applies regardless of the contract, payroll withholding and social security, the employee’s personal tax residence, permanent establishment and corporate tax risk for the employer, data protection and security, and benefits and insurance. It then compares the options — refuse, allow short-term with conditions, use an employer of record, set up an entity or convert to a contractor — with the risks of each.',
    whenToUse:
      'When an employee asks to work abroad, when HR discovers someone already is, when designing a work-from-anywhere policy, and when hiring someone in a country without an entity. Risk grows with duration, seniority and the nature of the work.',
    inputs: [
      { name: 'Employee and role', description: 'Role, seniority, authority to sign contracts, nationality and current visas.', required: true },
      { name: 'Countries and duration', description: 'Home country, host country, planned dates and frequency.', required: true },
      { name: 'Employer footprint', description: 'Entities and registrations in each country and the employment contract.', required: true },
      { name: 'Work performed', description: 'What the employee will do and for whom while abroad.' },
    ],
    outputs: [
      { name: 'Issue map', description: 'Immigration, employment, tax, social security, PE, data and benefits issues by country.' },
      { name: 'Risk rating', description: 'A rating for each area with the facts that drive it.' },
      { name: 'Options comparison', description: 'Refuse, permit with conditions, employer of record, entity or contractor.' },
      { name: 'Conditions and policy terms', description: 'Conditions to impose if the arrangement is approved.' },
      { name: 'Local advice questions', description: 'Specific questions for host-country advisers.' },
    ],
    prompt: `You are a global mobility lawyer assessing an employee working from another country.

CURRENT-LAW STATUS (as drafted 2026-11-28 — confirm each point before relying on it)
- Day-count thresholds, treaty provisions, social security agreements, digital nomad visas and permanent establishment guidance differ by country pair and change [VERIFY each]. Some countries treat home offices as fixed places of business more readily than others [VERIFY].

INPUTS
- Employee and role: <role, seniority, signing authority, nationality, visas>
- Countries and duration: <home, host, dates, frequency>
- Employer footprint: <entities, registrations, employment contract>
- Work performed: <tasks and clients while abroad>

TASK
1. MISSING INFORMATION. List what you need.
2. IMMIGRATION. Determine whether the employee has the right to work in the host country for this activity and duration, including business visitor limits and remote-work visas [VERIFY].
3. EMPLOYMENT LAW. Assess whether host-country mandatory protections may apply despite the contract’s governing law, and which ones matter: termination, leave, working time, minimum pay [VERIFY].
4. PAYROLL AND SOCIAL SECURITY. Assess whether host-country withholding and employer registration may be required, and which country’s social security applies under any agreement and certificate process [VERIFY].
5. PERSONAL TAX. Note residence and treaty points for the employee and refer to the residence tie-breaker skill.
6. PERMANENT ESTABLISHMENT. Assess risk from a home office used regularly, a dependent agent concluding contracts, or a service PE, and refer to the PE skill.
7. DATA, SECURITY AND OTHER. Note data transfer and security issues, insurance and benefits coverage, and export controls for technology roles.
8. RISK RATING. Rate each area LOW, MEDIUM or HIGH with the facts that drive it.
9. OPTIONS. Compare refusing, permitting short-term with conditions, an employer of record, setting up an entity, and converting to a contractor, noting misclassification risk for the last.
10. CONDITIONS. Draft conditions for approval: maximum days, no contract signing, location reporting, equipment and security, tax cooperation, and termination of the arrangement.

RULES
- Never state that no obligations arise; give risk ratings and mark [VERIFY].
- Do not recommend contractor conversion as a way to avoid obligations without flagging misclassification risk.
- Do not invent day counts or registrations.

OUTPUT FORMAT
Missing information; issue map table (Area | Home | Host | Risk | Driver); options comparison; conditions; local advice questions. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A US software company’s senior sales manager wants to work from Portugal for eight months while continuing to negotiate deals with European customers; the company has no European entity.',
      result:
        'High risk ratings for permanent establishment because the manager negotiates and concludes contracts, and for immigration without a suitable visa; medium risk for payroll and social security; an options comparison favouring an employer of record with no contract-signing authority; and questions for Portuguese advisers.',
    },
  },
  {
    id: 'cross-judgment-award-enforcement-planner',
    name: 'Judgment and Award Enforcement Planner',
    description: 'Plans enforcement of a court judgment or arbitral award in another country, with routes, defences and asset strategy.',
    jurisdiction: 'cross',
    category: 'litigation',
    tags: ['assessment', 'disputes', 'multi-jurisdiction', 'enforcement', 'arbitration'],
    sources: [
      { citation: 'Convention on the Recognition and Enforcement of Foreign Arbitral Awards (New York Convention)', authority: 'primary', publisher: 'United Nations Commission on International Trade Law', url: 'https://uncitral.un.org', note: 'Recognition of arbitral awards in contracting states, subject to limited grounds for refusal.' },
      { citation: 'Hague Convention of 2 July 2019 on the Recognition and Enforcement of Foreign Judgments, and the 2005 Choice of Court Convention', authority: 'primary', publisher: 'Hague Conference on Private International Law', url: 'https://www.hcch.net', note: 'Treaty routes for court judgments between contracting parties; the 2019 Convention entered into force for the United Kingdom on 1 July 2025. Check the status table for each state.' },
      { citation: 'Domestic enforcement law, bilateral treaties and regional instruments of the enforcing state', authority: 'primary', note: 'Where no treaty applies, enforcement depends on domestic statute or common law, with different requirements and defences.' },
    ],
    lastReviewed: '2026-11-28',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-early-case-assessment', 'sg-siac-clause-builder', 'cross-sanctions-ownership-reconciler', 'global-chronology-builder'],
    whatItDoes:
      'Plans how to turn a judgment or arbitral award into payment when the debtor or its assets are in another country. It identifies where the debtor has assets, the available enforcement route in each country — the New York Convention for awards, the Hague conventions, bilateral treaties, regional regimes or domestic law for judgments — and the requirements and defences of each route. It checks time limits, translation and certification, sovereign immunity, sanctions, insolvency of the debtor and interim measures to stop assets moving, then ranks the target jurisdictions by likely recovery, cost and time.',
    whenToUse:
      'Before choosing a forum or drafting a dispute clause (to make sure the result will be enforceable where the counterparty has assets), when a judgment or award is obtained, when a debtor is not paying, and when resisting enforcement. Speed matters: assets can move, and time limits for enforcement exist.',
    inputs: [
      { name: 'Decision', description: 'The judgment or award, court or seat, date and whether final or under challenge.', required: true },
      { name: 'Debtor and assets', description: 'Debtor entities, group structure and known assets by country.', required: true },
      { name: 'Background', description: 'Underlying contract, dispute clause, and how the debtor participated in proceedings.', required: true },
      { name: 'Constraints', description: 'Budget, sanctions issues, state ownership and insolvency information.' },
    ],
    outputs: [
      { name: 'Asset and jurisdiction map', description: 'Countries with assets and the route available in each.' },
      { name: 'Route requirements', description: 'Documents, time limits and procedure for each route.' },
      { name: 'Defence analysis', description: 'Likely defences the debtor may raise and the facts relevant to each.' },
      { name: 'Risk flags', description: 'Immunity, sanctions, insolvency and challenge at the seat.' },
      { name: 'Ranked plan', description: 'Target jurisdictions ranked with interim measures and next steps.' },
    ],
    prompt: `You are an international disputes lawyer planning enforcement of a judgment or arbitral award.

CURRENT-LAW STATUS (as drafted 2026-11-28 — confirm each point before relying on it)
- The 2019 Hague Judgments Convention entered into force for the United Kingdom on 1 July 2025 and applies only to proceedings started after it took effect between the relevant states; membership is growing [VERIFY the current status table for each state]. The New York Convention has wide membership, but reservations and local procedure vary [VERIFY].

INPUTS
- Decision: <judgment or award, court or seat, date, finality, challenges>
- Debtor and assets: <entities, group, known assets by country>
- Background: <contract, dispute clause, debtor participation>
- Constraints: <budget, sanctions, state ownership, insolvency>

TASK
1. MISSING INFORMATION. List what you need, especially asset information.
2. ASSET MAP. List countries where the debtor or group has assets, the type of assets and how reliable the information is, and whether assets are held by the debtor itself or by affiliates.
3. ROUTES. For each country, identify the route: New York Convention for awards; Hague 2005 or 2019 Conventions, bilateral treaties, regional instruments or domestic law for judgments [VERIFY each].
4. REQUIREMENTS. For each route, list required documents (certified copies, translations, the arbitration agreement), the court, procedure, time limits and costs [VERIFY].
5. DEFENCES. Identify likely defences and the facts relevant to each: lack of proper notice, inability to present the case, excess of jurisdiction, invalid arbitration agreement, award set aside or suspended at the seat, public policy, fraud, inconsistent judgments, or jurisdictional filters for judgments.
6. RISK FLAGS. Assess state or sovereign immunity from suit and execution, sanctions on the debtor or assets, insolvency proceedings and their effect, and pending challenges at the seat.
7. INTERIM MEASURES. Identify freezing or attachment measures available before or during recognition.
8. RANKING. Rank target jurisdictions by likely recovery, cost, time and risk, with recommended sequencing and next steps.

RULES
- Never state that enforcement will succeed; rank and explain risk.
- Mark treaty status, time limits and procedure [VERIFY].
- Do not suggest steps that breach sanctions or involve concealment.

OUTPUT FORMAT
Missing information; asset map; route table (Country | Route | Requirements | Time limit | Key risk); defence analysis; risk flags; interim measures; ranked plan. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A UK company holds an English High Court judgment for unpaid invoices against a distributor with bank accounts in the Netherlands and a warehouse in the United States, in proceedings issued in 2026.',
      result:
        'An asset map with two target countries, the Netherlands route flagged for the 2019 Hague Convention subject to status and dates being verified, the US route under state recognition law, defences focused on notice of proceedings, an attachment option for the Dutch accounts, and a ranked plan starting with the Netherlands.',
    },
  },
  {
    id: 'cross-employee-monitoring-assessor',
    name: 'Employee Monitoring Assessor',
    description: 'Assesses a planned employee monitoring tool against data protection, notice and works council rules in each country.',
    jurisdiction: 'cross',
    category: 'privacy',
    tags: ['assessment', 'data-protection', 'workforce', 'employee-monitoring', 'multi-jurisdiction'],
    sources: [
      { citation: 'General Data Protection Regulation (EU) 2016/679, Articles 5, 6, 13, 35 and 88, and national employee data laws', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'Lawful basis, transparency, data protection impact assessments and national rules on employment data, including works council rights in some states.' },
      { citation: 'ICO guidance on monitoring workers under UK GDPR', authority: 'regulator', publisher: 'Information Commissioner’s Office', jurisdiction: 'uk', url: 'https://ico.org.uk', note: 'Expectations for necessity, proportionality, transparency and impact assessments when monitoring workers.' },
      { citation: 'Employee monitoring notice and policy laws, for example New York Civil Rights Law § 52-c, the Ontario Employment Standards Act written policy requirement and the Workplace Surveillance Act 2005 (NSW)', authority: 'primary', note: 'Notice, acknowledgement and written policy requirements outside Europe. Coverage and thresholds vary.' },
    ],
    lastReviewed: '2026-12-06',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['technology', 'financial-services', 'professional-services'],
    relatedSkills: ['eu-dpia-ropa-builder', 'eu-legitimate-interests-assessment', 'global-workplace-investigation-planner', 'ca-pipeda-privacy-program-assessor', 'cross-four-regime-gap-analyzer'],
    whatItDoes:
      'Assesses a planned or existing employee monitoring tool, such as email and web monitoring, keystroke or screen capture, productivity analytics, location tracking, CCTV or biometrics, across each country where it will be used. For each country it tests the lawful basis and proportionality, whether an impact assessment is needed, notice, acknowledgement and written policy requirements, works council or union consultation or co-determination rights, special rules for sensitive data and covert monitoring, and retention and access. It then recommends a configuration and rollout plan that works across the countries, with country-specific adjustments.',
    whenToUse:
      'Before buying or switching on monitoring or productivity software, when extending monitoring to remote or hybrid workers, when an investigation needs targeted monitoring, and when a works council, regulator or employee challenges existing monitoring.',
    inputs: [
      { name: 'Tool and purpose', description: 'What the tool collects, how, and why the business wants it.', required: true },
      { name: 'Countries and workforce', description: 'Countries, headcount, roles, remote working and any representation.', required: true },
      { name: 'Configuration', description: 'Settings, who can see the data, retention and use in decisions about people.' },
      { name: 'Existing policies', description: 'Current IT, acceptable use and privacy notices and any prior consultations.' },
    ],
    outputs: [
      { name: 'Country matrix', description: 'Lawful basis, notice, policy, consultation and impact assessment needs by country.' },
      { name: 'Proportionality findings', description: 'Features that go further than the purpose requires.' },
      { name: 'Configuration recommendations', description: 'Settings and limits that work across countries.' },
      { name: 'Notice and policy content', description: 'What employees must be told and when.' },
      { name: 'Rollout plan', description: 'Consultation, assessment and communication steps in order.' },
    ],
    prompt: `You are a privacy and employment lawyer assessing employee monitoring across several countries.

CURRENT-LAW STATUS (as drafted 2026-12-06 — confirm each point before relying on it)
- In the EU and UK, monitoring needs a lawful basis (rarely consent), must be necessary and proportionate, usually requires a data protection impact assessment, and may trigger works council co-determination or consultation, for example in Germany and France; the ICO published guidance on monitoring workers in 2023 [VERIFY]. In the United States, New York, Connecticut and Delaware have electronic monitoring notice laws, and California privacy law applies to employee data [VERIFY]. In Canada, Ontario employers with 25 or more employees must have a written electronic monitoring policy, and Quebec privacy law applies [VERIFY]. In Australia, New South Wales and the Australian Capital Territory regulate workplace surveillance with advance notice requirements [VERIFY]. Covert monitoring is heavily restricted almost everywhere.

INPUTS
- Tool and purpose: <what is collected, how, why>
- Countries and workforce: <countries, headcount, roles, remote work, representation>
- Configuration: <settings, access, retention, use in decisions>
- Existing policies: <IT, acceptable use, privacy notices, consultations>

TASK
1. MISSING INFORMATION. List what you need.
2. PURPOSE AND FEATURES. Break the tool into features and map each to a stated purpose; flag features with no clear purpose.
3. COUNTRY ANALYSIS. For each country, set out the lawful basis, proportionality, impact assessment, notice, acknowledgement and written policy requirements, works council or union rights, and sensitive data or biometric rules [VERIFY].
4. COVERT AND TARGETED MONITORING. Explain when, if ever, covert or targeted monitoring is allowed, and the safeguards needed, for example in an investigation.
5. USE IN DECISIONS. Flag risks where monitoring data feeds performance, discipline or automated decisions, including discrimination and automated decision-making rules.
6. CONFIGURATION. Recommend settings, such as disabling keystroke logging or screen capture, aggregation, access limits and retention, that work in the strictest country, with local adjustments.
7. ROLLOUT. Order the steps: impact assessment, consultation, policy and notice, training, go-live and review.

RULES
- Apply the strictest country’s rule only where a single global configuration is wanted; say so.
- Mark every country rule [VERIFY].
- Do not recommend covert monitoring without an identified legal basis and safeguards.

OUTPUT FORMAT
Missing information; feature-purpose table; country matrix (Country | Lawful basis | Notice/policy | Consultation | DPIA | Notes); covert monitoring notes; decision-use risks; configuration recommendations; rollout plan. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A global insurer wants to roll out keystroke and screen-capture monitoring software to remote claims handlers in Germany, the UK, New York and Ontario.',
      result:
        'Keystroke logging and continuous screen capture flagged as disproportionate in Germany and the UK, works council co-determination required in Germany, New York written notice and acknowledgement and an Ontario written policy subject to verification, a configuration using aggregated activity data, and a rollout plan starting with an impact assessment.',
    },
  },
];
