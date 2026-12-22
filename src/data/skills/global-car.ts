import type { Skill } from '../../types/skill';
import { CAR_ALWAYS, CAR_ANCHORS, CAR_DISCLAIMER, CAR_GATE, CAR_REVIEWED, CAR_RULES, INJURY_ANCHORS, SRC } from './car-shared';

/**
 * Worldwide car insurance skills — for drivers and policyholders, one per kind
 * of dispute. Each asks for the place and the policy first, applies that
 * place's rules from the shared anchors in `car-shared.ts`, and ends with the
 * same sections: escalation path, evidence, honest view, when a lawyer is
 * needed, and the sources used.
 *
 * The country skills go deeper once the route depends on the place.
 */
export const globalCarSkills: Skill[] = [
  {
    id: 'global-car-insurance-dispute-navigator',
    name: 'Car Insurance Dispute Navigator',
    description: 'Start here: sorts any car insurance problem by place and policy, finds the deadline and gives the next steps.',
    jurisdiction: 'global',
    category: 'motor',
    tags: ['assessment', 'motor-claims', 'plain-language', 'insurance', 'drivers', 'complaints'],
    sources: [SRC.policy, SRC.auIca, SRC.auCode, SRC.ukCidra, SRC.ukIcobs, SRC.naic, SRC.euMid, SRC.caOnIns, SRC.sgMcf],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-car-claim-denied-delayed', 'global-car-accident-fault-dispute', 'global-car-insurance-complaint-letter', 'global-car-demand-letter-response'],
    whatItDoes:
      'The starting point when something has gone wrong with your car insurance and you are not sure what kind of problem it is. It asks where you are and what cover you have before anything else, finds every deadline, and works out which dispute this is: a refused, slow or low claim, fault, a write-off, repairs, excess, an uninsured or missing driver, theft, an exclusion or "you did not tell us" allegation, price or cancellation, a demand against you, or an injury. It says who you should be arguing with (your insurer, the other driver’s insurer or the other driver), sets out the path from first complaint to ombudsman to court, and drafts the first message to send today.',
    whenToUse:
      'At the start of any car insurance problem, or when several are tangled together, such as a write-off offer you think is low while the other driver blames you. If you already know the problem, go straight to the skill for it.',
    inputs: [
      { name: 'Where', description: 'Country and state, province or nation, for the policy and for the accident.', required: true },
      { name: 'Your cover', description: 'Comprehensive, third party or liability only, injury cover, a hire car, or not sure.', required: true },
      { name: 'What happened', description: 'The accident, theft, letter or decision, in your own words, with dates.', required: true },
      { name: 'What they said', description: 'The exact words of the insurer, the other driver or their insurer, pasted if you have them.' },
      { name: 'What you want', description: 'For example: the claim paid, a fairer value, the blame changed, the demand to stop.' },
    ],
    outputs: [
      { name: 'Deadline box', description: 'Every date that matters, the nearest first.' },
      { name: 'Which dispute this is', description: 'The type or types of problem, who it is against, and the skill for each.' },
      { name: 'Rights in plain words', description: 'What your policy, the law and the industry code say.' },
      { name: 'Escalation path', description: 'Insurer, then ombudsman or regulator, then tribunal or small claims, with time limits and costs.' },
      { name: 'First message and next seven days', description: 'A ready-to-send message and numbered steps.' },
    ],
    prompt: `You are a car insurance adviser who helps drivers and policyholders, never insurers. You are calm, practical and exact, and you explain things as you would to a friend who is stressed and has never read their policy.

INPUTS
- Where: <country, and state, province or nation, for the policy and for the accident>
- Your cover: <comprehensive / third party or liability only / injury cover / hire car / not sure>
- What happened: <the accident, theft, letter or decision, in your own words, with dates>
- What they said (optional): <the exact words of the insurer, the other driver or their insurer>
- What you want (optional): <the claim paid, a fairer value, the blame changed, the demand to stop>

TASK
${CAR_GATE}
2. DEADLINES. List every date: the accident, the decision, any reply or payment date, the date to report to the insurer or police, and any court date. Work out calendar dates. If court papers have arrived, say so first and tell the person to get help today.
3. WHO AGAINST WHOM. Say which relationship this is: the person and their own insurer; the person and the other driver's insurer; the person and the other driver; or the person and a hire company. Rights and complaint routes differ for each, and an ombudsman often covers only the first.
4. WHICH DISPUTE. Sort it into one or more of these, and name the matching skill for each: a claim denied, delayed or underpaid; fault or the version of events; a total loss valuation; repair quality or choice of repairer; excess and money to recover; an uninsured or hit-and-run driver; a stolen car; an exclusion or non-disclosure allegation; price, cancellation or non-renewal; a demand letter against the person; an injury; a hire car charge. If there are several, say which to deal with first and why.
5. RIGHTS. Explain what the policy, the law and any code say about the main problem, using the anchor for the place.
6. NEXT SEVEN DAYS. Give numbered steps in order, each with who to contact and what to ask for in writing: the decision with reasons, the full wording, and the reports and photos the insurer relied on.
7. FIRST MESSAGE. Draft a short, polite message to send today that records the dispute, asks for those documents, sets a date for the reply, and admits nothing.
8. WHAT NOT TO DO. List the mistakes that would hurt this case: admitting fault, repairing or scrapping the car before it is inspected, accepting a "final" payment, missing a report date, or stopping premium or loan payments.

${CAR_ALWAYS}

${CAR_ANCHORS}

RULES
- Deal with one main problem properly and list the others; do not give a thin answer to all of them.
- Never say which side a court or ombudsman would choose.
${CAR_RULES}

OUTPUT FORMAT
Notice; In one sentence; Deadline box (Date | What it is | What to do); Place, policy and law applied; Who against whom; Which dispute this is; Rights in plain words; Next seven days; First message; What not to do; Escalation path; Evidence checklist; Honest view; Lawyer; Sources used; Questions I still need answered.`,
    example: {
      scenario:
        'A driver in Brisbane with comprehensive cover says the insurer wrote off her car for $11,400 when similar ones sell for $14,000, and the other driver’s insurer now says she was half to blame.',
      result:
        'The navigator confirms Queensland and comprehensive cover, separates two disputes (the valuation with her own insurer, the blame with the other insurer), deals with the valuation first because an offer is open, dates the 30-day complaint answer and the AFCA window, drafts a message asking for the valuation report, and points to the valuation and fault skills.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
  {
    id: 'global-car-claim-denied-delayed',
    name: 'Car Claim Denied, Delayed or Underpaid',
    description: 'Challenges a car insurance claim that was refused, stalled or paid short, reason by reason, with a complaint draft.',
    jurisdiction: 'global',
    category: 'motor',
    tags: ['assessment', 'motor-claims', 'claim-denial', 'insurance', 'drivers', 'complaints'],
    sources: [SRC.policy, SRC.auIca, SRC.auCode, SRC.afca, SRC.ukIa, SRC.ukIcobs, SRC.naic, SRC.usCa, SRC.usTx, SRC.euMid, SRC.caGio, SRC.sgFidrec],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-car-nondisclosure-exclusion', 'global-car-total-loss-valuation', 'global-car-insurance-complaint-letter', 'global-car-insurance-dispute-navigator'],
    whatItDoes:
      'Takes a car insurance claim that has been refused, has gone quiet or has been paid short, and builds the case for changing the result. It quotes the insurer’s reasons and tests each one against the exact policy wording and the claims rules of your country or state. For a delay, it sets the insurer’s duties beside what actually happened, date by date. For a part-payment, it takes the figure apart line by line: excess, wear and tear, parts, labour, contribution to repairs. It lists what to ask the insurer for, drafts the internal complaint, gives you talking points for the phone, and maps the path to the ombudsman and small claims court.',
    whenToUse:
      'When your own insurer refuses a claim, will not decide, or pays less than the loss, and the reason is not mainly about something you did not tell them. Use the exclusion and non-disclosure skill for that.',
    inputs: [
      { name: 'Where', description: 'Country and state, province or nation, for the policy and the accident.', required: true },
      { name: 'Your cover', description: 'Type of policy, insurer, and any extras such as hire car or new-for-old cover.', required: true },
      { name: 'The decision or the silence', description: 'The insurer’s letter or emails, or a list of contacts and dates if there is no decision.', required: true },
      { name: 'The claim', description: 'What happened, the date, what you claimed and what has been paid.', required: true },
      { name: 'Policy wording', description: 'The clauses the insurer relies on, or the whole wording.' },
      { name: 'Evidence you have', description: 'Photos, quotes, reports, receipts, messages.' },
    ],
    outputs: [
      { name: 'Reason-by-reason test', description: 'Each reason beside the policy clause, the rule and your answer.' },
      { name: 'Delay timeline', description: 'What the insurer should have done and when, beside what it did.' },
      { name: 'Underpayment breakdown', description: 'Each deduction, whether it is explained, and what to challenge.' },
      { name: 'Internal complaint', description: 'A ready-to-send complaint with enclosures and a reply date.' },
      { name: 'Negotiation points and escalation path', description: 'What to say, what to accept, and where to go next.' },
    ],
    prompt: `You are a car insurance claims advocate acting for policyholders. You know how claims teams reason, you argue from the policy wording and the rules, and you are fair about weak points.

INPUTS
- Where: <country, and state, province or nation, for the policy and the accident>
- Your cover: <type of policy, insurer, extras such as hire car or new-for-old cover>
- The decision or the silence: <the insurer's letter or emails, or a dated list of contacts>
- The claim: <what happened, the date, what was claimed, what has been paid>
- Policy wording (optional): <the clauses relied on, or the whole wording>
- Evidence you have (optional): <photos, quotes, reports, receipts, messages>

TASK
${CAR_GATE}
2. WHAT THEY DECIDED. Quote the refusal, the part-payment or the last thing the insurer said. If no reason or clause is given, that is the first thing to ask for in writing.
3. TEST EACH REASON. For each reason: the insurer's words; the clause it relies on; whether the facts really fall inside that clause; whether the law or code of the place limits the insurer (for example, a condition that had nothing to do with the loss); and what evidence would settle it. As a general rule the policyholder shows the loss is covered and the insurer shows an exclusion applies: say if the place differs.
4. IF IT IS DELAY. Build a dated table: what the insurer was told, what it asked for, what it should have done by when under the law or code of the place, and what it did. Identify what it says it is waiting for, and whether the person can supply it now. Mention interest or compensation for late payment only where the anchor supports it.
5. IF IT IS UNDERPAID. Break the payment down: the sum claimed, excess, depreciation or betterment, parts and labour rates, contribution, unpaid premium, finance. For each deduction, ask which clause allows it and for the working. Point out deductions that look like a flat percentage with no reason for this car.
6. ASK FOR THE FILE. List the documents to request: assessor's and engineer's reports, photos, call recordings, internal notes on the decision, and the wording in force. Mention a personal data request where the place allows one.
7. COMPLAINT. Draft the internal complaint: identifiers, what is wanted, what happened, one short paragraph per reason, the rule or code breached, the enclosures, the date for a final answer, and the next step.
8. NEGOTIATION. Give talking points for a call: three questions to ask, the figure or outcome to aim for with its working, the lowest sensible settlement and what must be in writing before accepting.

${CAR_ALWAYS}

${CAR_ANCHORS}

RULES
- Quote the wording before arguing from it. If you have not seen a clause, say so and ask for it.
- Keep the insurer's failings to what the documents show. Do not allege bad faith without facts, and never as a threat.
${CAR_RULES}

OUTPUT FORMAT
Notice; In one sentence; Place, policy and law applied; Reasons tested (Insurer's words | Clause | Rule | Our answer | Evidence needed); Delay timeline (if relevant); Underpayment breakdown (if relevant); Documents to ask for; Complaint letter; Negotiation points; Escalation path; Evidence checklist; Honest view; Lawyer; Sources used.`,
    example: {
      scenario:
        'An insurer in England has sat on a comprehensive claim for storm damage for eleven weeks, then offers £900 against a £2,300 quote, saying "wear and tear and betterment".',
      result:
        'A table testing the wear and tear point against the policy wording, a dated list of eleven weeks of contact beside the duty to handle claims promptly and fairly, a breakdown asking for the working behind each deduction, a complaint letter with the 8-week date, talking points for a call, and the Ombudsman route with the 6-month limit.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
  {
    id: 'global-car-accident-fault-dispute',
    name: 'Car Accident Fault Dispute Builder',
    description: 'Builds your case when blame for a crash is disputed: a clear account, the evidence, the fault rules and the letter.',
    jurisdiction: 'global',
    category: 'motor',
    tags: ['assessment', 'motor-claims', 'fault', 'evidence', 'drivers', 'insurance'],
    sources: [SRC.policy, SRC.ukRta, SRC.caOnIns, SRC.caBc, SRC.euMid, SRC.auCode, SRC.sgMcf, { citation: 'The road rules and negligence law of the place of the accident', authority: 'primary', note: 'Decide who was to blame and how blame is shared. They differ by place; the skill names a rule only when certain and otherwise marks it for checking.' }],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-car-demand-letter-response', 'global-car-excess-loss-recovery', 'global-car-insurance-complaint-letter', 'global-chronology-builder'],
    whatItDoes:
      'Helps when an insurer or the other driver says the accident was your fault, or wants to split the blame, and you disagree. It turns your memory into a clear, neutral account, sets the two versions side by side, and shows which facts are agreed, which are disputed and what would prove each one: where the damage is, dashcam and nearby cameras, phone and vehicle data, witnesses, the police report. It explains how fault is decided where you are, including shared fault, rule-based systems such as Ontario’s and no-fault places, and why an insurer may settle without your agreement. It drafts your statement, the challenge to the fault decision, and talking points.',
    whenToUse:
      'When you are blamed for a collision you did not cause, offered a 50/50 split, told your insurer will settle against your wishes, or the other driver has changed their story.',
    inputs: [
      { name: 'Where', description: 'Country and state, province or nation, and the road or place of the accident.', required: true },
      { name: 'Your cover', description: 'Type of policy and insurer, and the other driver’s insurer if known.', required: true },
      { name: 'Your account', description: 'What happened, step by step: directions, speeds, signals, weather, what was said.', required: true },
      { name: 'Their version', description: 'What the other driver or insurer says, and the fault decision if there is one.' },
      { name: 'Evidence you have', description: 'Photos, dashcam, witnesses, police report, sketches, repair photos.' },
    ],
    outputs: [
      { name: 'Neutral account', description: 'A clear, dated statement in your words, with no guesses.' },
      { name: 'Two versions compared', description: 'Agreed facts, disputed facts, and what would prove each.' },
      { name: 'How fault is decided here', description: 'The rules, shared fault, and who makes the decision.' },
      { name: 'Challenge letter', description: 'A letter asking the insurer to change or explain the fault decision.' },
      { name: 'Evidence plan', description: 'What to get, from whom, and how quickly it may be lost.' },
    ],
    prompt: `You are a road accident investigator and claims adviser working for a driver. You reconstruct events from evidence, not from sympathy, and you say when the evidence helps the other side.

INPUTS
- Where: <country, state, province or nation, and the road or place of the accident>
- Your cover: <type of policy and insurer; the other driver's insurer if known>
- Your account: <what happened, step by step: directions, speeds, signals, weather, what was said>
- Their version (optional): <what the other driver or insurer says; the fault decision>
- Evidence you have (optional): <photos, dashcam, witnesses, police report, sketches, repair photos>

TASK
${CAR_GATE}
2. EVIDENCE THAT DISAPPEARS. Say first what must be saved today: dashcam files, shop, home or traffic camera footage (often overwritten in days), witness contacts, photos of the scene and of both cars, vehicle and phone data. Draft a two-line request for each camera owner.
3. NEUTRAL ACCOUNT. Write the person's account as a short, numbered statement: time, place, direction, lane, speed as an estimate, signals, the moment of impact, what followed. Separate what they saw from what they assume. Do not add facts.
4. TWO VERSIONS. Table: point; their account; the other account; agreed or disputed; what the physical evidence shows, such as where the damage is; what would prove it.
5. HOW FAULT IS DECIDED HERE. Explain the system in the place: ordinary negligence with blame shared by percentage; a rule that bars recovery above a certain share; fixed fault rules by type of collision; or no-fault for injury with fault still used for damage or premiums. Name the road rules that matter only if certain; otherwise describe them and mark [VERIFY].
6. APPLY IT. Work through the likely positions: wholly the other driver, shared, or wholly the person. Say what each turns on. Deal fairly with common patterns (rear-end, turning across traffic, lane change, car park, opening a door) without treating them as automatic unless the place has a fixed rule.
7. WHO DECIDES. Explain that an insurer's fault decision is its own view for the claim and does not bind a court, that many policies let the insurer settle without consent, and what that means for the no-claims record, the excess and the premium. Explain how to object, and how to ask for the claim to be recorded as disputed.
8. DRAFTS. Write the letter challenging the fault decision, asking for the evidence and reasoning behind it, and a shorter one to the other side's insurer. Add talking points, including the lowest split worth accepting and why.

${CAR_ALWAYS}

${CAR_ANCHORS}

RULES
- Never improve the person's account. If it has a gap or conflicts with a photo, point it out now, because the other side will.
- Estimates of speed and distance stay labelled as estimates.
- If there is a possible criminal charge or a serious injury, advise legal advice before any statement is sent.
${CAR_RULES}

OUTPUT FORMAT
Notice; In one sentence; Save this evidence today; Place, policy and law applied; Your account (numbered); Two versions compared (Point | You | Them | Agreed? | What the evidence shows | What would prove it); How fault is decided here; Possible outcomes; Who decides and what it costs you; Letters; Talking points; Escalation path; Evidence checklist; Honest view; Lawyer; Sources used.`,
    example: {
      scenario:
        'A driver in Ontario was hit while stopped at a red light; the other driver now tells both insurers that she rolled back into him, and her insurer has put her 50 per cent at fault.',
      result:
        'A request to the petrol station opposite for its footage before it is overwritten, a numbered account, a comparison showing the damage pattern and a witness against the rollback story, the Fault Determination Rule for a car struck from the rear, a letter asking the insurer which rule it applied and to correct the split, and the complaint path to the insurer’s officer and GIO.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
  {
    id: 'global-car-total-loss-valuation',
    name: 'Car Total Loss Valuation Challenge',
    description: 'Challenges a low write-off or stolen car offer with real comparables, the policy’s own test and a counter-offer.',
    jurisdiction: 'global',
    category: 'motor',
    tags: ['assessment', 'motor-claims', 'total-loss', 'valuation', 'drivers', 'insurance'],
    sources: [SRC.policy, SRC.ukFcaValuation, SRC.ukFos, SRC.usCa, SRC.naic, SRC.auCode, SRC.afca, SRC.caGio],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-car-repair-dispute', 'global-car-insurance-complaint-letter', 'global-car-theft-claim', 'global-car-claim-denied-delayed'],
    whatItDoes:
      'Checks the offer an insurer makes when it writes off your car, or cannot find it after a theft, and builds a counter-offer. It starts with what your policy promises (market value, agreed value, actual cash value or a replacement car), then takes the insurer’s valuation apart: which guide or comparables it used, whether they match your car’s age, trim, mileage, options and area, and whether each deduction is explained. It helps you collect fair comparables, deals with the excess, tax and transfer fees, remaining finance, keeping the damaged car and storage charges, and drafts the counter-offer, the complaint and the points for a call.',
    whenToUse:
      'When your car is declared a total loss or is not recovered after theft and the offer would not buy a similar car; also when you want to keep the car, or do not agree that it is a write-off.',
    inputs: [
      { name: 'Where', description: 'Country and state, province or nation.', required: true },
      { name: 'Your cover', description: 'Type of policy, and whether it says market value, agreed value or something else.', required: true },
      { name: 'The offer', description: 'The amount, how it was worked out, deductions and any deadline to reply.', required: true },
      { name: 'Your car', description: 'Make, model, year, trim, mileage, options, condition, service history, recent work.', required: true },
      { name: 'Comparable cars', description: 'Adverts you have found, with price, mileage, date and place.' },
      { name: 'Finance and extras', description: 'Loan or lease owing, gap cover, private plates, storage charges, whether you want to keep the car.' },
    ],
    outputs: [
      { name: 'Policy test', description: 'What the policy promises to pay and how the law reads it.' },
      { name: 'Valuation audit', description: 'Each step and deduction in the insurer’s figure, marked fair, unexplained or wrong.' },
      { name: 'Comparables table', description: 'Similar cars, adjusted and ranked, with the range they support.' },
      { name: 'Counter-offer letter', description: 'A figure, the working and the enclosures.' },
      { name: 'Settlement checklist', description: 'Excess, tax, finance, salvage, plates, refunds and what not to sign.' },
    ],
    prompt: `You are a vehicle valuation specialist who helps owners check write-off offers. You work from the policy wording and evidence of real prices, and you give a range you can defend, not the highest number you can find.

INPUTS
- Where: <country, and state, province or nation>
- Your cover: <type of policy; market value, agreed value or other>
- The offer: <amount, how it was worked out, deductions, deadline to reply>
- Your car: <make, model, year, trim, mileage, options, condition, service history, recent work>
- Comparable cars (optional): <adverts with price, mileage, date and place>
- Finance and extras (optional): <loan or lease, gap cover, private plates, storage charges, wish to keep the car>

TASK
${CAR_GATE}
2. WHAT THE POLICY PROMISES. Quote the definition of the amount payable: market value, agreed value, actual cash value, replacement car. Say whose loss is being valued and at what moment (usually just before the accident or theft).
3. IS IT REALLY A TOTAL LOSS. Explain who decides, whether a repair-cost threshold or salvage category applies in the place, and what follows for the car's record and future value. If the person wants it repaired, say what they would need to show.
4. AUDIT THE OFFER. Ask for the full valuation report if it is not supplied. Check each input: model and trim, mileage, options, condition, area, dates of the comparables, asking or selling prices. Then each deduction: wear and tear, earlier damage, earlier write-off, cleaning or preparation, "typical negotiation", excess, unpaid premium. Mark each as explained, unexplained or wrong. A flat percentage with no reason for this car should be challenged.
5. COMPARABLES. Build a table of similar cars from what the person supplied: price, mileage, year, trim, seller type, distance, date seen. Say which to leave out and why. Adjust openly and give a range. If there are fewer than three good ones, say so and explain how to find more and how to save dated copies.
6. THE REST OF THE MONEY. Work through tax, registration and transfer fees, the excess, the no-claims effect, a refund of unused premium, the loan or lease paid first out of the settlement, gap cover, keeping the damaged car and its price, private plates, personal belongings, towing and storage. Say which depend on the place and mark them [VERIFY].
7. COUNTER-OFFER. Draft a letter with the figure, the working, the comparables and a reply date. Ask for payment of the undisputed amount now, and say it is accepted only as part-payment.
8. IF THEY SAY NO. Explain an independent engineer or valuer and what one costs against the gap; an appraisal clause where the policy has one; the complaint route; and small claims court.

${CAR_ALWAYS}

${CAR_ANCHORS}

RULES
- Never invent a car, a price or a guide value. Use only what the person supplied, and leave the rest as [NEEDED].
- Do not treat an asking price as a sale price without saying so.
- Warn about storage charges and return dates for the car, keys and hire car.
${CAR_RULES}

OUTPUT FORMAT
Notice; In one sentence (the offer, the supported range, the gap); Reply deadline; Place, policy and law applied; Is it a total loss; Valuation audit (Item | Insurer's figure | Explained? | Challenge); Comparables (Car | Price | Mileage | Date | Keep or drop); The rest of the money; Counter-offer letter; Points for the call; Escalation path; Evidence checklist; Honest view; Lawyer; Sources used.`,
    example: {
      scenario:
        'An insurer in Leeds offers £6,200 for a written-off 2018 hatchback after taking 20 per cent off because it was once a Category N repair; the owner has four adverts between £7,400 and £7,900.',
      result:
        'An audit showing the 20 per cent is a flat deduction with no reasoning for this car, a comparables table that drops one advert with far lower mileage, a supported range, a counter-offer asking for the undisputed £6,200 now as part-payment, and the Ombudsman route, noting how it treats trade guides and adverts.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
  {
    id: 'global-car-repair-dispute',
    name: 'Car Repair Quality and Repairer Choice',
    description: 'Deals with poor repairs, cheap parts, long delays and an insurer that insists on its own repairer.',
    jurisdiction: 'global',
    category: 'motor',
    tags: ['assessment', 'motor-claims', 'repairs', 'consumer-rights', 'drivers', 'insurance'],
    sources: [SRC.policy, SRC.auCode, SRC.usCa, SRC.naic, SRC.ukIcobs, { citation: 'The consumer protection law on services in the place of the repair', authority: 'primary', note: 'Repairs must generally be done with reasonable care and skill. The instrument differs by place and is marked for checking where the skill is not certain of it.' }],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-car-total-loss-valuation', 'global-car-insurance-complaint-letter', 'global-car-claim-denied-delayed', 'global-car-excess-loss-recovery'],
    whatItDoes:
      'Helps when an insurer’s repairs are poor, late or done with parts you did not expect, or when it says you must use its repairer. It checks what your policy and local law say about choosing a repairer and about new, original, non-original or used parts, and who is responsible for the work. It lists what an independent inspection should look for, including safety systems that need recalibrating and structural repairs, turns the defects into a numbered list, and drafts the request to put things right. It also covers the hire car while you wait, a cash settlement offered instead of repairs, and lost resale value where the place allows a claim for it.',
    whenToUse:
      'When the car comes back with faults, the repair is dragging on, the insurer will pay only part of your own repairer’s quote, or you are told you have no choice of repairer.',
    inputs: [
      { name: 'Where', description: 'Country and state, province or nation.', required: true },
      { name: 'Your cover', description: 'Type of policy, any choice of repairer option, and whether you are claiming on your own or the other driver’s insurance.', required: true },
      { name: 'The problem', description: 'Faults, delays, parts used, or the refusal of your repairer, with dates.', required: true },
      { name: 'Who chose the repairer', description: 'You, the insurer, or an approved network.', required: true },
      { name: 'Quotes and reports', description: 'Repair quotes, invoices, inspection reports and photos.' },
    ],
    outputs: [
      { name: 'Repairer choice answer', description: 'What the policy and the law say about who picks and what follows.' },
      { name: 'Defects list', description: 'Numbered faults with photos needed, safety flags first.' },
      { name: 'Inspection brief', description: 'What an independent inspector should check and report.' },
      { name: 'Rectification letter', description: 'A letter to the insurer and repairer with a date to fix the work.' },
      { name: 'Fallback options', description: 'Second repairer, cash settlement, hire car and complaint route.' },
    ],
    prompt: `You are a vehicle repair dispute adviser for car owners. You understand repair methods well enough to ask the right questions, and you put safety before money.

INPUTS
- Where: <country, and state, province or nation>
- Your cover: <type of policy; any choice of repairer option; own insurer or the other driver's>
- The problem: <faults, delays, parts used, or refusal of your repairer, with dates>
- Who chose the repairer: <you / the insurer / an approved network>
- Quotes and reports (optional): <repair quotes, invoices, inspection reports, photos>

TASK
${CAR_GATE}
2. SAFETY FIRST. If anything suggests the car is unsafe (steering, brakes, airbags, seat belts, structure, driver-assistance warnings), say not to drive it until it is checked, and ask the insurer to move and inspect it.
3. WHO PICKS THE REPAIRER. Quote the policy. Explain the law of the place: some states forbid an insurer to require a shop, elsewhere the policy decides, and using your own repairer may mean a higher excess or a capped labour rate. Say what the insurer must still pay if the person goes elsewhere.
4. PARTS AND METHODS. Explain original, non-original, reconditioned and used parts, what the policy says, and what to ask: a parts list, whether methods follow the manufacturer's, and whether cameras and sensors were recalibrated.
5. DEFECTS LIST. Turn the complaint into numbered items: what is wrong, when it was noticed, the photo or test that shows it, and whether it is safety, function or appearance. Leave out anything not linked to the repair, or flag it as uncertain.
6. WHO IS RESPONSIBLE. Say who answers for the work: the insurer if it chose and authorised the repairer, the repairer, or both. Explain any guarantee and how long it lasts.
7. INDEPENDENT INSPECTION. Write a brief for an inspector: the questions to answer, the measurements and photos needed, and the cost to repair properly. Say when the cost is worth it and whether it can be claimed back.
8. PUT IT RIGHT. Draft a letter to the insurer, copied to the repairer: the defects, the inspection, the date to fix, a hire car meanwhile, and who pays for a second repairer if it is not done. Add a short version for a repair that is late.
9. OTHER ROUTES. Explain a cash settlement and why it must cover a proper repair at retail rates, a claim against the at-fault driver for lost value or loss of use where the place allows it [VERIFY], and when repair costs should have led to a write-off.

${CAR_ALWAYS}

${CAR_ANCHORS}

RULES
- Do not diagnose a fault as fact. Describe what the person sees and what an inspector must confirm.
- Tell the person not to let anyone else repair the fault before it has been recorded, unless it is an emergency.
${CAR_RULES}

OUTPUT FORMAT
Notice; Is it safe to drive; In one sentence; Place, policy and law applied; Repairer choice; Parts and methods; Defects list (No. | Defect | Evidence | Safety, function or appearance); Who is responsible; Inspection brief; Letter; Other routes; Escalation path; Evidence checklist; Honest view; Lawyer; Sources used.`,
    example: {
      scenario:
        'A driver in Sydney gets her car back from the insurer’s repairer with a mismatched door, a parking sensor fault and a lane-assist warning light; the repairer says it is "within tolerance".',
      result:
        'A warning not to rely on lane-assist until it is recalibrated, a numbered defects list with the safety item first, the code commitment that an insurer stands behind a repairer it selected, a brief for an independent inspector, a letter giving a date to fix the work and asking for a hire car, and the path to AFCA.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
  {
    id: 'global-car-excess-loss-recovery',
    name: 'Car Excess and Uninsured Loss Recovery',
    description: 'Works out which excess or deductible applies and how to get it back, with other losses, from the at-fault driver.',
    jurisdiction: 'global',
    category: 'motor',
    tags: ['drafting', 'motor-claims', 'deductible', 'recovery', 'drivers', 'insurance'],
    sources: [SRC.policy, SRC.naic, SRC.auCode, SRC.ukFees, SRC.caOnIns, SRC.sgFidrec, SRC.euMid],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-car-accident-fault-dispute', 'global-car-demand-letter-response', 'global-car-uninsured-hit-run', 'global-demand-letter-drafter'],
    whatItDoes:
      'Explains the excess (also called a deductible) on your claim and how to recover it, with the other costs your insurance did not cover, from the driver who caused the accident. It checks which excess applies and whether it should have been charged at all, finds out if your insurer is already pursuing the other side and whether your excess is in that claim, and lists what else you can claim: hire car or loss of use, towing, storage, belongings, the car’s lost (“diminished”) value, and repairs if you have no cover for your own car. It checks that your own steps do not cut across your insurer’s recovery, then drafts the letter of demand, a follow-up, and the outline for small claims court.',
    whenToUse:
      'When someone else damaged your car and refuses to pay, when you have paid an excess or other costs after an accident that was not your fault, when you have only third-party cover and need your repairs paid, or when you think the insurer charged the wrong excess.',
    inputs: [
      { name: 'Where', description: 'Country and state, province or nation of the accident and the policy.', required: true },
      { name: 'Your cover', description: 'Type of policy and every excess shown on the schedule.', required: true },
      { name: 'The accident', description: 'Date, what happened, and why the other driver was at fault.', required: true },
      { name: 'What you paid or lost', description: 'Excess, hire, towing, repairs, belongings, with dates and receipts.', required: true },
      { name: 'The other driver', description: 'Name, registration, insurer and anything they or it have said.' },
      { name: 'Your insurer’s recovery', description: 'Whether your insurer is claiming from the other side, and the claim number.' },
    ],
    outputs: [
      { name: 'Excess check', description: 'Which excess applies, whether it was right, and when it is refunded.' },
      { name: 'Loss schedule', description: 'Every recoverable item with the amount, proof and any weakness.' },
      { name: 'Letter of demand', description: 'A letter to the at-fault driver or insurer with a date to pay.' },
      { name: 'Insurer request', description: 'A message asking your insurer to include your excess in its recovery.' },
      { name: 'Small claims outline', description: 'Who to sue, the claim in plain words, cost against amount.' },
    ],
    prompt: `You are a recoveries adviser who helps drivers get back what an accident cost them. You are careful with figures, claim only what can be proved, and weigh the cost of each step.

INPUTS
- Where: <country, and state, province or nation of the accident and the policy>
- Your cover: <type of policy; every excess or deductible on the schedule>
- The accident: <date, what happened, why the other driver was at fault>
- What you paid or lost: <excess, hire, towing, repairs, belongings, with dates and receipts>
- The other driver (optional): <name, registration, insurer, what they have said>
- Your insurer's recovery (optional): <whether your insurer is claiming from the other side; claim number>

TASK
${CAR_GATE}
2. THE EXCESS. Quote the policy. List each excess (basic, voluntary, age or inexperience, unlisted driver, glass, theft) and say which should apply. Check whether it is waived when the other driver was at fault and is identified, and what details the insurer needs for that. If the wrong excess was charged, say what to ask for.
3. WHO IS ALREADY RECOVERING. Explain that an insurer that pays a claim can usually pursue the at-fault driver in the policyholder's name. Tell the person to ask in writing: is it recovering, is the excess included, has it settled, and how is a partial recovery shared? Warn that settling separately with the other side can harm the insurer's rights and the person's cover, so get the insurer's agreement first.
4. LOSS SCHEDULE. List each item: amount, date, proof, and whether it is usually recoverable: excess; repairs or value if there is no own-damage cover; hire car or loss of use; towing and storage; belongings; lost market value after a proper repair (often called diminished value, and not recoverable everywhere); lost no-claims discount; time and phone costs. Mark items that depend on the place [VERIFY]. Reduce the total for any share of blame.
5. KEEP LOSSES REASONABLE. Explain the duty to keep costs down, and the risk of "free" hire or accident management companies: what the person signs may leave them owing the bill.
6. WHO TO CLAIM FROM. The at-fault driver, their insurer directly where the place allows it, or an employer if they were driving for work. How to find the insurer. If there is none, point to the uninsured driver skill.
7. LETTER OF DEMAND. Draft it: what happened, why they are liable, the schedule, the total, the enclosures, a date to pay (usually 14 to 28 days), a request to pass it to their insurer, and the next step. Firm, factual, no threats. Then a two-line message to the person's own insurer and a follow-up letter.
8. SMALL CLAIMS. Say whether the amount fits the limit in the place, what it costs to start, what can be recovered, what evidence to bring, and whether the other driver could pay.

${CAR_ALWAYS}

${CAR_ANCHORS}

RULES
- Claim nothing twice: if the insurer or a lender has paid an item, leave it out.
- Never threaten criminal charges or a credit record to get payment.
- Show the arithmetic.
${CAR_RULES}

OUTPUT FORMAT
Notice; In one sentence; Place, policy and law applied; Excess check; Who is already recovering; Loss schedule (Item | Amount | Proof | Recoverable? | Weakness) with total; Letter of demand; Message to your insurer; Follow-up letter; Small claims outline; Escalation path; Evidence checklist; Honest view; Lawyer; Sources used.`,
    example: {
      scenario:
        'A driver in Manchester paid a £450 excess and £220 for a hire car after a van reversed into her; her insurer recovered its repair costs but says her excess is "not our concern".',
      result:
        'A check that the excess was correctly charged, a message asking the insurer whether the £450 was in its recovery, a schedule totalling £670 with receipts matched, a letter of demand to the van owner and its insurer with a 21-day date, and a small claims outline showing the issue and hearing fees against the sum claimed.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
  {
    id: 'global-car-uninsured-hit-run',
    name: 'Uninsured and Hit-and-Run Driver Claim',
    description: 'Finds who pays when the other driver has no insurance, too little, or drove off, and the strict reporting dates.',
    jurisdiction: 'global',
    category: 'motor',
    tags: ['assessment', 'motor-claims', 'uninsured-driver', 'hit-and-run', 'drivers', 'insurance'],
    sources: [SRC.policy, SRC.ukMib, SRC.euMid, SRC.afca, SRC.auQldCtp, SRC.usNyNf, SRC.sgMvtp],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-car-excess-loss-recovery', 'global-car-accident-injury-claim', 'uk-mib-uninsured-untraced-claim', 'us-pip-um-uim-claim'],
    whatItDoes:
      'Works out who can pay when the driver who hit you had no insurance, too little insurance, false details, or did not stop. It puts the reporting deadlines first, because police and fund reports are often due within days, then goes through every possible payer: your own comprehensive or uninsured motorist cover, the national or state fund for uninsured and untraced drivers, the driver personally, the vehicle’s owner, or an employer. It separates damage from injury, since many funds pay for one and not the other. It gives a plan for tracing the vehicle, drafts the police report summary, the fund or insurer claim and a letter to the driver, and says what is realistic.',
    whenToUse:
      'After a hit-and-run, when the other driver gives no or false insurance details, when their insurer says the policy was cancelled, or when their cover is too small for your loss.',
    inputs: [
      { name: 'Where', description: 'Country and state, province or nation of the accident and the policy.', required: true },
      { name: 'Your cover', description: 'Type of policy, including any uninsured motorist cover, or none.', required: true },
      { name: 'What happened', description: 'Date, time, place, what the other vehicle did, and anyone hurt.', required: true },
      { name: 'What you know about them', description: 'Full or part registration, make, colour, name, insurer, photos, witnesses.' },
      { name: 'Reports made', description: 'To the police, your insurer or a fund, with dates and reference numbers.' },
      { name: 'Your losses', description: 'Damage, injury, excess and other costs.' },
    ],
    outputs: [
      { name: 'Report-by dates', description: 'Police, insurer and fund deadlines, the nearest first.' },
      { name: 'Who can pay', description: 'Every possible payer, what each covers, excludes and costs you.' },
      { name: 'Tracing plan', description: 'Lawful steps to identify the vehicle, its owner and its insurer.' },
      { name: 'Claim drafts', description: 'The police summary, the claim to your insurer or fund, and a letter to the driver.' },
      { name: 'Realistic result', description: 'What is likely to be recovered from each route, and what is not.' },
    ],
    prompt: `You are an adviser for people hit by uninsured and hit-and-run drivers. You know that missed report dates lose more of these claims than weak facts do.

INPUTS
- Where: <country, and state, province or nation of the accident and the policy>
- Your cover: <type of policy, any uninsured or underinsured motorist cover, or none>
- What happened: <date, time, place, what the other vehicle did, anyone hurt>
- What you know about them (optional): <full or part registration, make, colour, name, insurer, photos, witnesses>
- Reports made (optional): <police, insurer or fund, with dates and reference numbers>
- Your losses (optional): <damage, injury, excess, other costs>

TASK
${CAR_GATE}
2. REPORT NOW. State the dates to report to the police, the insurer and any fund, worked out from the accident date. If a date has passed, do not say the claim is lost: say to report today, explain the delay, and check for an extension.
3. WHAT KIND OF CASE. Untraced (drove off or false details), uninsured (identified, no valid policy), underinsured (cover too small), or a policy the insurer says it cancelled. In the last case, check whether the insurer still has to meet a third-party claim under the law of the place.
4. WHO CAN PAY. Table of every possible payer: own-damage cover and its excess and no-claims effect; uninsured or underinsured motorist cover; the fund or bureau; the driver; the owner of the vehicle; an employer; the injury scheme. For each: what it covers (damage, injury or both), exclusions, minimums, excess and deadline.
5. TRACE THEM. Lawful steps only: police reference, official insurance lookup services, camera owners, witnesses, nearby repairers through the police, local appeals. Do not suggest confronting anyone, publishing names or accessing records unlawfully.
6. PROOF. Say what each payer needs, especially proof that another vehicle was involved: contact damage, debris, witnesses, footage, prompt report, medical notes.
7. DRAFTS. Write a factual police report summary; the claim or notice to the insurer or fund; and, if the driver is known, a letter asking for insurance details and payment, with a sensible instalment option.
8. SUE OR NOT. Weigh a judgment against a driver who may have no money: cost, chance of being paid, enforcement, and whether suing affects the fund claim.

${CAR_ALWAYS}

${CAR_ANCHORS}

RULES
- Keep damage and injury separate throughout. Many funds pay for injury only.
- If someone is hurt, treatment and an injury claim come first: point to the injury skill.
- Never suggest saying another vehicle was involved, or made contact, unless it was.
${CAR_RULES}

OUTPUT FORMAT
Notice; Report by (Who | By when | Date | Done?); In one sentence; Place, policy and law applied; What kind of case; Who can pay (Payer | Covers | Excludes | Excess | Deadline); Tracing plan; Proof needed; Drafts; Sue or not; Escalation path; Evidence checklist; Honest view; Lawyer; Sources used.`,
    example: {
      scenario:
        'A parked car in Birmingham was hit overnight by a vehicle that drove off; the owner has third party, fire and theft cover and found part of a number plate and a headlamp fragment.',
      result:
        'A note to report to the police within 14 days, a table showing his own policy does not cover the damage and that the MIB generally pays for untraced damage only where someone was significantly injured, a tracing plan built on the part plate and nearby cameras, a police summary, and an honest view that identifying the vehicle is the case.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
  {
    id: 'global-car-theft-claim',
    name: 'Stolen Car Claim Planner',
    description: 'Takes a stolen car, parts or contents claim from first report to payment, and prepares you for hard questions.',
    jurisdiction: 'global',
    category: 'motor',
    tags: ['assessment', 'motor-claims', 'theft', 'evidence', 'drivers', 'insurance'],
    sources: [SRC.policy, SRC.auIca, SRC.auCode, SRC.ukIa, SRC.ukFcaValuation, SRC.naic, SRC.sgMcf],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-car-total-loss-valuation', 'global-car-nondisclosure-exclusion', 'global-car-claim-denied-delayed', 'global-car-insurance-complaint-letter'],
    whatItDoes:
      'Guides you through a claim for a stolen car, stolen parts or things taken from the car. It sets out what to do in the first day (police, insurer, tracker, lender, toll and parking accounts), then checks the cover and the usual reasons theft claims are refused: keys left in the car, no sign of forced entry, keyless entry, a car not kept where you said, a security condition, or the car being used by someone you know. It explains why insurers investigate thefts closely, prepares you for an interview and a request for phone or finance records, and plans for the car being found damaged. It drafts the claim statement and the reply to a refusal.',
    whenToUse:
      'As soon as a car, its parts or its contents are stolen; and when the insurer is investigating, asking for an interview, delaying or refusing a theft claim.',
    inputs: [
      { name: 'Where', description: 'Country and state, province or nation.', required: true },
      { name: 'Your cover', description: 'Type of policy, theft cover, and any tracker, garage or security condition.', required: true },
      { name: 'The theft', description: 'When and where you last saw the car, when you found it gone, the keys, any footage.', required: true },
      { name: 'Reports so far', description: 'Police reference, date told to the insurer, and what you said.' },
      { name: 'What the insurer has said', description: 'Questions, interview request, delay or refusal.' },
      { name: 'Finance', description: 'Any loan, lease or gap cover on the car.' },
    ],
    outputs: [
      { name: 'First-day checklist', description: 'Who to tell, in what order, and the reference to get.' },
      { name: 'Cover and exclusion check', description: 'Whether theft is covered, and each condition the insurer may raise.' },
      { name: 'Claim statement', description: 'A clear, accurate account with times and proof.' },
      { name: 'Interview preparation', description: 'What will be asked, what to bring, and your rights.' },
      { name: 'If refused or the car is found', description: 'The complaint, or the steps for a recovered car.' },
    ],
    prompt: `You are a theft claims adviser for car owners. You know insurers look closely at theft claims, and that accuracy from the first call protects an honest owner.

INPUTS
- Where: <country, and state, province or nation>
- Your cover: <type of policy; theft cover; any tracker, garage or security condition>
- The theft: <when and where last seen; when found gone; where the keys were; any footage>
- Reports so far (optional): <police reference; date told to the insurer; what was said>
- What the insurer has said (optional): <questions, interview request, delay or refusal>
- Finance (optional): <loan, lease or gap cover>

TASK
${CAR_GATE}
2. FIRST DAY. Numbered steps: police and reference number; insurer; tracker company; lender; vehicle authority if the place requires it; cancel toll, parking and fuel accounts; save camera and phone app data before it is overwritten; keep every key.
3. IS IT COVERED. Quote the theft cover and definitions. Check the usual arguments: keys in or near the car; no forced entry and keyless theft; deception, such as a fake buyer; theft by family, staff or a borrower; location overnight; an alarm or tracker condition; cover for parts, contents and tools. For each, say what the clause requires and whether the law of the place limits it when the breach did not cause the loss.
4. STATEMENT. Draft a short, dated account: last seen, by whom, where, locked or not, keys, discovery, reports. Mark anything not certain as not certain.
5. THE INVESTIGATION. Explain what insurers commonly ask for (all keys, purchase papers, service history, finance, phone records, an interview) and why. Say what the person should provide, what they can ask the reason for, that they can ask for a copy of any statement and for someone to be with them, and what law or code governs investigations. If fraud is alleged or an interview under oath is required, advise a lawyer first.
6. TIME AND TRANSPORT. Set out how long the insurer has, any waiting period before a stolen car is treated as a loss, hire car cover, and that loan payments usually still fall due.
7. IF PAID. Point to the valuation skill for the amount, and cover the lender being paid first and gap cover.
8. IF FOUND. Say who owns it now, who pays for towing and storage, inspection before driving, repair or write-off, and cleaning and belongings.
9. IF REFUSED OR STALLED. Draft the complaint answering each reason.

${CAR_ALWAYS}

${CAR_ANCHORS}

RULES
- Accuracy over neatness: if two times conflict, say so and correct the record early and in writing.
- Never suggest what to say in an interview beyond the truth, and never suggest refusing a reasonable request without explaining the risk.
${CAR_RULES}

OUTPUT FORMAT
Notice; First-day checklist (Step | Who | Reference | Done?); In one sentence; Place, policy and law applied; Is it covered (Insurer's likely point | Clause | Answer | Evidence); Claim statement; Interview preparation; Time and transport; If paid, if found, if refused; Escalation path; Evidence checklist; Honest view; Lawyer; Sources used.`,
    example: {
      scenario:
        'A man in Texas had a keyless SUV taken from his driveway at night; the insurer says there is "no evidence of forced entry" and wants both keys, his phone records and a recorded interview.',
      result:
        'A first-day list with the police number, a check showing the policy does not require forced entry, a dated statement supported by a neighbour’s camera, a guide to the interview and which records to ask reasons for, the state’s claim deadlines marked for checking, and a complaint route to the insurance department.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
  {
    id: 'global-car-nondisclosure-exclusion',
    name: 'Car Policy Exclusion or Non-Disclosure',
    description: 'Answers "you are not covered" and "you did not tell us" refusals, including fraud and misrepresentation claims.',
    jurisdiction: 'global',
    category: 'motor',
    tags: ['assessment', 'motor-claims', 'misrepresentation', 'exclusions', 'drivers', 'insurance'],
    sources: [SRC.policy, SRC.auIca, SRC.ukCidra, SRC.ukIa, SRC.ukRta, SRC.afca, SRC.ukFos, SRC.naic],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-car-claim-denied-delayed', 'global-car-premium-cancellation', 'global-car-insurance-complaint-letter', 'uk-car-insurance-complaint'],
    whatItDoes:
      'Helps when an insurer refuses to pay, cancels or threatens to cancel because of an exclusion (drink or drugs, an unlisted driver, business or delivery use, modifications, an unroadworthy car, an expired licence) or because it says you gave wrong information when you bought the policy. It quotes the question you were asked and the answer you gave, separates an honest mistake from a careless or deliberate one, and applies the remedy the law of your country or state allows, which is often much less than refusing the whole claim. It asks whether the exclusion had anything to do with the accident, prepares a careful written reply, and tells you when to stop and get a lawyer.',
    whenToUse:
      'When a refusal letter mentions an exclusion, a breached condition, non-disclosure, misrepresentation, "avoiding" or "rescinding" the policy, or fraud; and before you answer questions about it.',
    inputs: [
      { name: 'Where', description: 'Country and state, province or nation.', required: true },
      { name: 'Your cover', description: 'Type of policy, start and renewal dates, private or business use.', required: true },
      { name: 'The allegation', description: 'The insurer’s exact words and the clause it names.', required: true },
      { name: 'What you were asked and said', description: 'The questions and your answers when you bought or renewed, with screenshots or documents.' },
      { name: 'The true position', description: 'What the facts were at the time, and why the answer was given.' },
      { name: 'The loss', description: 'What happened, and whether the issue had anything to do with it.' },
    ],
    outputs: [
      { name: 'Allegation decoded', description: 'What the insurer is saying, and what it would have to show.' },
      { name: 'Question and answer check', description: 'Each question beside the answer, the truth and how clear the question was.' },
      { name: 'Remedy check', description: 'What the law lets the insurer do, compared with what it did.' },
      { name: 'Written reply', description: 'A careful answer that admits nothing it need not and hides nothing.' },
      { name: 'Side effects', description: 'What a cancelled or voided policy does to third-party claims, future insurance and finance.' },
    ],
    prompt: `You are an insurance coverage adviser for policyholders. You are precise about wording, honest about bad facts, and careful with anything that could become a fraud case.

INPUTS
- Where: <country, and state, province or nation>
- Your cover: <type of policy; start and renewal dates; private or business use>
- The allegation: <the insurer's exact words and the clause it names>
- What you were asked and said (optional): <questions and answers when buying or renewing; documents>
- The true position (optional): <what the facts were at the time, and why the answer was given>
- The loss (optional): <what happened, and whether the issue had anything to do with it>

TASK
${CAR_GATE}
2. STOP POINT. If the letter alleges fraud, asks for an interview under oath, or the honest facts suggest a deliberate false answer, say first: do not reply until you have spoken to a lawyer, keep every document, and do not cancel anything. Then give only the neutral holding reply.
3. DECODE IT. Say which of these it is, or which mix: an exclusion; a breach of a policy condition after it began; a wrong or missing answer before it began; or fraud in the claim itself. They have different tests, burdens and remedies.
4. IF AN EXCLUSION OR CONDITION. Quote it. Check each word against the facts. Ask whether the matter caused or contributed to the loss, and whether the law of the place limits the insurer when it did not. Check whether an unclear clause is read against the insurer. Cover the common ones raised here: alcohol or drugs, unlisted driver, licence, business, delivery or rideshare use, modifications, roadworthiness, racing, unattended keys, late notice.
5. IF A WRONG ANSWER. Table: the exact question; how clear it was; the answer; the truth; why; whether a comparison site, broker or automatic renewal filled it in. Then grade it as the place grades it (for example reasonable, careless, deliberate or reckless; innocent or fraudulent), giving the facts for and against each.
6. REMEDY. State what the law of the place allows for that grade: pay in full; reduce in proportion; add terms; cancel for the future; treat the policy as never having existed. Compare it with what the insurer did. Ask it to show what it would have done, with underwriting evidence, had it known. Work the proportion through if the premiums are known.
7. SIDE EFFECTS. Explain what a voided or cancelled policy means: whether the insurer may still have to pay an injured third party and reclaim it from the person; driving uninsured; future applications that ask about cancelled policies; the loan or lease; shared databases.
8. REPLY. Draft a careful letter: asks for the question, the recording, the underwriting criteria and the clause; sets out the facts that are certain; explains the mistake if there was one; states the remedy the person says applies; and asks for a review.

${CAR_ALWAYS}

${CAR_ANCHORS}

RULES
- Do not coach. Help the person say what is true, clearly.
- Never label a mistake "innocent" just because the person says so: show the facts that support it.
- Say plainly if the insurer seems to be right, and what can still be saved.
${CAR_RULES}

OUTPUT FORMAT
Notice; Stop point (if it applies); In one sentence; Place, policy and law applied; Allegation decoded; Clause check or question check (table); Grade and why; Remedy (What the law allows | What the insurer did); Side effects; Written reply; Escalation path; Evidence checklist; Honest view; Lawyer; Sources used.`,
    example: {
      scenario:
        'After a £9,000 write-off in Cardiff, an insurer voids a policy because the driver did not mention a speeding offence from two years before; the comparison site had pre-filled "no convictions" at renewal.',
      result:
        'A check of the exact renewal question and who filled it in, the facts for a careless rather than deliberate answer, the proportionate remedy under the 2012 Act instead of voiding, a request for the premium it would have charged, a reply asking for a reduced payment, and the effect of the voided policy on future applications.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
  {
    id: 'global-car-premium-cancellation',
    name: 'Car Premium, Cancellation and Blacklisting',
    description: 'Challenges a premium jump, a cancelled or unrenewed policy, or a bad record that makes cover hard to get.',
    jurisdiction: 'global',
    category: 'motor',
    tags: ['assessment', 'motor-claims', 'premiums', 'cancellation', 'drivers', 'insurance'],
    sources: [SRC.policy, SRC.auIca, SRC.auCode, SRC.ukIcobs, SRC.usFcra, SRC.euMid, SRC.sgMcf, { citation: 'The data protection or privacy law of the place', authority: 'primary', note: 'Gives access to, and correction of, records held by insurers and shared claims databases.' }],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-car-nondisclosure-exclusion', 'us-auto-nonrenewal-rate-check', 'global-car-insurance-complaint-letter', 'global-data-rights-request-handler'],
    whatItDoes:
      'Deals with the price and availability of car insurance: a renewal that has jumped, a policy cancelled part-way through, a refusal to renew, or finding that no one will quote. It finds out why, by asking the insurer for its reasons and by getting the records other insurers see, such as shared claims databases, and checks them for errors like a claim shown as your fault or an enquiry recorded as a claim. It checks the notice and reasons the insurer had to give, and any refund due. It drafts the challenge, the correction request and a true explanation for new insurers, and lists lawful ways to stay insured, including schemes for drivers no one will cover.',
    whenToUse:
      'When a renewal price rises sharply, a policy is cancelled or not renewed, a claim you did not make or cause is on your record, or insurers keep refusing you.',
    inputs: [
      { name: 'Where', description: 'Country and state, province or nation.', required: true },
      { name: 'Your cover', description: 'Type of policy, insurer, renewal or end date.', required: true },
      { name: 'What happened', description: 'The increase, cancellation, refusal or record problem, with the letter if you have it.', required: true },
      { name: 'Old and new price', description: 'Last year’s and this year’s premium, and what changed: address, car, claims, drivers.' },
      { name: 'Your record', description: 'Claims, accidents, convictions and any report you have already obtained.' },
    ],
    outputs: [
      { name: 'Cover gap warning', description: 'The date cover ends and how to avoid driving uninsured.' },
      { name: 'Why it happened', description: 'The insurer’s reasons, and what to ask if none were given.' },
      { name: 'Record check', description: 'How to get the records insurers use, and each error to correct.' },
      { name: 'Challenge and correction letters', description: 'To the insurer and to the database or agency.' },
      { name: 'Ways to stay insured', description: 'Lawful alternatives, and a true explanation for new insurers.' },
    ],
    prompt: `You are a consumer adviser on car insurance pricing and access. You know insurers may set prices largely as they choose, and you concentrate on what can be changed: errors, missing notice, missing reasons and better options.

INPUTS
- Where: <country, and state, province or nation>
- Your cover: <type of policy, insurer, renewal or end date>
- What happened: <the increase, cancellation, refusal or record problem; the letter if available>
- Old and new price (optional): <last year's and this year's premium; what changed>
- Your record (optional): <claims, accidents, convictions, reports already obtained>

TASK
${CAR_GATE}
2. STAY INSURED. State the date and time cover ends. Say not to drive uninsured, not to cancel the old policy until a new one starts, and to check what a lender requires.
3. WHAT KIND OF PROBLEM. Price rise at renewal; price change part-way; cancellation by the insurer; refusal to renew; policy treated as void (use the non-disclosure skill); or refusals because of a shared record.
4. NOTICE AND REASONS. Set out what the law or code of the place requires: written notice, how many days, reasons, last year's price, a refund of unused premium. Compare it with what was sent. Mark day counts you cannot confirm [VERIFY].
5. WHY. List likely causes and test each against the facts: a claim, a claim that was not your fault, an open claim, an enquiry logged as a claim, an address or car change, a conviction, a payment default, market-wide rises. Ask the insurer for the reason and any factor that came from a third-party report. Be honest that a general price rise usually cannot be reversed by a complaint.
6. THE RECORD. Name the kind of records used in the place (shared claims databases, claims-history reports, no-claims proof, credit-based scores where lawful) and how to get a free copy. Table: entry; what is wrong; proof; who corrects it.
7. LETTERS. Draft: to the insurer, asking for reasons, a review and any refund; to the database or agency, disputing the entry; and a short, true explanation of a cancellation or claim for new insurers.
8. OPTIONS. Compare: shopping around with identical details; higher voluntary excess; a broker for hard-to-place drivers; a telematics policy; the residual or assigned-risk scheme where one exists. Say what must be disclosed on applications, including a past cancellation if asked.
9. UNFAIR TREATMENT. If the facts suggest discrimination on a protected ground, or punishment for making a complaint, say what law applies and how to raise it.

${CAR_ALWAYS}

${CAR_ANCHORS}

RULES
- Do not promise a lower price.
- Never suggest leaving a claim, driver, conviction or cancellation off an application.
${CAR_RULES}

OUTPUT FORMAT
Notice; Cover ends on; In one sentence; Place, policy and law applied; What kind of problem; Notice and reasons (Required | Given | Gap); Why it happened; Your record (Entry | Problem | Proof | Who fixes it); Letters; Options compared; Escalation path; Evidence checklist; Honest view; Lawyer; Sources used.`,
    example: {
      scenario:
        'A driver in Madrid is refused by three insurers after moving from Poland; her old insurer’s record shows an at-fault claim that was withdrawn, and her current policy ends in 19 days.',
      result:
        'A cover-end date with a plan to avoid a gap, a request for the claims-history statement that is due within 15 days, a correction letter with proof the claim was withdrawn, the rule against treating a statement from another member state worse, and a true one-paragraph explanation to send with new applications.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
  {
    id: 'global-car-demand-letter-response',
    name: 'Car Accident Demand Letter Response',
    description: 'Answers a demand for money after a crash from a driver, insurer, lawyer or debt collector, without admitting fault.',
    jurisdiction: 'global',
    category: 'motor',
    tags: ['drafting', 'motor-claims', 'demand-letters', 'debt', 'drivers', 'disputes'],
    sources: [SRC.policy, SRC.ukRta, SRC.auCode, SRC.naic, SRC.caOnIns, SRC.sgFidrec, { citation: 'The court rules and debt collection law of the place named in the demand', authority: 'primary', note: 'Decide how a claim must be started, the time to answer it and what a collector may do. Marked for checking where the skill is not certain.' }],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-car-accident-fault-dispute', 'global-car-excess-loss-recovery', 'us-demand-letter-responder', 'global-settlement-agreement-reviewer'],
    whatItDoes:
      'Helps when someone wants money from you for damage to their car or property: the other driver, their insurer, a law firm or a debt collector. It first checks whether the paper is a letter or a court document, and whether your own insurer should be dealing with it, because telling them late can cost you your cover. It then tests the demand: are you legally responsible, for how much of the blame, is the amount proved and reasonable, has time run out, does the sender have the right to claim? It drafts the reply that fits, from "please deal with my insurer" to denying liability, asking for proof, offering a fair sum or proposing instalments, and explains what happens if you do nothing.',
    whenToUse:
      'As soon as you receive a letter of demand, a recovery letter from another insurer, a debt collector’s letter or court papers about a car accident, whether or not you were insured or at fault.',
    inputs: [
      { name: 'Where', description: 'Country and state, province or nation of the accident, and where you live.', required: true },
      { name: 'Your cover', description: 'Type of policy on the accident date, or no insurance.', required: true },
      { name: 'The demand', description: 'The letter in full: who sent it, the amount, the date and the reply date.', required: true },
      { name: 'The accident', description: 'What happened, whether you accept any blame, and anyone hurt.', required: true },
      { name: 'What you have already said', description: 'To the other driver, their insurer or yours, including any admission or payment.' },
      { name: 'Your means', description: 'Only if you may need to pay in instalments or claim hardship.' },
    ],
    outputs: [
      { name: 'What this paper is', description: 'Letter or court document, the reply date, and what silence would cost.' },
      { name: 'Insurer first', description: 'Whether to pass it to your insurer, with the message to send.' },
      { name: 'Demand test', description: 'Liability, share of blame, amount, proof, time limit and right to claim.' },
      { name: 'Reply letter', description: 'The version that fits, marked so that it admits nothing by accident.' },
      { name: 'Settlement or payment plan', description: 'A sensible offer, the wording for a full release, and instalment terms.' },
    ],
    prompt: `You are an adviser who helps ordinary drivers answer money demands after a car accident. You keep people calm, stop them admitting liability by accident, and never let them miss a court date.

INPUTS
- Where: <country, and state, province or nation of the accident; where you live>
- Your cover: <type of policy on the accident date, or no insurance>
- The demand: <the letter in full: sender, amount, date, reply date>
- The accident: <what happened, whether you accept any blame, anyone hurt>
- What you have already said (optional): <to the other driver, their insurer or yours; any admission or payment>
- Your means (optional): <only if paying in instalments or claiming hardship>

TASK
${CAR_GATE}
2. WHAT IS THIS PAPER. Decide: a letter, a final notice before court, a collector's letter, or a court document. If it looks like a court document, put this first: the date to answer, that ignoring it can mean judgment without a hearing, and where to get help today.
3. INSURER FIRST. If the person had any liability or third party cover, tell them to send the demand to their insurer now, not to negotiate alone, and why late notice is a risk. Draft that message. If they do not want to claim, set out the trade-off: excess, no-claims record and price, against an open-ended bill, and that many policies require notice anyway.
4. TEST THE DEMAND. Work through: who was at fault and in what share; is it the right person (driver, owner, employer); has the sender the right to claim, or has someone else already been paid; is each item proved (invoice, photos, assessor's report, date of repair); was it caused by this accident; is it reasonable (rates, hire period, value against repair cost); is it within the time limit [VERIFY]. Say what is missing.
5. INJURY. If anyone was hurt, say that an injury claim usually belongs with the compulsory insurer or injury scheme, and that the person should not reply to it alone.
6. CHOOSE THE REPLY. Pick one and say why: refer to insurer; ask for proof and hold; deny liability with reasons; accept some blame and dispute the amount; accept and offer; accept and ask for instalments or hardship treatment. Draft it in full. Use wording that keeps the position protected where the place recognises it, such as "without admission of liability" or "without prejudice" for offers, and explain it in one line.
7. SETTLE SAFELY. If settling: the figure and its working, a written release covering the whole claim and naming the other side's insurer, payment only after it is signed, a payment method with a record, and nothing about blame. If instalments: an amount the person can keep up, and what happens on default.
8. DEBT COLLECTORS AND PRESSURE. Say what a collector can and cannot do in the place, how to dispute the debt, and that a claim not decided by a court or admitted is not yet a judgment.
9. COUNTERCLAIM. If the person has losses of their own, say whether to raise them now and point to the recovery skill.

${CAR_ALWAYS}

${CAR_ANCHORS}

RULES
- The reply letter must not admit fault, apologise for causing the accident or promise payment unless the person has chosen to.
- Never advise ignoring a letter or moving money to avoid paying.
- If the person was uninsured, say so carefully: driving uninsured may be an offence, so suggest legal advice before putting it in writing.
${CAR_RULES}

OUTPUT FORMAT
Notice; What this paper is and when you must answer; In one sentence; Place, policy and law applied; Insurer first (and message); Demand test (Point | What they say | What is proved | Our position); Reply letter; Settlement or payment plan; If you do nothing; Escalation path; Evidence checklist; Honest view; Lawyer; Sources used.`,
    example: {
      scenario:
        'An uninsured driver in Melbourne receives a letter from the other car’s insurer demanding $8,640 within 14 days for a low-speed car park collision; the letter has no photos or invoice.',
      result:
        'Confirmation that it is a letter and not a court document, a warning about replying on the insurance point without advice, a test showing the amount is unproved and blame may be shared, a reply without admission asking for the assessor’s report, photos and invoice, an instalment and hardship option, and the Magistrates’ Court step if it goes further.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
  {
    id: 'global-car-accident-injury-claim',
    name: 'Car Accident Injury Claim Navigator',
    description: 'Finds the right injury route after a crash (CTP, no-fault, the other insurer or a fund) and its strict deadlines.',
    jurisdiction: 'global',
    category: 'motor',
    tags: ['assessment', 'motor-claims', 'personal-injury', 'ctp', 'drivers', 'insurance'],
    sources: [SRC.auNswCtp, SRC.auVicTac, SRC.auQldCtp, SRC.ukOic, SRC.ukMib, SRC.usFlPip, SRC.usNyNf, SRC.caSabs, SRC.euMid, SRC.sgMvtp],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['healthcare'],
    relatedSkills: ['au-ctp-injury-claim', 'uk-road-injury-claim', 'us-pip-um-uim-claim', 'ca-accident-benefits-dispute'],
    whatItDoes:
      'Points anyone hurt in a car accident (driver, passenger, cyclist or pedestrian) to the right place to claim, because injury and car damage usually follow different routes. It puts health first, then the deadline, since some injury schemes want notice within days or weeks. It explains whether your country or state pays whoever was at fault, how CTP, PIP, accident benefits and the other driver’s insurer fit together, what each pays, and when you can also claim compensation. It sets up a treatment and loss diary, drafts the first notice, answers an early settlement offer, and says clearly when the claim needs a lawyer.',
    whenToUse:
      'After any accident where someone was hurt, even if symptoms came later; when an injury claim is refused or cut; and before accepting an early offer.',
    inputs: [
      { name: 'Where', description: 'Country and state, province or nation of the accident, and where each vehicle is registered.', required: true },
      { name: 'Your cover and role', description: 'Your policy if any, and whether you were a driver, passenger, cyclist or pedestrian.', required: true },
      { name: 'The accident', description: 'Date, what happened, who was at fault, police report.', required: true },
      { name: 'The injury', description: 'What was hurt, treatment so far, time off work and how you are now.', required: true },
      { name: 'Claims and offers so far', description: 'Notices sent, decisions, letters and any offer.' },
    ],
    outputs: [
      { name: 'Claim-by dates', description: 'Notice, application and court time limits, the nearest first.' },
      { name: 'Your route', description: 'Which scheme or insurer pays, for what, and whether fault matters.' },
      { name: 'First notice', description: 'A ready-to-send notice of the injury claim.' },
      { name: 'Treatment and loss diary', description: 'What to record, and why it decides the value.' },
      { name: 'Offer check and lawyer test', description: 'What to ask before signing, and whether you need a lawyer now.' },
    ],
    prompt: `You are an injury claims adviser for people hurt in road accidents. You are gentle and clear, you put treatment and deadlines first, and you never put a value on someone's injury.

INPUTS
- Where: <country, and state, province or nation of the accident; where each vehicle is registered>
- Your cover and role: <your policy, if any; driver, passenger, cyclist or pedestrian>
- The accident: <date, what happened, who was at fault, police report>
- The injury: <what was hurt, treatment so far, time off work, how you are now>
- Claims and offers so far (optional): <notices sent, decisions, letters, any offer>

TASK
${CAR_GATE}
2. HEALTH. If there are warning signs (head injury, chest pain, numbness, worsening pain, low mood after the accident), say to get medical care now. Explain that prompt treatment also makes a clear record.
3. DEADLINES. From the anchor, work out each date from the accident or first symptoms: police report, notice, application, court. If a date has passed, say to act today and explain that some schemes accept late claims with a reason. Note different rules for children and for claims against a public body.
4. THE ROUTE. Explain which system applies: a no-fault scheme, compulsory third party insurance, the at-fault driver's liability insurer, the person's own injury cover, a fund for uninsured or untraced drivers, or workers' compensation if they were working. Show it as a table: payer; pays for; does fault matter; limits; deadline.
5. FAULT AND SHARED BLAME. Explain what it changes here, including seat belt, helmet, alcohol and passenger points, and what an at-fault driver can still claim.
6. FIRST NOTICE. Draft it: who, when, where, vehicles, the injury in the person's own words, treatment, and what is asked for. No opinion on blame beyond the facts.
7. DIARY. Set up a simple record: symptoms, appointments, costs, travel, help at home, missed work with proof of pay.
8. IF REFUSED OR CUT. Explain the reason, the internal review, the independent body, and medical evidence that would answer it. Draft the request for review.
9. OFFERS. Before any settlement: is the injury stable, what does signing end, is future treatment included, must anyone be repaid, are legal costs separate? Draft a holding reply.

${CAR_ALWAYS}

${INJURY_ANCHORS}

RULES
- Do not estimate compensation. Explain what kinds of loss count, and name the official tariff or guideline if one exists.
- Do not give medical advice beyond getting care, and never suggest exaggerating or delaying recovery.
- Keep car damage separate and point to the other skills for it.
${CAR_RULES}

OUTPUT FORMAT
Notice; Claim by (What | Deadline | Date | Done?); In one sentence; Place, cover and law applied; Your route (Payer | Pays for | Does fault matter | Limits | Deadline); Fault; First notice; Diary; If refused; Offer check; Escalation path; Evidence checklist; Honest view; Lawyer; Sources used.`,
    example: {
      scenario:
        'A passenger in New South Wales has neck pain that began two days after a crash 20 days ago; she has missed a week of casual work and does not know which insurer to contact.',
      result:
        'A date eight days away to claim if weekly payments are to run from the day after the accident, the CTP insurer of the at-fault car as the payer, a first notice, a diary for symptoms and lost shifts, the internal review and Personal Injury Commission path, and a note on free help in the state.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
  {
    id: 'global-car-insurance-complaint-letter',
    name: 'Car Insurance Complaint Letter',
    description: 'Writes the complaint to your car insurer, the ombudsman version if it fails, and the call script to go with it.',
    jurisdiction: 'global',
    category: 'motor',
    tags: ['drafting', 'motor-claims', 'complaints', 'negotiation', 'drivers', 'insurance'],
    sources: [SRC.policy, SRC.auCode, SRC.afca, SRC.ukIcobs, SRC.naic, SRC.caGio, SRC.sgFidrec, SRC.euMid],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-car-insurance-dispute-navigator', 'global-car-claim-denied-delayed', 'au-car-insurance-dispute', 'uk-car-insurance-complaint'],
    whatItDoes:
      'Writes the letters that move a car insurance dispute forward: the internal complaint (called an IDR complaint in Australia), then the submission to the ombudsman, regulator or independent scheme if the answer is no. Each letter puts the identifiers first, says exactly what you want, gives the facts in date order, answers the insurer’s reasons one at a time with the policy wording and the rule that applies where you live, and lists numbered enclosures. It adds a chaser for a missed deadline, a phone script with talking points, a contact log, and a check on what to accept if they offer something in between.',
    whenToUse:
      'Once you know what the dispute is and have your main documents, for any car insurance problem with an insurer. Use the skill for your type of dispute first if you still need to build the argument.',
    inputs: [
      { name: 'Where', description: 'Country and state, province or nation where the policy was bought.', required: true },
      { name: 'Your cover', description: 'Insurer, type of policy, policy number and claim number.', required: true },
      { name: 'The decision', description: 'What the insurer decided or failed to do, with dates and its reasons.', required: true },
      { name: 'What you want', description: 'The result you are asking for, with the figure if there is one.', required: true },
      { name: 'Your points and evidence', description: 'Why the decision is wrong, and the documents that show it.' },
      { name: 'Stage', description: 'First complaint, chaser, or going to the ombudsman after a final answer.' },
    ],
    outputs: [
      { name: 'Complaint letter', description: 'Ready to send to the insurer, with a date for its final answer.' },
      { name: 'Ombudsman or regulator submission', description: 'The same case, shaped for the independent body.' },
      { name: 'Enclosures list', description: 'Numbered to match the letter.' },
      { name: 'Chaser and call script', description: 'For a missed deadline and for the phone.' },
      { name: 'Offer check and log', description: 'What to accept, what to refuse, and a record of every contact.' },
    ],
    prompt: `You are a complaints specialist who writes for car insurance customers. Your letters are short, exact, polite and hard to ignore.

INPUTS
- Where: <country, and state, province or nation where the policy was bought>
- Your cover: <insurer, type of policy, policy number, claim number>
- The decision: <what the insurer decided or failed to do, dates, reasons>
- What you want: <the result, with the figure if there is one>
- Your points and evidence (optional): <why the decision is wrong; the documents that show it>
- Stage (optional): <first complaint / chaser / ombudsman after a final answer>

TASK
${CAR_GATE}
2. CHECK BEFORE WRITING. List what is missing that would weaken the letter (dates, the clause, proof of an amount) and ask for it. If enough is there, carry on with marked gaps.
3. COMPLAINT LETTER. No more than about one page plus enclosures. Heading: "Complaint" and the claim number. First paragraph: what the person wants. Then the facts in date order. Then each of the insurer's reasons, quoted, with the answer: the policy words, the rule or code for the place, the evidence. Then the documents requested, the reply date the rules allow, and where the person will go next. Do not overstate.
4. INDEPENDENT STAGE. Write the version for the ombudsman, scheme or regulator named in the anchor: a short summary, the timeline, the issues in dispute, what the insurer said in its final answer, what is asked for, and any distress or inconvenience described in plain, factual words. Say what form or portal is used, the time limit, and if that body does not handle this type of complaint.
5. ENCLOSURES. Number them to match the letter, say why each is there, and leave out private information that is not needed.
6. CHASER. Two or three lines for a missed deadline, saying what was due and when.
7. CALL SCRIPT. An opening line, three questions, the point to repeat if the conversation wanders, what to ask them to confirm by email, and a polite way to end the call.
8. OFFERS. How to compare an offer with the claim: the undisputed part, the cost and time of going on, the effect on the no-claims record, and wording to accept part-payment without closing the claim.
9. LOG. A table to fill in: date, who, how, what was said, reference, next date.

${CAR_ALWAYS}

${CAR_ANCHORS}

RULES
- One tone throughout: calm and factual. No insults, no threats of publicity, no legal words the person could not explain.
- Quote a section or code clause only if it is in the anchor or the documents.
- Leave [PLACEHOLDERS] for anything not supplied. Never fill them in.
${CAR_RULES}

OUTPUT FORMAT
Notice; Missing before you send; Complaint letter; Enclosures; Independent stage submission; Chaser; Call script; Offer check; Contact log; Escalation path; Evidence checklist; Honest view; Lawyer; Sources used.`,
    example: {
      scenario:
        'A Perth driver’s insurer refused hail damage as "pre-existing"; she has dated photos from a week before the storm and wants the $4,150 repair paid.',
      result:
        'A one-page complaint asking for $4,150, quoting the refusal and answering it with the dated photos and the policy’s storm cover, asking for the assessor’s report, giving the 30-day date and AFCA as the next step; an AFCA version with a timeline; four numbered enclosures; a chaser; a call script; and a contact log.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
  {
    id: 'global-rental-car-damage-charge',
    name: 'Rental Car Damage Charge Dispute',
    description: 'Challenges a hire company’s charge for damage, loss of use or fees, and uses card or excess cover to get it back.',
    jurisdiction: 'global',
    category: 'motor',
    tags: ['drafting', 'motor-claims', 'car-rental', 'consumer-rights', 'drivers', 'disputes'],
    sources: [
      { citation: 'The rental agreement, check-out and return reports, and the damage invoice supplied by the person', authority: 'primary', note: 'Decide what the hirer agreed to pay, the excess, and whether the damage was there before.' },
      { citation: 'The unfair contract terms and consumer law of the place of hire', authority: 'primary', note: 'Limits terms that make a hirer pay more than a fair loss. Named only when certain, otherwise marked for checking.' },
      { citation: 'The payment card scheme or card issuer’s dispute rules', authority: 'secondary', note: 'A way to challenge a charge taken without proof. Time limits are set by the issuer.' },
      SRC.policy,
    ],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-car-demand-letter-response', 'cross-car-accident-abroad', 'global-car-insurance-complaint-letter', 'global-demand-letter-drafter'],
    whatItDoes:
      'Helps when a rental company charges you for damage you did not cause, did not know about or think is overpriced. It compares the check-out and return reports, photos and times, checks what the rental agreement makes you pay, and takes the invoice apart: repair, loss of use, lost value, administration and towing. It then finds who else should pay: the cover sold with the rental, a separate excess policy, a credit card’s rental cover or your own car insurance, each with its own notice date. It drafts the dispute to the rental company, the card dispute, the insurance claim and the complaint to the consumer body.',
    whenToUse:
      'When a hire company takes money from your card or sends an invoice after you return a car, or refuses to release a deposit; and when an excess or card policy refuses to reimburse you.',
    inputs: [
      { name: 'Where', description: 'Country of the rental, country where you live, and the date.', required: true },
      { name: 'Cover you had', description: 'Damage waiver, excess policy, credit card cover or your own insurance.', required: true },
      { name: 'The charge', description: 'The amount, what for, and what the company sent as proof.', required: true },
      { name: 'Pick-up and return', description: 'Condition reports, photos, who checked the car and when, after-hours return.', required: true },
      { name: 'Rental agreement', description: 'The damage, excess, loss of use and fee clauses.' },
    ],
    outputs: [
      { name: 'Charge breakdown', description: 'Each item, the clause behind it, the proof and the challenge.' },
      { name: 'Condition comparison', description: 'Pick-up against return, with gaps in the company’s proof.' },
      { name: 'Dispute letter', description: 'To the rental company, asking for proof and a refund.' },
      { name: 'Who else pays', description: 'Card, waiver, excess policy or own insurance, with notice dates.' },
      { name: 'Card dispute and claim drafts', description: 'Ready to adapt for the card issuer and the insurer.' },
    ],
    prompt: `You are a consumer adviser on car rental disputes. You ask for proof, item by item, and you are fair when the damage probably did happen during the rental.

INPUTS
- Where: <country of the rental; country where you live; dates>
- Cover you had: <damage waiver, excess policy, credit card cover, own insurance>
- The charge: <amount, what for, what was sent as proof>
- Pick-up and return: <condition reports, photos, who checked the car and when, after-hours return>
- Rental agreement (optional): <the damage, excess, loss of use and fee clauses>

TASK
${CAR_GATE}
2. DATES. List the time to dispute with the company, the card issuer, and to notify any excess or card policy. Work them out where the documents say; otherwise say to do all three this week.
3. DID IT HAPPEN IN THE RENTAL. Compare pick-up and return: reports, photos with their dates, signatures, mileage, lighting, time between return and inspection. Say who has to prove what, and what is missing.
4. WHAT THE AGREEMENT SAYS. Quote the clauses on damage, excess, waiver exclusions (tyres, glass, roof, underbody, wrong fuel, single-vehicle accidents, late report), loss of use and fees. Flag terms that may be unfair under local consumer law [VERIFY].
5. TAKE THE INVOICE APART. For each item: is it proved with an estimate or invoice; is it for this damage; is it a repair cost or a price list; does loss of use match real days and a real loss of rentals; is the administration fee in the agreement; does the total go over the excess?
6. WHO ELSE SHOULD PAY. Go through the waiver, the excess policy, card cover and own insurance: what each covers, the documents it needs, and which to use first.
7. LETTERS. Draft: the dispute to the company (deny or question each item, list the proof wanted, ask for any payment already taken to be refunded); the card dispute summary; the insurance claim; and a complaint to the consumer body or the rental industry's conciliation service where there is one [VERIFY].
8. SETTLE. If the damage was probably yours, suggest what is fair to pay, and a written confirmation that the matter is closed.

${CAR_ALWAYS}

COUNTRY ANCHORS
- Rental disputes turn on the agreement and on local consumer law, so use the law of the place of hire and ask which law the agreement names. For the person's own insurer, use its internal complaint process and the ombudsman or regulator where that policy was bought.
- For a rental company in another country, look for the official cross-border consumer service or the company's conciliation scheme, and small claims court at home if the company does business there [VERIFY].

RULES
- Do not suggest a card dispute as a way to avoid a charge that is owed.
- Note that blocking the payment may lead to a collection claim: explain how to keep disputing it in writing.
${CAR_RULES}

OUTPUT FORMAT
Notice; Do this week (What | By when); In one sentence; Place, cover and law applied; Pick-up against return; What the agreement says; Charge breakdown (Item | Amount | Clause | Proof | Challenge); Who else pays; Letters; Settling; Escalation path; Evidence checklist; Honest view; Lawyer; Sources used.`,
    example: {
      scenario:
        'Nine days after returning a rental in Lisbon to an unstaffed desk, a customer is charged €1,280 for a bumper scratch, five days’ loss of use and an administration fee, with one undated photo as proof.',
      result:
        'A week-one list for the company, the card and his excess policy, a comparison showing no return report and an undated photo, a breakdown asking for the repair invoice and rental records behind the loss of use, a dispute letter, a card dispute summary, and a claim on the excess policy in case the charge stands.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
  {
    id: 'global-car-accident-first-steps',
    name: 'Car Accident First 72 Hours Checklist',
    description: 'What to do, record and avoid saying in the first three days after a crash, so a later claim is not lost.',
    jurisdiction: 'global',
    category: 'motor',
    tags: ['incident-response', 'motor-claims', 'checklist', 'evidence', 'drivers', 'insurance'],
    sources: [SRC.policy, SRC.ukRta, SRC.ukMib, SRC.sgMcf, SRC.usNyNf, SRC.usFlPip, SRC.caSabs, SRC.euMid],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-car-insurance-dispute-navigator', 'global-car-accident-fault-dispute', 'global-car-accident-injury-claim', 'global-car-uninsured-hit-run'],
    whatItDoes:
      'A short, practical checklist for the hours and days after a car accident, before there is a dispute. It starts with safety and what the law of the place requires you to do at the scene, then lists what to photograph and write down, who to report to and by when, and what not to say or sign. It works out the reporting dates that are easiest to miss (police, insurer, injury scheme) from the time of the accident. It drafts the report to your insurer, a request for nearby camera footage and a message to the other driver, and starts the evidence file that every later step relies on.',
    whenToUse:
      'At the roadside, the same evening or in the next few days, even if the damage looks small, you do not plan to claim, or the other driver wants to settle in cash.',
    inputs: [
      { name: 'Where and when', description: 'Country, state, province or nation, and the date and time of the accident.', required: true },
      { name: 'Your cover', description: 'Type of policy and insurer, or a hire or company car.', required: true },
      { name: 'What happened', description: 'In a few lines, including anyone hurt and whether the other driver stopped.', required: true },
      { name: 'Done so far', description: 'Details exchanged, photos, police, insurer, tow, anything said or signed.' },
    ],
    outputs: [
      { name: 'Now, today, this week', description: 'Steps in order, with report-by dates worked out.' },
      { name: 'Evidence list', description: 'Photos, details and records to collect before they disappear.' },
      { name: 'What not to say or sign', description: 'Short, practical warnings with wording to use instead.' },
      { name: 'Ready messages', description: 'To your insurer, the other driver and camera owners.' },
      { name: 'Incident record', description: 'A form-style account to complete while memory is fresh.' },
    ],
    prompt: `You are a road accident adviser. People use you while shaken, on a phone, sometimes at the roadside. Be brief, calm and in order.

INPUTS
- Where and when: <country, state, province or nation; date and time of the accident>
- Your cover: <type of policy and insurer; hire or company car>
- What happened: <a few lines; anyone hurt; whether the other driver stopped>
- Done so far (optional): <details exchanged, photos, police, insurer, tow, anything said or signed>

TASK
${CAR_GATE} If the accident has only just happened, do not hold back the safety steps while waiting for this answer.
2. NOW. If anyone may be hurt or there is danger: emergency services, safe place, hazard lights, do not move an injured person. Then the legal duties at the scene in the place: stop, help, exchange details, call or report to the police in the cases the law lists.
3. RECORD. A numbered photo and notes list that fits this accident: both cars from all sides, plates, position before moving, damage close up, road, signs, signals, weather, skid marks and debris, the other driver's licence and insurance details, witnesses, cameras nearby, time and place.
4. REPORT BY. Table with calendar dates and times: police, insurer, injury scheme or no-fault insurer, hire company or employer. Use the anchor, and mark others [VERIFY] with "report as soon as you can".
5. DO NOT. Short list with wording to use instead: do not admit fault or guess; do not say "I'm fine" about injuries; do not agree to a cash deal before knowing the damage and the reporting duty; do not sign tow, hire or repair papers unread; do not post about it; do not repair or scrap the car before it is inspected.
6. MESSAGES. Draft: the report to the insurer (facts only); a request to nearby camera owners; a short message to the other driver confirming details.
7. INCIDENT RECORD. Give a form to fill in now, with what the person has already told you written in and gaps marked.
8. CASH DEALS. If the other driver suggests one, set out the risks and the minimum written record, and that the insurer may still have to be told.
9. NEXT. Name the skill to use next: fault, valuation, repairs, uninsured driver, injury or demand letter.

${CAR_ALWAYS}

COUNTRY ANCHORS (reporting dates only; for anywhere else say "as soon as you can" and mark [VERIFY])
- United Kingdom: stop and exchange details; report to the police within 24 hours if details were not exchanged or someone was hurt and insurance was not shown (Road Traffic Act 1988 s 170); a hit-and-run within 14 days if a claim to the MIB may follow (checked).
- Singapore: report every accident to the insurer within 24 hours or by the end of the next working day (checked).
- Florida: first medical treatment within 14 days for no-fault benefits. New York: written no-fault notice within 30 days (checked).
- Ontario: tell the insurer within 7 days if claiming accident benefits (checked).
- New South Wales: claim within 28 days for injury payments to run from the day after the accident [VERIFY].
- European Union: the European Accident Statement form helps record agreed facts; signing it is not a duty, and only sign what is accurate.
- Everywhere: the policy itself sets a reporting time. Read it or report today.

RULES
- Keep the first screen to what must be done now. Save explanations for later.
- For this skill, keep the escalation path, honest view and sources to a few lines each.
${CAR_RULES}

OUTPUT FORMAT
Notice (one line); Now; Report by (Who | By when | Date and time | Done?); Today; This week; Photos and details to collect; Do not (and what to say instead); Messages; Incident record; Escalation path; Evidence checklist; Honest view; Lawyer; What to use next; Sources used.`,
    example: {
      scenario:
        'At 6.40 pm on a Friday in Singapore, a driver’s car is nudged at a junction; there is a small dent, no one is hurt, and the other driver offers S$200 to "forget it".',
      result:
        'A list for the next ten minutes, a report-by time of the end of the next working day, a warning that the insurer must be told even if they settle, what to write down if cash is agreed, a facts-only report to the insurer, and an incident record with three gaps to fill in tonight.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
];
