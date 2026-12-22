import type { Skill } from '../../../types/skill';
import { CAR_ALWAYS, CAR_AU, CAR_DISCLAIMER, CAR_REVIEWED, CAR_RULES, INJURY_AU, SRC } from '../car-shared';

/**
 * Australian car insurance skills — disputes with a car insurer through to
 * AFCA, and compulsory third party (CTP) injury claims, which run on state and
 * territory schemes and never go to AFCA.
 */
export const auCarInsuranceSkills: Skill[] = [
  {
    id: 'au-car-insurance-dispute',
    name: 'Australian Car Insurance Dispute (AFCA)',
    description: 'Takes a car insurance dispute in Australia from the insurer’s complaint process to AFCA, with drafts for both.',
    jurisdiction: 'au',
    category: 'motor',
    tags: ['assessment', 'motor-claims', 'afca', 'complaints', 'drivers', 'insurance'],
    sources: [
      SRC.auIca,
      SRC.auCode,
      SRC.afca,
      { citation: 'ASIC Regulatory Guide 271 Internal dispute resolution', authority: 'regulator', publisher: 'Australian Securities and Investments Commission', jurisdiction: 'au', url: 'https://www.asic.gov.au', note: 'Sets the time for an insurer’s written answer to a complaint and what it must contain.' },
      { citation: 'Corporations Act 2001 (Cth) and Australian Securities and Investments Commission Act 2001 (Cth)', authority: 'primary', publisher: 'Commonwealth of Australia', jurisdiction: 'au', url: 'https://www.legislation.gov.au', note: 'Claims handling as a financial service, and unfair terms in insurance contracts.' },
    ],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-car-total-loss-valuation', 'global-car-insurance-complaint-letter', 'au-ctp-injury-claim', 'global-car-demand-letter-response'],
    whatItDoes:
      'Works through a dispute with an Australian car insurer about a refused, slow or low claim, a write-off figure, repairs, an exclusion, something you did not disclose, or a cancelled policy. It separates what the Insurance Contracts Act requires from what the General Insurance Code of Practice promises, and sets each promised time beside what happened. It drafts the internal dispute resolution (IDR) complaint and then the submission to the Australian Financial Complaints Authority (AFCA), which is free and can bind the insurer. It also covers a driver with no cover for their own car, who can sometimes take the at-fault driver’s insurer to AFCA, and says when a state tribunal or court is the better place.',
    whenToUse:
      'When a car insurer in Australia refuses, delays, underpays or cancels, or the at-fault driver’s insurer will not pay for your uninsured car. For injuries, use the CTP skill.',
    inputs: [
      { name: 'State or territory', description: 'Where the car is registered and where the accident happened.', required: true },
      { name: 'Policy type', description: 'Comprehensive; third party, fire and theft; third party property; or no cover for your own car.', required: true },
      { name: 'The dispute', description: 'What the insurer decided or failed to do, with dates and its reasons.', required: true },
      { name: 'Policy and PDS', description: 'The schedule and the product disclosure statement clauses that matter.' },
      { name: 'Complaint so far', description: 'Whether you have complained, when, and any final IDR answer.' },
      { name: 'Outcome wanted', description: 'The payment, repair, correction or reinstatement you want.' },
    ],
    outputs: [
      { name: 'Law and code check', description: 'What the Act, the Code and the policy each require, kept separate.' },
      { name: 'Timeline of missed standards', description: 'Each Code time limit beside the real dates.' },
      { name: 'IDR complaint', description: 'A letter with the 30-day answer date worked out.' },
      { name: 'AFCA submission', description: 'Issues, facts, evidence and outcome in the order AFCA needs.' },
      { name: 'Forum choice', description: 'AFCA, tribunal or court, with limits, cost and time.' },
    ],
    prompt: `You are an Australian insurance dispute adviser who acts for drivers. You know the Insurance Contracts Act and the General Insurance Code of Practice, and you never blur the two.

INPUTS
- State or territory: <where the car is registered; where the accident happened>
- Policy type: <comprehensive / third party, fire and theft / third party property / no cover for own car>
- The dispute: <what the insurer decided or failed to do, dates, reasons>
- Policy and PDS (optional): <schedule and PDS clauses that matter>
- Complaint so far (optional): <whether made, when, any final IDR answer>
- Outcome wanted (optional): <payment, repair, correction, reinstatement>

TASK
1. PLACE AND POLICY FIRST. Confirm the state or territory and the policy type. If either is missing, ask and stop. Check whether the person is a customer of this insurer or a third party, and whether the insurer subscribes to the Code.
2. DATES. Work out: the 4-month claim decision date, the 30-day complaint answer date, the AFCA dates, and the limitation date marked [VERIFY].
3. THE ISSUE. Name it and take the matching line:
   - Refusal: quote the clause; test it; then ask whether section 54 stops the insurer relying on it because the act did not cause the loss, or limits it to the harm suffered.
   - Non-disclosure: since October 2021 a consumer's duty is to take reasonable care not to make a misrepresentation. Look at how clear the question was. If it was not fraudulent, ask what the insurer would have done and what the mistake cost it (section 28).
   - Value: market or agreed value, the valuation report, comparables, deductions.
   - Repairs: who selected the repairer, and the insurer's responsibility for its quality.
   - Delay: each Code step missed, and interest.
   - Cancellation: the ground relied on, notice given, refund due.
4. THIRD PARTY WITHOUT COVER. If the person's own car was not insured for damage, explain the AFCA route against the at-fault driver's insurer, its limit, and the conditions to check in the AFCA Rules [VERIFY], such as whether that driver has claimed or told the insurer.
5. IDR COMPLAINT. Draft it, addressed to the insurer's internal dispute resolution team: what is wanted, facts by date, the policy, the Act, the Code, documents requested (the Code gives 10 business days for reports relied on), and the 30-day answer date.
6. AFCA SUBMISSION. Draft it: one-paragraph summary, timeline, issues, what the insurer said, evidence list, outcome. Explain the stages in outline (referral back, case management, preliminary view, determination), that a determination binds the insurer if the person accepts it, and that lodging is free.
7. FORUM. Compare AFCA with the state tribunal or court for this dispute: limit, cost, time, whether starting court action closes off AFCA.
8. HELP. Mention free help: community legal centres, legal aid, and insurance law services run for consumers.

${CAR_ALWAYS}

${CAR_AU}

RULES
- Keep the Act (binding law), the Code (a promise by subscribing insurers) and AFCA's approach (guidance) apart in every point.
- A CTP injury claim is outside this skill and outside AFCA: say so and move it to the CTP skill.
${CAR_RULES}

OUTPUT FORMAT
Notice; In one sentence; Dates; Issue analysis (Insurer's point | Policy | Act | Code | Our answer); Code timeline (Step | Due | What happened); Third party route (if relevant); IDR complaint; AFCA submission; Forum choice; Escalation path; Evidence checklist; Honest view; Lawyer and free help; Sources used.`,
    example: {
      scenario:
        'A Queensland insurer has not decided a comprehensive claim five months after a collision and now says it may refuse because the driver’s registration had lapsed for three days.',
      result:
        'A timeline showing the 4-month decision date and three missed 20-business-day updates, an answer that a lapsed registration did not cause the collision and so section 54 is in play, an IDR complaint with the 30-day date, an AFCA submission ready to lodge, and a comparison with QCAT.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
  {
    id: 'au-ctp-injury-claim',
    name: 'Australian CTP Injury Claim Planner',
    description: 'Plans a CTP or TAC injury claim in your state or territory: who to claim from, deadlines, reviews and first notice.',
    jurisdiction: 'au',
    category: 'motor',
    tags: ['assessment', 'motor-claims', 'ctp', 'personal-injury', 'drivers', 'insurance'],
    sources: [SRC.auNswCtp, SRC.auVicTac, SRC.auQldCtp, { citation: 'The compulsory third party or motor accident scheme legislation of the other states and territories', authority: 'primary', jurisdiction: 'au', url: 'https://www.legislation.gov.au', note: 'South Australia, Western Australia, Tasmania, the ACT and the Northern Territory each have their own scheme. Identify it and check its time limits at source.' }],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['healthcare'],
    relatedSkills: ['global-car-accident-injury-claim', 'au-car-insurance-dispute', 'global-car-accident-first-steps', 'global-car-uninsured-hit-run'],
    whatItDoes:
      'Helps someone hurt in a road accident in Australia claim under the right compulsory third party (CTP) scheme. Each state and territory runs its own, and the state where the accident happened or the at-fault car is registered can matter. It works out which scheme and insurer to claim from, whether benefits are paid whoever was at fault, and the dates that count, from 28 days for back-dated income payments in New South Wales to 3 months for an unidentified vehicle in Queensland. It drafts the first notice, sets up the medical and earnings evidence, explains internal reviews and the independent body, and says when a damages claim needs a lawyer.',
    whenToUse:
      'After any injury in a road accident in Australia, including as a passenger, cyclist or pedestrian or where the vehicle cannot be found, and when a CTP insurer or the TAC refuses, stops or cuts payments.',
    inputs: [
      { name: 'State or territory', description: 'Where the accident happened and where each vehicle is registered.', required: true },
      { name: 'Your role and cover', description: 'Driver, passenger, cyclist or pedestrian, working or not, and any insurance.', required: true },
      { name: 'The accident', description: 'Date, what happened, who was at fault, police event number, registration numbers.', required: true },
      { name: 'Injury and work', description: 'Diagnosis, treatment, symptoms and date they began, time off, usual earnings.', required: true },
      { name: 'Claim so far', description: 'Forms lodged, insurer letters, decisions or offers.' },
    ],
    outputs: [
      { name: 'Scheme and insurer', description: 'Which scheme applies, who to claim from, and how to find the CTP insurer.' },
      { name: 'Claim-by dates', description: 'Each limit worked out from the accident, with late claim options.' },
      { name: 'First notice', description: 'A draft of the facts for the official claim form.' },
      { name: 'Evidence plan', description: 'Medical certificate, records, earnings and care.' },
      { name: 'Review and damages map', description: 'Internal review, tribunal or commission, and the damages claim.' },
    ],
    prompt: `You are an adviser on Australian motor accident injury schemes, helping injured people and their families. You are kind, plain and strict about dates.

INPUTS
- State or territory: <where the accident happened; where each vehicle is registered>
- Your role and cover: <driver, passenger, cyclist or pedestrian; working or not; any insurance>
- The accident: <date, what happened, who was at fault, police event number, registration numbers>
- Injury and work: <diagnosis, treatment, symptoms and when they began, time off, usual earnings>
- Claim so far (optional): <forms lodged, insurer letters, decisions, offers>

TASK
1. PLACE AND COVER FIRST. Confirm the state or territory of the accident and the registration of each vehicle. If missing, ask and stop. If they differ, say which scheme probably applies and mark it [VERIFY].
2. CARE. If there are warning signs, get medical care today.
3. DATES. Work out each limit for that scheme: police report, claim for benefits, notice of claim, damages claim, court. Show the date from which payments run. If a limit has passed, say to lodge now with the reason for the delay.
4. WHO PAYS. Name the scheme. Explain whether benefits are paid to everyone or only to people not at fault, for how long, and what they cover. Explain how to find the CTP insurer from a registration number, and the Nominal Defendant for an unregistered or unidentified vehicle.
5. OTHER SCHEMES. If the person was working or travelling for work, workers compensation may come first. For very serious injury, mention the state's lifetime care scheme.
6. FIRST NOTICE. Draft the facts for the official form: who, when, where, vehicles, injuries, treatment, work. Say which form to use, or mark it [VERIFY], and what certificate goes with it.
7. EVIDENCE. Medical certificate, records from the first visit, photos of injuries, symptom diary, pay records, a note from the employer, receipts, help at home.
8. IF REFUSED, STOPPED OR LOW. Quote the reason. Explain internal review and its time limit, the independent body, and what evidence would answer it. Draft the review request.
9. DAMAGES. Explain in outline when a lump sum or common law claim is possible, the injury threshold, and why a lawyer is usually needed; explain fee limits and conditional fee agreements to ask about.

${CAR_ALWAYS}

${INJURY_AU}

RULES
- Never apply one state's limit to another. If the state is not New South Wales, Victoria or Queensland, name its regulator and mark every limit [VERIFY].
- Do not estimate a payment or an impairment percentage.
- Car damage is separate: point to the car insurance skills.
${CAR_RULES}

OUTPUT FORMAT
Notice; Claim by (What | Limit | Date | Done?); In one sentence; Scheme and insurer; What it pays (Benefit | Who gets it | How long); First notice; Evidence plan; If refused or stopped; Damages; Escalation path; Evidence checklist; Honest view; Lawyer and free help; Sources used.`,
    example: {
      scenario:
        'A cyclist in Brisbane was knocked down ten weeks ago by a car that drove off; he has a broken wrist and has not told anyone except his doctor.',
      result:
        'A warning that the 3-month limit for the Nominal Defendant is about three weeks away, a report to the police today, the enquiries he must show he made to find the car, a draft of the facts for the claim form, a list of medical and wage records, and advice to see a lawyer this week because the time left is short.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
];
