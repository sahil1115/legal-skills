import type { Skill, SkillSource } from '../../types/skill';

/**
 * Global dispute procedure and practice management: mediation, starting an
 * arbitration, records retention and conflict checks.
 *
 * These are workflow skills that apply under any law, but each depends on
 * local rules at specific points (limitation, privilege, professional
 * conduct). Prompts ask for the governing rules first and tag those points.
 */

const ARB_RULES: SkillSource = { citation: 'Institutional arbitration rules: ICC (2021), LCIA (2020), SIAC (2025), HKIAC (2024), ICDR (2021) and UNCITRAL (2021)', authority: 'regulator', jurisdiction: 'global', note: 'Commencement, fees, emergency relief, expedited procedure, joinder and consolidation. Use the version in force when the arbitration starts, unless the clause says otherwise.' };
const NY_CONVENTION: SkillSource = { citation: 'New York Convention on the Recognition and Enforcement of Foreign Arbitral Awards (1958) and the UNCITRAL Model Law', authority: 'primary', publisher: 'United Nations Commission on International Trade Law', jurisdiction: 'global', url: 'https://uncitral.un.org', note: 'Enforceability of awards and the default procedural law at many seats.' };

export const globalProceedingsSkills: Skill[] = [
  {
    id: 'global-mediation-statement-builder',
    name: 'Mediation Statement Builder',
    description: 'Prepares for a mediation: the exchanged statement, a confidential note for the mediator, and a negotiation plan.',
    jurisdiction: 'global',
    category: 'litigation',
    tags: ['drafting', 'disputes', 'mediation', 'settlement', 'negotiation'],
    sources: [
      { citation: 'Singapore Convention on Mediation (United Nations Convention on International Settlement Agreements Resulting from Mediation, 2018)', authority: 'primary', publisher: 'United Nations Commission on International Trade Law', jurisdiction: 'global', url: 'https://uncitral.un.org', note: 'Enforcement of international mediated settlement agreements in states that have ratified it.' },
      { citation: 'Local rules on mediation confidentiality, without prejudice privilege and court-ordered ADR', authority: 'primary', note: 'For example the US Uniform Mediation Act where adopted, and the English courts’ power to order parties to engage in ADR. Protection differs by jurisdiction.' },
      { citation: 'Mediation practice guidance from bodies such as CEDR, JAMS and the Singapore International Mediation Centre', authority: 'secondary', jurisdiction: 'global', note: 'Statement formats and process norms.' },
    ],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-settlement-position-analyser', 'global-settlement-agreement-reviewer', 'global-chronology-builder', 'global-early-case-assessment'],
    whatItDoes:
      'Prepares a party for mediation. It drafts the statement exchanged with the other side, written to persuade the opposing decision-maker rather than a judge, and a separate confidential note for the mediator setting out the real obstacles to settlement. It builds the negotiation plan: opening offer, planned concessions, the walk-away point and the non-money terms that can close a gap. It also drafts the heads of a settlement so a deal can be signed on the day.',
    whenToUse:
      'When a mediation date is set, when a court or contract requires an attempt at mediation, or when a client is unsure whether mediation is worth the cost at this stage.',
    inputs: [
      { name: 'Dispute summary', description: 'Claims, defences, amounts, procedural stage and key documents.', required: true },
      { name: 'Valuation', description: 'Risk-adjusted value of the claim and costs to trial, or the output of a settlement valuation.', required: true },
      { name: 'Client interests', description: 'What the client really needs: money, timing, relationship, publicity, precedent.', required: true },
      { name: 'Mediation details', description: 'Mediator, format, date, who will attend for each side and their authority.' },
    ],
    outputs: [
      { name: 'Position statement', description: 'The statement exchanged with the other side.' },
      { name: 'Confidential mediator note', description: 'Real interests, obstacles and the room to move, for the mediator only.' },
      { name: 'Negotiation plan', description: 'Opening, concession steps, walk-away point and trade-offs.' },
      { name: 'Settlement heads', description: 'Draft terms ready to sign on the day.' },
    ],
    prompt: `You are a dispute resolution lawyer preparing a client for mediation.

INPUTS
- Dispute summary: <claims, defences, amounts, procedural stage, key documents>
- Valuation: <risk-adjusted value and costs to trial, or a settlement valuation>
- Client interests: <money, timing, relationship, publicity, precedent>
- Mediation details (optional): <mediator, format, date, attendees and their authority>

TASK
1. MISSING INFORMATION. List gaps. Confirm who will attend with full authority to settle.
2. TIMING. Say whether mediation now is likely to work, given what each side still needs to know, and what could be done beforehand.
3. POSITION STATEMENT. Draft a statement of no more than a set length to be exchanged: short background, the two or three points that most damage the other side's case, the costs and risks they face, and an opening for settlement. Write it for the other side's decision-maker, not a judge. Leave out anything the client would not want the other side to know.
4. CONFIDENTIAL NOTE. Draft a separate note for the mediator only: the client's real interests, obstacles to settlement (internal politics, insurers, accounting, pride), facts the client is worried about, and the realistic range. Mark it confidential to the mediator.
5. NEGOTIATION PLAN. Set the opening figure with its justification, planned concession steps, the walk-away point tied to the valuation, and non-money terms that can bridge a gap (payment timing, apology, future business, confidentiality, non-disparagement, costs, tax treatment of payments).
6. OPENING SESSION. Draft short remarks for the client or lawyer, or advise against a joint opening session.
7. SETTLEMENT HEADS. Draft heads of terms: parties, payment and timing, releases and their scope, confidentiality, no admission, tax, discontinuance of proceedings, conditions, governing law and enforcement. Flag whether the Singapore Convention could apply to a cross-border settlement [VERIFY].
8. CONFIDENTIALITY. Explain the confidentiality and without prejudice protection that applies, and its exceptions, under the governing law [VERIFY].

RULES
- Keep the exchanged statement and the confidential note strictly separate.
- Never overstate the client's case to the mediator; mediators discount advocates who do.
- Do not put anything in the statement that waives privilege over legal advice.
- Mark local rules on confidentiality and enforcement [VERIFY].

OUTPUT FORMAT
Start with whether to mediate now and the walk-away point. Then the position statement, the confidential mediator note, the negotiation plan (Round | Our move | Expected response | Next step), opening remarks and the settlement heads. Close with: Authority check; [VERIFY] points.`,
    example: {
      scenario:
        'A software vendor and a retailer are mediating a $6 million claim over a failed implementation, six months before trial. The vendor’s risk-adjusted exposure is about $2.5 million, and it wants to keep the retailer as a customer.',
      result:
        'A four-page position statement focusing on the retailer’s change requests and its own share of delay, and a confidential note telling the mediator the vendor values the relationship and can offer service credits. A negotiation plan opens at $750,000 and walks away above $2.4 million, and the settlement heads combine cash, credits and a new statement of work.',
    },
  },
  {
    id: 'global-arbitration-commencement-planner',
    name: 'Arbitration Commencement Planner',
    description: 'Plans starting or answering an arbitration under ICC, LCIA, SIAC, HKIAC, ICDR or UNCITRAL rules.',
    jurisdiction: 'global',
    category: 'litigation',
    tags: ['drafting', 'disputes', 'arbitration', 'deadlines', 'cross-border'],
    sources: [
      ARB_RULES,
      NY_CONVENTION,
      { citation: 'Arbitration law of the seat (for example the UK Arbitration Act 1996 as amended by the Arbitration Act 2025, the Singapore International Arbitration Act and the US Federal Arbitration Act)', authority: 'primary', note: 'Court support, interim measures, challenges and the law governing the arbitration agreement. The 2025 UK amendments came into force in August 2025.' },
      { citation: 'IBA Rules on the Taking of Evidence and IBA Guidelines on Conflicts of Interest', authority: 'secondary', publisher: 'International Bar Association', jurisdiction: 'global', url: 'https://www.ibanet.org', note: 'Soft law commonly adopted for document production and arbitrator disclosure.' },
    ],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['sg-siac-clause-builder', 'global-arbitration-issues-matrix', 'global-arbitrator-conflict-check', 'cross-judgment-award-enforcement-planner'],
    whatItDoes:
      'Takes an arbitration clause and a dispute and plans the first steps for a claimant or respondent. It reads the clause for institution, rules, seat, number of arbitrators and any steps that must come first, checks limitation and how the rules define commencement, and decides on emergency or court interim relief. It handles multiple contracts and parties through joinder or consolidation, and drafts the request or answer with the nomination of an arbitrator and the fees to pay. It ends with a timetable to the constitution of the tribunal.',
    whenToUse:
      'When a dispute under a contract with an arbitration clause cannot be settled, when a limitation date is close, when urgent relief is needed before a tribunal exists, or when a request for arbitration has been received.',
    inputs: [
      { name: 'Arbitration clause and contracts', description: 'Every relevant contract and its dispute resolution clause.', required: true },
      { name: 'Dispute', description: 'Claims or defences, amounts, key dates and the remedies wanted.', required: true },
      { name: 'Side', description: 'Claimant or respondent, and the date of any request received.', required: true },
      { name: 'Urgency and enforcement', description: 'Need for interim relief, location of the other side’s assets, and funding.' },
    ],
    outputs: [
      { name: 'Clause analysis', description: 'Institution, rules, seat, tribunal, language, pre-conditions and defects.' },
      { name: 'Deadline and limitation table', description: 'Limitation dates, pre-arbitration steps and rule-based deadlines.' },
      { name: 'Interim relief plan', description: 'Emergency arbitrator, expedited procedure or court relief, and where.' },
      { name: 'Draft request or answer', description: 'Structured draft with the nomination and fees.' },
    ],
    prompt: `You are an international arbitration lawyer starting or answering an arbitration.

INPUTS
- Arbitration clause and contracts: <every relevant contract and its dispute clause>
- Dispute: <claims or defences, amounts, key dates, remedies>
- Side: <claimant or respondent; date any request was received>
- Urgency and enforcement (optional): <interim relief needs; asset locations; funding>

TASK
1. MISSING INFORMATION. List gaps.
2. CLAUSE. Identify the institution and rules (and which version applies), seat, number and method of appointment of arbitrators, language, and the law governing the arbitration agreement (noting the 2025 UK default rule where the seat is in England, Wales or Northern Ireland [VERIFY]). Flag defects such as a wrong institution name or inconsistent clauses across contracts.
3. PRE-CONDITIONS. Identify negotiation, mediation or expert steps that must come first, whether they are conditions precedent under the governing law [VERIFY], and how to satisfy them quickly.
4. LIMITATION. Compute limitation dates under the applicable law [VERIFY], and explain when the arbitration counts as commenced under the rules (usually receipt of the request by the institution or the respondent) [VERIFY].
5. MULTIPLE CONTRACTS AND PARTIES. Decide whether one arbitration can cover several contracts and parties, or whether joinder or consolidation is needed, under the rules [VERIFY].
6. INTERIM RELIEF. Compare the emergency arbitrator, the expedited procedure (and its value thresholds [VERIFY]), and court relief at the seat or where assets sit. Note whether an emergency decision is enforceable where needed [VERIFY].
7. TRIBUNAL. Recommend a profile for a party-nominated arbitrator, nationality issues for the chair, disclosure and conflict checks, and early security for costs or funding disclosure points.
8. DRAFT. Draft the request (or answer and any counterclaim and jurisdiction objection): parties and counsel, the agreement and the clause, the relationship and dispute, claims and relief, amounts, procedural proposals and the nomination. Note the registration fee and advance on costs [VERIFY].
9. TIMETABLE. Give dates to the constitution of the tribunal and the first procedural conference.

RULES
- Do not state rule numbers, fees or time limits as fact; mark each [VERIFY] against the current rules.
- Do not start the arbitration in a way that breaches a pre-condition without explaining the risk.
- Keep claims within the clause's scope; flag claims that may belong in court.
- Think about enforcement from the first step: where are the assets, and is that state a Convention state?

OUTPUT FORMAT
Start with the commencement deadline driven by limitation and the recommended first step. Then the clause analysis, the deadline table (Date | Step | Source), the interim relief plan, the draft request or answer and the timetable. Close with: Questions for the client; [VERIFY] points.`,
    example: {
      scenario:
        'An Indian EPC contractor is owed $18 million by a Vietnamese power company under three related contracts, two with SIAC clauses seated in Singapore and one with an ICC clause. The contracts require 60 days of executive negotiation first, and the employer is about to call a performance bond.',
      result:
        'Recommends starting the SIAC arbitration under the 2025 rules and arguing for consolidation, while treating the ICC contract separately. Shows how to document the negotiation step quickly, recommends urgent relief against the bond call through an SIAC emergency arbitrator or the Singapore courts, and drafts the notice of arbitration with a nominee profile and a timetable.',
    },
  },
  {
    id: 'global-records-retention-schedule-builder',
    name: 'Records Retention Schedule Builder',
    description: 'Builds a records retention schedule with legal minimums, privacy maximums, triggers and legal hold overrides.',
    jurisdiction: 'global',
    category: 'compliance',
    tags: ['programme-design', 'data-protection', 'recordkeeping', 'legal-ops', 'policy'],
    sources: [
      { citation: 'Statutory record-keeping requirements in tax, company, employment, financial services and health law of each country', authority: 'primary', note: 'Minimum retention periods vary by record type and country.' },
      { citation: 'Storage limitation principle under the GDPR, the UK GDPR and similar privacy laws', authority: 'primary', jurisdiction: 'global', note: 'Personal data may not be kept longer than needed for its purpose.' },
      { citation: 'Rules on preservation and spoliation, such as Federal Rule of Civil Procedure 37(e)', authority: 'primary', publisher: 'United States Courts', jurisdiction: 'us', url: 'https://www.uscourts.gov', note: 'Duty to preserve once litigation is reasonably anticipated, which overrides disposal schedules.' },
      { citation: 'ISO 15489 records management standard and ARMA principles', authority: 'secondary', jurisdiction: 'global', note: 'Practice frameworks for classification and disposition.' },
    ],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-litigation-hold-builder', 'eu-dpia-ropa-builder', 'global-policy-drafter', 'global-regulation-obligation-mapper'],
    whatItDoes:
      'Builds a retention schedule that a business can actually run. It groups records into a small number of classes, sets each class’s retention from the longest legal minimum and the shortest privacy-driven maximum in each country, and defines the event that starts the clock. It covers systems that are usually forgotten, such as chat, collaboration tools, call recordings, AI meeting transcripts and backups, and sets the legal hold override and a disposal process with records of what was destroyed. It flags messaging practices that regulators have fined.',
    whenToUse:
      'When a business has no retention schedule, has one nobody follows, is moving to new systems, is reducing stored personal data, or has had an e-discovery or regulator request that exposed gaps.',
    inputs: [
      { name: 'Business profile', description: 'Industries, regulators, countries of operation and whether any entity is listed or regulated.', required: true },
      { name: 'Record types and systems', description: 'What records exist and where they live: email, chat, file shares, CRM, HR, finance, recordings, backups.', required: true },
      { name: 'Current practice', description: 'Existing policy, auto-delete settings, legal holds and known problems.' },
      { name: 'Priorities', description: 'Cost, privacy risk, litigation readiness or regulator expectations.' },
    ],
    outputs: [
      { name: 'Retention schedule', description: 'Record classes with period, trigger, owner, system and legal basis.' },
      { name: 'Conflicts register', description: 'Where a legal minimum and a privacy maximum pull in different directions, and the resolution.' },
      { name: 'Hold and disposal procedure', description: 'Legal hold override, disposal approval and destruction logs.' },
      { name: 'Implementation plan', description: 'System settings, ephemeral messaging rules and rollout steps.' },
    ],
    prompt: `You are a records management and privacy lawyer building a retention schedule.

INPUTS
- Business profile: <industries, regulators, countries, listed or regulated entities>
- Record types and systems: <records and where they live>
- Current practice (optional): <policy, auto-delete, legal holds, known problems>
- Priorities (optional): <cost, privacy, litigation readiness, regulators>

TASK
1. MISSING INFORMATION. List gaps, including countries and regulated activities.
2. CLASSES. Group records into no more than about 25 classes that staff can apply (for example contracts, accounting, payroll, personnel files, recruitment, customer support, marketing, product, board and corporate, regulatory filings, litigation).
3. MINIMUMS. For each class and country, identify the legal minimum retention and its source [VERIFY each period]. Where several apply, the longest wins.
4. MAXIMUMS. For classes with personal data, set a maximum under the storage limitation principle. Justify each period by purpose.
5. TRIGGERS. Define when the clock starts for each class (end of contract, end of employment, end of financial year, closure of a matter), not just "date created".
6. CONFLICTS. Record where minimums and maximums conflict, and resolve them by keeping only the data needed for the legal purpose.
7. SYSTEMS. Map each class to systems and automatic deletion settings. Cover chat and collaboration tools, call and meeting recordings, AI-generated transcripts and summaries, personal devices, and backups (and how they age out).
8. LEGAL HOLD. Define the override: who can impose and release a hold, how it suspends deletion in each system, and the rule that a hold beats the schedule. Explain the risk of sanctions for destroying records once litigation is reasonably anticipated.
9. MESSAGING. Set rules on ephemeral and off-channel messaging, noting regulator enforcement in regulated sectors [VERIFY].
10. DISPOSAL AND ROLLOUT. Define disposal approval, destruction logs and a rollout plan.

RULES
- Every retention period is [VERIFY] with the statute or regulator named; do not invent periods.
- Do not recommend deleting anything subject to a hold, an open request from an individual, or a regulator inquiry.
- Prefer fewer, clearer classes over precision nobody will follow.
- Separate legal requirements from business preferences.

OUTPUT FORMAT
Start with the five highest-risk gaps. Then the schedule (Class | Examples | Countries | Minimum | Maximum | Trigger | System | Owner | Source), the conflicts register, the hold and disposal procedure and the implementation plan. Close with: Questions for the business; [VERIFY] points.`,
    example: {
      scenario:
        'A fintech with staff in the UK, Ireland and the US keeps everything forever in email, Slack and Google Drive, records sales calls, and uses an AI tool that transcribes every meeting. A regulator review is coming.',
      result:
        'A 20-class schedule with country-specific minimums marked for checking and privacy maximums for customer and HR data. It sets triggers such as end of customer relationship and adds rules for recordings, transcripts and Slack auto-delete. A hold procedure overrides deletion in each system, and a rule bans off-channel messaging for business decisions.',
    },
  },
  {
    id: 'global-conflict-check',
    name: 'Law Firm Conflict Check',
    description: 'Runs a conflict of interest check on a new matter or lateral hire and drafts the waiver or non-engagement letter.',
    jurisdiction: 'global',
    category: 'compliance',
    tags: ['screening', 'legal-ops', 'conflicts', 'client-intake', 'professional-responsibility'],
    sources: [
      { citation: 'ABA Model Rules of Professional Conduct and state rules of professional conduct', authority: 'primary', publisher: 'American Bar Association and state courts', jurisdiction: 'us', url: 'https://www.americanbar.org', note: 'Current and former client conflicts, imputation, screening, prospective clients and organisational clients. States adopt the model rules with variations.' },
      { citation: 'SRA Code of Conduct for Solicitors and for Firms', authority: 'regulator', publisher: 'Solicitors Regulation Authority', jurisdiction: 'uk', url: 'https://www.sra.org.uk', note: 'Own-interest and client conflicts, the limited exceptions, and confidentiality duties. England and Wales.' },
      { citation: 'Professional conduct rules of other jurisdictions (for example Canadian law society codes, the Australian Solicitors’ Conduct Rules and the Singapore Legal Profession (Professional Conduct) Rules)', authority: 'primary', jurisdiction: 'global', note: 'Tests for conflicts and the effectiveness of information barriers differ by jurisdiction.' },
    ],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['professional-services'],
    relatedSkills: ['global-engagement-letter-builder', 'global-legal-intake-triage', 'global-arbitrator-conflict-check', 'global-kyc-file-checker'],
    whatItDoes:
      'Takes a proposed matter or lateral hire and the results of a conflicts database search, and decides whether the firm can act. It sorts the hits into current-client, former-client, prospective-client, positional and own-interest conflicts under the rules of the firm’s jurisdiction, and tests whether each can be waived and whether an information barrier would be effective. It drafts the consent request, the information barrier memo, or a non-engagement letter, and it flags the shortcut of dropping a current client to take a new one.',
    whenToUse:
      'At new matter intake, when a hit comes back from the conflicts search, when a lateral partner or team joins with their client lists, when a corporate client is acquired, or when a prospective client has shared confidential information and then not engaged the firm.',
    inputs: [
      { name: 'Proposed matter', description: 'Client, all adverse and related parties, the subject matter and the scope of work.', required: true },
      { name: 'Search results', description: 'Hits from the conflicts database: client, matter, lawyer, status and dates.', required: true },
      { name: 'Firm and jurisdiction', description: 'Where the firm and the lawyers practise, and the conduct rules that apply.', required: true },
      { name: 'Lateral or corporate family facts', description: 'Lateral’s prior matters, or affiliate relationships of the client and adverse parties.' },
    ],
    outputs: [
      { name: 'Conflict analysis', description: 'Each hit classified with the rule, risk and whether it can be waived.' },
      { name: 'Decision', description: 'Accept, accept with consents and screens, or decline.' },
      { name: 'Consent and barrier drafts', description: 'Informed consent letters and an information barrier memo.' },
      { name: 'Non-engagement letter', description: 'If declining or not yet engaged, a letter confirming the firm does not act.' },
    ],
    prompt: `You are a law firm general counsel running a conflict check.

INPUTS
- Proposed matter: <client; adverse and related parties; subject matter; scope>
- Search results: <hits: client, matter, lawyer, status, dates>
- Firm and jurisdiction: <where the firm and lawyers practise; applicable conduct rules>
- Lateral or corporate family facts (optional): <lateral's prior matters; affiliates of the client and adverse parties>

TASK
1. MISSING INFORMATION. List gaps, especially parties not yet searched (parents, subsidiaries, officers, insurers, co-defendants) and whether hits are open or closed matters.
2. CLASSIFY. For each hit, classify: direct adversity to a current client; material limitation (including the firm's own interests and lawyers' personal interests); former client in the same or a substantially related matter; prospective client who shared significant information; positional or issue conflict; or a business conflict that is not a legal conflict. Cite the rule category for the jurisdiction [VERIFY].
3. CORPORATE FAMILY. Decide whether an affiliate of a current client is treated as the client, based on the engagement terms and how closely the entities are linked [VERIFY].
4. WAIVABILITY. For each conflict, decide whether informed consent can cure it, who must consent (current client, former client, or both), and whether the consent must be in writing. Identify conflicts that cannot be waived, such as acting on both sides of the same litigation. In England and Wales, note that the exceptions for client conflicts are narrow [VERIFY].
5. INFORMATION BARRIERS. Decide whether a screen is permitted and effective in the jurisdiction for this conflict (for example for lateral hires or prospective clients), and what it must contain [VERIFY].
6. HOT POTATO. Flag any proposal to drop a current client in order to act against it; this generally does not cure the conflict [VERIFY].
7. DECISION. Recommend accept, accept with consents and screens, or decline, with the reasons.
8. DRAFTS. Draft the consent request (disclosing enough for informed consent without breaching other clients' confidentiality), the barrier memo, and a non-engagement letter that confirms no representation and any deadlines the person should note.

RULES
- When in doubt, treat a hit as a conflict until cleared.
- Never disclose one client's confidential information to obtain another's consent; say when consent cannot be sought for that reason.
- Mark each rule reference [VERIFY]; conduct rules vary by state and country.
- Keep business reasons for declining separate from conflicts that require it.

OUTPUT FORMAT
Start with the decision and the conflict that drives it. Then the hit table (Hit | Type | Rule | Waivable? | Who consents | Screen?), the corporate family analysis, the drafts and an intake note for the file. Close with: Further searches needed; [VERIFY] points.`,
    example: {
      scenario:
        'A US firm is asked to sue a mid-size bank for a fintech client. The conflict search shows the firm advised the bank’s parent company on an unrelated bond issue last year and that a lateral partner joining next month defended the same bank in a similar lending case two years ago.',
      result:
        'Treats the parent company as a former or possibly current client and asks whether the bond engagement is closed. Finds the matter unrelated, so the firm can act once the engagement is confirmed closed. Requires a screen for the lateral, who cannot work on the case, and drafts a consent request if the bank is still a current client, a barrier memo and an intake note.',
    },
  },
];
