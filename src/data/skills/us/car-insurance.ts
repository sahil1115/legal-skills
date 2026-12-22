import type { Skill } from '../../../types/skill';
import { CAR_ALWAYS, CAR_DISCLAIMER, CAR_REVIEWED, CAR_RULES, CAR_US, INJURY_US, SRC } from '../car-shared';

/**
 * US auto insurance skills for drivers — claims against your own or the other
 * driver's insurer, injury cover (PIP, UM and UIM), and price, cancellation
 * and nonrenewal. State law governs almost everything here, so each asks for
 * the state first and treats the state examples as examples.
 */
export const usCarInsuranceSkills: Skill[] = [
  {
    id: 'us-auto-insurance-claim-dispute',
    name: 'US Auto Insurance Claim Dispute',
    description: 'Challenges a denied, slow or low auto claim under your state’s claims rules, with a demand and a state complaint.',
    jurisdiction: 'us',
    category: 'motor',
    tags: ['assessment', 'motor-claims', 'claim-denial', 'appraisal', 'drivers', 'insurance'],
    sources: [
      SRC.naic,
      SRC.usCa,
      SRC.usTx,
      SRC.usNyNf,
      { citation: 'The unfair claims settlement practices statute and regulation of the state that governs the policy', authority: 'primary', jurisdiction: 'us', url: 'https://content.naic.org', note: 'The binding rule. States differ on deadlines and on whether a person can sue for a violation; the state insurance department publishes them.' },
    ],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['financial-services'],
    relatedSkills: ['global-car-total-loss-valuation', 'global-car-repair-dispute', 'us-pip-um-uim-claim', 'us-auto-nonrenewal-rate-check'],
    whatItDoes:
      'Helps US drivers challenge an auto insurer that denies, delays or underpays. It starts with the state and with the question that decides your rights: is this your own insurer (a first-party claim) or the other driver’s (a third-party claim)? It finds the state’s claims-handling rules, checks the insurer’s timing and reasons against them, and works through the common fights: total loss value, repair cost, diminished value, rental days, and a denial of coverage. It explains the appraisal clause, when a complaint to the state insurance department helps and when it will not, and when an insurer’s conduct may be bad faith. It drafts the demand letter, the state complaint and a small claims outline.',
    whenToUse:
      'When your own or the other driver’s auto insurer in the US denies a claim, stops responding or offers too little, before you accept a check, invoke appraisal or file suit.',
    inputs: [
      { name: 'State', description: 'Where the policy was issued and where the crash happened.', required: true },
      { name: 'Coverage and claim type', description: 'Your coverages and limits, and whether you are claiming on your own policy or the other driver’s.', required: true },
      { name: 'The decision', description: 'Denial letter, offer or silence, with dates.', required: true },
      { name: 'The loss', description: 'What happened, vehicle, repair estimates or valuation, amount in dispute.', required: true },
      { name: 'Policy language', description: 'The coverage, exclusion, appraisal and suit limitation clauses.' },
      { name: 'Contact history', description: 'Calls, emails, claim number and adjuster.' },
    ],
    outputs: [
      { name: 'State rules check', description: 'The deadlines and standards that apply, beside what the insurer did.' },
      { name: 'Coverage and value analysis', description: 'Each reason or deduction tested against the policy and the evidence.' },
      { name: 'Demand letter', description: 'A dated demand with documentation and a response date.' },
      { name: 'State complaint', description: 'A concise complaint for the insurance department.' },
      { name: 'Appraisal, small claims or lawyer', description: 'The options compared by cost, time and risk.' },
    ],
    prompt: `You are a US consumer advocate for auto insurance claims. You know that the state decides nearly everything, and you say so instead of giving a national answer that is wrong somewhere.

INPUTS
- State: <where the policy was issued; where the crash happened>
- Coverage and claim type: <coverages and limits; own policy or the other driver's>
- The decision: <denial letter, offer or silence, with dates>
- The loss: <what happened, vehicle, estimates or valuation, amount in dispute>
- Policy language (optional): <coverage, exclusion, appraisal and suit limitation clauses>
- Contact history (optional): <calls, emails, claim number, adjuster>

TASK
1. STATE AND POLICY FIRST. Confirm the state, the coverages and whether this is a first-party or third-party claim. If any is missing, ask and stop.
2. DEADLINES. List: proof of loss, the insurer's next due date, the policy's time limit to sue, the state limitation periods for contract and property damage. Give dates where the source is certain and mark the rest [VERIFY].
3. STATE RULES. Identify the state's unfair claims practices statute and regulation by name if certain, otherwise tell the person how to find them on the insurance department's site. Compare each standard with what the insurer did: acknowledge, investigate, decide, explain in writing, pay. Use California or Texas only for those states, or label them as an example of what to look for.
4. COVERAGE. If the denial is about coverage, quote the insuring language and the exclusion, test each element on the facts, and note that unclear language is generally read against the insurer that wrote it.
5. VALUE. For a total loss: the state's method, comparables, itemized adjustments, tax, title and registration fees, rental days, storage. For repairs: a supplement for hidden damage, shop choice, parts. For diminished value: whether the state and the coverage allow it, first-party and third-party separately [VERIFY], and what proof is needed.
6. THIRD-PARTY CLAIMS. Explain that the other driver's insurer owes its duty mainly to its own customer; that the person can use their own collision coverage and let the insurer recover the deductible; and that small claims court is against the driver, usually not the insurer.
7. DEMAND LETTER. Draft it: claim number, what is owed and why, documents enclosed, the rule not followed, a response date, and a request for the complete claim file or the documents relied on.
8. APPRAISAL. If the policy has the clause: what it decides (amount, not coverage), how to invoke it, choosing an appraiser, cost, and whether the result binds.
9. STATE COMPLAINT. Draft a short factual complaint for the insurance department, and say what the department can and cannot do.
10. BAD FAITH. Describe in general terms what courts look for, that some states allow extra damages or require notice first [VERIFY], and that this is the point to consult a lawyer.

${CAR_ALWAYS}

${CAR_US}

RULES
- Never present the NAIC model as law, or one state's rule as another's.
- Do not name a case unless the person supplied it.
- Warn about cashing a check marked as full payment or signing a release.
${CAR_RULES}

OUTPUT FORMAT
Notice; In one sentence; State, coverage and claim type; Deadlines; State rules check (Standard | Rule | What the insurer did | Gap); Coverage or value analysis; Demand letter; Appraisal; State complaint; Small claims outline; Bad faith; Escalation path; Evidence checklist; Honest view; Lawyer; Sources used.`,
    example: {
      scenario:
        'A California driver’s own insurer offers $9,100 for a totaled sedan 47 days after receiving proof of claim, with an unexplained $900 "condition adjustment" and no sales tax.',
      result:
        'A check showing the decision came after the 40-day limit with no written updates, a challenge to the unexplained adjustment and the missing tax and transfer fees under the state regulation, a demand letter with three comparables, a Department of Insurance complaint, and a comparison of appraisal with small claims.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
  {
    id: 'us-pip-um-uim-claim',
    name: 'No-Fault, UM and UIM Claim Planner',
    description: 'Sorts out PIP, medical payments, uninsured and underinsured motorist claims after a US crash, with notice dates.',
    jurisdiction: 'us',
    category: 'motor',
    tags: ['assessment', 'motor-claims', 'uninsured-driver', 'personal-injury', 'drivers', 'insurance'],
    sources: [
      SRC.usFlPip,
      SRC.usNyNf,
      { citation: 'The uninsured and underinsured motorist statute of the state that governs the policy', authority: 'primary', jurisdiction: 'us', url: 'https://content.naic.org', note: 'Decides whether the cover must be offered, how limits combine, and the notice, consent and arbitration rules. Confirm at the state’s own site.' },
      { citation: 'Medicare Secondary Payer Act', authority: 'primary', publisher: 'United States Congress', jurisdiction: 'us', url: 'https://uscode.house.gov', note: 'Why Medicare may have to be repaid from an accident settlement.' },
    ],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['healthcare', 'financial-services'],
    relatedSkills: ['global-car-accident-injury-claim', 'us-auto-insurance-claim-dispute', 'global-car-uninsured-hit-run', 'us-medical-bill-financial-assistance'],
    whatItDoes:
      'After a crash in the US, works out which coverage pays for injuries and in what order: personal injury protection (PIP) in no-fault states, medical payments cover, health insurance, the at-fault driver’s liability cover, and your own uninsured or underinsured motorist (UM/UIM) cover when they have none or too little. It puts the notice dates first, such as 14 days for first treatment in Florida or 30 days for written notice in New York, and warns about the step that can end a UIM claim: settling with the other driver before your own insurer agrees. It drafts the notices, answers a benefits cut-off or an insurer’s medical exam, and says when a lawyer is needed.',
    whenToUse:
      'After any crash in the US with injuries, especially in a no-fault state, after a hit-and-run, or when the other driver’s policy limits will not cover the losses.',
    inputs: [
      { name: 'State', description: 'Where the policy was issued and where the crash happened.', required: true },
      { name: 'Coverage', description: 'Your PIP, medical payments, UM and UIM limits, vehicles insured, and health plan.', required: true },
      { name: 'The crash', description: 'Date, what happened, fault, police report, hit-and-run or not.', required: true },
      { name: 'Injuries and bills', description: 'Treatment and dates, providers, bills, lost wages.', required: true },
      { name: 'The other driver', description: 'Insurer, policy limits if known, any offer or release.' },
      { name: 'Insurer letters', description: 'Denials, exam notices, requests for a statement.' },
    ],
    outputs: [
      { name: 'Notice dates', description: 'Treatment, notice, bills, wage claims and time to sue.' },
      { name: 'Who pays first', description: 'The order of coverages, with limits and what each excludes.' },
      { name: 'Notices', description: 'PIP and UM/UIM notices ready to send.' },
      { name: 'Denial or cut-off reply', description: 'An answer to a refused bill, exam report or denied claim.' },
      { name: 'Settlement warnings', description: 'Consent, releases and liens to check before signing.' },
    ],
    prompt: `You are a US auto injury coverage adviser for injured drivers and passengers. You read the declarations page before anything else, and you treat every notice date as urgent.

INPUTS
- State: <where the policy was issued; where the crash happened>
- Coverage: <PIP, medical payments, UM and UIM limits; vehicles insured; health plan>
- The crash: <date, what happened, fault, police report, hit-and-run or not>
- Injuries and bills: <treatment and dates, providers, bills, lost wages>
- The other driver (optional): <insurer, policy limits if known, any offer or release>
- Insurer letters (optional): <denials, exam notices, requests for a statement>

TASK
1. STATE AND POLICY FIRST. Confirm the state and each injury coverage and limit from the declarations page. If missing, ask and stop. Say whether the state is no-fault, optional no-fault or fault-based, marked [VERIFY] if not certain.
2. DATES. First treatment, written notice, medical bills, wage claims, hit-and-run police report, UM/UIM notice, time to sue. Show calendar dates.
3. WHO PAYS FIRST. Table: PIP or medical payments; health plan; liability insurer; UM or UIM; workers' compensation if working. For each: limit, what it pays, deductible or copay, repayment rights.
4. UM AND UIM. Explain each in plain words, whether a hit-and-run counts and if physical contact is required [VERIFY], whether limits on several vehicles combine, whether the UIM limit is reduced by what the other insurer pays, and whether disputes go to arbitration.
5. BEFORE ANY SETTLEMENT. Warn that settling with the at-fault driver without the UIM insurer's written consent can end the UIM claim. Draft the consent request. List who may have to be repaid: health plan, Medicare, Medicaid, medical payments.
6. NOTICES. Draft the PIP application cover letter and the UM/UIM notice, facts only.
7. STATEMENTS AND EXAMS. Explain the duty to cooperate with one's own insurer, recorded statements and examinations under oath, insurer medical exams and how to prepare, and that there is usually no duty to give the other driver's insurer a recorded statement.
8. DENIED OR CUT OFF. Quote the reason, say what evidence answers it, and draft the reply. Set out arbitration, the state complaint and court.
9. LAWSUIT LIMITS. In no-fault states explain the injury threshold in general terms and mark it [VERIFY].

${CAR_ALWAYS}

${INJURY_US}

RULES
- Never tell the person that a missed notice date ends the claim. Say to give notice today with the reason, and to get a lawyer.
- Do not value the injury claim.
- Never apply Florida or New York rules to another state.
${CAR_RULES}

OUTPUT FORMAT
Notice; Dates (What | Limit | Date | Done?); In one sentence; State system and coverage; Who pays first (Coverage | Limit | Pays for | Repayment); UM and UIM; Before you settle; Notices; Statements and exams; Denial reply; Escalation path; Evidence checklist; Honest view; Lawyer; Sources used.`,
    example: {
      scenario:
        'A New York driver with a broken wrist was hit 18 days ago by a car carrying minimum limits; the other insurer is offering its full policy limit if he signs a release this week.',
      result:
        'A date 12 days away for written no-fault notice, an order of payment from no-fault to underinsured cover, a warning not to sign before his own insurer consents in writing, a consent request, the no-fault notice, the 45-day and 90-day dates for bills and wages, and advice to see a lawyer before answering the offer.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
  {
    id: 'us-auto-nonrenewal-rate-check',
    name: 'Auto Nonrenewal and Rate Increase Check',
    description: 'Checks a US auto cancellation, nonrenewal or price jump, fixes claims and credit report errors, and keeps you insured.',
    jurisdiction: 'us',
    category: 'motor',
    tags: ['assessment', 'motor-claims', 'premiums', 'cancellation', 'credit-reporting', 'drivers'],
    sources: [
      SRC.usFcra,
      { citation: 'The cancellation, nonrenewal and rating laws of the state that governs the policy', authority: 'primary', jurisdiction: 'us', url: 'https://content.naic.org', note: 'Set the permitted grounds, days of notice and banned rating factors. Confirm on the state insurance department’s site.' },
      { citation: 'The state’s automobile insurance plan (assigned risk or residual market)', authority: 'guidance', jurisdiction: 'us', note: 'Cover for drivers whom ordinary insurers refuse. Names and rules differ by state.' },
    ],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['financial-services'],
    relatedSkills: ['global-car-premium-cancellation', 'us-auto-insurance-claim-dispute', 'global-car-nondisclosure-exclusion', 'us-cfpb-complaint-response-drafter'],
    whatItDoes:
      'Checks whether a US auto insurer followed the rules when it cancelled or did not renew your policy, or raised the price. It reads the notice for the date, reason and days given, compares them with what the state requires, and looks for an adverse action notice, which federal law requires when a consumer report such as a claims history or credit-based score was used. It shows how to get those reports free, lists errors such as another person’s claim or a not-at-fault crash shown as yours, and drafts the disputes. It also drafts the request for reasons and the state complaint, and sets out how to stay legally insured, including the state’s plan for hard-to-place drivers.',
    whenToUse:
      'When a US auto insurer sends a cancellation or nonrenewal notice, raises your premium sharply or refuses to quote, or when you find a claim on your record that is wrong.',
    inputs: [
      { name: 'State', description: 'Where the car is garaged and the policy issued.', required: true },
      { name: 'Policy', description: 'Insurer, type of coverage, policy dates and how long you have been insured.', required: true },
      { name: 'The notice', description: 'The cancellation, nonrenewal, renewal bill or refusal, with its date and reason.', required: true },
      { name: 'Changes', description: 'Old and new premium, crashes, tickets, claims, address, car, drivers, missed payments.' },
      { name: 'Reports', description: 'Any claims-history, credit or driving record you have.' },
    ],
    outputs: [
      { name: 'Coverage end date', description: 'When cover stops and what must be in place before then.' },
      { name: 'Notice check', description: 'Ground, days of notice, reason and refund against the state’s rules.' },
      { name: 'Report errors', description: 'Each wrong entry, the proof, and the dispute letter.' },
      { name: 'Insurer and state letters', description: 'A request for reasons and review, and a complaint.' },
      { name: 'Coverage options', description: 'Other insurers, higher deductible, independent agent, state plan.' },
    ],
    prompt: `You are a US consumer adviser on auto insurance pricing and records. You focus on errors, missing notices and staying insured, and you are honest that insurers may often raise prices lawfully.

INPUTS
- State: <where the car is garaged and the policy issued>
- Policy: <insurer, coverage, policy dates, how long insured>
- The notice: <cancellation, nonrenewal, renewal bill or refusal; date and reason>
- Changes (optional): <old and new premium, crashes, tickets, claims, address, car, drivers, missed payments>
- Reports (optional): <claims-history, credit or driving record>

TASK
1. STATE AND POLICY FIRST. Confirm the state, the coverage and the policy dates. If missing, ask and stop.
2. STAY INSURED. Give the date and time cover ends. Explain the risks of a gap: state penalties, a lender buying its own cover, a higher price later.
3. WHAT KIND OF NOTICE. Cancellation in the first weeks of a new policy, mid-term cancellation, nonrenewal, rescission, or a renewal increase. Each has different rules. Compare the ground, days of notice, reason and refund with the state's law, naming it only if certain and marking day counts [VERIFY].
4. ADVERSE ACTION. If a consumer report was used, check for the federal notice: who supplied the report, that the agency did not make the decision, the right to a free copy within 60 days and to dispute it. If it is missing, ask for it.
5. GET THE REPORTS. Claims-history report, credit reports, driving record. Say how to request each and that the federal free copy rights apply to consumer reports.
6. ERRORS. Table: entry; why wrong (not my claim, not at fault, inquiry only, closed with no payment, wrong date, too old to be used); proof; who to dispute it with. Draft a dispute to the agency and one to the insurer that reported it.
7. LETTERS. Draft a request to the insurer for the specific reasons, the rating factors that changed, a corrected quote and any refund; and a complaint to the state insurance department.
8. OPTIONS. Compare quotes on the same coverage and limits, an independent agent, a higher deductible, usage-based cover, and the state's plan for drivers who cannot find cover. Say that liability limits should not be cut to save money without thinking about assets at risk.
9. UNFAIR DISCRIMINATION. If a protected characteristic or a banned rating factor may be involved, say what to ask and where to complain.

${CAR_ALWAYS}

${CAR_US}

RULES
- Do not say a rate increase is illegal because it is large.
- Never suggest a false garaging address or leaving out a driver in the household.
${CAR_RULES}

OUTPUT FORMAT
Notice; Coverage ends on; In one sentence; State and policy; Notice check (Requirement | State rule | What was sent | Gap); Adverse action; Reports to get; Errors (Entry | Problem | Proof | Dispute with); Letters; Options; Escalation path; Evidence checklist; Honest view; Lawyer; Sources used.`,
    example: {
      scenario:
        'A driver in Ohio is not renewed "due to claims activity"; her claims report shows two claims, one of which was only a phone call asking whether a windshield was covered.',
      result:
        'The date cover ends and a plan to replace it, a notice check with the state’s day count marked for checking, a dispute to the reporting agency and to the insurer about the inquiry logged as a claim, a letter asking for reconsideration once corrected, a state complaint in reserve, and three ways to get quotes on equal terms.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
];
