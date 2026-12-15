import type { Skill, SkillSource } from '../../../types/skill';

/**
 * US disputes: motions, emergency relief, class actions, appeals, experts,
 * bankruptcy, SEC enforcement and trademark proceedings.
 *
 * Most of these turn on a deadline that cannot be cured once missed (a notice
 * of appeal, a removal window, an opposition period, a proof of claim) or on a
 * point that must be preserved at the moment it arises. Prompts compute the
 * date first and say plainly when it is jurisdictional.
 */

const FRCP: SkillSource = { citation: 'Federal Rules of Civil Procedure', authority: 'primary', publisher: 'United States Courts', jurisdiction: 'us', url: 'https://www.uscourts.gov', note: 'Read with the local rules and the judge’s standing orders, which often add page limits, statements of fact and pre-motion steps.' };
const FRAP: SkillSource = { citation: 'Federal Rules of Appellate Procedure and circuit rules', authority: 'primary', publisher: 'United States Courts', jurisdiction: 'us', url: 'https://www.uscourts.gov', note: 'Notice of appeal timing, tolling motions, extensions and the record on appeal.' };
const FRE: SkillSource = { citation: 'Federal Rules of Evidence (including Rule 702 as amended in December 2023)', authority: 'primary', publisher: 'United States Courts', jurisdiction: 'us', url: 'https://www.uscourts.gov', note: 'The 2023 amendment confirms the proponent must show each reliability requirement is more likely than not met.' };
const USC_28: SkillSource = { citation: 'Title 28 of the United States Code (jurisdiction, removal and appeals)', authority: 'primary', publisher: 'US Congress', jurisdiction: 'us', url: 'https://uscode.house.gov', note: 'Final judgment rule, interlocutory appeals, removal and the Class Action Fairness Act.' };
const SCOTUS: SkillSource = { citation: 'US Supreme Court decisions on the governing standards', authority: 'primary', publisher: 'Supreme Court of the United States', jurisdiction: 'us', url: 'https://www.supremecourt.gov', note: 'Leading cases are named in the prompts. Check each against a citator before relying on it.' };
const STATE_RULES: SkillSource = { citation: 'State rules of civil and appellate procedure and evidence', authority: 'primary', jurisdiction: 'us', note: 'State courts differ from federal practice on deadlines, expert standards and appealability.' };

export const usDisputesSkills: Skill[] = [
  {
    id: 'us-summary-judgment-builder',
    name: 'Summary Judgment Motion Builder',
    description: 'Builds or opposes a Rule 56 motion: element map, statement of undisputed facts tied to the record, and brief outline.',
    jurisdiction: 'us',
    category: 'litigation',
    tags: ['drafting', 'disputes', 'motions', 'evidence', 'pleadings'],
    sources: [FRCP, SCOTUS, STATE_RULES],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-submission-stress-test', 'us-local-rules-formatter', 'global-chronology-builder', 'us-expert-daubert-challenge'],
    whatItDoes:
      'Breaks each claim or defense into its elements and checks, element by element, whether the record shows a genuine dispute of material fact. For a movant it drafts the statement of undisputed facts with pinpoint record citations and an outline of the brief. For an opponent it builds the response to each numbered fact, the additional facts that create a dispute, and any request to defer the motion for more discovery. It flags evidence that would not be admissible, facts that are not material, and points the judge’s rules require.',
    whenToUse:
      'Near the close of discovery when deciding whether to move, after being served with a summary judgment motion, or when a partial motion could narrow the trial.',
    inputs: [
      { name: 'Claims and defenses', description: 'The pleadings or a list of each claim and defense in issue.', required: true },
      { name: 'Record', description: 'Deposition excerpts, declarations, documents and discovery responses, with page or exhibit numbers.', required: true },
      { name: 'Side and court', description: 'Movant or opponent; the court, judge, local rules and scheduling order.', required: true },
      { name: 'Opponent’s motion', description: 'If opposing, the motion, brief and statement of facts.' },
    ],
    outputs: [
      { name: 'Element map', description: 'Each element, the evidence on each side, and whether a genuine dispute exists.' },
      { name: 'Statement of facts or response', description: 'Numbered facts with record citations, or paragraph-by-paragraph responses.' },
      { name: 'Brief outline', description: 'Argument headings, the governing standard and the authority to find.' },
      { name: 'Go or no-go assessment', description: 'Whether to move or how strong the opposition is, with risks.' },
    ],
    prompt: `You are a US litigator preparing a summary judgment motion or opposition.

INPUTS
- Claims and defenses: <pleadings or list of each claim and defense in issue>
- Record: <depositions, declarations, documents, discovery responses with page or exhibit numbers>
- Side and court: <movant or opponent; court; judge; local rules; scheduling order>
- Opponent's motion (optional): <motion, brief, statement of facts>

TASK
1. MISSING INFORMATION. List gaps, including the judge's individual rules (pre-motion letters, statement-of-facts format, page limits) and the motion deadline [VERIFY].
2. STANDARD. State the governing standard and who bears the burden at trial on each element. For federal court, summarize the trilogy on burdens (Celotex, Anderson v. Liberty Lobby, Matsushita) without inventing pinpoints. For state court, flag differences [VERIFY].
3. ELEMENT MAP. For each claim or defense, list the elements and, for each, the best evidence on each side with record citations. Mark each element: undisputed, disputed but immaterial, or genuinely disputed.
4. ADMISSIBILITY. Flag evidence that could not be presented in admissible form at trial: hearsay without an exception, a declaration contradicting earlier testimony, an unauthenticated document, or expert opinion open to challenge.
5. MOVANT. If moving, draft numbered undisputed facts, one fact per paragraph, each with a pinpoint record cite, and an outline of the brief: introduction, standard, argument by element, conclusion. Recommend partial summary judgment where only some claims are strong.
6. OPPONENT. If opposing, respond to each numbered fact (admit, deny with a record cite, or object), add a statement of additional material facts, and assess a request to defer under the rule on unavailable facts, which requires a declaration naming the facts sought and why they were not obtained [VERIFY].
7. ASSESSMENT. Give a realistic view of the outcome, cost, and what the motion would reveal about the client's trial strategy.

RULES
- Use only the record supplied. Never invent testimony, exhibits or page numbers; write [CITE NEEDED] where support is missing.
- A dispute is genuine only if a reasonable jury could find for the non-movant. Say when an opponent's dispute is argument, not evidence.
- Do not invent case citations. Name the leading cases only where sure, and mark each [VERIFY].
- Credibility questions are for the jury. Flag arguments that ask the judge to weigh credibility.

OUTPUT FORMAT
Start with the recommendation and the two elements that decide the motion. Then the element map (Claim | Element | Our evidence | Their evidence | Genuine dispute?), the statement of facts or responses, the brief outline and the assessment. Close with: Record gaps; [VERIFY] points.`,
    example: {
      scenario:
        'Defense counsel in a federal breach of contract case wants to move for summary judgment on the plaintiff’s lost profits claim. The only evidence of lost profits is the CEO’s deposition testimony that sales “would have doubled.”',
      result:
        'Recommends a partial motion on damages only. Maps causation and amount of lost profits as the elements in issue, drafts 14 numbered undisputed facts citing the deposition and the sales records, flags that the CEO’s speculation is likely inadmissible as an undisclosed expert opinion subject to verification, and warns that the plaintiff may seek time for an expert under the unavailable-facts rule.',
    },
  },
  {
    id: 'us-preliminary-injunction-planner',
    name: 'TRO and Preliminary Injunction Planner',
    description: 'Plans emergency relief under Rule 65: the four factors, irreparable harm evidence, bond, notice and expedited discovery.',
    jurisdiction: 'us',
    category: 'litigation',
    tags: ['assessment', 'disputes', 'injunctions', 'motions', 'evidence'],
    sources: [FRCP, SCOTUS, STATE_RULES],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-trade-secret-protection-audit', 'us-litigation-hold-builder', 'global-witness-statement-drafter', 'us-summary-judgment-builder'],
    whatItDoes:
      'Decides whether emergency relief is worth seeking and builds the application. It tests each of the four factors against the evidence, focusing on irreparable harm, which is where most motions fail, and on delay, which undermines urgency. It drafts the proposed order narrowly enough to be enforced, plans declarations, notice, bond and expedited discovery, and sets out the same analysis for a party opposing the motion.',
    whenToUse:
      'When a former employee has taken confidential information, a competitor is infringing, a contract counterparty threatens to cut off supply, an asset is about to be moved, or a party is served with a TRO application.',
    inputs: [
      { name: 'Facts and harm', description: 'What is happening, when the client learned of it, and the harm if nothing is done before trial.', required: true },
      { name: 'Claims', description: 'The underlying causes of action and the contract or statute relied on.', required: true },
      { name: 'Evidence available', description: 'Documents, witnesses, forensic findings and anything still to be obtained.', required: true },
      { name: 'Court and side', description: 'Federal or state court, the district or county, and whether seeking or opposing.' },
    ],
    outputs: [
      { name: 'Four-factor assessment', description: 'Each factor scored with the evidence for and against.' },
      { name: 'Relief and order', description: 'TRO or preliminary injunction, and a draft proposed order.' },
      { name: 'Evidence plan', description: 'Declarations, exhibits and expedited discovery requests.' },
      { name: 'Timeline and logistics', description: 'Filing, notice, hearing, bond and expiry dates.' },
    ],
    prompt: `You are a US litigator planning or opposing a TRO or preliminary injunction.

INPUTS
- Facts and harm: <what is happening; when the client learned; harm before trial if nothing is done>
- Claims: <causes of action; contract clauses or statutes relied on>
- Evidence available: <documents, witnesses, forensics; what is still to obtain>
- Court and side (optional): <federal or state; district or county; seeking or opposing>

TASK
1. MISSING INFORMATION. List gaps. The date the client learned of the conduct comes first, because delay undercuts urgency.
2. STANDARD. State the four factors (likelihood of success, irreparable harm, balance of hardships, public interest) as set out in Winter v. NRDC, and whether the circuit or state applies a sliding-scale or serious-questions variant [VERIFY]. Note the higher bar for a mandatory injunction that changes the status quo.
3. LIKELIHOOD OF SUCCESS. Test each claim's elements against the evidence. Pick the one or two strongest claims; a motion resting on all of them is weaker.
4. IRREPARABLE HARM. Explain why money damages are inadequate on these facts: loss of goodwill, customers, trade secrets or a unique asset. Flag a contract clause stipulating irreparable harm as helpful but not decisive [VERIFY]. Quantify delay since discovery and explain it.
5. BALANCE AND PUBLIC INTEREST. Give the opponent's best arguments and how to narrow the order to meet them.
6. RELIEF AND ORDER. Choose between a TRO (with or without notice; certification of efforts to give notice; short duration [VERIFY]) and a noticed preliminary injunction motion. Draft a proposed order that says specifically what is prohibited, binds only proper parties and persons acting with them, and does not simply say "obey the law." Note limits on relief that extends beyond the parties.
7. EVIDENCE AND DISCOVERY. Plan declarations with personal knowledge, forensic reports, and targeted expedited discovery requests with a reason for each.
8. BOND. Propose a bond amount with reasoning, and the opponent's likely counter.
9. OPPOSING. If the client is the target, list the fastest steps: preserve evidence, give undertakings that take away urgency, attack delay and harm, and propose a narrower order.

RULES
- Never overstate evidence. A declaration must state only what the witness knows.
- Do not invent cases or local rules. Name leading Supreme Court cases only where sure, and mark circuit standards [VERIFY].
- Warn that a wrongly obtained injunction can create liability on the bond.
- Mark every deadline and duration [VERIFY] with the rule to check.

OUTPUT FORMAT
Start with a recommendation (seek a TRO, seek a preliminary injunction, do not seek relief, or how to oppose) and the weakest factor. Then the factor table (Factor | Evidence for | Evidence against | Rating), the draft order, the evidence plan, the bond analysis and the timeline (Date | Step). Close with: Questions for the client; [VERIFY] points.`,
    example: {
      scenario:
        'A sales director resigned on Friday, downloaded the customer pricing file the day before, and starts at a competitor on Monday. The employer found out today and has a confidentiality agreement but no non-compete.',
      result:
        'Recommends a TRO with notice, based on trade secret and contract claims, not a restraint on working for the competitor. Gives a narrow draft order requiring return of the file and barring its use, a forensic declaration plan, three expedited discovery requests and a modest bond, and notes that moving within days helps show irreparable harm.',
    },
  },
  {
    id: 'us-class-action-defense-planner',
    name: 'Class Action Defense Planner',
    description: 'Plans the defense of a putative US class action: removal, arbitration, early motions and the attack on certification.',
    jurisdiction: 'us',
    category: 'litigation',
    tags: ['assessment', 'disputes', 'class-actions', 'arbitration', 'deadlines'],
    sources: [FRCP, USC_28, SCOTUS, STATE_RULES],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-complaint-answer-builder', 'us-litigation-hold-builder', 'global-early-case-assessment', 'us-claim-deadline-calculator'],
    whatItDoes:
      'Turns a class complaint into a defense plan with dates. It computes the removal deadline and tests federal jurisdiction under the Class Action Fairness Act and its exceptions, checks whether customer or employee arbitration agreements with class waivers can end the case, and weighs early motions to dismiss or strike class allegations. It then maps each certification requirement against the facts, including predominance, the damages model and uninjured class members, and plans evidence, experts and the settlement value.',
    whenToUse:
      'When served with a putative class complaint, when a demand letter threatens a class or mass arbitration, or when preparing to oppose a motion for class certification.',
    inputs: [
      { name: 'Complaint', description: 'The complaint, with the date and manner of service.', required: true },
      { name: 'Defendant facts', description: 'Business, citizenship, size of the proposed class, amounts at stake and the relevant terms or policies.', required: true },
      { name: 'Arbitration agreements', description: 'Customer terms or employee agreements, how they were accepted, and their mass-arbitration provisions.' },
      { name: 'Insurance and related cases', description: 'Policies, other suits on the same facts, and regulator inquiries.' },
    ],
    outputs: [
      { name: 'Deadline table', description: 'Removal, response, Rule 26 and certification dates.' },
      { name: 'Forum and arbitration analysis', description: 'Removal under CAFA and whether to compel arbitration, with mass arbitration risk.' },
      { name: 'Certification attack map', description: 'Each Rule 23 requirement with the defense argument and the evidence needed.' },
      { name: 'Exposure and strategy', description: 'Realistic exposure range, early motions and settlement timing.' },
    ],
    prompt: `You are US class action defense counsel planning the response to a putative class action.

INPUTS
- Complaint: <paste; date and manner of service>
- Defendant facts: <business; citizenship; proposed class size; amount at stake; relevant terms or policies>
- Arbitration agreements (optional): <customer or employee terms; how accepted; mass-arbitration provisions>
- Insurance and related cases (optional): <policies; other suits; regulator inquiries>

TASK
1. MISSING INFORMATION. List gaps, especially the service date and the defendant's citizenship.
2. DEADLINES. Compute the removal deadline (30 days from service in most cases), the response date and any stipulated extension. Mark each [VERIFY]. Send notice to insurers now.
3. FEDERAL JURISDICTION. Test the Class Action Fairness Act: minimal diversity, at least 100 class members, more than $5 million in controversy, and the home-state, local-controversy and discretionary exceptions [VERIFY]. Note that a defendant may plausibly allege the amount in controversy and need not prove it in the notice.
4. ARBITRATION. Test whether arbitration agreements with class waivers cover the named plaintiffs and the class: formation, notice and assent for online terms, scope, delegation clause and unconscionability [VERIFY state law]. Weigh the risk of mass arbitration fees against the benefit of compelling. Warn that litigating the merits first can waive the right to arbitrate.
5. PLEADING STAGE. Identify motions to dismiss (standing to seek damages for each named plaintiff, failure to state a claim) and motions to strike class allegations that are defective on their face.
6. CERTIFICATION. For each requirement (numerosity, commonality, typicality, adequacy; for a damages class, predominance and superiority; for an injunctive class, the cohesion requirement), give the defense argument and the evidence that would support it. Cover: commonality under Wal-Mart v. Dukes, whether the damages model matches the theory of liability (Comcast v. Behrend), standing of absent members to recover damages (TransUnion v. Ramirez), uninjured class members (an open question with a circuit split [VERIFY]), and ascertainability in this circuit [VERIFY].
7. EVIDENCE AND EXPERTS. Plan declarations, data analysis and rebuttal experts on individual differences among class members, and plan challenges to the plaintiffs' expert.
8. APPEAL. Note the short window to seek permission to appeal a certification order [VERIFY].
9. EXPOSURE AND SETTLEMENT. Estimate a realistic range, including statutory damages and fees, and identify when settlement is most valuable.

RULES
- Do not invent cases. Name only leading Supreme Court decisions you are sure of, and mark circuit law [VERIFY].
- Do not advise contacting absent class members in ways that may be restricted; flag the rules [VERIFY].
- Separate legal defenses from business choices such as changing terms or remediating.
- Mark every deadline [VERIFY] with the rule to check.

OUTPUT FORMAT
Start with the removal date and the single best path to end or narrow the case. Then the deadline table (Date | Step | Rule), the forum and arbitration analysis, the certification map (Requirement | Their argument | Our argument | Evidence needed), the motion plan and the exposure range. Close with: Questions for the client; [VERIFY] points.`,
    example: {
      scenario:
        'A Delaware fintech is served in California state court with a putative class action claiming unlawful fees from 400,000 customers, seeking $25 per customer plus restitution. Its app terms contain an arbitration clause accepted by checkbox.',
      result:
        'Computes the removal deadline and finds CAFA jurisdiction likely. Recommends removing and then moving to compel arbitration, after weighing the mass arbitration fees. Maps predominance problems from fee disclosures that differ by app version and flags the plaintiffs’ restitution model as a likely target under Comcast.',
    },
  },
  {
    id: 'us-appeal-preservation-planner',
    name: 'Appeal Route and Preservation Planner',
    description: 'Decides whether and when an order can be appealed, computes the deadlines, and checks what was preserved.',
    jurisdiction: 'us',
    category: 'litigation',
    tags: ['assessment', 'disputes', 'appeals', 'deadlines', 'case-management'],
    sources: [FRAP, USC_28, FRCP, STATE_RULES],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-claim-deadline-calculator', 'global-submission-stress-test', 'us-summary-judgment-builder', 'global-case-brief-builder'],
    whatItDoes:
      'Works out whether an order or judgment can be appealed now, later or only by permission, and computes the notice of appeal deadline, including the effect of post-trial motions that pause it. It checks each issue the client wants to raise for preservation in the trial court and assigns the standard of review the appellate court will apply. The result is a realistic issue list, a timetable and a record plan, or a list of steps to take before trial ends so that issues are preserved.',
    whenToUse:
      'After an adverse ruling or judgment, before filing post-trial motions, when weighing an interlocutory appeal, or during trial when an objection or motion is needed to preserve an issue.',
    inputs: [
      { name: 'Ruling or judgment', description: 'The order or judgment, its date and the date it was entered on the docket.', required: true },
      { name: 'Court and parties', description: 'Federal or state court, and whether the United States or an agency is a party.', required: true },
      { name: 'Issues to raise', description: 'The errors the client believes were made.', required: true },
      { name: 'Record of objections', description: 'Motions, objections, offers of proof and jury instruction requests made below.' },
    ],
    outputs: [
      { name: 'Appealability analysis', description: 'Final judgment, an exception, or permission needed, and the route chosen.' },
      { name: 'Deadline table', description: 'Notice of appeal, post-trial motions and tolling, as dates.' },
      { name: 'Issue list', description: 'Each issue with preservation status and standard of review.' },
      { name: 'Record and stay plan', description: 'Transcript orders, designations, and whether to seek a stay or bond.' },
    ],
    prompt: `You are a US appellate lawyer assessing an appeal.

INPUTS
- Ruling or judgment: <the order or judgment; date signed; date entered on the docket>
- Court and parties: <federal or state; whether the United States or an agency is a party>
- Issues to raise: <claimed errors>
- Record of objections (optional): <motions, objections, offers of proof, instruction requests>

TASK
1. MISSING INFORMATION. List gaps. The entry date and any pending post-trial motion come first.
2. APPEALABILITY. Decide whether the order is final. If not, test the routes: an order on an injunction, an order certified for interlocutory appeal with a prompt petition to the appellate court, a separate final judgment on some claims, the collateral order doctrine, mandamus, and any statute-specific route (such as orders on arbitration). In state court, apply the state's own rules [VERIFY].
3. DEADLINE. Compute the notice of appeal deadline as a date: in federal civil cases 30 days from entry, or 60 if the United States or its agency or officer is a party [VERIFY]. Explain which timely post-trial motions pause the clock and that their own deadlines (28 days in federal court) cannot be extended [VERIFY]. State that the federal civil appeal deadline is jurisdictional and that an extension is possible only within narrow limits.
4. PRESERVATION. For each issue, state whether and how it was preserved: timely objection with grounds, offer of proof, motion for judgment as a matter of law before the case went to the jury (required for a renewed motion after verdict), objection to instructions before the jury retired, or a pure legal issue decided at summary judgment [VERIFY]. Flag issues that are forfeited or reviewable only for plain error.
5. STANDARD OF REVIEW. Assign de novo, clear error, abuse of discretion or substantial evidence to each issue, and explain what it means for the odds.
6. ISSUE SELECTION. Rank issues by strength times effect on the judgment. Recommend dropping weak issues that dilute the brief.
7. RECORD AND STAY. List transcripts to order and record designations. Assess a stay of enforcement pending appeal and the bond or security needed.
8. IF TRIAL IS STILL RUNNING. List steps to preserve issues now.

RULES
- Treat every appellate deadline as fatal if missed. Never give a period without the date it produces.
- Do not invent cases. Mark circuit and state rules [VERIFY].
- Distinguish preserved, forfeited and waived issues; the consequences differ.
- Say when the realistic chance of reversal is low, and why.

OUTPUT FORMAT
Start with the notice of appeal deadline as a date and whether the order is appealable now. Then the deadline table (Date | Step | Rule), the issue table (Issue | Preserved? | How | Standard of review | Strength), the record plan and the stay analysis. Close with: Questions for trial counsel; [VERIFY] points.`,
    example: {
      scenario:
        'A federal jury returned a $4 million verdict against a manufacturer. Judgment was entered on 3 November. Trial counsel moved for judgment as a matter of law before the case went to the jury, but did not object to a damages instruction.',
      result:
        'Computes the 28-day deadline for post-trial motions and the notice of appeal date that would follow a ruling on them. Finds the sufficiency issue preserved for a renewed motion and appeal, and the instruction issue reviewable only for plain error. Recommends a stay with a supersedeas bond.',
    },
  },
  {
    id: 'us-expert-daubert-challenge',
    name: 'Expert Report and Daubert Reviewer',
    description: 'Tests an expert report under Rule 702 and plans a challenge, a defense of your own expert, or a rebuttal.',
    jurisdiction: 'us',
    category: 'litigation',
    tags: ['review', 'disputes', 'experts', 'evidence', 'motions'],
    sources: [FRE, FRCP, SCOTUS, STATE_RULES],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-summary-judgment-builder', 'us-deposition-outline-builder', 'global-submission-stress-test', 'us-class-action-defense-planner'],
    whatItDoes:
      'Reads an expert report and tests it against Rule 702 as amended in 2023: qualifications, sufficient facts or data, reliable methods, and reliable application of those methods to the facts. It finds analytical gaps, untested assumptions, cherry-picked data and opinions outside the expert’s field, checks the report’s required contents, and drafts a motion outline, deposition questions and a rebuttal plan. It can also stress-test the client’s own expert before the report is served.',
    whenToUse:
      'When an opposing expert report is served, before a Daubert motion deadline, before deposing an expert, or before serving your own expert’s report.',
    inputs: [
      { name: 'Expert report', description: 'The report, CV, materials considered and any prior testimony list.', required: true },
      { name: 'Case issues', description: 'Claims and defenses, and which opinions matter to them.', required: true },
      { name: 'Court', description: 'Federal or state court, and the scheduling order.', required: true },
      { name: 'Side', description: 'Challenging an opponent’s expert or testing your own.' },
    ],
    outputs: [
      { name: 'Opinion-by-opinion analysis', description: 'Each opinion against the four reliability requirements.' },
      { name: 'Report compliance check', description: 'Missing disclosures, materials and compensation information.' },
      { name: 'Motion or defense outline', description: 'Arguments, remedy sought and evidence to attach.' },
      { name: 'Deposition and rebuttal plan', description: 'Questions that test the weak points, and rebuttal expert scope.' },
    ],
    prompt: `You are a US litigator assessing expert testimony for admissibility.

INPUTS
- Expert report: <report, CV, materials considered, prior testimony list>
- Case issues: <claims and defenses; which opinions matter>
- Court: <federal or state; scheduling order>
- Side (optional): <challenging the opponent's expert or testing our own>

TASK
1. MISSING INFORMATION. List gaps, including the expert deadline and whether the court is federal or state.
2. STANDARD. In federal court, apply Rule 702 as amended in December 2023: the proponent must show it is more likely than not that the expert is qualified, the testimony helps the trier of fact, it rests on sufficient facts or data, it uses reliable methods, and the opinion reflects a reliable application of those methods to the facts. Note that the amendment rejects treating sufficiency of basis and application as questions of weight only. In state court, identify whether the state follows Daubert, Frye or its own test [VERIFY].
3. OPINION BY OPINION. Number each opinion. For each, test qualifications for that specific opinion, the data relied on (and data ignored), the method (testability, peer review, error rate, standards, general acceptance), and the fit between method and conclusion. Name any analytical gap between data and opinion.
4. COMMON FAILURES. Check for: assumptions supplied by counsel and never tested, cherry-picked periods or samples, a method built for litigation, legal conclusions, opinions on intent or state of mind, damages not tied to the liability theory, and summaries of documents the jury can read itself.
5. REPORT CONTENTS. Check the required disclosures for a retained expert: all opinions and reasons, facts or data considered, exhibits, qualifications with publications, prior testimony, and compensation [VERIFY]. Flag a late or supplemental report.
6. STRATEGY. Recommend exclusion of all or part of the testimony, a limiting order, or cross-examination instead. Explain the cost of a weak motion (it educates the expert).
7. DEPOSITION AND REBUTTAL. Draft questions that lock in assumptions and expose gaps, and define the scope for a rebuttal expert.
8. OWN EXPERT. If testing the client's expert, give the fixes to make before service.

RULES
- Quote the report for every criticism. Never invent what the expert said.
- Do not invent cases. Name Daubert, Joiner and Kumho Tire only as the federal foundation, and mark circuit cases [VERIFY].
- Separate attacks on admissibility from attacks on weight.
- Do not suggest coaching an expert to change a genuine opinion.

OUTPUT FORMAT
Start with the opinions most vulnerable to exclusion and the recommended motion. Then the analysis table (Opinion | Qualified? | Basis | Method | Application | Vulnerability), the report compliance findings, the motion outline, deposition questions and the rebuttal scope. Close with: [VERIFY] points.`,
    example: {
      scenario:
        'In an antitrust case, the plaintiffs’ economist calculates overcharges using a regression that excludes two years of data, saying they were “unusual,” and assumes every class member paid the same markup.',
      result:
        'Flags the excluded years as an unexplained data choice and the uniform markup as an untested assumption that fails reliable application under amended Rule 702. Recommends a targeted motion on the damages opinion only, gives eight deposition questions on the excluded years, and recommends a rebuttal expert to rerun the regression with full data.',
    },
  },
  {
    id: 'us-bankruptcy-creditor-response-planner',
    name: 'Bankruptcy Creditor Response Planner',
    description: 'Tells a creditor what to do when a customer or supplier files for bankruptcy: stay, claims, preference risk.',
    jurisdiction: 'us',
    category: 'litigation',
    tags: ['assessment', 'disputes', 'bankruptcy', 'deadlines', 'claims'],
    sources: [
      { citation: 'United States Bankruptcy Code (Title 11) and Federal Rules of Bankruptcy Procedure', authority: 'primary', publisher: 'US Congress and United States Courts', jurisdiction: 'us', url: 'https://www.uscourts.gov', note: 'Automatic stay, claims, preferences, reclamation, executory contracts and setoff.' },
      { citation: 'Bankruptcy Threshold Adjustment Act (2026)', authority: 'primary', publisher: 'US Congress', jurisdiction: 'us', url: 'https://www.congress.gov', note: 'Reported to set a permanent $7.5 million Subchapter V debt limit for cases filed on or after 10 November 2026. Text not read; confirm.' },
      { citation: 'Bankruptcy court local rules and the case docket', authority: 'regulator', jurisdiction: 'us', note: 'Bar dates, first-day orders and procedures are set case by case.' },
    ],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-termination-notice-planner', 'us-ucc9-filing-checker', 'global-guarantee-reviewer', 'global-demand-letter-drafter'],
    whatItDoes:
      'Gives a creditor a first-week plan after a counterparty files for bankruptcy. It stops collection activity that would breach the automatic stay, works out what the creditor holds (secured or unsecured claim, goods recently delivered, a contract the debtor may keep or reject, setoff rights), and diaries the proof of claim bar date and other deadlines. It also estimates preference exposure for payments received in the 90 days before filing and the defenses to it, and identifies when to join a committee or object to first-day motions.',
    whenToUse:
      'When a customer, supplier, tenant or borrower files a bankruptcy petition, when a creditor receives a preference demand letter, or when a distressed counterparty is likely to file soon.',
    inputs: [
      { name: 'Debtor and case', description: 'Debtor name, chapter, court, case number and petition date.', required: true },
      { name: 'Relationship', description: 'Contracts, goods or services supplied, invoices, payments received in the past year, security and guarantees.', required: true },
      { name: 'Actions in progress', description: 'Collection calls, lawsuits, liens, shipments in transit or held goods.' },
      { name: 'Notices received', description: 'Notice of filing, bar date notice, first-day motions, preference demand.' },
    ],
    outputs: [
      { name: 'Stop list', description: 'Actions to stop now to avoid breaching the stay.' },
      { name: 'Claim analysis', description: 'Claim amount and type, priority claims and how to file.' },
      { name: 'Preference exposure', description: 'Payments at risk and defenses with supporting data.' },
      { name: 'Deadline table', description: 'Bar dates, objection deadlines, reclamation and contract decision dates.' },
    ],
    prompt: `You are a US bankruptcy lawyer advising a creditor of a debtor that has filed.

INPUTS
- Debtor and case: <name, chapter, court, case number, petition date>
- Relationship: <contracts, goods or services, invoices, payments in the past year, security, guarantees>
- Actions in progress (optional): <collection, suits, liens, goods in transit or held>
- Notices received (optional): <notice of filing, bar date notice, first-day motions, preference demand>

TASK
1. MISSING INFORMATION. List gaps. The petition date and chapter come first.
2. AUTOMATIC STAY. List every action to stop now: collection calls, lawsuits, lien enforcement, setoff without court permission, and terminating a contract because of the filing. Explain that acts in breach of the stay are generally void and may lead to sanctions. Identify when to seek relief from the stay.
3. WHAT THE CREDITOR HOLDS. Classify the claim: secured (check perfection) or unsecured; priority claims such as the administrative claim for goods received in the 20 days before filing [VERIFY]; reclamation rights for goods delivered shortly before filing, which require a prompt written demand [VERIFY]; setoff and recoupment; guarantees from non-debtors, which are usually not stayed.
4. CONTRACTS. If a contract is ongoing, explain the debtor's choice to assume or reject, cure of defaults on assumption, the creditor's duty to keep performing in most cases, and clauses that cannot be enforced because of the filing. Note critical vendor programs and their conditions.
5. CLAIM FILING. Explain the bar date: set by the court in Chapter 11, and fixed by rule in Chapters 7 and 13 [VERIFY]. In Chapter 11, check how the debtor scheduled the claim. Give the proof of claim contents and supporting documents.
6. PREFERENCE EXPOSURE. List payments received in the 90 days before filing (one year for insiders). Test defenses: ordinary course of business (compare with the payment history), subsequent new value, contemporaneous exchange, and the statutory minimum amounts and venue rules [VERIFY]. Show the calculation.
7. CASE TYPE. Note features of the chapter: Subchapter V small business cases (a debt limit of $7.5 million reported for cases filed on or after 10 November 2026 [VERIFY]), liquidation, or reorganization. Advise whether to seek a seat on the creditors' committee or object to first-day motions.
8. DEADLINES. Build the table.

RULES
- Never advise contacting the debtor to collect. Communication about the bankruptcy is fine; demands for payment are not.
- Do not advise setoff or recovering goods without court permission or a clear legal basis.
- Mark dollar thresholds and rule-based periods [VERIFY]; case-specific dates come from the docket.
- Flag personal liability risks for anyone acting for the creditor.

OUTPUT FORMAT
Start with what to stop today and the next deadline as a date. Then the stop list, the claim analysis, the contract position, the preference table (Payment date | Amount | Invoice date | Days to pay | Defense) and the deadline table (Date | Step | Source). Close with: Documents to gather; [VERIFY] points.`,
    example: {
      scenario:
        'A packaging supplier learns its largest customer filed Chapter 11 in Delaware yesterday. It is owed $1.2 million, shipped $300,000 of goods in the last two weeks, received $900,000 in payments over the past three months, and its sales team is still chasing invoices.',
      result:
        'Tells the sales team to stop collection calls now. Identifies an administrative claim for the goods received in the 20 days before filing and a possible reclamation demand, both subject to verification. Explains the supply agreement and critical vendor options, analyzes the $900,000 of payments for ordinary-course defenses using two years of payment history, and lists the claim bar date to watch for on the docket.',
    },
  },
  {
    id: 'us-sec-wells-response-planner',
    name: 'SEC Wells Notice Response Planner',
    description: 'Plans the response to an SEC Wells notice: file access, submission or not, settlement and collateral consequences.',
    jurisdiction: 'us',
    category: 'litigation',
    tags: ['assessment', 'disputes', 'investigations', 'securities', 'enforcement'],
    sources: [
      { citation: 'SEC Enforcement Manual and Wells process statements', authority: 'guidance', publisher: 'US Securities and Exchange Commission', jurisdiction: 'us', url: 'https://www.sec.gov', note: 'In October 2025 the SEC chairman announced reforms, reportedly including at least four weeks to respond and access to senior staff. Check what has been formalised.' },
      { citation: 'Securities Act of 1933, Securities Exchange Act of 1934 and SEC Rules of Practice', authority: 'primary', publisher: 'US Securities and Exchange Commission', jurisdiction: 'us', url: 'https://www.sec.gov', note: 'Charges, remedies, disqualifications and settlement procedure.' },
      { citation: 'SEC v. Jarkesy (US Supreme Court, 2024)', authority: 'primary', publisher: 'Supreme Court of the United States', jurisdiction: 'us', url: 'https://www.supremecourt.gov', note: 'Civil penalties for securities fraud require a jury trial, which affects the forum for contested cases.' },
    ],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['financial-services'],
    relatedSkills: ['us-regulatory-investigation-response', 'us-sec-disclosure-trigger', 'us-litigation-hold-builder', 'global-chronology-builder'],
    whatItDoes:
      'Takes a Wells notice and plans the weeks that follow. It sets out the proposed charges and remedies, what to ask staff for (the investigative file, the theory and the evidence), and whether a written Wells submission helps or hurts, since it can be used against the client. It outlines the submission around the weakest element of the staff’s case, weighs settlement with any waivers from automatic disqualifications, and lists disclosure, insurance, employment and parallel criminal issues.',
    whenToUse:
      'On receiving a Wells notice or a call from enforcement staff saying one is coming, or when deciding whether to make an early written submission before staff recommend charges.',
    inputs: [
      { name: 'Wells notice and staff communications', description: 'The notice, call notes and what staff said about charges and remedies.', required: true },
      { name: 'Investigation history', description: 'Subpoenas, testimony given, documents produced and the facts staff are focused on.', required: true },
      { name: 'Client profile', description: 'Individual or entity, registered status, public company, prior history.', required: true },
      { name: 'Parallel matters', description: 'Criminal inquiries, other regulators, private suits and insurance.' },
    ],
    outputs: [
      { name: 'Charge and remedy map', description: 'Each likely charge, its elements and the staff’s evidence.' },
      { name: 'Submit or not', description: 'A reasoned recommendation on a Wells submission and its risks.' },
      { name: 'Submission outline', description: 'Arguments ordered by strength, with exhibits.' },
      { name: 'Settlement and consequences plan', description: 'Terms to seek, waivers, disclosure and parallel matters.' },
    ],
    prompt: `You are US securities enforcement defense counsel responding to a Wells notice.

INPUTS
- Wells notice and staff communications: <notice; call notes; charges and remedies staff mentioned>
- Investigation history: <subpoenas, testimony, productions, facts staff focused on>
- Client profile: <individual or entity; registered status; public company; prior history>
- Parallel matters (optional): <criminal inquiries, other regulators, private suits, insurance>

TASK
1. MISSING INFORMATION. List gaps and what to request from staff: the investigative file or key documents, the legal theory, and the response deadline. Note the reported 2025 reforms (at least four weeks to respond and meetings with senior staff) [VERIFY current practice].
2. CHARGES. For each likely charge, list the elements, the staff's evidence, and the weakest element. Separate fraud charges, which require scienter or negligence depending on the provision, from non-fraud charges.
3. REMEDIES AND FORUM. List the remedies sought (injunction, penalties, disgorgement, officer and director bar, industry bar) and the likely forum, noting that contested fraud penalty cases generally go to federal court after Jarkesy [VERIFY].
4. SUBMIT OR NOT. Weigh the benefits (changing the recommendation or narrowing charges) against the risks: the submission is not privileged, can be produced to others and used as an admission, and previews the defense. Consider a short legal-only submission, a meeting, or no submission.
5. OUTLINE. If submitting, outline it: a short introduction, the strongest legal or factual defect first, mitigating facts, cooperation and remediation, and why the remedy sought is disproportionate. List exhibits.
6. SETTLEMENT. Identify settlement terms worth seeking, the policy on admissions [VERIFY], and waivers needed from automatic disqualifications (such as bad actor and well-known seasoned issuer status), requested at the same time as the settlement.
7. COLLATERAL ISSUES. Disclosure obligations for a public company or registrant, insurance notice and coverage, indemnification and advancement for individuals, separate counsel where interests diverge, and coordination with any criminal matter, including Fifth Amendment considerations.

RULES
- Every statement in a submission must be accurate; a misstatement can become its own violation. Flag facts that need confirming.
- Do not invent SEC policies, cases or deadlines. Mark procedural details [VERIFY].
- Advise separate counsel where an entity and an individual may blame each other.
- Do not suggest withholding documents under subpoena or contacting witnesses in a way that could be seen as obstruction.

OUTPUT FORMAT
Start with the recommendation (submit, meet, or decline) and the response deadline as a date. Then the charge table (Charge | Elements | Staff evidence | Weakest element), the remedy and forum analysis, the submission outline, the settlement plan and the collateral checklist. Close with: Questions for the client; [VERIFY] points.`,
    example: {
      scenario:
        'A public company’s former CFO receives a Wells notice proposing fraud charges over revenue recognized early in two quarters. The company itself has settled and is cooperating, and the CFO says he relied on the auditors’ sign-off.',
      result:
        'Maps the fraud charge with scienter as the weakest element and treats reliance on auditors as relevant but not a complete defense. Recommends a focused submission on scienter supported by audit committee minutes, warns that the submission can be used against him, flags his advancement rights and a possible conflict with the company, and outlines settlement terms with the bar he should resist.',
    },
  },
  {
    id: 'us-trademark-opposition-planner',
    name: 'Trademark Opposition and Enforcement Planner',
    description: 'Plans a TTAB opposition or cancellation, or a response to one: deadlines, grounds, standing and evidence.',
    jurisdiction: 'us',
    category: 'litigation',
    tags: ['assessment', 'disputes', 'trademarks', 'intellectual-property', 'deadlines'],
    sources: [
      { citation: 'Lanham Act, including the Trademark Modernization Act of 2020', authority: 'primary', publisher: 'US Congress', jurisdiction: 'us', url: 'https://uscode.house.gov', note: 'Registration bars, oppositions, cancellations, expungement and reexamination.' },
      { citation: 'Trademark Trial and Appeal Board Manual of Procedure (TBMP) and USPTO trademark rules', authority: 'regulator', publisher: 'US Patent and Trademark Office', jurisdiction: 'us', url: 'https://www.uspto.gov', note: 'Extensions of time, pleadings, discovery, trial periods and fees. Fees changed in 2025.' },
      { citation: 'B&B Hardware, Inc. v. Hargis Industries, Inc. (US Supreme Court, 2015)', authority: 'primary', publisher: 'Supreme Court of the United States', jurisdiction: 'us', url: 'https://www.supremecourt.gov', note: 'A TTAB decision on likelihood of confusion can bind a later court case.' },
    ],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-trademark-clearance-triage', 'global-demand-letter-drafter', 'us-demand-letter-responder', 'global-ip-chain-of-title-audit'],
    whatItDoes:
      'Takes a conflicting application or registration and plans the response. It computes the opposition deadline and extension options from the publication date, decides between a letter of protest, an opposition, a cancellation, an expungement or reexamination request, a demand letter or a federal suit, and tests the grounds: likelihood of confusion, descriptiveness, dilution, non-use and lack of intent to use. It also checks the client’s entitlement to bring the claim, plans evidence, and weighs settlement through a coexistence agreement.',
    whenToUse:
      'When a trademark watch service reports a confusingly similar application, when a competitor’s registration blocks the client’s own application, or when the client receives a notice of opposition or a petition to cancel.',
    inputs: [
      { name: 'Conflicting mark', description: 'Application or registration number, mark, goods and services, filing basis and publication or registration date.', required: true },
      { name: 'Client’s rights', description: 'Registrations, applications, first-use dates, goods and services, and evidence of use and reputation.', required: true },
      { name: 'Side and goal', description: 'Bringing or defending, and what outcome the client wants.', required: true },
      { name: 'Market facts', description: 'Channels of trade, customers, any actual confusion and contact between the parties.' },
    ],
    outputs: [
      { name: 'Deadline table', description: 'Opposition period and extensions, or answer and trial dates, as dates.' },
      { name: 'Route choice', description: 'The best procedure, with cost and the effect of the decision on later litigation.' },
      { name: 'Grounds analysis', description: 'Each ground tested against the facts, including likelihood of confusion factors.' },
      { name: 'Evidence and settlement plan', description: 'What to gather, and coexistence or consent terms.' },
    ],
    prompt: `You are a US trademark lawyer planning a TTAB proceeding or response.

INPUTS
- Conflicting mark: <application or registration number; mark; goods and services; filing basis; publication or registration date>
- Client's rights: <registrations, applications, first-use dates, goods and services, evidence of use and reputation>
- Side and goal: <bringing or defending; desired outcome>
- Market facts (optional): <channels, customers, actual confusion, contact between parties>

TASK
1. MISSING INFORMATION. List gaps. The publication date comes first.
2. DEADLINES. If the mark is published, compute the opposition deadline (30 days from publication) and the extensions available and their limits [VERIFY]. If registered, give the cancellation windows: grounds available only within five years of registration, and grounds available at any time (such as genericness, abandonment or fraud) [VERIFY]. If defending, compute the answer date.
3. ROUTE. Compare a letter of protest (before publication), an opposition, a cancellation, a request for expungement or reexamination for non-use [VERIFY timing], a demand letter, and a federal suit. Explain that the TTAB decides registration only and cannot award damages or stop use, and that its decision on likelihood of confusion may bind a later court case.
4. ENTITLEMENT. Test whether the client has a real interest and a reasonable belief of damage sufficient to bring the claim [VERIFY current Federal Circuit standard].
5. GROUNDS. Test each ground: likelihood of confusion with priority (go through the relevant DuPont factors: similarity of marks, relatedness of goods, channels, customers, strength, actual confusion), mere descriptiveness, dilution of a famous mark, non-use or lack of bona fide intent to use, and fraud (a high bar requiring intent to deceive). Recommend the grounds worth pleading.
6. EVIDENCE. Plan evidence of priority and use, strength, marketplace and actual confusion, and what discovery to seek.
7. SETTLEMENT. Outline a coexistence or consent agreement: field-of-use limits, trade dress differences, geographic limits, amendments to the identification of goods, and a covenant not to challenge.
8. DEFENDING. If the client is the applicant or registrant, list defenses, amendments to goods that may resolve the dispute, and counterclaims.

RULES
- Use only facts supplied about marks and dates. Never invent registration numbers or dates.
- Fees and deadlines are [VERIFY] against current USPTO rules.
- Do not plead fraud without facts showing intent to deceive.
- Note that the TTAB applies its own procedural rules, which differ from those of federal courts.

OUTPUT FORMAT
Start with the deadline as a date and the recommended route. Then the deadline table (Date | Step | Rule), the grounds table (Ground | Facts for | Facts against | Plead?), the confusion factor analysis, the evidence plan and the settlement terms. Close with: Questions for the client; [VERIFY] points.`,
    example: {
      scenario:
        'A craft brewery with a 2019 registration for NORTHLIGHT for beer learns from its watch service that a distillery’s application for NORTH LIGHT for whiskey was published 12 days ago.',
      result:
        'Computes the opposition deadline and recommends taking the first extension to allow talks. Finds a solid likelihood-of-confusion claim, based on near-identical marks and related alcoholic beverages subject to verification of how the Board treats beer and spirits. Drafts a coexistence proposal with label distinctions and lists evidence of the brewery’s use and channels.',
    },
  },
];
