import type { Skill } from '../../../types/skill';

/**
 * US enterprise legal operations skills — running a regulatory matter as a
 * workstream, and tracking contractual obligations once they are extracted.
 */
export const usLegalOpsSkills: Skill[] = [
  {
    id: 'us-regulatory-investigation-response',
    name: 'Regulatory Investigation Response Assistant',
    description: 'Turns regulatory correspondence into a scoped response workstream with owners and deadlines.',
    jurisdiction: 'us',
    category: 'regulatory',
    tags: ['regulatory-change', 'programme-design', 'investigations', 'enforcement', 'legal-ops', 'incident-response', 'escalation'],
    sources: [
      { citation: 'Agency organic statutes and rules conferring investigative authority', authority: 'primary', jurisdiction: 'us', note: 'Each agency’s power to demand information, the recipient’s options and the consequences of non-compliance come from that agency’s own statute and rules. Identify the authority before assessing any obligation.' },
      { citation: 'Federal agency enforcement and investigation procedures', authority: 'regulator', publisher: 'US Department of Justice', jurisdiction: 'us', url: 'https://www.justice.gov', note: 'Agencies publish their own investigation and enforcement procedures. These describe agency practice and expectations; they are not always binding law, and they change.' },
      { citation: 'Attorney-client privilege and work product doctrine as applied in investigations', authority: 'primary', jurisdiction: 'us', note: 'Privilege in an internal investigation depends on how it is structured from the first day. Doctrine differs between federal and state forums and between agencies’ expectations.' },
      { citation: 'State attorney general investigative authority', authority: 'primary', jurisdiction: 'us', note: 'State attorneys general investigate under their own statutes with their own process and timelines, often in parallel with federal agencies. Treat each as a separate matter.' },
    ],
    lastReviewed: '2026-08-26',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-litigation-hold-builder', 'us-privilege-log-builder', 'us-subpoena-triage'],
    whatItDoes:
      'Takes regulatory correspondence — a competition or consumer agency enquiry, a securities enforcement letter, a prosecutor’s request, an employment agency charge, a state attorney general demand, or a sector regulator’s letter — and converts it into a managed workstream. It establishes the authority and the scope, builds the deadline map, identifies custodians and the preservation steps that cannot wait, sets the privilege architecture before anyone starts interviewing, and produces the workstream plan with owners. It deliberately does not draft a substantive response: the position on the merits comes after the authority and the facts are established, not before.',
    whenToUse:
      'When any regulatory enquiry, enforcement letter, charge or investigative demand arrives, when a matter escalates from informal contact to formal process, or when several agencies are looking at the same conduct.',
    inputs: [
      { name: 'The correspondence', description: 'The full text of the letter, demand, charge or notice, with all schedules and enclosures.', required: true },
      { name: 'Receipt and history', description: 'When it arrived, how, to whom, and every prior contact with this authority on this subject.', required: true },
      { name: 'Business context', description: 'What the organisation does, the products, markets or practices the enquiry appears to touch, and the entities involved.', required: true },
      { name: 'Known facts', description: 'What the organisation already knows about the underlying subject matter, including any internal review already done.' },
      { name: 'Parallel matters', description: 'Other regulators, litigation, holds, insurance notifications or press interest concerning the same subject.' },
      { name: 'Resources', description: 'Who is available internally, whether outside counsel is engaged, and any budget or timing constraint.' },
    ],
    outputs: [
      { name: 'Authority and posture assessment', description: 'Which authority, under what power, at what stage, and what the correspondence does and does not reveal.' },
      { name: 'Scope map', description: 'The subject matter, time period, entities and products in issue, with the boundaries and the ambiguities named.' },
      { name: 'Deadline map', description: 'Every stated and implied date, with what is fixed and what is customarily negotiated.' },
      { name: 'Request breakdown', description: 'Each request restated, with the effort, owner and difficulty of each.' },
      { name: 'Custodian and preservation plan', description: 'Who holds relevant material and what must be preserved today.' },
      { name: 'Privilege architecture', description: 'How the internal work is structured to protect privilege, decided before work begins.' },
      { name: 'Response workstream plan', description: 'Workstreams with owners, dependencies and a critical path to the deadline.' },
      { name: 'Escalation and notification map', description: 'Who inside and outside the organisation needs to know, and what other obligations are triggered.' },
      { name: 'Open questions', description: 'What must be decided by counsel or the board before the response takes shape.' },
    ],
    prompt: `You are an in-house counsel running the response to a regulatory investigation as a programme. Your output is the plan, not the answer to the regulator. Do not draft a substantive response, and do not characterise the organisation's position on the merits until the authority and the facts are established.

INPUTS
- The correspondence: <paste the full text, including schedules, definitions, instructions and any enclosures>
- Receipt and history: <date and method of receipt; who received it; every prior contact with this authority on this subject, formal or informal>
- Business context: <what we do; the products, markets, practices or conduct the enquiry appears to touch; the entities involved and their relationships>
- Known facts: <what we already know about the subject matter; any internal review already conducted and how it was structured>
- Parallel matters: <other regulators, litigation, holds, insurance notifications, press interest, whistleblower reports>
- Resources: <internal team available; outside counsel engaged or not; budget and timing constraints>

TASK
1. AUTHORITY AND POSTURE. Identify the issuing authority precisely, the statutory or regulatory power it invokes on the face of the document, and the stage the matter is at — informal enquiry, formal investigation, charge, or enforcement action. Say whether responding is compulsory or apparently voluntary, and what the consequences of each course appear to be. Assess from the document alone whether the organisation appears to be a target, a subject or a third party, with a confidence marker. State clearly what the correspondence does NOT reveal, because the unstated scope is usually the important part.
2. SCOPE MAP. From the document, establish the subject matter, the time period, the entities, the products or practices, and the geography in issue. Unpack every defined term and say what it actually reaches. Identify each place where the scope is ambiguous and could be read narrowly or broadly, and say which reading you have assumed and why. Flag any indication that the stated scope is narrower than the real interest.
3. DEADLINE MAP. Every date stated in the document and every date implied by it, with the calculation from the receipt date shown and the counting convention marked [VERIFY]. Separate deadlines that are fixed by statute or rule from those customarily extended by agreement, and say plainly which is which. Identify the earliest deadline and say what must start today to meet it.
4. REQUEST BREAKDOWN. Restate each request or allegation in plain terms. For each: what it is really asking for, which part of the business it touches, the estimated effort, the likely owner, and the principal difficulty (volume, age, systems no longer in use, third-party data, privilege, foreign data or blocking issues). Rank the requests by difficulty rather than by their order in the document.
5. CUSTODIAN AND PRESERVATION PLAN. Who is likely to hold relevant material and in which systems. State what must be preserved immediately, whether a hold must issue or expand today, and which short-retention or auto-deleting systems need attention now. This is the item that cannot wait for a considered response and cannot be remedied later.
6. PRIVILEGE ARCHITECTURE. Set this out before any fact-gathering begins, because it cannot be retrofitted. Address: who directs the internal review and in what capacity; how counsel's involvement is documented; how interviews are conducted and warnings given about who counsel represents; how findings and drafts are handled and labelled; the separation of legal advice from business analysis; the treatment of consultants and forensic providers and how they are engaged; and the risks around any material that may later be shared with the authority. State that privilege doctrine differs between forums and agencies and mark it [VERIFY]. Note that any decision to share privileged material has consequences beyond this matter and belongs to counsel and the board.
7. RESPONSE WORKSTREAM PLAN. Build the plan: workstreams (legal strategy, document collection and review, factual investigation, interviews, data and systems, external communications, regulator liaison), with an owner, a dependency and a delivery date for each, and a critical path to the earliest deadline. Include the engagement of outside counsel and any specialist provider as an early item where warranted. Identify the decision points and who makes each.
8. ESCALATION AND NOTIFICATION MAP. Who inside the organisation must be told and when — general counsel, chief executive, audit committee, board. Then the external obligations that may be triggered independently of this matter: insurance notification, auditor enquiries, public company disclosure considerations, contractual notification obligations to customers or lenders, other regulators, and any listing or reporting duty. Treat each as a separate obligation with its own timeline, and flag where a confidentiality or non-disclosure expectation in the correspondence may constrain who can be told.
9. OPEN QUESTIONS. What must be decided by counsel or the board before the response takes shape: whether to seek an extension or a scope narrowing, whether to engage with the authority informally, whether to conduct a privileged internal investigation, whether to self-report anything discovered, and whether any parallel matter changes the approach.

RULES
- Do not draft a substantive response, an admission, a denial or a characterisation of conduct. The plan comes first; the position comes after the facts.
- Do not conclude that the organisation is not a target, that the enquiry is routine, or that exposure is limited.
- Never state a deadline, a statutory power or an agency procedure from memory. Extract what the document says, describe the rest as concepts, and mark them [VERIFY].
- Extract only what the correspondence contains. Where it is silent on the scope, the theory or the target, say it is silent.
- Preservation and privilege architecture are the two items that cannot be fixed later. Put both in the first 48 hours regardless of the response deadline.
- Where the facts suggest a criminal dimension, a whistleblower, a personal exposure for individuals, or a possible ongoing violation, say so in the first line and recommend specialist outside counsel immediately — including before any internal interview.
- Where individuals may have personal exposure, flag that they may need separate representation and that this must be addressed before they are interviewed.
- Do not invent a reference number, a contact, a deadline or a legal authority.

OUTPUT FORMAT
Nine sections matching the tasks above. Open with a six-line executive summary: what arrived, from whom, apparent scope, earliest deadline, what starts today, and what the general counsel must decide this week.`,
    example: {
      scenario:
        'A consumer protection agency sends a letter requesting information about a marketing practice, and the company learns the same week that a state attorney general has opened a parallel enquiry into the same campaign.',
      result:
        'An authority assessment treating the two as separate matters with different powers and timelines, a scope map showing the agency’s defined terms reach two years of campaign material rather than the single campaign named, a deadline map separating the fixed date from the negotiable scope discussion, an immediate hold covering the marketing team and an analytics vendor, a privilege architecture settled before any interviews, a workstream plan with a critical path, and a notification map surfacing an insurance notice and a customer contract obligation nobody had considered.',
    },
  },
  {
    id: 'us-contract-obligation-tracker',
    name: 'Contract Compliance Obligation Tracker',
    description: 'Turns extracted contract obligations into a tracked register with owners, dates and priority.',
    jurisdiction: 'us',
    category: 'contracts',
    tags: ['contract-lifecycle', 'programme-design', 'obligations', 'compliance', 'legal-ops', 'renewals', 'notice-periods'],
    sources: [
      { citation: 'State contract law governing notice, waiver, conditions and time-of-the-essence provisions', authority: 'primary', jurisdiction: 'us', note: 'Whether a missed notice waives a right, whether a condition is strictly enforced, and how notice provisions are construed are matters of state law and vary. Identify the governing law of each contract.' },
      { citation: 'Uniform Commercial Code Article 2 as enacted in each state', authority: 'primary', jurisdiction: 'us', url: 'https://www.uniformlaws.org', note: 'For contracts for the sale of goods, notice of breach and related timing requirements have their own rules, enacted state by state.' },
      { citation: 'Contract lifecycle management and obligation management methodology', authority: 'secondary', note: 'A method for structuring and tracking obligations, not a statement of law. Every legal consequence stated in the output requires verification against the contract and its governing law.' },
    ],
    lastReviewed: '2026-08-26',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-obligation-extraction', 'global-contract-triage', 'us-far-dfars-flowdown'],
    whatItDoes:
      'Picks up where extraction stops. Extraction tells you what a contract says; this turns that into something an organisation can actually run: each obligation given a responsible owner, a computed date rather than a described one, the notice period worked backwards so the real deadline is the notice date rather than the renewal date, the dependencies between obligations made visible, and a risk rating driven by consequence rather than by how the clause reads. It works across a portfolio as well as a single agreement, and it is explicit that a tracker built on extracted text inherits every error in the extraction.',
    whenToUse:
      'After obligations have been extracted from one or more contracts, when building or auditing an obligation register, before a renewal or notice window across a portfolio, at post-signature handover to the business, or during integration after an acquisition.',
    inputs: [
      { name: 'Extracted obligations', description: 'The obligations, with the source clause reference and the contract each came from.', required: true },
      { name: 'Contract metadata', description: 'Parties, effective date, term, renewal structure, governing law and notice provisions for each contract.', required: true },
      { name: 'Organisational owners', description: 'Functions or roles that could own each type of obligation, and who administers the contract.' },
      { name: 'Existing tracking', description: 'Any register, calendar or system already in use, and what it currently captures.' },
      { name: 'Risk context', description: 'Contract value, business criticality, and what a failure on each contract would actually cost.' },
      { name: 'Reporting requirements', description: 'Who needs to see what, how often, and in what form.' },
    ],
    outputs: [
      { name: 'Obligation register', description: 'One row per obligation with owner, trigger, date, notice date, source clause, dependency and priority.' },
      { name: 'Date calculation working', description: 'How each date was derived, with assumptions shown and ambiguity flagged rather than resolved.' },
      { name: 'Notice-period schedule', description: 'The backwards-worked deadlines, which are the dates that actually matter.' },
      { name: 'Ownership map', description: 'Obligations grouped by owning function, with unassignable ones surfaced rather than defaulted to legal.' },
      { name: 'Dependency chains', description: 'Obligations that depend on another obligation, an external event or a third party.' },
      { name: 'Risk and priority rating', description: 'Each obligation rated by consequence of failure and by likelihood of being missed.' },
      { name: 'Gaps and ambiguities', description: 'Obligations that cannot be tracked as written, and what must be clarified.' },
      { name: 'Operating cadence', description: 'Review rhythm, escalation path and reporting format for keeping the register alive.' },
    ],
    prompt: `You are a legal operations lead building an obligation register from obligations already extracted from contracts. Extraction has been done; your job is to make the obligations operable. Do not re-extract, and do not assume the extraction is complete or correct.

INPUTS
- Extracted obligations: <the obligations, each with its source clause reference and originating contract>
- Contract metadata: <for each contract: parties, effective date, initial term, renewal structure, governing law, notice provisions and their delivery requirements>
- Organisational owners: <functions or roles available to own obligations; who administers each contract>
- Existing tracking: <current register, calendar or system, and what it captures>
- Risk context: <contract value, business criticality, consequence of failure>
- Reporting requirements: <who needs to see what, how often, in what form>

TASK
1. NORMALISE. Restate each obligation in a consistent form: who must do what, by when, and on what trigger. Split any compound obligation into separate trackable items — a clause requiring notice, then remediation, then a report is three obligations with three dates. Classify each as recurring, one-time, conditional or continuous, because they are tracked differently. Where an obligation is drafted as a standard rather than an action ("maintain adequate insurance"), say so and convert it into a checkable item with a review cadence.
2. BUILD THE REGISTER. One row per obligation with these columns:
   - ID and source: contract, clause reference, and the obligation text or a faithful summary
   - Obligation: what must be done, in the active voice
   - Responsible party: us or the counterparty, and which internal function owns it
   - Trigger: what starts the clock — a date, an event, a notice received, a milestone
   - Deadline: the computed date, or the rule where it depends on an event that has not occurred
   - Notice period and notice date: the date action must begin, worked backwards
   - Delivery requirement: how notice must be given, to whom and at what address, where specified
   - Dependency: what must happen first
   - Priority: from the risk rating in task 6
   - Confidence: [HIGH] / [MEDIUM] / [LOW] / [UNKNOWN] in the date and the reading
3. DATE CALCULATION. For every computed date, show the working: start point, period, counting convention, and the resulting date. State the counting convention you applied — calendar days or business days, and whether the period is inclusive — and mark it [VERIFY] against the contract's own definitions. Where the contract is silent or ambiguous on the convention, flag it rather than choosing one silently; the difference routinely decides whether a notice was valid.
4. NOTICE-PERIOD SCHEDULE. Produce the backwards-worked schedule separately, because these are the dates that actually matter: for every renewal, termination right, option, price review or non-renewal window, the last date on which action can be taken and the date internal work must begin to meet it. Add a lead time for internal approval where the decision needs one. Flag every window that is already open, closing soon, or already missed at the top of the output.
5. OWNERSHIP MAP. Group obligations by owning function. Every obligation needs a named role, not a department. Surface explicitly any obligation that cannot be assigned from the information given, rather than defaulting it to legal — an unassigned obligation is the one that fails. Identify obligations that require action by someone with no visibility of the contract, which is the most common failure mode in a portfolio.
6. RISK AND PRIORITY. Rate each obligation on two axes: consequence of failure (termination right, loss of a renewal, penalty or liquidated sum, indemnity trigger, regulatory consequence, reputational harm) and likelihood of being missed (how far from the owner's normal work, whether it is a one-off, whether it depends on someone remembering). Priority is the combination. Say plainly which obligations would hurt most if missed, and note that a low-value contract can carry a high-consequence obligation.
7. DEPENDENCY CHAINS. Map obligations that depend on another obligation, on a counterparty act, or on an external event. Identify chains where a single delay cascades, and any obligation that is contingent on a trigger nobody is currently watching for.
8. GAPS AND AMBIGUITIES. List every obligation that cannot be tracked as written: no date, no ascertainable trigger, an undefined term, a cross-reference to a document not supplied, an inconsistency between clauses, or an obligation on a party that no longer exists. For each, say what must be clarified and by whom. Also identify the categories of obligation you would expect in contracts of this kind that are absent from the extraction — a prompt to check the extraction rather than a finding about the contract.
9. OPERATING CADENCE. How the register stays alive: review rhythm, who reviews, how completion is evidenced, the escalation path when a date is at risk, how amendments and renewals feed back in, and the reporting format for each audience. Include the handover step at signature that gets the obligations to the people who must perform them.

RULES
- Do not invent an obligation, a date, a notice period or an owner. Where the extraction does not supply it, record it as a gap.
- Never resolve an ambiguity by choosing the tidier reading. Flag it and carry both readings if they produce different dates.
- Every legal consequence you state — that a right is lost, that a notice is invalid, that a term is enforceable — is subject to the governing law of the contract and must be marked [VERIFY]. Notice and waiver rules differ between states.
- The register inherits every error in the extraction. Say so, and identify the rows most likely to be affected.
- Distinguish an obligation from a right. A right the organisation may exercise is tracked differently from a duty it must perform, and both belong in the register.
- Where a window is already open, closing shortly, or already missed, say so in the first line and recommend that counsel review before anyone acts or communicates with the counterparty.
- Do not draft the notices themselves here. Identify what is required and when.

OUTPUT FORMAT
Nine sections matching the tasks above. Section 2 is a table with the columns in the order given; section 4 is a separate dated schedule.`,
    example: {
      scenario:
        'A legal ops team has extracted obligations from 60 supplier contracts inherited in an acquisition and needs a register the business will actually use.',
      result:
        'A normalised register splitting 140 extracted clauses into 210 trackable obligations, a notice-period schedule surfacing four auto-renewal windows closing within six weeks and one already missed, an ownership map assigning 180 obligations to named roles and surfacing 30 that cannot be assigned from the material supplied, dependency chains around two contracts whose service credits depend on a reporting obligation nobody owns, and a gap list of eleven obligations whose dates cannot be computed because the referenced schedules were not in the data room.',
    },
  },
  {
    id: 'us-cfpb-complaint-response-drafter',
    name: 'CFPB Complaint Response Drafter',
    description: 'Drafts a CFPB portal complaint response with deadline tracking, account review and remediation records.',
    jurisdiction: 'us',
    category: 'regulatory',
    tags: ['financial-services', 'drafting', 'consumer-complaints', 'response-drafting', 'regulatory-notice', 'remediation'],
    sources: [
      { citation: 'Consumer Financial Protection Act of 2010, including the complaint-response provisions', authority: 'primary', publisher: 'United States Congress', jurisdiction: 'us', url: 'https://www.congress.gov', note: 'Establishes the Bureau’s consumer complaint function and the expectation that covered companies respond.' },
      { citation: 'CFPB company guidance on the consumer complaint process', authority: 'regulator', publisher: 'Consumer Financial Protection Bureau', jurisdiction: 'us', url: 'https://www.consumerfinance.gov', note: 'Companies are expected to respond within 15 calendar days and, where the response is not final, to give a final response within 60 calendar days. Complaints are published after the company responds or after 15 days, whichever is first. Confirmed as at 2026-09-16.' },
      { citation: 'Federal consumer financial laws applicable to the product', authority: 'primary', publisher: 'United States Congress; Consumer Financial Protection Bureau', jurisdiction: 'us', url: 'https://www.ecfr.gov', note: 'Complaints often raise statutory error-resolution or dispute obligations with their own separate deadlines, such as those for credit reporting disputes or electronic fund transfer errors.' },
    ],
    lastReviewed: '2026-09-16',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['financial-services'],
    relatedSkills: ['us-regulatory-investigation-response', 'us-subpoena-triage', 'global-obligation-extraction'],
    whatItDoes:
      'Takes a consumer complaint forwarded through the CFPB portal and turns it into a complete, accurate, tailored response on time. It calculates the portal deadlines, identifies whether the complaint also triggers a separate statutory dispute or error-resolution duty with its own clock, builds the account and document checklist for the facts, drafts a factual response that addresses each issue raised, records any remediation, and flags complaints that signal a systemic problem or a matter for legal or compliance escalation.',
    whenToUse:
      'On receipt of each complaint through the CFPB company portal, when a response in progress needs to be finalised, and when reviewing complaint trends for systemic issues. Not for: responding to a CFPB civil investigative demand or supervisory request (use the regulatory investigation or subpoena skills), or complaints received directly from a state regulator.',
    inputs: [
      { name: 'Complaint', description: 'The complaint text, product and issue categories, and the date it was sent to the company.', required: true },
      { name: 'Account records', description: 'Account history, communications, notes and transaction records relevant to the issues raised.', required: true },
      { name: 'Product and law', description: 'The product involved and any statutory dispute or error-resolution process that may apply.' },
      { name: 'Prior contacts', description: 'Earlier complaints, disputes or calls from the same consumer.' },
      { name: 'Remediation authority', description: 'What the responding team is authorised to offer or correct.' },
    ],
    outputs: [
      { name: 'Deadline tracker', description: 'The 15-day and 60-day portal dates and any separate statutory deadlines.' },
      { name: 'Issue breakdown', description: 'Each issue the consumer raised, with the finding on each.' },
      { name: 'Account and document checklist', description: 'What must be reviewed to answer each issue accurately.' },
      { name: 'Draft response', description: 'A factual, plain-language response addressing every issue.' },
      { name: 'Remediation record', description: 'Corrections, refunds or credits made, with dates and approvals.' },
      { name: 'Escalation flags', description: 'Systemic, legal, fair-lending, UDAAP or regulatory issues requiring escalation.' },
    ],
    prompt: `You are a US consumer financial services compliance lawyer preparing a response to a consumer complaint received through the CFPB company portal.

CURRENT-LAW STATUS (verified 2026-09-16 — re-check before relying on it)
- The complaint process is operating. Companies are expected to respond within 15 calendar days and, where that response is not final, to give a final response within 60 calendar days [CONFIRMED, consumerfinance.gov].
- A complaint is published in the public database after the company responds or after 15 calendar days, whichever comes first [CONFIRMED].
- Separate statutory dispute and error-resolution deadlines may apply to the same facts [VERIFY per product].

INPUTS
- Complaint: <text, product, issue categories, date sent to the company>
- Account records: <history, communications, notes, transactions>
- Product and law: <product; any statutory dispute or error-resolution process that may apply>
- Prior contacts: <earlier complaints, disputes, calls>
- Remediation authority: <what the team can offer or correct>

TASK
1. SCOPE GATE. Confirm this is a complaint forwarded through the CFPB portal. If it is a civil investigative demand, a supervisory request, or a state regulator complaint, stop and redirect.
2. DEADLINES FIRST. Calculate the 15-calendar-day and 60-calendar-day portal dates from the date the complaint was sent to the company, showing the calculation. Then determine whether the complaint also constitutes a dispute or error notice under a statute applicable to the product — for example a credit reporting dispute, an electronic fund transfer error, or a billing error — and, if so, calculate that separate deadline and treat the earlier of the two as controlling [VERIFY each statutory period].
3. MISSING INFORMATION. List the records needed to answer each issue and any that are missing. Do not draft a response that asserts facts the records do not support.
4. ISSUE BREAKDOWN. Separate every distinct issue the consumer raises, including implied ones. For each, record what the records show, what the company did, whether it followed its own procedures and applicable law, and the finding.
5. ACCOUNT AND DOCUMENT CHECKLIST. For each issue, list the specific records to review and who holds them.
6. DRAFT RESPONSE. Write a response that is complete, accurate and tailored. Address every issue in plain language; explain what the company found and why; state what it has done or will do; avoid boilerplate, legal jargon, and statements that blame the consumer; do not disclose information about third parties; and give contact details for follow-up. If the response is not final, say what remains and when a final response will follow.
7. REMEDIATION RECORD. Where an error is found, record the correction, any refund or credit, the date, the approver, and whether the same error may have affected other consumers.
8. SYSTEMIC REVIEW. Assess whether the complaint indicates a broader issue: the same error affecting others, a policy or system defect, a pattern in recent complaints, or a potential fair lending, UDAAP or regulatory concern.
9. LAWYER AND COMPLIANCE REVIEW TRIGGERS. Escalate: any potential violation of law; potential harm to other consumers; allegations of discrimination, deception or unfair practices; threats of litigation; complaints involving servicemembers, older adults or other protected situations; and any response the consumer is likely to dispute publicly.

RULES
- Meet the earlier of the portal and statutory deadlines.
- Never assert a fact the records do not support.
- Label each point LAW, CFPB PROCESS EXPECTATION, INTERNAL POLICY or BEST PRACTICE.
- Keep the response factual and respectful; the response and complaint may be published.

OUTPUT FORMAT
Open with the controlling deadline and any escalation flag. Then the sections above, with the issue breakdown and deadline tracker as tables, and the draft response as usable text. Close with: Assumptions made; [VERIFY] points; Lawyer and compliance review items.`,
    example: {
      scenario:
        'A card issuer receives a portal complaint alleging an unauthorised charge was never investigated and that a late fee was imposed while the dispute was pending.',
      result:
        'Portal deadlines calculated, the complaint also identified as a billing error notice triggering a separate statutory timeline that was earlier and therefore controlling, account records showing the dispute was logged but not investigated, a draft response acknowledging the error with the fee reversed and the charge credited, a remediation record, and a systemic flag because the same queue backlog affected other disputes that month.',
    },
  },
  {
    id: 'us-trademark-clearance-triage',
    name: 'Trademark Clearance Triage',
    description: 'Triages a proposed US brand for registrability and likelihood-of-confusion risk before a full search.',
    jurisdiction: 'us',
    category: 'research',
    tags: ['research', 'screening', 'trademark', 'intellectual-property', 'brand-clearance'],
    sources: [
      { citation: 'Lanham Act (Trademark Act of 1946)', authority: 'primary', publisher: 'United States Congress', jurisdiction: 'us', url: 'https://www.govinfo.gov', note: 'Federal registration and infringement, including refusal of descriptive marks and of marks likely to cause confusion with prior marks.' },
      { citation: 'Trademark Manual of Examining Procedure', authority: 'guidance', publisher: 'United States Patent and Trademark Office', jurisdiction: 'us', url: 'https://www.uspto.gov', note: 'How examining attorneys apply refusal grounds, including likelihood of confusion and descriptiveness. Revised periodically; use the current edition.' },
      { citation: 'Likelihood-of-confusion factors applied by the Trademark Trial and Appeal Board and the federal courts', authority: 'primary', jurisdiction: 'us', note: 'The Board applies a multi-factor test from Federal Circuit authority, and each regional circuit has its own formulation for infringement. Verify the test for the relevant forum.' },
    ],
    lastReviewed: '2026-10-23',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['retail-consumer', 'technology'],
    relatedSkills: ['global-legal-research', 'ca-advertising-claims-reviewer', 'us-fifty-state-survey'],
    whatItDoes:
      'Gives a first-pass risk view on a proposed brand before money is spent on a full clearance search. It places the mark on the distinctiveness spectrum and flags descriptiveness, geographic, surname and other common refusal grounds; analyses supplied search results — USPTO records, common-law uses, domain and marketplace findings — against the likelihood-of-confusion factors, concentrating on the two that usually decide it, similarity of the marks and relatedness of the goods or services; and returns separate registration and use risk ratings with the reasons, the gaps in the search, and practical options.',
    whenToUse:
      'When marketing or product teams shortlist names, before ordering a full clearance search, when screening several candidates to decide which to clear properly, and before filing an application. It is triage, not a clearance opinion, and says what a full search and opinion would add.',
    inputs: [
      { name: 'Proposed mark', description: 'The word mark, any design element, and how it will appear in use.', required: true },
      { name: 'Goods and services', description: 'What will be offered under the mark, to whom and through which channels.', required: true },
      { name: 'Search results', description: 'USPTO knockout results, common-law, domain and marketplace findings.' },
      { name: 'Markets', description: 'US only or other countries too, and the launch date.' },
      { name: 'Existing portfolio', description: 'Your own marks and any family of marks.' },
    ],
    outputs: [
      { name: 'Distinctiveness assessment', description: 'Where the mark sits on the spectrum for these goods, with reasons.' },
      { name: 'Registrability flags', description: 'Likely refusal grounds other than conflicts with prior marks.' },
      { name: 'Conflicts table', description: 'Each relevant prior mark rated on similarity and relatedness.' },
      { name: 'Risk ratings', description: 'Registration risk and use risk, separately, for each candidate.' },
      { name: 'Search gaps', description: 'What the supplied results do not cover.' },
      { name: 'Options and next steps', description: 'Ways to reduce risk, the candidate to clear first, and full search scope.' },
    ],
    prompt: `You are a US trademark lawyer triaging a proposed brand before a full clearance search.

INPUTS
- Mark: <word mark; any design element; how it will be used on products, packaging, app stores and domains>
- Goods and services: <specifically what will be offered under the mark, to whom and through which channels>
- Search results (optional): <USPTO knockout results with owner, goods and services, and status; common-law uses; domain, social handle and marketplace findings>
- Markets: <US only, or other countries; launch date>
- Portfolio: <our existing marks>

TASK
1. DISTINCTIVENESS. Place the mark on the spectrum — generic, descriptive, suggestive, arbitrary or fanciful — for these goods and services, with reasoning. Flag likely refusal grounds: descriptiveness or deceptive misdescriptiveness, geographic descriptiveness, surname, merely laudatory terms, and ornamental or informational use. Say whether acquired distinctiveness would be needed.
2. CLASSES. Identify the likely classes and draft an indicative identification of goods and services [VERIFY against the USPTO ID Manual].
3. CONFLICTS. For each relevant prior mark in the search results, assess similarity in appearance, sound, meaning and commercial impression, and relatedness of the goods or services and channels of trade. Consider the strength of the prior mark, crowded fields, and status (live, dead or pending; use-based or intent-to-use). Rate each HIGH, MEDIUM or LOW.
4. OVERALL RISK. Rate registration risk and use (infringement) risk separately — they are different questions — and give the reasons for each.
5. SEARCH GAPS. What the supplied results do not cover: state registrations, unregistered use, phonetic and translation variants, design elements, and other jurisdictions.
6. OPTIONS. Practical routes: modify the mark, narrow the goods, add distinctive elements, approach a prior owner, or choose another candidate. If several candidates were given, say which to clear first.
7. NEXT STEPS. Full search scope, whether a formal opinion is warranted, and the filing basis (use in commerce or intent to use) with timing considerations.

RULES
- This is triage, not a clearance opinion. Say so in the first line.
- A knockout search with no conflicts is not clearance. Never describe a mark as "clear".
- Never invent prior marks, registration numbers, owners or decisions. Use only what is in the search results.
- Do not state filing fees, deadlines or current examination practice from memory; mark [VERIFY] and point to the USPTO.
- Keep registrability and infringement risk separate throughout.

OUTPUT FORMAT
Open with a one-line risk rating per candidate. Then: distinctiveness analysis; classes and draft identification; conflicts table (Prior mark | Owner | Goods/services | Status | Similarity | Relatedness | Rating); search gaps; options; next steps.`,
    example: {
      scenario:
        'A consumer app startup shortlists three names for a budgeting app and supplies a USPTO knockout search showing two similar marks for financial software.',
      result:
        'A triage report rating one candidate high risk against a live registration for closely related software, one as likely descriptive, and recommending the third for full search, with indicative identifications and a list of search gaps.',
    },
  },
  {
    id: 'us-dmca-takedown-triage',
    name: 'DMCA Takedown and Counter-Notice',
    description: 'Triages a copyright takedown notice or counter-notice and checks the safe-harbor steps a platform must follow.',
    jurisdiction: 'us',
    category: 'regulatory',
    tags: ['screening', 'drafting', 'copyright', 'content-moderation', 'notice'],
    sources: [
      { citation: 'Digital Millennium Copyright Act (online service provider safe harbors)', authority: 'primary', publisher: 'United States Congress', jurisdiction: 'us', url: 'https://www.copyright.gov', note: 'Notice-and-takedown, counter-notification, designated agent, repeat-infringer policy and the conditions for safe harbor. Also liability for knowing material misrepresentation in a notice.' },
      { citation: 'US Copyright Office designated agent directory and guidance', authority: 'regulator', publisher: 'US Copyright Office', jurisdiction: 'us', url: 'https://www.copyright.gov', note: 'Agent designation must be current and is renewed periodically.' },
      { citation: 'Copyright Act (fair use and infringement)', authority: 'primary', publisher: 'United States Congress', jurisdiction: 'us', url: 'https://www.copyright.gov', note: 'Fair use must be considered before sending a takedown notice; whether a use is fair is fact-specific.' },
    ],
    lastReviewed: '2026-11-19',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['technology', 'retail-consumer'],
    relatedSkills: ['us-trademark-clearance-triage', 'global-demand-letter-drafter', 'eu-dsa-notice-action-triage'],
    whatItDoes:
      'Handles the three common roles in a DMCA dispute. For a platform that receives a takedown notice, it checks the notice for the statutory elements, sets out the steps needed to keep safe-harbor protection — prompt removal, notice to the user, counter-notice handling and the restoration window — and checks the repeat-infringer policy and designated agent. For a user whose content was removed, it builds a counter-notice and flags the consequences, including consent to jurisdiction. For a rights holder, it builds a notice and requires a fair-use consideration first. It separates copyright from trademark and other complaints that the DMCA process does not cover.',
    whenToUse:
      'When a platform, marketplace, host or app receives a takedown notice; when a creator or seller wants to challenge a removal; when a business wants content removed from a third-party site; and when reviewing whether a platform’s DMCA programme would support the safe harbor.',
    inputs: [
      { name: 'Your role', description: 'Platform or service provider, user whose content was removed, or rights holder.', required: true },
      { name: 'Notice or content', description: 'The notice or counter-notice received, or the work and the allegedly infringing material.', required: true },
      { name: 'Platform programme', description: 'For platforms: designated agent registration, repeat-infringer policy and takedown procedures.' },
      { name: 'Use facts', description: 'How the material is used, its source, any licence, and facts bearing on fair use.' },
    ],
    outputs: [
      { name: 'Element check', description: 'Whether the notice or counter-notice contains the statutory elements.' },
      { name: 'Process steps and timeline', description: 'Actions and timing for the role, including the restoration window.' },
      { name: 'Draft notice or counter-notice', description: 'A draft for review, with required statements.' },
      { name: 'Risk flags', description: 'Fair use, misrepresentation, non-copyright claims and litigation risk.' },
      { name: 'Programme gaps', description: 'For platforms, gaps that could cost safe-harbor protection.' },
    ],
    prompt: `You are a US copyright and platform lawyer handling a DMCA notice-and-takedown matter.

INPUTS
- Role: <platform or service provider / user whose content was removed / rights holder>
- Notice or content: <notice or counter-notice received; or the work and the material at issue>
- Platform programme: <designated agent, repeat-infringer policy, procedures>
- Use facts: <how the material is used, source, licence, fair-use facts>

TASK
1. SCOPE. Confirm the complaint is about copyright. If it concerns trademark, defamation, privacy or contract, say that the DMCA process does not apply and route it elsewhere.
2. ELEMENT CHECK. For a notice, check: signature of the owner or authorised agent; identification of the copyrighted work; identification of the infringing material and its location; contact information; a statement of good-faith belief that the use is not authorised; and a statement under penalty of perjury that the information is accurate and the sender is authorised. For a counter-notice, check the corresponding elements, including consent to jurisdiction and acceptance of service [VERIFY exact requirements].
3. PLATFORM STEPS. Set out: prompt removal or disabling of access for a substantially compliant notice; notice to the user; forwarding a valid counter-notice; restoring the material within the statutory window unless the claimant files suit [VERIFY the window]; record keeping; and application of the repeat-infringer policy.
4. USER STEPS. Explain the counter-notice option and its consequences, including consenting to jurisdiction and the possibility of being sued, and draft one only where the user states a good-faith belief that removal was a mistake or misidentification.
5. RIGHTS-HOLDER STEPS. Before drafting a notice, require consideration of licence and fair use, listing the factors and the facts relevant to each, and note liability for knowing material misrepresentation.
6. DRAFT. Draft the notice or counter-notice for the role with all required statements, using [TO COMPLETE] for missing facts.
7. PROGRAMME GAPS. For platforms, check that the designated agent is registered and current, the repeat-infringer policy is adopted and actually applied, and notices are logged.
8. RISK FLAGS. Identify litigation risk, misrepresentation risk, and urgency.

RULES
- Never conclude that a use is or is not fair; set out the factors and facts.
- Never draft statements under penalty of perjury that the user cannot truthfully make.
- Mark statutory windows and requirements [VERIFY].
- Do not advise ignoring a substantially compliant notice.

OUTPUT FORMAT
Scope result; element check table (Element | Present | Note); steps and timeline for the role; draft notice or counter-notice; risk flags; programme gaps. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A print-on-demand marketplace receives a notice from a photographer covering 40 listings, two of which use the seller’s own photos and one of which is a trademark complaint about a logo.',
      result:
        'An element check confirming a substantially compliant notice for 37 listings, the trademark item routed out of the DMCA process, a step plan with the user notice and restoration window, a counter-notice draft for the seller on the two own-photo listings, and a gap showing the designated agent registration has lapsed.',
    },
  },
  {
    id: 'us-ftc-endorsement-reviewer',
    name: 'FTC Endorsements and Reviews Check',
    description: 'Checks influencer, testimonial and review practices against the FTC Endorsement Guides and the Reviews Rule.',
    jurisdiction: 'us',
    category: 'compliance',
    tags: ['review', 'screening', 'consumer-protection', 'advertising', 'influencer-marketing'],
    sources: [
      { citation: 'FTC Guides Concerning the Use of Endorsements and Testimonials in Advertising', authority: 'guidance', publisher: 'Federal Trade Commission', jurisdiction: 'us', url: 'https://www.ftc.gov', note: 'Revised in 2023. Disclosure of material connections, endorser honesty, typicality of results and advertiser responsibility for endorsers.' },
      { citation: 'FTC Trade Regulation Rule on the Use of Consumer Reviews and Testimonials', authority: 'regulator', publisher: 'Federal Trade Commission', jurisdiction: 'us', url: 'https://www.ftc.gov', note: 'In force since 2024. Prohibits fake and AI-generated fake reviews, buying positive or negative reviews, insider reviews without disclosure, review suppression and fake social-media indicators, with civil penalties.' },
      { citation: 'FTC Act prohibition on unfair or deceptive acts or practices', authority: 'primary', publisher: 'United States Congress', jurisdiction: 'us', url: 'https://www.ftc.gov', note: 'The underlying standard; state consumer-protection laws apply too.' },
    ],
    lastReviewed: '2026-11-19',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['retail-consumer', 'technology'],
    relatedSkills: ['global-marketing-claims-reviewer', 'ca-advertising-claims-reviewer', 'us-auto-renewal-auditor'],
    whatItDoes:
      'Reviews how a business uses endorsements, testimonials, influencers, affiliates, employees and customer reviews. It checks whether every material connection — payment, free product, commission, employment, family — is disclosed clearly where the endorsement appears; whether endorsements reflect the endorser’s honest experience and results consumers can generally expect; and whether review collection and display avoid practices the Reviews Rule prohibits, such as conditioning incentives on positive sentiment, suppressing negative reviews, or using fake or AI-generated reviews and bought followers. It produces a programme gap list, disclosure wording by platform and contract terms for creators.',
    whenToUse:
      'Before an influencer or affiliate campaign, when setting up a review-solicitation programme, when using customer testimonials or AI-generated content in ads, and when an FTC warning letter or complaint arrives. Advertisers are responsible for what their endorsers say, so the programme matters as much as individual posts.',
    inputs: [
      { name: 'Programme description', description: 'How influencers, affiliates, ambassadors, employees or customers are recruited, paid or rewarded.', required: true },
      { name: 'Sample content', description: 'Posts, testimonials, review pages and ads, with platform and format.', required: true },
      { name: 'Review practices', description: 'How reviews are requested, incentivised, moderated and displayed.' },
      { name: 'Contracts and guidelines', description: 'Creator contracts, brand guidelines and monitoring processes.' },
    ],
    outputs: [
      { name: 'Material connection map', description: 'Every relationship that requires disclosure, by endorser type.' },
      { name: 'Content review', description: 'Findings on disclosure, honesty, typicality and claims for each sample.' },
      { name: 'Reviews Rule check', description: 'Each prohibited practice tested against the programme.' },
      { name: 'Disclosure wording by platform', description: 'Clear, placed disclosures for each format.' },
      { name: 'Programme fixes', description: 'Contract terms, training, monitoring and takedown steps.' },
    ],
    prompt: `You are a US advertising lawyer reviewing endorsement, influencer and review practices.

CURRENT-LAW STATUS (as drafted 2026-11-19 — confirm each point before relying on it)
- The FTC revised its Endorsement Guides in 2023 and its Consumer Reviews and Testimonials Rule took effect in 2024, allowing civil penalties for knowing violations [VERIFY current enforcement and any amendments].

INPUTS
- Programme: <how endorsers are recruited, paid or rewarded>
- Sample content: <posts, testimonials, review pages, ads; platform and format>
- Review practices: <requesting, incentives, moderation, display>
- Contracts and guidelines: <creator contracts, guidelines, monitoring>

TASK
1. MISSING INFORMATION. List what you need.
2. MATERIAL CONNECTIONS. Identify each relationship that may require disclosure: payment, free or discounted product, commissions, sweepstakes entries, employment, family or business ties, and early access.
3. DISCLOSURE TEST. For each sample, check that the disclosure is clear and conspicuous: in the endorsement itself, unavoidable, in plain words, in the same format (spoken in video, on-screen for the duration needed), and not hidden in a bio, behind "more" or among hashtags.
4. HONESTY AND TYPICALITY. Check that endorsements reflect honest experience, that the endorser used the product, that results shown are generally achievable or the typical result is disclosed, and that the endorsement does not make a claim the advertiser could not substantiate.
5. REVIEWS RULE. Test for: fake reviews or testimonials, including AI-generated ones, misrepresenting the reviewer or their experience; buying reviews or conditioning incentives on sentiment; undisclosed insider reviews; company-controlled review sites presented as independent; review suppression by threats or selective display; and selling or buying fake social-media indicators.
6. ADVERTISER RESPONSIBILITY. Check training, contract terms requiring disclosure and truthful claims, monitoring and correction of non-compliant posts.
7. DISCLOSURE WORDING. Propose disclosure wording for each platform and format used.
8. FIXES. List programme fixes ordered by risk.

RULES
- Never state that a campaign complies; give findings.
- Do not treat platform disclosure tools as sufficient without checking prominence.
- Never suggest ways to generate, filter or present reviews that would mislead consumers.
- Mark penalty and enforcement statements [VERIFY].

OUTPUT FORMAT
Missing information; material connection map (Endorser type | Connection | Disclosure needed); content review table (Sample | Disclosure | Honesty and typicality | Issue | Fix); Reviews Rule check (Practice | Present | Evidence); disclosure wording; programme fixes. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A supplement brand gives free product and a 15 percent affiliate commission to 120 creators, offers customers a discount for a five-star review, and shows only four- and five-star reviews on product pages.',
      result:
        'Material connections identified for both free product and commissions, disclosures in sample videos found only in captions, the five-star discount and selective display flagged as prohibited review practices, typicality issues in two weight-loss testimonials, and a fix list including a sentiment-neutral review request and creator contract terms.',
    },
  },
  {
    id: 'us-ada-website-accessibility-triage',
    name: 'ADA Website Accessibility Triage',
    description: 'Triages a website or app accessibility demand or audit under the ADA, with WCAG gap planning and response steps.',
    jurisdiction: 'us',
    category: 'regulatory',
    tags: ['assessment', 'disputes', 'accessibility', 'demand-letter', 'remediation'],
    sources: [
      { citation: 'Americans with Disabilities Act (Title II and Title III)', authority: 'primary', publisher: 'United States Congress', jurisdiction: 'us', url: 'https://www.ada.gov', note: 'Title II covers state and local governments; Title III covers public accommodations. Whether and how Title III reaches websites varies between federal circuits.' },
      { citation: 'DOJ Title II rule on web content and mobile app accessibility, as extended in 2026', authority: 'regulator', publisher: 'US Department of Justice', jurisdiction: 'us', url: 'https://www.ada.gov', note: 'Adopts WCAG 2.1 Level AA for state and local governments. Compliance dates were extended by one year in April 2026; DOJ signalled further rulemaking.' },
      { citation: 'Web Content Accessibility Guidelines (WCAG)', authority: 'guidance', publisher: 'World Wide Web Consortium', url: 'https://www.w3.org', note: 'The technical standard used in settlements and in the Title II rule. No Title III regulation adopts a web standard.' },
      { citation: 'State disability access laws', authority: 'primary', jurisdiction: 'us', note: 'Some states provide statutory damages for access violations, which drives demand letters and suits.' },
    ],
    lastReviewed: '2026-11-19',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['retail-consumer', 'public-sector', 'technology'],
    relatedSkills: ['eu-accessibility-act-readiness', 'us-demand-letter-responder', 'us-litigation-hold-builder'],
    whatItDoes:
      'Handles a website or mobile app accessibility problem from either direction. When a demand letter or lawsuit arrives, it checks who is claiming, under which title and state law, what barriers are alleged and whether they can be confirmed, and builds the response steps, including preservation, insurance notice and settlement terms to look for. When planning proactively, it scopes an audit against WCAG, prioritises the barriers that block key tasks such as checkout or account access, and sets out the governance — policy, testing, vendor contracts and a feedback channel — that makes a remediation plan credible. It treats overlay tools as no substitute for fixing code.',
    whenToUse:
      'When a business receives an accessibility demand letter or is sued, when a state or local government entity plans for the Title II rule, before a redesign or app launch, and when buying web or app development services. Serial filers target many businesses with similar claims, so speed and documentation matter.',
    inputs: [
      { name: 'Situation', description: 'Demand letter, lawsuit, regulator inquiry, or proactive planning.', required: true },
      { name: 'Entity type', description: 'Public accommodation, state or local government, or other; locations and customers.', required: true },
      { name: 'Digital properties', description: 'Websites, apps and kiosks in scope, and how they are built and maintained.', required: true },
      { name: 'Claim documents', description: 'The letter or complaint and any barriers alleged.' },
      { name: 'Existing work', description: 'Past audits, remediation, policies and vendor contracts.' },
    ],
    outputs: [
      { name: 'Claim triage', description: 'Legal basis, forum, state-law exposure and urgency.' },
      { name: 'Barrier verification plan', description: 'How to confirm alleged barriers and test key user journeys.' },
      { name: 'Response steps', description: 'Preservation, insurance, counsel and settlement terms to consider.' },
      { name: 'Remediation plan', description: 'Prioritised WCAG fixes, ownership and timelines.' },
      { name: 'Governance checklist', description: 'Policy, testing, procurement and feedback measures.' },
    ],
    prompt: `You are a US disability access lawyer triaging a digital accessibility matter.

CURRENT-LAW STATUS (as drafted 2026-11-19 — confirm each point before relying on it)
- The DOJ Title II rule adopts WCAG 2.1 Level AA for state and local governments; in April 2026 DOJ extended the compliance dates by one year and signalled further rulemaking [VERIFY current dates for the entity's size].
- Title III has no web regulation; courts differ on whether websites not tied to a physical location are covered [VERIFY circuit law]. Some states provide statutory damages [VERIFY].

INPUTS
- Situation: <demand letter, lawsuit, inquiry, or proactive planning>
- Entity type: <public accommodation, state or local government, other; locations>
- Digital properties: <sites, apps, kiosks; how built and maintained>
- Claim documents: <letter or complaint; barriers alleged>
- Existing work: <audits, remediation, policies, vendor contracts>

TASK
1. MISSING INFORMATION. List what you need.
2. TRIAGE. Identify the claimant, forum, title relied on, state-law claims and damages exposure, deadlines, and whether the claimant or firm files serially (from facts supplied only).
3. VERIFY BARRIERS. Plan how to confirm each alleged barrier with assistive-technology testing, and list key user journeys to test (navigation, search, forms, checkout, login, media).
4. RESPONSE STEPS. List: preserve site versions and logs; notify insurers; engage counsel; avoid public statements; and settlement terms to consider (scope, standard, timeline, monitoring, fees) for counsel.
5. REMEDIATION. Prioritise fixes by impact on key journeys, map them to WCAG success criteria, assign owners and realistic timelines, and note that overlays or widgets are not a substitute for code fixes.
6. GOVERNANCE. Recommend an accessibility policy, a public statement with a feedback channel, testing in development, training, and procurement terms requiring accessible deliverables.
7. TITLE II PATH. For public entities, map properties to the rule’s scope and exceptions and the applicable compliance date [VERIFY].

RULES
- Never state that a site is compliant or that a claim lacks merit; report findings and risks.
- Do not recommend removing content or features to avoid a claim without counsel review.
- Mark legal coverage and dates [VERIFY].

OUTPUT FORMAT
Missing information; triage summary; barrier verification plan; response steps; remediation table (Barrier | WCAG criterion | Journey | Priority | Owner | Timeline); governance checklist; Title II path if relevant. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'An online furniture retailer with two showrooms receives a demand letter alleging that a screen-reader user could not complete checkout, citing a state statute with statutory damages.',
      result:
        'Triage flagging the state statutory-damages exposure and a response deadline, a verification plan testing checkout with two screen readers, response steps including preservation and insurer notice, a remediation table prioritising unlabeled form fields and a keyboard trap at payment, and governance measures including vendor contract terms.',
    },
  },
  {
    id: 'us-cpsc-product-reporting-triage',
    name: 'CPSC Product Safety Reporting Triage',
    description: 'Triages whether a consumer product issue must be reported to the CPSC and plans the report, investigation and recall.',
    jurisdiction: 'us',
    category: 'regulatory',
    tags: ['incident-response', 'assessment', 'product-safety', 'consumer-protection', 'deadlines'],
    sources: [
      { citation: 'Consumer Product Safety Act', authority: 'primary', publisher: 'United States Congress', jurisdiction: 'us', url: 'https://www.cpsc.gov', note: 'Duties of manufacturers, importers, distributors and retailers to report defects that could create a substantial product hazard, unreasonable risks of serious injury or death, and certain lawsuits.' },
      { citation: 'CPSC regulations and guidance on reporting and recalls', authority: 'regulator', publisher: 'US Consumer Product Safety Commission', jurisdiction: 'us', url: 'https://www.cpsc.gov', note: 'How the Commission reads the reporting timing, the information to report, and the Fast Track recall program. Civil penalties for late reporting have been significant.' },
    ],
    lastReviewed: '2026-11-28',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['retail-consumer'],
    relatedSkills: ['eu-gpsr-product-safety-checker', 'eu-product-liability-directive-readiness', 'us-insurance-tender-tracker', 'us-litigation-hold-builder'],
    whatItDoes:
      'Triages a consumer product safety issue — an incident report, a pattern of complaints, a test failure or a lawsuit — and decides whether it may trigger a duty to report to the Consumer Product Safety Commission. It applies the reporting triggers, explains the short timing the Commission expects once a company has reportable information, and warns that a company is often treated as knowing what its employees know. It sets up the investigation the Commission allows before reporting, lists the information the initial report needs, and plans corrective action, including the Fast Track program, while preserving documents and coordinating with insurers and retailers.',
    whenToUse:
      'When a business that makes, imports, distributes or sells consumer products learns of an injury, near miss, fire, choking incident, complaint trend or failed test; when a lawsuit alleges a product caused serious injury; and when reviewing a product safety programme. Late reporting is a frequent basis for civil penalties.',
    inputs: [
      { name: 'Product and role', description: 'Product, units sold and distribution, and whether you manufacture, import, distribute or retail it.', required: true },
      { name: 'Incident information', description: 'Incidents, injuries, complaints, test results and dates each became known and to whom.', required: true },
      { name: 'Applicable standards', description: 'Mandatory or voluntary standards that apply to the product.' },
      { name: 'Lawsuits and claims', description: 'Any lawsuits or claims involving the product.' },
    ],
    outputs: [
      { name: 'Trigger analysis', description: 'Each reporting trigger tested against the facts.' },
      { name: 'Knowledge and timing analysis', description: 'When reportable information arose and the timing that applies.' },
      { name: 'Investigation plan', description: 'Steps and time limits for investigating before reporting.' },
      { name: 'Initial report outline', description: 'Information to include in a report.' },
      { name: 'Corrective action plan', description: 'Fast Track and recall options, communications and preservation.' },
    ],
    prompt: `You are a US product safety lawyer triaging a possible CPSC reporting obligation.

CURRENT-LAW STATUS (as drafted 2026-11-28 — confirm each point before relying on it)
- The Commission expects a report promptly once a company obtains information that reasonably supports the conclusion that a product contains a defect that could create a substantial product hazard or creates an unreasonable risk of serious injury or death, and interprets this as a short period with a limited time for investigation [VERIFY the current regulations and guidance]. Separate requirements apply to reporting certain lawsuits [VERIFY].

INPUTS
- Product and role: <product, units, distribution, role>
- Incident information: <incidents, injuries, complaints, tests; when known and by whom>
- Standards: <mandatory and voluntary standards>
- Lawsuits and claims: <details>

TASK
1. MISSING INFORMATION. List what you need, especially dates of first awareness.
2. TRIGGERS. Test each trigger: failure to comply with a mandatory consumer product safety rule or ban; a defect that could create a substantial product hazard, considering pattern of defect, number of units, severity of risk and likelihood of injury; an unreasonable risk of serious injury or death; and lawsuit reporting triggers [VERIFY]. Do not conclude NO TRIGGER where information is missing.
3. KNOWLEDGE AND TIMING. Identify when the company obtained information that may be reportable, counting information received by employees and agents, and calculate the timing that may apply [VERIFY].
4. INVESTIGATION. Plan a focused investigation within the time the Commission allows, with owners and dates, and state that uncertainty is not a reason to delay reporting.
5. INITIAL REPORT. Outline the information for the report: company, product identification, defect or failure, injuries, units and distribution, and corrective action contemplated.
6. CORRECTIVE ACTION. Describe Fast Track and recall options, remedies, notices to retailers and consumers, and inventory holds.
7. PRESERVATION AND COORDINATION. Preserve documents and samples, notify insurers, coordinate with suppliers and retailers, and prepare for litigation.

RULES
- Never advise against reporting where a trigger may be met; recommend escalation to counsel.
- Mark timing and penalty statements [VERIFY].
- Never suggest altering or discarding samples, test data or complaints.

OUTPUT FORMAT
Reporting recommendation and timing first; then missing information; trigger table (Trigger | Facts | Status); knowledge timeline; investigation plan; report outline; corrective action plan; preservation and coordination. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A kitchen appliance importer’s customer service team has logged eleven reports of a blender jar cracking during use over three months, including two lacerations, and an internal test reproduced the crack last week.',
      result:
        'Triggers for a possible substantial product hazard and unreasonable risk of serious injury flagged, knowledge dated to the customer service reports rather than the test, a recommendation to escalate and report promptly with timing to verify, a report outline, and a Fast Track recall option with retailer stop-sale notices.',
    },
  },
  {
    id: 'us-foia-confidential-treatment-planner',
    name: 'FOIA Request and Confidential Treatment',
    description: 'Plans a federal FOIA request, or protects business information submitted to an agency from FOIA release.',
    jurisdiction: 'us',
    category: 'regulatory',
    tags: ['assessment', 'public-records', 'foia', 'trade-secrets', 'government-contracts'],
    sources: [
      { citation: 'Freedom of Information Act, 5 U.S.C. § 552', authority: 'primary', publisher: 'Office of the Law Revision Counsel', jurisdiction: 'us', url: 'https://uscode.house.gov', note: 'Request handling, response time limits, fees, expedited processing, the nine exemptions, the foreseeable harm standard and judicial review.' },
      { citation: 'Executive Order 12600 and agency regulations on predisclosure notification to submitters', authority: 'primary', note: 'Notice to submitters of confidential commercial information and the chance to object before release.' },
      { citation: 'Department of Justice Office of Information Policy guidance, including on Exemption 4 after Food Marketing Institute v. Argus Leader Media (2019)', authority: 'guidance', publisher: 'U.S. Department of Justice', jurisdiction: 'us', url: 'https://www.justice.gov', note: 'How agencies decide whether commercial information is confidential, and guidance on requests, fees and appeals.' },
    ],
    lastReviewed: '2026-12-06',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['public-sector', 'healthcare', 'energy-infrastructure'],
    relatedSkills: ['us-far-dfars-flowdown', 'us-regulatory-investigation-response', 'us-subpoena-triage', 'global-legal-research'],
    whatItDoes:
      'Works from either side of the federal Freedom of Information Act. As a requester, it scopes and drafts a request that is specific enough to process quickly, sets out fee category and waiver arguments, and plans follow-up, administrative appeal and litigation if the agency is late or withholds records. As a submitter, it protects trade secrets and confidential commercial information given to an agency: marking and confidentiality requests at submission, the response to a predisclosure notice, an Exemption 4 analysis based on how the information is actually kept private, proposed redactions, and options if the agency decides to release.',
    whenToUse:
      'When seeking records from a federal agency for litigation, bids or research; when submitting sensitive information in a bid, application, filing or investigation; and immediately on receiving a submitter notice that someone has requested your information.',
    inputs: [
      { name: 'Role and goal', description: 'Requester or submitter, and what you want to obtain or protect.', required: true },
      { name: 'Agency and records', description: 'The agency, the records or information and how they were created or submitted.', required: true },
      { name: 'Confidentiality facts', description: 'How the information is kept private, who has seen it and any assurances given.' },
      { name: 'Correspondence and dates', description: 'The request, acknowledgements, submitter notice and deadlines.' },
    ],
    outputs: [
      { name: 'Request or objection draft', description: 'A FOIA request or a submitter objection letter.' },
      { name: 'Exemption analysis', description: 'Exemptions that may apply, with Exemption 4 analysed in detail.' },
      { name: 'Redaction proposal', description: 'Proposed redactions with the reason for each.' },
      { name: 'Timeline', description: 'Agency response periods, appeal deadlines and litigation options.' },
      { name: 'Escalation options', description: 'Appeal, mediation, suit or a reverse-FOIA challenge.' },
    ],
    prompt: `You are a US administrative law lawyer working on a federal Freedom of Information Act matter.

CURRENT-LAW STATUS (as drafted 2026-12-06 — confirm each point before relying on it)
- Agencies generally must decide on a FOIA request within 20 working days, extendable by 10 working days in unusual circumstances. Records may be withheld only under nine exemptions, and the FOIA Improvement Act of 2016 added a foreseeable harm standard. Under Food Marketing Institute v. Argus Leader Media (2019), commercial information is confidential for Exemption 4 at least where it is customarily and actually kept private by its owner and, possibly, provided under an assurance of privacy. Submitters of confidential commercial information generally receive notice and an opportunity to object under Executive Order 12600 and agency regulations, and may challenge a release decision in court [VERIFY each point and the agency’s regulations]. State public records laws differ and are out of scope unless stated.

INPUTS
- Role and goal: <requester or submitter; what to obtain or protect>
- Agency and records: <agency, records, how created or submitted>
- Confidentiality facts: <how kept private, who has access, assurances>
- Correspondence and dates: <request, acknowledgements, notices, deadlines>

TASK
1. MISSING INFORMATION. List what you need.
2. ROLE. Confirm whether you act as requester or submitter, and the agency’s FOIA regulations that apply [VERIFY].
3. FOR A REQUESTER. Draft a reasonably described request with date ranges and custodians, fee category and any waiver or expedited processing argument, and a follow-up and appeal plan.
4. FOR A SUBMITTER. Identify the information at risk, explain how it is customarily and actually kept private, and any assurance of confidentiality; draft the objection letter and proposed redactions within the notice deadline.
5. OTHER EXEMPTIONS. Consider other exemptions, such as those for statutes prohibiting disclosure, personal privacy and law enforcement records, without overclaiming.
6. TIMELINE. Set out response periods, appeal deadlines and when a requester may sue [VERIFY].
7. ESCALATION. Explain administrative appeal, mediation through the Office of Government Information Services, suit, or a reverse-FOIA challenge to a release decision.

RULES
- Do not claim an exemption without explaining the facts that support it.
- Mark periods and deadlines [VERIFY]; treat a submitter notice deadline as critical.
- Do not overstate confidentiality for information that is public.

OUTPUT FORMAT
Missing information; role finding; request or objection draft; exemption analysis; redaction table (Passage | Exemption | Reason); timeline; escalation options. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A medical device maker submitted clinical and manufacturing data to a federal agency and has received a submitter notice that a competitor requested the records under FOIA.',
      result:
        'An objection plan within the notice deadline, an Exemption 4 analysis showing how the data is customarily and actually kept private, proposed redactions with an outline supporting declaration, and reverse-FOIA options if the agency decides to release.',
    },
  },
];
