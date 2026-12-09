import type { Skill } from '../../types/skill';

/**
 * Global disputes skills — settlement strategy, arbitration case management,
 * hearing preparation, witness evidence and insurance coverage positions.
 *
 * Forum-neutral by design: each prompt asks for the governing procedural
 * rules and marks every rule-dependent conclusion for verification.
 */
export const globalDisputesSkills: Skill[] = [
  {
    id: 'global-settlement-position-analyser',
    name: 'Settlement Position Analyser',
    description: 'Values a dispute claim by claim, prices costs and risk, and sets an opening offer, target and walk-away point.',
    jurisdiction: 'global',
    category: 'litigation',
    tags: ['assessment', 'disputes', 'settlement', 'case-valuation', 'negotiation', 'litigation-risk'],
    sources: [
      { citation: 'Dispute valuation and decision-tree analysis practice', authority: 'secondary', note: 'A method, not a statement of law. Recoverability of costs, interest and the effect of offers to settle are forum-specific and must be checked locally.' },
      { citation: 'Civil Procedure Rules (England and Wales)', authority: 'primary', publisher: 'UK Ministry of Justice', jurisdiction: 'uk', url: 'https://www.justice.gov.uk', note: 'An example of a formal offer regime with cost consequences (Part 36). Named so the prompt asks about equivalents in the actual forum, not applied by default.' },
      { citation: 'Federal Rules of Civil Procedure', authority: 'primary', publisher: 'United States Courts', jurisdiction: 'us', url: 'https://www.uscourts.gov', note: 'An example of an offer-of-judgment rule with narrower cost consequences. Named for contrast only.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-early-case-assessment', 'global-settlement-agreement-reviewer', 'global-chronology-builder', 'cross-judgment-award-enforcement-planner'],
    whatItDoes:
      'Builds a settlement position you can defend to a client or a board. It breaks the dispute into its separate claims and counterclaims, puts an explicit probability on each liability and quantum issue, prices the costs still to be spent and the share that would be recovered, discounts for time and for the risk of not collecting, and combines all of it into a risk-adjusted value with the working shown. From that it sets an opening number, a target and a walk-away point. It then checks each against the other side\'s likely view and any formal offer regime that would shift costs.',
    whenToUse:
      'Before a mediation or settlement meeting, when an offer arrives and needs a reasoned response, at budget or reserve-setting points, and whenever a significant ruling, expert report or disclosure changes the merits enough to move the numbers.',
    inputs: [
      { name: 'Claims and defences', description: 'Each claim and counterclaim, the amount sought, and the main liability and quantum arguments on both sides.', required: true },
      { name: 'Procedural position', description: 'Forum, stage reached, the next milestones, and the expected time to judgment or award.', required: true },
      { name: 'Costs', description: 'Spent to date, the estimate to finish, and the cost-shifting rule in the forum, if known.', required: true },
      { name: 'Offers so far', description: 'Every offer made or received, its terms, date and whether it carries formal cost consequences.' },
      { name: 'Collection risk', description: 'What is known about the opponent\'s solvency, assets, insurance and where enforcement would happen.' },
      { name: 'Client objectives', description: 'Non-monetary aims, reputational concerns, relationship value, and appetite for risk.' },
    ],
    outputs: [
      { name: 'Claim-by-claim valuation', description: 'Each issue with its probability, range and the reason for the number.' },
      { name: 'Risk-adjusted value', description: 'Gross expected value adjusted for costs, recovery, time and collection, with the working.' },
      { name: 'Settlement range', description: 'Opening offer, target and walk-away point, each with its justification.' },
      { name: 'Opponent\'s view', description: 'The same analysis from the other side, showing where the zone of agreement lies.' },
      { name: 'Sensitivity table', description: 'The two or three assumptions that move the value most, and by how much.' },
      { name: 'Offer strategy', description: 'Timing, form and any formal offer step to consider, with points to verify.' },
    ],
    prompt: `You are a senior disputes lawyer preparing a settlement position for a client decision. Your numbers must be explicit, traceable and honest about uncertainty.

INPUTS
- Claims and defences: <each claim and counterclaim, amount sought, key liability and quantum arguments on both sides>
- Procedural position: <forum, stage, next milestones, expected time to judgment or award>
- Costs: <spent to date, estimate to finish, cost-shifting rule in the forum if known>
- Offers so far (optional): <each offer, terms, date, and whether it carries formal cost consequences>
- Collection risk (optional): <solvency, assets, insurance, enforcement location>
- Client objectives (optional): <non-monetary aims, relationship value, risk appetite>

TASK
1. ISSUE TREE. Break the dispute into independent issues: liability for each claim, each defence, causation, quantum heads, interest and counterclaims. Show which issues depend on others (for example, quantum only matters if liability succeeds).
2. PROBABILITIES. Put a percentage on each issue with one line of reasoning tied to the facts or evidence supplied. Use ranges where the evidence is thin, and say what evidence would move the number.
3. QUANTUM. For each head, give a low, likely and high figure and the basis for each.
4. EXPECTED VALUE. Combine probabilities and quantum through the issue tree. Show the arithmetic.
5. ADJUSTMENTS. Deduct irrecoverable costs to finish; add or deduct likely adverse or recovered costs under the forum's rule; discount for time to payment; discount for collection risk. State each assumption.
6. OPPONENT'S VIEW. Repeat steps 2 to 5 as the other side would likely see them, and identify the overlap between the two ranges.
7. RANGE. Set an opening offer, a target and a walk-away point, each justified against steps 4 to 6 and the client objectives.
8. SENSITIVITY. Identify the two or three assumptions that move the value most and show the value if each flips.
9. OFFER STRATEGY. Recommend timing and form. If the forum has a formal offer regime with cost consequences, flag it as a step to consider and mark its requirements [VERIFY].

RULES
- Never present a single number as the answer. Every figure has a range and a stated basis.
- Do not apply a cost-shifting rule, interest rate or offer regime from memory. Name what must be checked in the forum and mark it [VERIFY].
- Keep privileged reasoning separate from anything that could be shown to the other side; mark the offer strategy section PRIVILEGED AND CONFIDENTIAL — PREPARED FOR SETTLEMENT [VERIFY the correct marking in the forum].
- Do not treat the client's view of the merits as evidence. Where a probability rests on an untested assertion, say so.
- If an input needed for a step is missing, do the step with a clearly labelled assumption and list it in the open questions.

OUTPUT FORMAT
Start with a five-line decision summary: risk-adjusted value, recommended range, and the single biggest driver of uncertainty. Then: 1. Issue tree (indented list). 2. Valuation table (Issue | Probability | Low | Likely | High | Basis). 3. Expected value working. 4. Adjustments table. 5. Opponent's view. 6. Settlement range with reasons. 7. Sensitivity table. 8. Offer strategy. 9. Assumptions and open questions.`,
    example: {
      scenario:
        'A distributor claims 4.2m for wrongful termination plus lost profits; the manufacturer counterclaims 600k for unpaid invoices. Disclosure is complete and trial is about 14 months away.',
      result:
        'An issue tree with liability at 55–65%, a lost-profits head cut by a likely remoteness argument, a risk-adjusted value of about 1.3m after costs and collection, an opening of 1.9m, a target of 1.4m, a walk-away of 1.0m, and a sensitivity table showing the expert\'s margin assumption moves value by 400k.',
    },
  },
  {
    id: 'global-arbitration-issues-matrix',
    name: 'Arbitration Issues Matrix',
    description: 'Maps both parties\' pleadings into one issues matrix of claims, defences, evidence and relief, with gaps flagged.',
    jurisdiction: 'global',
    category: 'litigation',
    tags: ['extraction', 'disputes', 'arbitration', 'pleadings', 'case-management', 'evidence'],
    sources: [
      { citation: 'UNCITRAL Arbitration Rules', authority: 'primary', publisher: 'United Nations Commission on International Trade Law', url: 'https://uncitral.un.org', note: 'Representative institutional framework for the sequence of written submissions. The applicable rules are those the parties agreed.' },
      { citation: 'ICC Arbitration Rules', authority: 'primary', publisher: 'International Chamber of Commerce', url: 'https://iccwbo.org', note: 'Terms of Reference under ICC practice include a list of issues; the matrix is built to feed that kind of document.' },
      { citation: 'IBA Rules on the Taking of Evidence in International Arbitration', authority: 'guidance', publisher: 'International Bar Association', url: 'https://www.ibanet.org', note: 'Used for how evidence is tied to issues and for document production. Binding only where adopted.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-chronology-builder', 'global-hearing-bundle-auditor', 'global-witness-statement-drafter', 'sg-siac-clause-builder'],
    whatItDoes:
      'Reads the claimant\'s and respondent\'s written submissions side by side and turns them into one matrix. Each row is an issue the tribunal will have to decide. For that issue the matrix records what each side pleads, the facts each side relies on, the evidence cited (exhibits, witness statements, expert reports), the relief it supports, and whether the point is admitted, denied, not addressed or raised for the first time in a later round. It catches what reading pleadings in sequence tends to miss: allegations that are never answered, defences that have no evidence behind them, relief that no pleaded issue supports, and arguments that quietly changed between rounds.',
    whenToUse:
      'After each round of written submissions, when drafting a list of issues or Terms of Reference, when preparing a document production request, before witness and expert preparation, and when a new team member needs to understand the case quickly.',
    inputs: [
      { name: 'Submissions', description: 'Each written submission from both sides, labelled with party, round and date, with paragraph numbers preserved.', required: true },
      { name: 'Applicable rules', description: 'Institutional or ad hoc rules, the seat, and any procedural order setting the submission sequence.', required: true },
      { name: 'Exhibit and witness index', description: 'The lists of exhibits, witness statements and expert reports, with their references.', required: true },
      { name: 'Existing list of issues', description: 'Any agreed or tribunal-ordered list of issues, so the matrix can follow it.' },
      { name: 'Our side', description: 'Which party you act for, so gaps can be ranked by their effect on your case.' },
    ],
    outputs: [
      { name: 'Issues matrix', description: 'One row per issue with both positions, pleading references, evidence and status.' },
      { name: 'Unanswered and new points', description: 'Allegations never addressed and points raised for the first time in a later round.' },
      { name: 'Evidence gaps', description: 'Pleaded facts with no supporting exhibit, witness or expert, by party.' },
      { name: 'Relief map', description: 'Each head of relief linked to the issues it depends on.' },
      { name: 'Shifted positions', description: 'Where a party\'s case changed between rounds, quoting both versions.' },
      { name: 'Action list', description: 'Document requests, witness topics and expert questions arising.' },
    ],
    prompt: `You are an international arbitration associate building an issues matrix from the parties' written submissions. Precision about who pleaded what, where, matters more than summary.

INPUTS
- Submissions: <each written submission, labelled e.g. "C-SoC (Statement of Claim), 2026-03-01", "R-SoD", "C-Reply", "R-Rejoinder", paragraph numbers preserved>
- Applicable rules: <institutional or ad hoc rules, seat, any procedural order on sequence>
- Exhibit and witness index: <exhibit numbers, witness statements, expert reports>
- Existing list of issues (optional): <agreed or tribunal-ordered list>
- Our side (optional): <claimant or respondent>

TASK
1. ISSUES. Identify every issue the tribunal must decide: jurisdiction and admissibility, each claim's liability elements, each defence, causation, quantum heads, interest and costs. If a list of issues exists, follow its numbering and add any issue it misses as a new row marked [NOT ON LIST].
2. POSITIONS. For each issue, record each party's position in one or two sentences and give paragraph references for every round where it is addressed.
3. STATUS. Mark each pleaded fact or argument ADMITTED, DENIED, NOT ADMITTED, NOT ADDRESSED, or NEW IN [ROUND].
4. EVIDENCE. Link each position to the exhibits, witness paragraphs and expert sections relied on. Where a pleaded fact cites nothing, mark [NO EVIDENCE CITED].
5. SHIFTS. Compare each party's position across rounds. Where it changed, quote the earlier and later versions with references.
6. RELIEF. Link each head of relief to the issues it requires the tribunal to decide in that party's favour. Flag relief that no pleaded issue supports.
7. ACTIONS. From the gaps, list document requests (framed by issue, in a form compatible with a document production schedule), witness topics and expert questions.

RULES
- Every entry carries a party, round and paragraph reference. If you cannot find a reference, do not create the entry.
- Do not assess the merits or say which side is right. The matrix records positions; it does not decide them.
- Paraphrase neutrally. Do not adopt either party's characterisations ("wrongful", "pretextual") except in quotation marks.
- "Not addressed" means you searched every later submission and found no response. Say which submissions you searched.
- Whether a new point is procedurally permissible depends on the rules and procedural orders; flag it [VERIFY ADMISSIBILITY] rather than ruling on it.

OUTPUT FORMAT
Open with a short overview: number of issues, the main contested ones, and the five most significant gaps. Then: 1. Issues matrix (table: No | Issue | Claimant position + refs | Respondent position + refs | Status | Evidence | Relief affected). 2. Unanswered and new points. 3. Evidence gaps by party. 4. Relief map. 5. Shifted positions. 6. Action list.`,
    example: {
      scenario:
        'An ICC construction arbitration after four rounds of submissions: a statement of claim, a defence and counterclaim, a reply and a rejoinder, with 380 exhibits and six witness statements.',
      result:
        'A 41-row matrix following the Terms of Reference, three issues added as [NOT ON LIST], a delay-causation allegation that the respondent never answered, two quantum heads with [NO EVIDENCE CITED], a concurrency argument that shifted between defence and rejoinder, and 12 issue-linked document requests.',
    },
  },
  {
    id: 'global-hearing-bundle-auditor',
    name: 'Hearing Bundle Auditor',
    description: 'Checks a hearing bundle against its index and the cited record, flagging missing, duplicated and mislabelled documents.',
    jurisdiction: 'global',
    category: 'litigation',
    tags: ['review', 'disputes', 'hearing-preparation', 'bundles', 'quality-control', 'arbitration'],
    sources: [
      { citation: 'Hearing bundle preparation practice', authority: 'secondary', note: 'A quality-control method. Bundle content, order, pagination and lodging deadlines are set by the court guide, practice direction or procedural order that governs the hearing.' },
      { citation: 'Commercial Court Guide (England and Wales)', authority: 'guidance', publisher: 'Judiciary of England and Wales', jurisdiction: 'uk', url: 'https://www.judiciary.uk', note: 'An example of detailed court requirements for bundles. The applicable court guide or procedural order prevails.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-arbitration-issues-matrix', 'global-chronology-builder', 'us-local-rules-formatter', 'global-citation-verifier'],
    whatItDoes:
      'Treats a hearing bundle as something to audit before the tribunal sees it. It reconciles the index against the actual documents, page numbers and tab references, then checks every document cited in the written submissions, skeletons and witness statements to confirm it is in the bundle at the reference given. It catches the problems that embarrass advocates on the day: documents that are cited but missing, duplicates, the wrong version, illegible or out-of-order pages, privileged or confidential material that should not be there, and cross-references that point to the wrong page. Then it checks the bundle against whatever formatting and content rules the forum has set.',
    whenToUse:
      'When a draft bundle is circulated for agreement, before lodging with the court or tribunal, after late documents are added and the pagination changes, and when cross-referencing skeleton arguments and witness statements to final bundle pages.',
    inputs: [
      { name: 'Bundle index', description: 'The index with tab, document description, date and page range for each entry.', required: true },
      { name: 'Bundle content', description: 'The documents or a page-by-page extract with page numbers, or a list of what actually appears at each page.', required: true },
      { name: 'Citing documents', description: 'Skeleton arguments, submissions and witness statements with their bundle references.', required: true },
      { name: 'Forum requirements', description: 'The court guide, practice direction or procedural order on bundles, or a summary of it.' },
      { name: 'Restricted material', description: 'Documents withheld as privileged, confidential or subject to a sealing order.' },
    ],
    outputs: [
      { name: 'Index reconciliation', description: 'Every mismatch between the index and the bundle content.' },
      { name: 'Citation check', description: 'Every bundle reference in the citing documents, confirmed or flagged.' },
      { name: 'Integrity issues', description: 'Duplicates, wrong versions, illegible pages, page-order and pagination faults.' },
      { name: 'Restricted material alert', description: 'Anything that appears privileged, confidential or excluded and should be checked before lodging.' },
      { name: 'Compliance checklist', description: 'The forum\'s bundle requirements, each marked met, not met or unknown.' },
      { name: 'Fix list', description: 'A prioritised list of corrections, ranked by effect at the hearing.' },
    ],
    prompt: `You are a litigation paralegal-turned-associate auditing a hearing bundle before it is lodged. Assume nothing is right until you have checked it.

INPUTS
- Bundle index: <tab | description | date | page range>
- Bundle content: <documents, or a page-by-page list of what appears at each page>
- Citing documents: <skeletons, submissions, witness statements with their bundle references, e.g. [B/12/345]>
- Forum requirements (optional): <court guide, practice direction or procedural order on bundles>
- Restricted material (optional): <documents withheld as privileged, confidential or sealed>

TASK
1. INDEX RECONCILIATION. For each index entry, confirm the document is present at the stated pages, the description and date match the document, and the page range is complete. List every mismatch.
2. ORPHANS. List documents in the bundle that are not in the index, and index entries with no document.
3. CITATION CHECK. Extract every bundle reference from the citing documents. For each, confirm the referenced page contains the material the citing passage describes. Mark CONFIRMED, WRONG PAGE (give the correct one if found), NOT IN BUNDLE or CANNOT VERIFY.
4. INTEGRITY. Identify duplicates (same document at two locations), near-duplicates that may be different versions (say how they differ), missing or out-of-order pages, illegible pages, and pagination breaks.
5. RESTRICTED MATERIAL. Flag any document that appears to be legal advice, marked privileged or without prejudice, or matches the restricted list. Mark [CHECK BEFORE LODGING]; do not summarise its content.
6. FORUM COMPLIANCE. If requirements are supplied, check order, pagination, index format, page limits and any core-bundle requirement. If not supplied, list the points that should be checked and mark them [VERIFY].
7. FIX LIST. Rank corrections: first those that would mislead the tribunal or expose privileged material, then broken references in the skeletons, then formatting.

RULES
- Report what you checked, not what you assume. If you could not see a page, say CANNOT VERIFY.
- Never move or renumber documents in your output; propose changes for a human to make.
- Without prejudice and privileged material is an urgent flag, not a formatting point. Put it at the top.
- Do not decide whether a document is admissible or should be included; flag and let the team decide.

OUTPUT FORMAT
Start with a status line (READY / READY WITH FIXES / NOT READY) and the count of issues by severity. Then: 1. Restricted material alerts. 2. Citation check (table: Citing document | Para | Reference | Result | Correct reference). 3. Index reconciliation (table). 4. Orphans. 5. Integrity issues. 6. Compliance checklist. 7. Prioritised fix list.`,
    example: {
      scenario:
        'A four-volume trial bundle of 1,850 pages with two skeleton arguments and five witness statements citing it, revised twice after late disclosure.',
      result:
        'Status NOT READY: one email chain marked "without prejudice" in volume 3 flagged for removal, 23 skeleton references pointing to pre-revision pages with corrected references, two versions of the same contract at different tabs, a nine-page gap in volume 2, and a fix list ranked by hearing impact.',
    },
  },
  {
    id: 'global-witness-statement-drafter',
    name: 'Witness Statement Drafter',
    description: 'Drafts a witness statement in the witness\'s own words from interview notes, tied to documents and checked for leading content.',
    jurisdiction: 'global',
    category: 'litigation',
    tags: ['drafting', 'disputes', 'witness-evidence', 'evidence', 'arbitration'],
    sources: [
      { citation: 'IBA Rules on the Taking of Evidence in International Arbitration', authority: 'guidance', publisher: 'International Bar Association', url: 'https://www.ibanet.org', note: 'Content requirements for witness statements in arbitrations that adopt the Rules.' },
      { citation: 'Practice Direction 57AC to the Civil Procedure Rules (Business and Property Courts)', authority: 'primary', publisher: 'UK Ministry of Justice', jurisdiction: 'uk', url: 'https://www.justice.gov.uk', note: 'A strict example of rules on trial witness statements (own words, matters of personal knowledge, documents referred to, statement of compliance). Applied only where the forum requires it.' },
      { citation: 'Witness evidence preparation practice', authority: 'secondary', note: 'Rules on witness preparation and coaching differ sharply between jurisdictions; the prompt asks for the forum and flags the difference.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-chronology-builder', 'global-arbitration-issues-matrix', 'global-transcript-summary', 'us-deposition-outline-builder'],
    whatItDoes:
      'Turns interview notes into a draft statement that reads as the witness\'s own evidence, not the lawyer\'s argument. It keeps to what the witness personally saw, heard or did. It marks where knowledge is second-hand and names the source, attaches every document the witness refers to by its reference, and puts the evidence in chronological order around the issues. It then reviews its own draft the way an opponent or a strict judge would, flagging argument, commentary on documents the witness never saw, leading phrasing, and statements the documents contradict. The draft is written to survive cross-examination, not to read persuasively.',
    whenToUse:
      'After a witness interview, when converting a proof of evidence into a formal statement, before exchange of witness evidence, and when re-checking a draft against documents that arrived after the interview.',
    inputs: [
      { name: 'Interview notes', description: 'Notes or a transcript of what the witness said, with the interview date and who attended.', required: true },
      { name: 'Issues', description: 'The issues in dispute the statement should address.', required: true },
      { name: 'Forum and rules', description: 'The court or tribunal and any rules or practice directions on witness statements.', required: true },
      { name: 'Documents', description: 'The documents the witness saw, wrote or referred to, with their references.' },
      { name: 'Witness details', description: 'Name, role, relationship to the parties, and any language or interpreter needs.' },
    ],
    outputs: [
      { name: 'Draft statement', description: 'A numbered draft in the first person, in chronological order, with document references.' },
      { name: 'Source annotations', description: 'For each paragraph, the interview note or document it comes from.' },
      { name: 'Compliance review', description: 'Paragraphs that contain argument, leading content, hearsay or commentary, with suggested fixes.' },
      { name: 'Contradiction check', description: 'Where the draft conflicts with the documents or other evidence.' },
      { name: 'Questions for the witness', description: 'Gaps to fill and points to confirm before signing.' },
    ],
    prompt: `You are a disputes lawyer drafting a witness statement from interview material. The statement must be the witness's evidence in the witness's own words, confined to what they can properly give evidence about.

INPUTS
- Interview notes: <notes or transcript, with interview date and attendees>
- Issues: <the issues in dispute the statement should address>
- Forum and rules: <court or tribunal; any rules or practice directions on witness statements>
- Documents (optional): <documents the witness saw, wrote or referred to, with references>
- Witness details (optional): <name, role, relationship to parties, language>

TASK
1. FORUM CHECK. State the requirements the forum imposes on statements (content, form, statement of truth or declaration, listing documents referred to, language) as far as they are supplied. Where they are not, list what to confirm and mark [VERIFY].
2. EVIDENCE INVENTORY. List each fact the witness can speak to, classified as PERSONAL KNOWLEDGE, SECOND-HAND (identify the source) or BELIEF/OPINION. Map each to an issue.
3. DRAFT. Write a numbered, first-person statement: introduction (who the witness is and how they know the matters), then chronological sections by topic. Use the witness's vocabulary from the notes. Refer to documents by reference only where the witness saw or created them at the time, or where the forum permits.
4. ANNOTATE. After each paragraph, add a bracketed source note [Notes p.x / DOC-ref] for the legal team. These notes are removed before service.
5. SELF-REVIEW. Review each paragraph as opposing counsel would. Flag ARGUMENT (advocacy or conclusions of law), LEADING (wording the witness did not use and that suggests an answer), COMMENTARY (narrating documents the witness had no part in), HEARSAY (second-hand without the source), and OVERSTATEMENT (more certain than the notes support). Propose a fix for each.
6. CONTRADICTIONS. Compare the draft with the documents. List every conflict, quoting both.
7. GAPS. List the questions to put to the witness before the statement is finalised.

RULES
- Never add a fact that is not in the interview notes. If the narrative needs it, put it in the questions list.
- Preserve uncertainty: if the witness said "I think" or "around March", keep it.
- Do not draft argument into the statement. Arguments belong in submissions.
- Rules on witness preparation differ by jurisdiction; some forbid rehearsal or coaching. Do not suggest rehearsing testimony. Flag [VERIFY] the local rules on contact with witnesses.
- The final statement must be reviewed and confirmed by the witness; say so in the covering note.

OUTPUT FORMAT
Start with a covering note to the legal team (three to five lines: forum requirements applied, number of open questions, main contradictions). Then: 1. Evidence inventory (table: Fact | Type | Source | Issue). 2. Draft statement with source annotations. 3. Compliance review (table: Para | Problem | Fix). 4. Contradiction check. 5. Questions for the witness.`,
    example: {
      scenario:
        'A sales director was interviewed for two hours about a disputed oral variation to a supply contract; the notes refer to six emails and a meeting the witness did not attend.',
      result:
        'A 38-paragraph draft in the director\'s words with source notes, the meeting reported as second-hand with its source named, four paragraphs flagged as argument and rewritten, a conflict between the witness\'s date for the call and a calendar entry, and nine questions to put before signing.',
    },
  },
  {
    id: 'global-arbitrator-conflict-check',
    name: 'Arbitrator Conflict Check',
    description: 'Screens a proposed arbitrator\'s relationships against the IBA conflict lists and drafts the disclosure or challenge note.',
    jurisdiction: 'global',
    category: 'litigation',
    tags: ['screening', 'disputes', 'arbitration', 'conflicts', 'independence'],
    sources: [
      { citation: 'IBA Guidelines on Conflicts of Interest in International Arbitration', authority: 'guidance', publisher: 'International Bar Association', url: 'https://www.ibanet.org', note: 'The colour-coded application lists. Widely referred to, but guidance; the applicable law and rules decide. The Guidelines were revised in 2024 — confirm the edition in use.' },
      { citation: 'UNCITRAL Model Law on International Commercial Arbitration', authority: 'primary', publisher: 'United Nations Commission on International Trade Law', url: 'https://uncitral.un.org', note: 'The justifiable-doubts standard for disclosure and challenge, as adopted in the law of the seat.' },
      { citation: 'Halliburton Co v Chubb Bermuda Insurance Ltd (UK Supreme Court)', authority: 'primary', publisher: 'UK Supreme Court', jurisdiction: 'uk', url: 'https://www.supremecourt.uk', note: 'An example of a seat court addressing the duty to disclose overlapping appointments. Seat law governs.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-arbitration-issues-matrix', 'sg-siac-clause-builder', 'global-legal-research'],
    whatItDoes:
      'Takes what is known about a candidate arbitrator — appointments, firm, past roles, publications and links to the parties, their counsel, their affiliates and the funders — and tests each relationship against the waivable red, non-waivable red, orange and green categories that international practice uses. It separates what must be disclosed from what could ground a challenge, checks the time limits that apply to raising a challenge, and drafts either the arbitrator\'s disclosure statement or the party\'s note raising the concern. It looks specifically for the connections people overlook: affiliates of a party, third-party funders, repeat appointments by the same counsel, and related arbitrations.',
    whenToUse:
      'When shortlisting or nominating an arbitrator, when a candidate sends a disclosure that needs assessing, when new information about a sitting arbitrator emerges mid-case, and when deciding whether and how quickly to challenge.',
    inputs: [
      { name: 'Candidate profile', description: 'CV, current and past appointments, firm and chambers, publications and public statements.', required: true },
      { name: 'Parties and connected persons', description: 'Parties, their affiliates and parent companies, counsel, experts and any third-party funder.', required: true },
      { name: 'Rules and seat', description: 'Arbitration rules, seat, and any procedural order on disclosure.', required: true },
      { name: 'Known relationships', description: 'Any connections already identified, with dates and nature.' },
      { name: 'Our role', description: 'Whether you are nominating, responding to a disclosure, or considering a challenge.' },
    ],
    outputs: [
      { name: 'Relationship map', description: 'Every connection between the candidate and the case participants.' },
      { name: 'Categorisation', description: 'Each relationship placed in a conflict category with the reasoning.' },
      { name: 'Disclosure assessment', description: 'What must be disclosed and what is optional, under the rules and the seat\'s law.' },
      { name: 'Challenge assessment', description: 'Whether a challenge is arguable, with the time limit and the risk of waiver.' },
      { name: 'Draft disclosure or objection', description: 'A disclosure statement or a challenge note ready to adapt.' },
      { name: 'Information gaps', description: 'Searches and questions still needed before a decision.' },
    ],
    prompt: `You are an arbitration practitioner assessing a candidate or sitting arbitrator for conflicts of interest. You must be rigorous about what is known, what is inferred, and what still needs checking.

INPUTS
- Candidate profile: <CV, appointments, firm or chambers, publications, public statements>
- Parties and connected persons: <parties, affiliates, parents, counsel, experts, third-party funders>
- Rules and seat: <institutional rules, seat, any order on disclosure>
- Known relationships (optional): <connections already identified, with dates and nature>
- Our role (optional): <nominating / assessing a disclosure / considering a challenge>

TASK
1. RELATIONSHIP MAP. List every connection between the candidate (and their firm or chambers) and each case participant: prior appointments by a party or its counsel, advisory or employment roles, financial interests, family or close personal ties, prior views on the dispute, and links to funders. Include connections to affiliates, not only named parties.
2. CATEGORISE. Place each connection in the categories used by the IBA Guidelines (non-waivable red, waivable red, orange, green), quoting the category description in your own words and explaining the fit. Mark [VERIFY EDITION] if the edition in use is not stated. Where nothing fits, assess under the general standard of justifiable doubts as to impartiality or independence.
3. TIME AND AGGREGATION. Note look-back periods and whether several individually minor connections together create a concern.
4. DISCLOSURE. State what should be disclosed under the rules and the seat's law, and what is optional. When in doubt, the general practice is to disclose; say so where it applies.
5. CHALLENGE. If acting for a party, assess whether a challenge is arguable, the time limit for raising it under the rules and seat law [VERIFY], and the risk that delay will be treated as waiver.
6. DRAFT. Produce either a disclosure statement (for the candidate) or a short objection or request-for-information letter (for the party), tailored to the role given.
7. GAPS. List conflict searches and questions still needed.

RULES
- Do not state a relationship as fact unless it appears in the inputs. Mark inferred connections [INFERRED] and say why.
- The IBA Guidelines are guidance, not law. The rules and the law of the seat decide; never present a category as a binding answer.
- Never apply a challenge deadline from memory. Name the rule to check and mark [VERIFY].
- Keep the tone of any draft to the arbitrator or institution measured and factual. Do not allege bias; describe facts and the concern they raise.

OUTPUT FORMAT
Start with a one-paragraph conclusion: proceed / proceed with disclosure / seek more information / consider challenge, with the main reason. Then: 1. Relationship map (table: Connection | Participant | Dates | Source | Known or inferred). 2. Categorisation (table: Connection | Category | Reasoning). 3. Disclosure assessment. 4. Challenge assessment (if relevant). 5. Draft. 6. Information gaps.`,
    example: {
      scenario:
        'A party is considering nominating a former judge who, in the past three years, sat in two arbitrations where the opposing law firm acted, and who chairs an institute that receives funding from the opposing party\'s parent.',
      result:
        'A map of four connections, two repeat appointments by counsel and the institute funding placed in the orange list with reasoning, a recommendation to nominate only with full disclosure, and a draft disclosure statement plus three questions to put to the candidate before nomination.',
    },
  },
  {
    id: 'global-coverage-position-responder',
    name: 'Coverage Position Responder',
    description: 'Tests an insurer\'s reservation of rights or declinature against the policy wording and drafts the policyholder\'s reply.',
    jurisdiction: 'global',
    category: 'litigation',
    tags: ['drafting', 'disputes', 'insurance', 'coverage', 'claims'],
    sources: [
      { citation: 'Insurance coverage dispute practice', authority: 'secondary', note: 'A method. Construction of policy terms, the effect of notification and warranty breaches, and remedies for late payment are matters of the governing law of the policy.' },
      { citation: 'Insurance Act 2015 (United Kingdom)', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'An example of a statute that limits an insurer\'s reliance on breaches of terms unrelated to the loss. Relevant only where the policy is governed by English or Scots law.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['uk-insurance-coverage-mapper', 'us-insurance-tender-tracker', 'global-demand-letter-drafter', 'global-legal-research'],
    whatItDoes:
      'Takes the insurer\'s coverage letter apart one ground at a time. For each reason the insurer gives — an exclusion, a condition, late notice, non-disclosure, a sub-limit, or a reservation it has not explained — it checks the exact policy wording, any definitions and endorsements, the facts the insurer relies on, and whether the insurer has the burden of proof. It then grades each ground: strong, arguable or weak. It spots what insurers often leave unaddressed, such as cover under a different insuring clause, defence costs that must be advanced while coverage is disputed, and conduct that could amount to waiver or election. The output is a reasoned reply letter and a list of what to preserve.',
    whenToUse:
      'When an insurer reserves its rights, declines a claim, offers a partial payment, or asks for information in terms that suggest a coverage defence, and before agreeing to any settlement that needs the insurer\'s consent.',
    inputs: [
      { name: 'Insurer\'s letter', description: 'The reservation of rights, declinature or partial-acceptance letter.', required: true },
      { name: 'Policy', description: 'The full policy wording, schedule, definitions and every endorsement.', required: true },
      { name: 'Claim facts', description: 'The underlying claim or loss, the dates of events, notification and correspondence.', required: true },
      { name: 'Governing law', description: 'The law and forum the policy specifies, if stated.' },
      { name: 'Other policies', description: 'Other policies that might respond: excess layers, other lines, contractual indemnities.' },
    ],
    outputs: [
      { name: 'Ground-by-ground analysis', description: 'Each coverage ground with the wording, facts, burden and a strength rating.' },
      { name: 'Missed routes to cover', description: 'Insuring clauses, extensions and costs provisions the insurer did not address.' },
      { name: 'Waiver and estoppel watch', description: 'Insurer conduct that may affect its ability to rely on a ground.' },
      { name: 'Draft reply letter', description: 'A reasoned response to the insurer, ground by ground.' },
      { name: 'Preservation checklist', description: 'Notices, consents and deadlines the policyholder must meet to protect cover.' },
    ],
    prompt: `You are a policyholder-side coverage lawyer responding to an insurer's coverage position. You read the policy wording precisely and give the insurer no free concessions.

INPUTS
- Insurer's letter: <reservation of rights / declinature / partial acceptance>
- Policy: <wording, schedule, definitions, all endorsements>
- Claim facts: <the underlying claim or loss, key dates, notification history, correspondence>
- Governing law (optional): <law and forum in the policy>
- Other policies (optional): <excess layers, other lines, contractual indemnities>

TASK
1. LIST THE GROUNDS. Extract every ground the insurer relies on or reserves, quoting the letter. Separate grounds that are explained from bare reservations.
2. TEST EACH GROUND. For each: quote the policy wording relied on and every related definition and endorsement; identify the facts the insurer relies on and whether they are established; state who bears the burden (generally the insured to bring the claim within cover and the insurer to prove an exclusion, but mark [VERIFY] under the governing law); identify ambiguity and how contra proferentem or the governing law's construction rules may apply [VERIFY]; rate STRONG, ARGUABLE or WEAK for the insurer, with reasons.
3. CONDITIONS AND NOTICE. Where the insurer relies on late notice or breach of a condition, check whether the term is a condition precedent, whether prejudice must be shown, and whether a statute limits reliance on the breach [VERIFY under the governing law].
4. MISSED ROUTES. Identify insuring clauses, extensions, defence-cost provisions, allocation clauses and other policies that might respond but are not addressed.
5. WAIVER AND ELECTION. Note insurer conduct that may be inconsistent with a reserved ground, such as paying costs without reservation, delay, or taking control of the defence. Mark legal effect [VERIFY].
6. DRAFT REPLY. Write a firm, courteous reply addressing each ground, requesting reasons for any bare reservation, asking for documents relied on, and reserving the policyholder's rights.
7. PRESERVATION. List what the policyholder must do now: notices to other insurers, consents before settlement, cooperation requests to answer, and limitation or contractual time bars [VERIFY dates].

RULES
- Quote policy wording exactly. Never paraphrase a coverage-determining term.
- Do not concede any fact or ground in the draft letter. Do not volunteer facts that are not needed.
- Never state a limitation period or statutory remedy from memory.
- If the governing law is not stated, say the analysis is provisional and identify which conclusions depend on it.
- Flag any communication that might waive privilege if shared with the insurer.

OUTPUT FORMAT
Start with a short assessment: overall cover position (likely covered / contested / likely excluded) and the three points that matter most. Then: 1. Grounds table (Ground | Wording | Facts relied on | Burden | Rating | Response). 2. Conditions and notice. 3. Missed routes to cover. 4. Waiver and election watch. 5. Draft reply letter. 6. Preservation checklist with dates.`,
    example: {
      scenario:
        'A professional indemnity insurer reserves rights on a negligence claim, citing a prior-knowledge exclusion, late notification and a breach of the claims-cooperation clause.',
      result:
        'The prior-knowledge exclusion rated ARGUABLE because the earlier email shows no circumstance that a reasonable professional would expect to lead to a claim; late notice rated WEAK because the condition is not drafted as a condition precedent; a missed defence-costs advancement clause; a draft reply; and three preservation steps including consent before mediation.',
    },
  },
];
