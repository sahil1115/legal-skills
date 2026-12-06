import type { Skill } from '../../../types/skill';

/**
 * EU employment skills — platform work and pay transparency, and the national measures transposing them.
 */
export const euEmploymentSkills: Skill[] = [
  {
    id: 'eu-platform-work-status-assessor',
    name: 'Platform Work Status Assessor',
    description: 'Tests platform worker arrangements against the presumption of employment and the algorithmic management rules.',
    jurisdiction: 'eu',
    category: 'employment',
    tags: ['workforce', 'assessment', 'worker-classification', 'independent-contractor', 'platform-work', 'algorithmic-management', 'misclassification'],
    sources: [
      { citation: 'Directive (EU) 2024/2831 on improving working conditions in platform work', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'A directive, not a regulation. It binds Member States as to the result and takes effect through national transposition, so the operative rules are the national ones. The transposition deadline and each national text must be checked.' },
      { citation: 'National transposing measures of the Member States', authority: 'primary', publisher: 'Member State legislatures', jurisdiction: 'eu', note: 'Member States set the presumption mechanism and may go further than the directive. Classification consequences, procedure and remedies are national, and divergence here is expected to be wide.' },
      { citation: 'Regulation (EU) 2016/679 (General Data Protection Regulation)', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'Relied on for automated decision-making, data subject rights and the assessment obligations that apply to algorithmic management independently of the platform work rules.' },
      { citation: 'Court of Justice case law on the concept of worker', authority: 'primary', publisher: 'Court of Justice of the European Union', jurisdiction: 'eu', url: 'https://curia.europa.eu', note: 'The autonomous EU concept of worker operates alongside national classification tests and is not displaced by a contractual label.' },
    ],
    lastReviewed: '2026-09-16',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['technology', 'professional-services', 'retail-consumer'],
    relatedSkills: ['uk-ir35-status-assessor', 'us-worker-classification', 'eu-member-state-delta'],
    whatItDoes:
      'Assesses a platform arrangement against the two things the platform work regime changed: a rebuttable presumption of employment that shifts the burden of proof onto the platform, and a set of obligations on algorithmic management that apply whatever the classification turns out to be. It works from how control is actually exercised rather than from the contract, separates the classification question from the algorithmic transparency question because a platform can lose on the second while winning the first, and treats the national transposing measure as the operative law rather than the directive text.',
    whenToUse:
      'Before launching or restructuring a platform model in an EU market, when transposition lands in a Member State where you operate, when automated systems are used to allocate work or terminate access, and on any classification claim or labour inspectorate enquiry.',
    inputs: [
      { name: 'The arrangement', description: 'The contract with the person performing work, and how the relationship actually operates day to day.', required: true },
      { name: 'Member States', description: 'Which countries the work is performed in, since the operative rules are national.', required: true },
      { name: 'Control facts', description: 'How pay, hours, appearance, conduct and task allocation are set, restricted or supervised in practice.', required: true },
      { name: 'Automated systems', description: 'What monitoring or decision-making systems are used, what they decide, and what human involvement exists.' },
      { name: 'Substitution and multi-apping', description: 'Whether the person may use substitutes, work for competitors, and refuse tasks without consequence.' },
      { name: 'Scale and history', description: 'Numbers engaged, typical earnings and duration, and any prior classification challenge or inspection.' },
    ],
    outputs: [
      { name: 'Applicability analysis', description: 'Whether the arrangement is platform work in each relevant Member State, on the transposed definition.' },
      { name: 'Presumption assessment', description: 'Whether the presumption of employment is triggered and how strong any rebuttal is on the facts.' },
      { name: 'Control evidence map', description: 'Each control indicator matched to the evidence that would be produced against it.' },
      { name: 'Algorithmic management gaps', description: 'Transparency, human oversight and review obligations against what the platform currently does.' },
      { name: 'Data protection overlay', description: 'Automated decision-making and monitoring obligations that apply independently of classification.' },
      { name: 'Reclassification exposure', description: 'Retroactive tax, social security and entitlement cost if the presumption is not rebutted.' },
      { name: 'Restructuring options', description: 'Changes that genuinely reduce control, separated from cosmetic changes that do not.' },
    ],
    prompt: `You are an EU employment lawyer assessing a digital labour platform arrangement under the platform work regime as transposed in the relevant Member States.

INPUTS
- The arrangement: <the contract with the person performing the work, and a description of how the relationship actually works day to day>
- Member States: <where the work is performed; list each, since the operative law is the national transposing measure>
- Control in practice: <how pay is set, whether rates can be negotiated, whether hours or availability are required, whether appearance or conduct standards apply, how tasks are allocated and whether they can be declined>
- Automated systems: <what systems monitor or decide; what they determine — allocation, pricing, ranking, suspension, deactivation; what human involvement exists and at what point>
- Substitution and competition: <may the person send a substitute? work for competing platforms? is either restricted in practice or penalised by the algorithm?>
- Scale: <numbers engaged, typical earnings and duration, prior classification claims, inspections or collective action>

TASK
1. INSTRUMENT AND OPERATIVE LAW. State at the outset that this is a directive rather than a regulation: it binds Member States as to the result and operates through national transposition, so the rules that actually apply are the national ones. Identify for each relevant Member State whether transposition has occurred, what the national measure provides, and whether it goes beyond the minimum — several are expected to. Mark the transposition deadline and each national position [VERIFY]. Do not analyse against the directive text where a national measure exists.
2. SCOPE. Determine whether the arrangement is platform work on the transposed definition: work organised through a digital labour platform and performed in the Union, regardless of the contractual designation and regardless of whether the platform is established outside the Union. Address the boundary cases honestly — a platform that merely advertises or introduces without organising the work may be outside scope, while one that sets price, allocates and supervises is not. State the conclusion for each Member State separately.
3. THE PRESUMPTION. Identify the national mechanism, since the directive leaves the design of the presumption to Member States rather than fixing a common list of criteria. Explain the structural change plainly: where facts indicating direction and control are present, the relationship is presumed to be an employment relationship, and the burden of proving otherwise falls on the platform rather than on the person claiming employee status. That reversal is the substance of the reform. Identify who may invoke it — the person, their representatives, a labour authority — and in what proceedings.
4. CONTROL EVIDENCE MAP. Work through the indicators of direction and control on the actual facts, not the contract, and for each state what evidence the platform would have to produce against it:
   - Whether the platform sets or caps remuneration, or restricts the ability to negotiate it.
   - Whether it requires compliance with binding rules on appearance, conduct towards recipients, or performance of the work.
   - Whether it supervises performance, including electronically, or assesses the quality of results.
   - Whether it restricts freedom to organise work, including through choosing working hours or periods of absence, to accept or refuse tasks, or to use substitutes.
   - Whether it restricts the ability to build a client base or to work for third parties.
   Address the practical-restriction point directly: a contractual right to refuse work or to multi-app is worth little if the ranking or allocation algorithm penalises its exercise, and that penalty is itself evidence of control. Produce a table with columns Indicator, Contract position, Actual practice, Evidence available and Weight.
5. REBUTTAL ASSESSMENT. Assess how strong a rebuttal would be on these facts, and be candid. State what the platform would need to demonstrate under the national procedure, what documentation exists and what does not, and identify the facts that most undermine the position. Do not present a weak rebuttal as arguable, and do not treat contractual wording as capable of rebutting facts that contradict it.
6. ALGORITHMIC MANAGEMENT. Assess this separately, because these obligations apply irrespective of employment status and a platform can comply with the classification analysis while failing here. Cover: transparency about automated monitoring and decision-making systems and what must be disclosed and to whom; the restrictions on processing certain categories of data, including data on emotional or psychological state, private conversations, and data predicting exercise of fundamental rights such as collective action; the requirement for human oversight and regular monitoring of the impact of automated decisions; the right to obtain an explanation of a significant decision and to have it reviewed by a human; the specific treatment of restriction, suspension and termination of an account, which are treated as significant decisions; and information and consultation obligations toward workers representatives. Map each against what the platform currently does and mark the gaps.
7. DATA PROTECTION OVERLAY. Run the parallel obligations that apply independently: the rules on decisions based solely on automated processing producing legal or similarly significant effects, the lawful basis for monitoring where consent is generally not available in this context because of the imbalance, the assessment obligation for high-risk processing, transparency and access rights including access to the logic involved, and purpose limitation on data collected through the platform. Where the same practice is exposed under both regimes, say so — enforcement can come from either regulator and the remedies differ.
8. RECLASSIFICATION EXPOSURE. Quantify what losing looks like, by Member State and structurally rather than by inventing figures: retroactive social security contributions and the periods open to recovery, income tax and withholding exposure, minimum wage and working time entitlements including rest and paid leave, dismissal protection, collective agreement coverage, employer liability insurance, and penalties. Note that liability may extend to periods before transposition under pre-existing national tests and case law, since the autonomous EU concept of worker and national classification tests operated before this regime and were already being applied to platforms. Mark limitation periods [VERIFY].
9. RESTRUCTURING OPTIONS. Separate changes that genuinely reduce control from cosmetic ones. State plainly that rewriting the contract, relabelling the relationship, adding a substitution clause that nobody uses, or requiring the person to incorporate does not address facts about how the work is organised, and that such steps can worsen the position by evidencing awareness. Genuine options involve ceding real control: allowing rate negotiation, removing algorithmic penalties for refusal or multi-apping, and removing supervision of how the work is performed. For each option give the commercial consequence honestly, and where the business model depends on the control, say that the realistic choice is to accept employment status and price it rather than to engineer around it.

RULES
- Analyse against the national transposing measure, never the directive text alone, and run each Member State separately. Divergence here is expected to be wide.
- Work from how the relationship actually operates. A contractual label, a substitution clause or a self-employment declaration does not answer the question and never has.
- Treat the burden reversal as the central change. Frame the analysis as what the platform can prove, not what the worker must show.
- Keep classification and algorithmic management separate. The second applies regardless of the first.
- Do not present contract redrafting as a solution to facts about control.
- Mark transposition status, national criteria, limitation periods and penalty levels [VERIFY].

OUTPUT FORMAT
Open with the classification conclusion for each Member State and the strength of any rebuttal. Then the sections above, with the control evidence table and an algorithmic management gap table, closing with restructuring options and their commercial consequences.`,
    example: {
      scenario:
        'A delivery platform operating in three Member States reviews its courier model after transposition, relying on contractual terms permitting substitution and work for competitors.',
      result:
        'Scope confirmed in all three with two having transposed on broader criteria than the directive minimum, the presumption triggered on rate-setting and electronic supervision, the substitution and multi-apping clauses assessed as weak rebuttal evidence because the allocation algorithm demonstrably reduced offers after refusals, separate algorithmic management gaps identified on explanation and human review of deactivations irrespective of classification, retroactive social security exposure framed by Member State with limitation periods flagged, and contract redrafting rejected as a response to facts about control.',
    },
  },
  {
    id: 'eu-pay-transparency-gap-analysis',
    name: 'Pay Transparency Gap Analysis',
    description: 'Maps an employer’s pay practices against the EU Pay Transparency Directive and each national transposition.',
    jurisdiction: 'eu',
    category: 'employment',
    tags: ['workforce', 'assessment', 'pay-transparency', 'equal-pay', 'transposition', 'reporting'],
    sources: [
      { citation: 'Directive (EU) 2023/970 on pay transparency and enforcement mechanisms for equal pay', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'The transposition deadline of 7 June 2026 has passed. Transposition was incomplete in most Member States as the deadline approached. Obligations bind employers through national law. Confirmed as at 2026-09-16.' },
      { citation: 'National measures transposing Directive (EU) 2023/970', authority: 'primary', publisher: 'Member State legislatures', jurisdiction: 'eu', note: 'The operative law. Member States may go further than the directive, set their own reporting mechanics and penalties, and have transposed on different timetables.' },
      { citation: 'European Commission guidance on equal pay and pay transparency', authority: 'guidance', publisher: 'European Commission', jurisdiction: 'eu', url: 'https://commission.europa.eu' },
    ],
    lastReviewed: '2026-09-16',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-pay-transparency-multistate-checker', 'eu-member-state-delta', 'eu-platform-work-status-assessor'],
    whatItDoes:
      'Maps an employer’s recruiting, pay structure and reporting practices against the Pay Transparency Directive as it has actually been transposed in each country where the employer operates, because the operative obligations are national and transposition has been uneven. It covers pay information before hiring, the ban on asking about pay history, workers’ right to pay information, pay-setting criteria, gender pay gap reporting by headcount band, and the joint pay assessment trigger, and produces a gap analysis and a country-by-country implementation plan.',
    whenToUse:
      'When preparing for or implementing national pay-transparency laws, when a Member State adopts its transposing measure, before the first gender pay gap report is due, and when a gap report shows an unexplained difference that may trigger a joint pay assessment. Not for: US state pay-transparency rules (use the US multistate checker) or individual equal-pay claims.',
    inputs: [
      { name: 'Country footprint', description: 'Member States where the employer has workers, with headcount per country and legal entity.', required: true },
      { name: 'Pay structure', description: 'Job architecture, grades, pay ranges, criteria for pay setting and progression, and variable pay.', required: true },
      { name: 'Recruiting practice', description: 'Job adverts, application forms and interview practice regarding pay.', required: true },
      { name: 'Pay data', description: 'Pay data by gender and category of workers, if available.' },
      { name: 'Transposition status', description: 'Any national law or draft the employer has identified for each country.' },
      { name: 'Worker representation', description: 'Works councils or unions and any collective agreements setting pay.' },
    ],
    outputs: [
      { name: 'Transposition matrix', description: 'Per country: status, operative law, effective dates and departures from the directive.' },
      { name: 'Obligation map', description: 'Each obligation mapped to the entities and headcount bands it applies to.' },
      { name: 'Gap analysis', description: 'Current practice against each obligation, per country.' },
      { name: 'Pay structure review', description: 'Whether criteria are objective, gender-neutral and accessible to workers.' },
      { name: 'Reporting readiness', description: 'Data needed for gap reporting and the first reporting date per country.' },
      { name: 'Joint pay assessment triggers', description: 'Where a gap may trigger an assessment and what it requires.' },
      { name: 'Implementation plan', description: 'Country-by-country actions with owners and dates.' },
    ],
    prompt: `You are an EU employment lawyer mapping an employer's compliance with the Pay Transparency Directive as transposed in each Member State.

CURRENT-LAW STATUS (verified 2026-09-16 — re-check before relying on it)
- Directive (EU) 2023/970 transposition deadline: 7 June 2026, which has passed [CONFIRMED, eur-lex and Commission].
- Transposition was incomplete in most Member States as the deadline approached; the Commission may open infringement proceedings [CONFIRMED]. Current status per country [VERIFY].
- Employers are bound through national law. Where a Member State has not transposed, identify what applies nationally today rather than applying the directive directly to a private employer.

INPUTS
- Countries: <Member States, headcount per country and entity>
- Pay structure: <job architecture, grades, ranges, criteria, progression, variable pay>
- Recruiting: <adverts, forms, interview practice>
- Pay data: <by gender and category of workers>
- Transposition status: <known national laws or drafts>
- Representation: <works councils, unions, collective agreements>

TASK
1. SCOPE GATE. Confirm the employer has workers in EU Member States. Note that the directive distinguishes obligations for all employers from reporting obligations tied to headcount bands.
2. TRANSPOSITION MATRIX. For each country, check official national sources and record: status (transposed, draft, not started), the operative law, effective dates, reporting start dates, and departures from the directive such as lower thresholds or additional duties. Record the date checked. Do not apply the directive's timetable where national law differs.
3. MISSING INFORMATION. Identify missing pay data broken down by gender and category of workers. Reporting and joint pay assessments depend on it.
4. OBLIGATION MAP. Map each obligation to the entities in scope: pay information to applicants before interview or in advance; prohibition on asking about pay history; gender-neutral job adverts and titles; making pay-setting and progression criteria accessible to workers; workers' right to request information on their pay level and average pay levels by gender for workers doing the same work or work of equal value, and the response period [VERIFY national]; bans on pay secrecy clauses; gender pay gap reporting by headcount band with its frequency; and joint pay assessment where reporting shows a gap of at least the directive's threshold in any category of workers that is not justified by objective, gender-neutral criteria and not remedied within the set period [VERIFY national threshold and period].
5. GAP ANALYSIS. Assess current practice against each obligation per country, with severity and owner.
6. PAY STRUCTURE REVIEW. Test whether the job architecture supports identifying work of equal value using objective, gender-neutral criteria such as skills, effort, responsibility and working conditions. Identify where categories of workers are not defined in a way that would survive challenge.
7. REPORTING READINESS. For each country, identify the first reporting date, the metrics required, the data sources and gaps, and whether reports go to a national body, workers or representatives.
8. JOINT PAY ASSESSMENT. Where data suggests an unexplained gap at or above the threshold in any category, set out what a joint assessment requires, including involvement of worker representatives, and the remediation timeline.
9. IMPLEMENTATION PLAN. Sequence actions country by country, with no-regret actions that are advisable everywhere before national detail is final.
10. LAWYER REVIEW TRIGGERS. Escalate: unexplained gaps; countries with conflicting or unclear rules; collective agreements that may conflict; pay secrecy clauses in contracts; and any worker information request already received.

RULES
- National law is operative. Never apply the directive's text as though it binds a private employer directly.
- Label each item NATIONAL LAW, DIRECTIVE MINIMUM, COMMISSION GUIDANCE or BEST PRACTICE.
- Mark every national threshold, period and reporting date [VERIFY] unless confirmed from the national source.
- Do not conclude that a pay difference is justified; identify the criteria that would need to justify it.

OUTPUT FORMAT
Open with the transposition matrix summary and the first reporting date. Then the sections above, with the transposition matrix, obligation map and gap analysis as tables. Close with: Assumptions made; [VERIFY] points; Lawyer review items.`,
    example: {
      scenario:
        'A retailer with 1,400 workers across four Member States prepares for pay transparency after the transposition deadline, with only two countries having adopted national laws.',
      result:
        'A transposition matrix showing two countries transposed with one imposing a lower reporting threshold than the directive and two still in draft, adverts found to omit pay ranges and application forms asking current salary, job architecture assessed as unable to compare work of equal value across store and warehouse roles, first reporting dates mapped per country, one category flagged at or near the joint pay assessment threshold, and a plan separating no-regret actions from those awaiting national detail.',
    },
  },
  {
    id: 'eu-collective-redundancy-ewc-planner',
    name: 'Collective Redundancy and EWC Planner',
    description: 'Plans an EU collective redundancy: thresholds, consultation, authority notification and European Works Council duties.',
    jurisdiction: 'eu',
    category: 'employment',
    tags: ['assessment', 'workforce', 'redundancy', 'information-consultation', 'multi-jurisdiction'],
    sources: [
      { citation: 'Council Directive 98/59/EC on collective redundancies', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'Minimum thresholds, information and consultation of workers’ representatives, notification to the competent public authority and the waiting period. Member States may set stricter rules.' },
      { citation: 'Directive 2009/38/EC on European Works Councils, as amended by Directive (EU) 2025/2450', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'Information and consultation on transnational matters. The amending directive was published on 11 December 2025, with transposition reported as due around the end of 2027.' },
      { citation: 'Directive 2002/14/EC establishing a general framework for informing and consulting employees', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'National information and consultation duties that can apply alongside collective redundancy rules.' },
    ],
    lastReviewed: '2026-12-06',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['uk-redundancy-consultation-planner', 'sg-retrenchment-exercise-planner', 'us-warn-act-trigger-spotter', 'eu-member-state-delta', 'global-employment-contract-reviewer'],
    whatItDoes:
      'Plans workforce reductions affecting one or more EU Member States. It tests the collective redundancy thresholds in the Directive and each state’s stricter national rules, counting dismissals and other terminations at the employer’s initiative over the reference period by establishment or employer as national law requires. It then sets out who must be informed and consulted, what must be given to them in writing, the notification to the public authority and the waiting period before dismissals take effect, and whether the European Works Council must be informed and consulted on a transnational matter, and in what order relative to local consultation.',
    whenToUse:
      'As soon as a restructuring that could lead to job losses in the EU is being considered, before any decision is taken or announced, and whenever a group with a European Works Council plans changes affecting employees in two or more Member States.',
    inputs: [
      { name: 'Proposal', description: 'The business reasons, roles affected, locations and proposed dates.', required: true },
      { name: 'Workforce data', description: 'Headcount by establishment and entity in each Member State, and other recent or planned terminations.', required: true },
      { name: 'Representation', description: 'Works councils, unions, collective agreements and any EWC agreement.' },
      { name: 'Timetable and communications', description: 'Board dates, announcement plans and any global or investor disclosures.' },
    ],
    outputs: [
      { name: 'Threshold analysis', description: 'Whether collective redundancy rules apply in each state, with the counting shown.' },
      { name: 'Consultation map', description: 'Bodies to inform and consult at local, national and European level.' },
      { name: 'Information pack checklist', description: 'The written information each body must receive.' },
      { name: 'Sequenced timeline', description: 'EWC and local processes, authority notification and earliest dismissal dates.' },
      { name: 'Risk notes', description: 'Consequences of getting the process or order wrong.' },
    ],
    prompt: `You are a European employment lawyer planning a collective redundancy across one or more EU Member States.

CURRENT-LAW STATUS (as drafted 2026-12-06 — confirm each point before relying on it)
- Directive 98/59/EC sets minimum thresholds over a 30-day period (at least 10 dismissals where 20 to 99 workers are normally employed, 10% where 100 to 299, and 30 where 300 or more) or, at a Member State’s option, at least 20 dismissals over 90 days whatever the size. Consultation must start in good time with a view to reaching agreement, and projected dismissals generally take effect no earlier than 30 days after notification to the authority. Many states apply lower thresholds, longer periods or extra steps [VERIFY each state].
- Directive (EU) 2025/2450, amending the European Works Council Directive, was published on 11 December 2025, with transposition reported as due around the end of 2027. It is reported to clarify when a matter is transnational and to require a reasoned response to the EWC’s opinion before decisions are adopted, with stronger remedies [VERIFY].

INPUTS
- Proposal: <reasons, roles, locations, dates>
- Workforce data: <headcount by establishment and entity; other terminations>
- Representation: <works councils, unions, collective agreements, EWC agreement>
- Timetable and communications: <board dates, announcements, disclosures>

TASK
1. MISSING INFORMATION. List what you need.
2. THRESHOLDS. For each Member State, count dismissals and other employer-initiated terminations within the reference period at the level national law uses, and state whether collective rules apply, showing the count [VERIFY].
3. CONSULTATION MAP. Identify each body to inform and consult, including works councils, unions, and the EWC or a special negotiating body, and whether the EWC agreement or the subsidiary requirements govern.
4. TRANSNATIONAL TEST. Decide whether the matter concerns the group as a whole or at least two Member States, and what the EWC must receive and when [VERIFY].
5. INFORMATION. List the written information required: reasons, numbers and categories, period, selection criteria and calculation of payments.
6. AUTHORITY NOTIFICATION. State what must be filed, when, and the waiting period before dismissals take effect [VERIFY].
7. SEQUENCE. Build a timeline that informs bodies before decisions are final, respects any EWC and local order rules, and aligns announcements with consultation.
8. RISKS. Note risks such as injunctions, invalid dismissals, protective awards or penalties for defective process [VERIFY].

RULES
- Do not treat a decision as already taken; consultation must be able to influence the outcome.
- Mark national thresholds, periods and sanctions [VERIFY].
- Flag where the plan engages selection criteria that may be discriminatory.

OUTPUT FORMAT
Missing information; threshold table (State | Headcount | Dismissals | Threshold | Applies?); consultation map; transnational finding; information checklist; authority notifications; sequenced timeline; risk notes. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A US-owned software group plans to close its Irish support centre with 150 staff and cut 40 roles in France, and has a European Works Council under a 2015 agreement.',
      result:
        'Collective redundancy rules applying in both countries subject to verification, local consultation and authority notification steps with dates, a finding that the plan is transnational and needs EWC information and consultation before final decisions, and a timeline aligning the EWC and local processes.',
    },
  },
];
