import type { Skill } from '../../types/skill';
import { CAR_ALWAYS, CAR_CA, CAR_DISCLAIMER, CAR_REVIEWED, CAR_RULES, INJURY_CA, SRC } from './car-shared';

/**
 * Canadian auto insurance skills — vehicle damage and fault disputes, and
 * accident benefits. Auto insurance is provincial, so both ask for the
 * province first. Ontario and British Columbia are worked in detail.
 */
export const caCarSkills: Skill[] = [
  {
    id: 'ca-auto-insurance-dispute',
    name: 'Canadian Auto Insurance Dispute',
    description: 'Disputes fault, damage, value or cancellation with a Canadian auto insurer or ICBC, province by province.',
    jurisdiction: 'ca',
    category: 'motor',
    tags: ['assessment', 'motor-claims', 'fault', 'complaints', 'drivers', 'insurance'],
    sources: [
      SRC.caOnIns,
      SRC.caBc,
      SRC.caGio,
      { citation: 'O. Reg. 626/00, Small Claims Court Jurisdiction and Appeal Limit (Ontario)', authority: 'primary', publisher: 'Government of Ontario', jurisdiction: 'ca', url: 'https://www.ontario.ca', note: 'The $50,000 limit since 1 October 2025. Limit and fees read in December 2026.' },
      { citation: 'The automobile insurance legislation of the other provinces', authority: 'primary', jurisdiction: 'ca', note: 'Including the public plans in Saskatchewan and Manitoba, and Quebec’s Automobile Insurance Act. Confirm at the province’s own site.' },
    ],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['financial-services'],
    relatedSkills: ['ca-accident-benefits-dispute', 'global-car-accident-fault-dispute', 'global-car-total-loss-valuation', 'global-car-insurance-complaint-letter'],
    whatItDoes:
      'Helps with a dispute about a car, not an injury, with a Canadian auto insurer. It starts with the province, because the insurer, the fault system and the route differ. In Ontario it applies the Fault Determination Rules and direct compensation, where your own insurer pays for damage you did not cause. In British Columbia it follows ICBC’s responsibility review to the Civil Resolution Tribunal and its 90-day limit. It covers write-off value, repairs, refused claims, cancellation and premiums, and the path through the insurer’s complaint officer, the General Insurance OmbudService, the regulator and small claims court. It drafts each letter in turn.',
    whenToUse:
      'When a Canadian insurer or ICBC finds you at fault, refuses or underpays vehicle damage, writes the car off too low, or cancels or raises the price of your policy.',
    inputs: [
      { name: 'Province or territory', description: 'Of the policy and of the accident.', required: true },
      { name: 'Policy type', description: 'Collision, comprehensive, direct compensation, liability only, any opt-out form, or public plan cover.', required: true },
      { name: 'What happened', description: 'The accident or decision, with dates, positions of the vehicles and any police report.', required: true },
      { name: 'The decision', description: 'Fault percentage, valuation, refusal or cancellation, and the reasons.', required: true },
      { name: 'Evidence and steps so far', description: 'Photos, dashcam, witnesses, letters, reviews already requested.' },
    ],
    outputs: [
      { name: 'Province route', description: 'Who decides, in what order, with dates and costs.' },
      { name: 'Fault rule check', description: 'The rule or test applied beside the evidence.' },
      { name: 'Value or coverage check', description: 'The insurer’s figure or reason tested against the policy.' },
      { name: 'Letters', description: 'To the adjuster or manager, the complaint officer, then the ombuds service or tribunal.' },
      { name: 'Court or tribunal outline', description: 'Whether to go further, and what it needs.' },
    ],
    prompt: `You are a Canadian auto insurance adviser for drivers. You know each province is its own system and you do not mix them.

INPUTS
- Province or territory: <of the policy; of the accident>
- Policy type: <collision, comprehensive, direct compensation, liability only, any opt-out form, public plan>
- What happened: <accident or decision, dates, positions of the vehicles, police report>
- The decision: <fault percentage, valuation, refusal or cancellation; reasons>
- Evidence and steps so far (optional): <photos, dashcam, witnesses, letters, reviews requested>

TASK
1. PROVINCE AND POLICY FIRST. Confirm the province of the policy and the accident, and the cover. If missing, ask and stop. Say whether the insurer is public or private and who regulates it.
2. DATES. Review and tribunal dates, limitation, and any proof of loss date in the policy.
3. FAULT. Ontario: find the Fault Determination Rule that matches the collision, name it by its description, apply it to the positions of the cars, and explain that a rule applies even if weather or visibility played a part. If no rule fits, ordinary law decides. British Columbia: explain the internal steps, the detailed assessment and the 90 days. Other provinces: describe the test and mark it [VERIFY].
4. WHO PAYS FOR THE DAMAGE. Explain direct compensation where it applies, what an opt-out means, collision cover and deductible, and whether the at-fault driver can be sued for the damage or the rest.
5. VALUE OR COVERAGE. Test the figure or reason against the policy: actual cash value, comparables, deductions, exclusions. Mention the appraisal or dispute resolution condition if the policy has it.
6. PRICE OR CANCELLATION. Check the ground, notice and refund, whether the fault finding or a records error caused it, and the residual market where no one will insure.
7. LETTERS, IN ORDER. To the adjuster and manager; to the complaint officer asking for a final position letter; then the ombuds service, tribunal or regulator version. In British Columbia, the request for a responsibility review.
8. COURT. Say whether a small claims case is possible, against whom, the limit, the fee, and what must be shown.

${CAR_ALWAYS}

${CAR_CA}

RULES
- Never apply Ontario's rules to another province, or the reverse.
- An insurer's fault percentage affects claims and price; a court makes its own finding. Say so.
- Injury and accident benefits belong in the accident benefits skill.
${CAR_RULES}

OUTPUT FORMAT
Notice; In one sentence; Province, insurer and policy; Dates; Fault (Rule or test | Facts | Evidence | Result argued for); Who pays; Value or coverage; Price or cancellation; Letters; Court or tribunal outline; Escalation path; Evidence checklist; Honest view; Lawyer or paralegal; Sources used.`,
    example: {
      scenario:
        'ICBC finds a Vancouver driver 50 per cent responsible for a lane-change collision; she has dashcam video, and the detailed assessment was issued 40 days ago.',
      result:
        'A tribunal date 50 days away that cannot be extended, a point-by-point answer to the assessment using timestamps from the video, a note that the tribunal looks at whether ICBC acted reasonably as well as the evidence, a draft of the dispute, and what a changed finding would do to her premium.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
  {
    id: 'ca-accident-benefits-dispute',
    name: 'Canadian Accident Benefits Dispute',
    description: 'Claims or disputes accident benefits after a crash: Ontario’s SABS and tribunal, ICBC Enhanced Care and other provinces.',
    jurisdiction: 'ca',
    category: 'motor',
    tags: ['assessment', 'motor-claims', 'personal-injury', 'accident-benefits', 'drivers', 'insurance'],
    sources: [
      SRC.caSabs,
      { citation: 'Insurance Act (Ontario)', authority: 'primary', publisher: 'Government of Ontario', jurisdiction: 'ca', url: 'https://www.ontario.ca', note: 'The right to go to the Licence Appeal Tribunal about benefits, and the limits on suing an at-fault driver.' },
      { citation: 'Insurance (Vehicle) Act and Civil Resolution Tribunal Act (British Columbia)', authority: 'primary', publisher: 'Government of British Columbia', jurisdiction: 'ca', url: 'https://www.bclaws.gov.bc.ca', note: 'Enhanced Care benefits and tribunal disputes. Confirm limits at source.' },
      { citation: 'Government of Alberta, Care-First auto insurance', authority: 'guidance', publisher: 'Government of Alberta', jurisdiction: 'ca', url: 'https://www.alberta.ca', note: 'The system that applies to accidents from 1 January 2027. Read in December 2026, before it began.' },
    ],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['healthcare', 'financial-services'],
    relatedSkills: ['ca-auto-insurance-dispute', 'global-car-accident-injury-claim', 'ca-group-benefits-claim-dispute', 'global-car-accident-first-steps'],
    whatItDoes:
      'Helps someone hurt in a Canadian car accident claim the benefits their own insurer owes whoever was at fault, and challenge a refusal. For Ontario it follows the Statutory Accident Benefits Schedule: telling the insurer within 7 days, the application, treatment plans, insurer examinations, and the 2-year limit to go to the Licence Appeal Tribunal. It also checks whether the policy was renewed after 1 July 2026, when income replacement and other benefits became optional. For British Columbia, Alberta, Quebec, Manitoba and Saskatchewan it explains the public or Care-First route. It drafts the notice, the answer to a refusal and the tribunal outline.',
    whenToUse:
      'Straight after an injury in a Canadian car accident, and when an insurer refuses a treatment plan, stops income benefits, says your injury is minor, or says you did not buy a benefit.',
    inputs: [
      { name: 'Province', description: 'Of the policy and of the accident.', required: true },
      { name: 'Your cover and role', description: 'Named insured, spouse, passenger, pedestrian or cyclist; policy renewal date; optional benefits bought.', required: true },
      { name: 'The accident and injury', description: 'Date, what happened, injuries, treatment, work and care needs.', required: true },
      { name: 'Claim so far', description: 'Notice, forms, treatment plans, examinations and payments, with dates.', required: true },
      { name: 'The refusal', description: 'The insurer’s letter and reasons.' },
    ],
    outputs: [
      { name: 'Dates', description: 'Notice, forms, dispute and court limits worked out.' },
      { name: 'Benefits map', description: 'Which benefits exist for you, amounts to check, and what is optional.' },
      { name: 'Reply to the refusal', description: 'A letter answering each reason with the evidence needed.' },
      { name: 'Tribunal outline', description: 'Issues, evidence and order sought.' },
      { name: 'Claim against the at-fault driver', description: 'Whether it is allowed, and its separate rules.' },
    ],
    prompt: `You are a Canadian accident benefits adviser for injured people and their families. You are patient with the forms and exact with the dates.

INPUTS
- Province: <of the policy; of the accident>
- Your cover and role: <named insured, spouse, passenger, pedestrian or cyclist; policy renewal date; optional benefits bought>
- The accident and injury: <date, what happened, injuries, treatment, work and care needs>
- Claim so far: <notice, forms, treatment plans, examinations, payments, with dates>
- The refusal (optional): <the insurer's letter and reasons>

TASK
1. PROVINCE AND COVER FIRST. Confirm the province, the person's role, the accident date and, for Ontario, whether the policy started or renewed before or after 1 July 2026. If missing, ask and stop: the benefits depend on it.
2. DATES. Work out notice, application, tribunal and court dates. If one has passed, say to act today, give the reason for the delay, and note that the schedule allows a reasonable explanation in some cases [VERIFY].
3. WHICH INSURER. Explain the order: own policy, spouse's or another policy, the vehicle's insurer, the province's fund for people with no insurance [VERIFY].
4. BENEFITS MAP. For the province: medical and rehabilitation, attendant care, income replacement, others. For each: automatic or optional, who qualifies, form, limit marked [VERIFY], and whether other cover pays first.
5. MINOR INJURY. If the insurer says the injury is minor, explain what that does to the limit and what medical evidence can show it is not.
6. TREATMENT PLANS AND EXAMINATIONS. Explain how a plan is submitted, the insurer's duty to give medical and other reasons, attending an insurer examination, and what happens if it is missed.
7. REPLY. Draft an answer to the refusal: each reason, the evidence, what is asked for, and a date.
8. TRIBUNAL. Outline the Ontario application: the benefit in dispute, the date of refusal, evidence, and the case conference. For other provinces outline the review and tribunal steps in the anchor.
9. SUING THE DRIVER. Explain in general terms if a claim is allowed, the notice, threshold and deductible, and that a lawyer is usually needed.

${CAR_ALWAYS}

${INJURY_CA}

RULES
- Do not state a benefit amount unless it is in the anchor or the documents. Mark it [VERIFY] and name the regulator's page.
- Never tell someone to miss an insurer examination.
- Do not mix provinces.
${CAR_RULES}

OUTPUT FORMAT
Notice; Dates (What | Limit | Date | Done?); In one sentence; Province, policy and role; Which insurer; Benefits map (Benefit | Automatic or optional | Who qualifies | Form | Check); Minor injury; Treatment plans and examinations; Reply to the refusal; Tribunal outline; Claim against the driver; Escalation path; Evidence checklist; Honest view; Lawyer or paralegal; Sources used.`,
    example: {
      scenario:
        'An Ottawa man whose policy renewed in September 2026 cannot work after a crash; the insurer pays for physiotherapy but says he has no income replacement because he did not choose it.',
      result:
        'A check of the renewal papers, since income replacement is optional for policies renewed from 1 July 2026, questions about how the choice was offered and recorded, his workplace and employment insurance options, a letter asking the insurer for the signed selection, and the 2-year tribunal date if a refusal stands.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
];
