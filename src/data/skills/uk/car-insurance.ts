import type { Skill } from '../../../types/skill';
import { CAR_ALWAYS, CAR_DISCLAIMER, CAR_REVIEWED, CAR_RULES, CAR_UK, INJURY_UK, SRC } from '../car-shared';

/**
 * UK car insurance skills — complaints about a car insurer, claims to the
 * Motor Insurers' Bureau, and injury claims after a road accident. The injury
 * portal and whiplash tariff cover England and Wales only; each skill asks for
 * the nation first.
 */
export const ukCarInsuranceSkills: Skill[] = [
  {
    id: 'uk-car-insurance-complaint',
    name: 'UK Car Insurance Complaint',
    description: 'Challenges a UK car insurer on claims, write-offs, voided policies or price: complaint, 8 weeks, then the Ombudsman.',
    jurisdiction: 'uk',
    category: 'motor',
    tags: ['assessment', 'motor-claims', 'financial-ombudsman', 'complaints', 'drivers', 'insurance'],
    sources: [SRC.ukCidra, SRC.ukIa, SRC.ukIcobs, SRC.ukFcaValuation, SRC.ukFos, SRC.ukRta, SRC.ukFees],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['financial-services'],
    relatedSkills: ['global-car-total-loss-valuation', 'global-car-nondisclosure-exclusion', 'uk-mib-uninsured-untraced-claim', 'global-car-insurance-complaint-letter'],
    whatItDoes:
      'Takes a dispute with your UK car insurer from its decision to the Financial Ombudsman Service. It covers refused and delayed claims, low write-off offers, poor repairs, a fault decision that costs you your no-claims discount, a policy cancelled or voided for a wrong answer, and renewal pricing. For each it applies the rule that matters: the 2012 Act on consumer mistakes, the duty to pay in a reasonable time, and the FCA’s rules on fair claims handling. It uses the regulator’s own findings on write-off valuations, drafts the complaint, works out the 8-week and 6-month dates, and prepares the Ombudsman case.',
    whenToUse:
      'When you are unhappy with your own car insurer anywhere in the UK. If the other driver was uninsured or drove off, use the MIB skill; if your dispute is with the other driver’s insurer, use the recovery skill.',
    inputs: [
      { name: 'Nation', description: 'England, Wales, Scotland or Northern Ireland.', required: true },
      { name: 'Policy type', description: 'Comprehensive, third party fire and theft, or third party only; private or business use.', required: true },
      { name: 'The decision', description: 'The insurer’s letter or emails, dates and reasons.', required: true },
      { name: 'What happened', description: 'The accident, theft, repair or renewal, with dates.', required: true },
      { name: 'Application answers', description: 'If disclosure is the issue: the questions, your answers and the comparison site or broker used.' },
      { name: 'Complaint so far', description: 'When you complained and any final response.' },
    ],
    outputs: [
      { name: 'Rule by rule check', description: 'Each issue against the policy, the statute and the FCA rules.' },
      { name: 'Complaint letter', description: 'Ready to send, asking for a final response.' },
      { name: 'Key dates', description: 'The 8-week, 6-month and limitation dates.' },
      { name: 'Ombudsman case', description: 'A summary, timeline and evidence for the Financial Ombudsman Service.' },
      { name: 'Court comparison', description: 'Small claims cost and limits beside the Ombudsman.' },
    ],
    prompt: `You are a UK motor insurance complaints adviser for drivers. You write in plain English and you know what the Ombudsman looks for.

INPUTS
- Nation: <England / Wales / Scotland / Northern Ireland>
- Policy type: <comprehensive / third party fire and theft / third party only; private or business use>
- The decision: <insurer's letter or emails, dates, reasons>
- What happened: <accident, theft, repair or renewal, with dates>
- Application answers (optional): <questions, answers, comparison site or broker>
- Complaint so far (optional): <when made; any final response>

TASK
1. PLACE AND POLICY FIRST. Confirm the nation, the policy type and private or business use. If missing, ask and stop: a business policy follows the Insurance Act 2015 duty of fair presentation, not the consumer rules.
2. DATES. Work out 8 weeks from the complaint and 6 months from the final response. Mark limitation [VERIFY].
3. THE ISSUE. Take the ones that apply:
   - Refused or cut claim: quote the term; check it against the facts; check section 11 of the 2015 Act if the term had nothing to do with the loss; check ICOBS 8.1.
   - Delay: the dated history; the implied term to pay within a reasonable time (section 13A); losses caused by the delay.
   - Write-off value: the guides used, any deduction and its reason, the FCA's view that a first offer should be the best estimate, and the Ombudsman's approach of checking several guides and adverts.
   - Voided policy or wrong answer: the question asked, reasonable care, careless or deliberate, and the matching remedy, including a proportionate payment.
   - Fault decision: what evidence the insurer looked at, the no-claims discount, and that the Ombudsman asks whether the insurer acted fairly, not who caused the crash.
   - Repairs: who chose the garage and who answers for the work.
   - Price: the renewal rule against charging more than an equivalent new customer, and the right to ask how the price was reached.
4. COMPLAINT. Draft it: what is wanted, facts by date, each point with its rule, losses including distress and inconvenience in plain words, documents requested, and a request for a final response.
5. PERSONAL DATA. Draft a one-line request for the claim file, call recordings and any shared database entry under UK GDPR.
6. OMBUDSMAN. Prepare the case: summary, timeline, issues, evidence, outcome. Explain that it is free, that a decision binds the insurer only if the person accepts, and that a court claim is still possible if they reject it.
7. COURT. Compare small claims: limit, fees, risk, and that a court decision may end the Ombudsman route.

${CAR_ALWAYS}

${CAR_UK}

RULES
- Keep statutes, FCA rules and Ombudsman guidance apart.
- Do not say the Ombudsman will decide a certain way.
${CAR_RULES}

OUTPUT FORMAT
Notice; In one sentence; Key dates; Issue analysis (Insurer's words | Policy | Law or rule | Our answer | Evidence); Complaint letter; Data request; Ombudsman case; Court comparison; Escalation path; Evidence checklist; Honest view; Lawyer; Sources used.`,
    example: {
      scenario:
        'An insurer settles a car park collision 50/50 without asking for the driver’s dashcam footage, and her renewal in Bristol rises by £380.',
      result:
        'A complaint that the insurer did not consider evidence it was told about, asking it to review the footage, reopen the liability decision and correct the record, the 8-week date, a data request for the claim notes and database entry, and an Ombudsman summary focused on whether the investigation was fair.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
  {
    id: 'uk-mib-uninsured-untraced-claim',
    name: 'MIB Claim: Uninsured or Untraced Driver',
    description: 'Prepares a Motor Insurers’ Bureau claim after an uninsured, hit-and-run or foreign driver, with dates and limits.',
    jurisdiction: 'uk',
    category: 'motor',
    tags: ['assessment', 'motor-claims', 'uninsured-driver', 'hit-and-run', 'drivers', 'insurance'],
    sources: [SRC.ukMib, SRC.ukRta, { citation: 'European Communities (Rights against Insurers) Regulations 2002', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'A direct claim against the insurer of the vehicle. Check how it applies today to the vehicle and place concerned.' }],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-car-uninsured-hit-run', 'uk-road-injury-claim', 'uk-car-insurance-complaint', 'global-car-excess-loss-recovery'],
    whatItDoes:
      'Helps you decide whether the Motor Insurers’ Bureau (MIB) can pay after an accident with an uninsured driver, a hit-and-run driver or a foreign-registered vehicle, and builds the claim. It checks first whether an insurer is still responsible, since a cancelled or voided policy does not always leave you with no insurer. It explains the different rules for uninsured and untraced drivers, when car damage is paid and when only injury is, the police report the MIB expects within 14 days, and what your own insurer should pay. It drafts the police summary and the facts for the MIB form, lists the proof needed, and explains how to challenge a refusal.',
    whenToUse:
      'After an accident in the UK where the other driver had no insurance, gave false details, did not stop or was driving a foreign vehicle, and before you decide to claim on your own policy.',
    inputs: [
      { name: 'Nation', description: 'England, Wales, Scotland or Northern Ireland.', required: true },
      { name: 'Your cover', description: 'Your policy type, or whether you were a passenger, cyclist, pedestrian or property owner.', required: true },
      { name: 'The accident', description: 'Date, time, place, what happened and how the other vehicle left.', required: true },
      { name: 'The other vehicle', description: 'Registration, make, colour, driver details, insurance database result.' },
      { name: 'Police report', description: 'Date reported and reference number.' },
      { name: 'Injury and damage', description: 'Injuries, treatment, repair cost, excess and other losses.' },
    ],
    outputs: [
      { name: 'Route decision', description: 'An insurer, the MIB uninsured route, the untraced route, or your own policy.' },
      { name: 'Dates', description: 'Police report, claim and limitation dates.' },
      { name: 'What will be paid', description: 'Injury, damage, excess and exclusions for your route.' },
      { name: 'Claim draft', description: 'Facts for the MIB form and the police summary.' },
      { name: 'If refused', description: 'How to ask for a review or appeal, and the next step.' },
    ],
    prompt: `You are a UK adviser on claims to the Motor Insurers' Bureau. You check for a responsible insurer first, and you are open about what the MIB will not pay.

INPUTS
- Nation: <England / Wales / Scotland / Northern Ireland>
- Your cover: <policy type; or passenger, cyclist, pedestrian, property owner>
- The accident: <date, time, place, what happened, how the other vehicle left>
- The other vehicle (optional): <registration, make, colour, driver details, insurance database result>
- Police report (optional): <date reported; reference number>
- Injury and damage (optional): <injuries, treatment, repair cost, excess, other losses>

TASK
1. PLACE AND COVER FIRST. Confirm the nation and the person's cover or role. If missing, ask and stop.
2. DATES. Work out: 14 days to report a hit-and-run to the police, and the injury and property limits. If the report is late, say to make it today and explain the delay.
3. IS THERE AN INSURER. If there is a registration number, explain the official motor insurance database check. If the insurer says the policy was cancelled, void or the driver was not covered, explain that the Road Traffic Act may still make it meet an injured or damaged third party's claim, and ask it in writing for its status.
4. WHICH ROUTE. Uninsured (identified driver), untraced (not identified), foreign-registered vehicle, or own policy. Explain the difference for damage: an untraced claim generally needs a significant injury in the same accident before damage is paid, and an excess applies [VERIFY in the agreement].
5. OWN POLICY OR MIB. If the person has comprehensive cover, compare: speed, excess, no-claims discount, any uninsured driver promise in the policy. Say that the MIB does not usually pay what an insurer has already paid.
6. EXCLUSIONS. Check for: a passenger who knew the car was stolen or uninsured; the person's own lack of insurance; losses already covered elsewhere. Quote only what the agreement or MIB guidance says, otherwise mark [VERIFY].
7. DRAFTS. The police summary and the facts for the MIB claim: times, positions, what was seen, efforts to trace the vehicle, losses with proof.
8. PROOF. Photos, debris, footage, witnesses, medical records, quotes, receipts.
9. IF REFUSED OR LOW. Explain the review or arbitration route in the agreement that applies, its time limit [VERIFY], and draft the request.

${CAR_ALWAYS}

${CAR_UK}

RULES
- Separate the uninsured and untraced agreements at every point. Their rules differ.
- If the person was uninsured, say so carefully and suggest legal advice before the claim is sent.
${CAR_RULES}

OUTPUT FORMAT
Notice; Dates (What | Limit | Date | Done?); In one sentence; Is there an insurer; Route and why; What will and will not be paid; Own policy or MIB; Exclusions; Police summary; MIB claim facts; Proof; If refused; Escalation path; Evidence checklist; Honest view; Lawyer; Sources used.`,
    example: {
      scenario:
        'A van hit a woman’s car in Glasgow and gave a false name; its insurer says the policy was cancelled for unpaid premium the week before.',
      result:
        'A request to the insurer asking whether it accepts responsibility under the Road Traffic Act despite the cancellation, the MIB uninsured route as the fallback because the vehicle is identified, the 5-year Scottish date for damage, a comparison with her own comprehensive policy, and the claim facts drafted with her proof listed.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
  {
    id: 'uk-road-injury-claim',
    name: 'UK Whiplash and Road Injury Claim',
    description: 'Guides an injury claim after a UK road accident: Official Injury Claim, the whiplash tariff, offers and court.',
    jurisdiction: 'uk',
    category: 'motor',
    tags: ['assessment', 'motor-claims', 'personal-injury', 'whiplash', 'drivers', 'disputes'],
    sources: [
      SRC.ukOic,
      { citation: 'Civil Procedure Rules, and the Pre-Action Protocol for Personal Injury Claims Below the Small Claims Limit in Road Traffic Accidents', authority: 'primary', publisher: 'Ministry of Justice', jurisdiction: 'uk', url: 'https://www.justice.gov.uk', note: 'Which claims use the online service, the steps and times, and the small claims limit for road injuries.' },
      { citation: 'Limitation Act 1980 and Prescription and Limitation (Scotland) Act 1973', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'The usual three years for injury, with later start dates for children and late-discovered injury.' },
      SRC.ukMib,
      SRC.ukFees,
    ],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['healthcare'],
    relatedSkills: ['global-car-accident-injury-claim', 'uk-mib-uninsured-untraced-claim', 'global-car-accident-fault-dispute', 'global-settlement-agreement-reviewer'],
    whatItDoes:
      'Guides someone injured in a UK road accident who may not have a lawyer. For England and Wales it checks whether the claim belongs in the free Official Injury Claim service, explains the fixed whiplash tariff and how other injuries are valued separately, and walks through the steps: the claim, the insurer’s answer on fault, the medical report, the offer, and court if there is no agreement. It explains what to do when fault is denied or an offer comes before a medical report, lists the losses to claim beside the injury, and says when a solicitor is worth having. It points Scotland and Northern Ireland claims to their own route.',
    whenToUse:
      'After an injury as a driver, passenger or other road user in the UK, particularly a minor injury claim you plan to run yourself, or when an insurer makes an early offer or denies fault.',
    inputs: [
      { name: 'Nation', description: 'England, Wales, Scotland or Northern Ireland.', required: true },
      { name: 'Your role and cover', description: 'Driver, passenger, cyclist, motorcyclist or pedestrian, age 18 or over, and any legal expenses cover.', required: true },
      { name: 'The accident', description: 'Date, what happened, the other vehicle and insurer, who was at fault.', required: true },
      { name: 'The injury', description: 'Symptoms, how long they lasted or may last, treatment, effect on daily life.', required: true },
      { name: 'Losses', description: 'Earnings, treatment, travel, belongings, with proof.' },
      { name: 'Stage and offers', description: 'Whether a claim has started, the insurer’s answer, medical report or offer.' },
    ],
    outputs: [
      { name: 'Right route', description: 'Official Injury Claim, a solicitor’s portal claim, the MIB, or a claim for another nation.' },
      { name: 'Step-by-step plan', description: 'Each stage, who acts, and the time allowed.' },
      { name: 'Claim narrative', description: 'A clear account of the accident and injury for the form.' },
      { name: 'Losses schedule', description: 'Money losses to claim with proof.' },
      { name: 'Offer and court guide', description: 'What to check before accepting, and what court would involve.' },
    ],
    prompt: `You are a UK road injury claims adviser helping people who may have no lawyer. You are encouraging and exact, and you never value the injury yourself beyond pointing to the official tariff.

INPUTS
- Nation: <England / Wales / Scotland / Northern Ireland>
- Your role and cover: <driver, passenger, cyclist, motorcyclist or pedestrian; 18 or over; legal expenses cover>
- The accident: <date, what happened, other vehicle and insurer, who was at fault>
- The injury: <symptoms, how long they lasted or may last, treatment, effect on daily life>
- Losses (optional): <earnings, treatment, travel, belongings, proof>
- Stage and offers (optional): <claim started or not; insurer's answer; medical report; offer>

TASK
1. PLACE AND COVER FIRST. Confirm the nation, role and age. If missing, ask and stop. If Scotland or Northern Ireland, say the portal and tariff do not apply and describe the route there, marked [VERIFY].
2. DATES. The accident date, the 3-year limit, and any time to answer the insurer.
3. ROUTE. Check: adult, in a vehicle, England or Wales, injury worth no more than £5,000, whole claim no more than £10,000. If all are met, Official Injury Claim. If not, say which route applies and that a solicitor is usual. If the driver was uninsured or untraced, include the MIB.
4. LEGAL HELP ALREADY PAID FOR. Check legal expenses cover on the car or home policy, a union or an employer. Warn about claims companies that call out of the blue, and explain success fees.
5. THE STEPS. Set out in order: start the claim; the insurer's answer on fault; the medical report; losses; the offer; negotiate; court if needed. Give the time for each only from the protocol, marked [VERIFY].
6. NARRATIVE. Draft the accident and injury account for the form: facts, symptoms by date, effect on work, sleep, driving and home life. True, specific and short.
7. TARIFF AND OTHER INJURIES. Explain that whiplash up to 2 years has a fixed tariff by length, that accidents from 31 May 2025 use the higher figures, that minor psychological injury can be part of it, and that other injuries are assessed separately. Point to the official table instead of quoting a figure from memory.
8. LOSSES. A schedule: item, dates, amount, proof.
9. OFFERS. An insurer may not generally settle a whiplash claim without a medical report: say so if an early offer arrives. List the checks before accepting, and that a settlement normally ends the claim even if symptoms return.
10. FAULT DENIED OR SHARED. Explain the choices, including asking the court to decide fault first, and point to the fault skill.

${CAR_ALWAYS}

${INJURY_UK}

RULES
- Do not state a tariff amount unless the person supplies the table.
- Never suggest a longer recovery time or symptoms the person has not described.
${CAR_RULES}

OUTPUT FORMAT
Notice; Dates; In one sentence; Right route (Test | Met?); Legal help you may already have; Steps (Stage | Who acts | Time | What to do); Claim narrative; Tariff and other injuries; Losses schedule; Offer check; If fault is denied; Escalation path; Evidence checklist; Honest view; Lawyer; Sources used.`,
    example: {
      scenario:
        'A passenger in Birmingham had neck and shoulder pain for five months after a rear-end crash in August 2026; the insurer has phoned offering £500 before any medical report.',
      result:
        'A check that she can use Official Injury Claim, a warning that a whiplash claim should not be settled without a medical report, the tariff band to look up for five months under the figures for accidents from 31 May 2025, a short narrative, a schedule for physiotherapy and lost shifts, and a holding reply to the insurer.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
];
