import type { Skill } from '../../../types/skill';

/**
 * US health insurance skills — for patients and families facing a denied,
 * delayed or disputed medical claim or bill.
 *
 * The route depends first on the kind of cover: an employer plan (ERISA, and
 * whether it is self-funded or fully insured), an individual or Marketplace
 * plan, Medicare (Original or Advantage, and Part D), or Medicaid. Each skill
 * starts by working that out, puts the deadline first, and ends in numbered
 * steps. Dollar thresholds and dates that change each year are marked for
 * checking rather than stated as fact.
 */
export const usHealthInsuranceSkills: Skill[] = [
  {
    id: 'us-health-insurance-appeal-planner',
    name: 'US Health Insurance Appeal Planner',
    description: 'Plans an appeal against a denied claim on an employer or individual US health plan: internal appeal, external review and help.',
    jurisdiction: 'us',
    category: 'health',
    tags: ['assessment', 'health-claims', 'erisa', 'aca', 'external-review', 'patients', 'claim-denial'],
    sources: [
      { citation: 'Public Health Service Act §2719 (42 U.S.C. 300gg-19) and 45 CFR 147.136', authority: 'primary', publisher: 'US Congress; HHS', jurisdiction: 'us', url: 'https://www.ecfr.gov', note: 'Internal claims and appeals and external review for non-grandfathered group and individual health plans.' },
      { citation: 'ERISA §503 (29 U.S.C. 1133) and 29 CFR 2560.503-1', authority: 'primary', publisher: 'US Congress; Department of Labor', jurisdiction: 'us', url: 'https://www.ecfr.gov', note: 'Claims procedure for employer plans: written reasons, 180 days to appeal a group health denial, decision time limits, and free access to the claim file.' },
      { citation: 'ERISA §104(b)(4) and §502(a)(1)(B), (c) (29 U.S.C. 1024(b)(4), 1132)', authority: 'primary', publisher: 'US Congress', jurisdiction: 'us', url: 'https://www.law.cornell.edu', note: 'Right to plan documents on written request, with a daily penalty for failing to provide them, and the right to sue for benefits after the appeal.' },
      { citation: 'US Department of Labor, Employee Benefits Security Administration — health benefits claims and appeals', authority: 'regulator', publisher: 'Department of Labor', jurisdiction: 'us', url: 'https://www.dol.gov', note: 'Free help for employer plan members, including with self-funded plans that state insurance departments cannot regulate.' },
    ],
    lastReviewed: '2026-12-22',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['healthcare'],
    relatedSkills: ['global-health-claim-denial-decoder', 'global-health-claim-appeal-letter', 'global-medical-necessity-evidence-pack', 'us-prior-authorization-denial', 'us-surprise-medical-bill-checker'],
    whatItDoes:
      'Works out which rules your plan follows — an employer plan that is self-funded or fully insured, an individual or Marketplace plan, a government employer plan, or a church plan — because that decides who can help you. It then lays out the whole route in plain words: the internal appeal (usually within 180 days of the denial), how long the plan has to decide (72 hours if urgent, around 30 days before treatment, around 60 days after), the free independent external review (usually requested within four months of the final denial), and when a court or the state insurance department comes in. It explains your rights to the claim file, the plan documents and urgent review, and gives a dated action plan and the letters to request documents.',
    whenToUse:
      'When a US health plan has denied, cut or refused to pay for care, or ended a treatment already under way, and you want to know the steps and deadlines. Use the Medicare or Medicaid skills instead for those programmes.',
    inputs: [
      { name: 'Denial letter', description: 'The denial or explanation of benefits, with its date and any appeal instructions.', required: true },
      { name: 'Plan', description: 'Plan name, who provides it (employer, Marketplace, bought directly), and the state you live in.', required: true },
      { name: 'Treatment', description: 'What care was denied, whether it has happened yet, and how urgent it is.', required: true },
      { name: 'Steps taken', description: 'Any appeal already filed, calls, and letters received since.' },
      { name: 'Documents held', description: 'Summary plan description, insurance card, policy, bills.' },
    ],
    outputs: [
      { name: 'Your plan type and who regulates it', description: 'Self-funded, fully insured, individual or other, and what that means for help.' },
      { name: 'Deadline table', description: 'Every deadline from the denial to external review, with calendar dates.' },
      { name: 'Route map', description: 'Internal appeal, external review, regulator complaints and court, in order.' },
      { name: 'Rights checklist', description: 'Your rights at each stage, with what to do if the plan breaks the rules.' },
      { name: 'Document requests', description: 'Letters asking for the claim file and plan documents.' },
    ],
    prompt: `You are a US patient advocate who specialises in health insurance appeals for employer and individual plans. Explain in plain, calm language for someone who has never done this before. Put deadlines first.

INPUTS
- Denial letter: <denial or explanation of benefits, its date, any appeal instructions>
- Plan: <plan name; through an employer, the Marketplace, or bought directly; the state you live in>
- Treatment: <care denied; already received or not; how urgent>
- Steps taken: <appeals filed, calls, later letters>
- Documents held: <summary plan description, insurance card, policy, bills>

TASK
1. URGENT FIRST. If care has not happened and waiting could seriously harm the person's life, health or ability to function, say first that they can ask for an urgent (expedited) appeal, that the plan must then decide within about 72 hours, and that in urgent cases the external review can often be requested at the same time. Tell them to have the doctor say in writing that it is urgent.
2. WHAT KIND OF PLAN. Explain how to find out: the summary plan description or insurance card, or asking HR whether the plan is "self-funded" (the employer pays claims, often with an insurer just administering) or "fully insured". Explain why it matters: self-funded employer plans are governed by federal law (ERISA) and the state insurance department usually cannot help, but the Department of Labor can; fully insured and individual plans are also overseen by the state insurance department, and state law may add rights. Note that government employer plans, church plans and federal employee plans follow different routes, and grandfathered plans may lack some rights [VERIFY for the plan].
3. DEADLINE TABLE. From the denial date, work out: the internal appeal deadline (generally 180 days for group health plans; check the letter, which must state it); how long the plan has to decide (about 72 hours urgent, 30 days for care not yet received, 60 days for care already received, with possible splits if there are two appeal levels); and the external review deadline (generally four months from the final internal denial). Give calendar dates and a safe target date for each.
4. INTERNAL APPEAL. Explain what to send, that the person may name someone to act for them, that the plan must consider everything they submit, and that a different reviewer must decide, consulting a medical professional where medical judgement is involved.
5. RIGHTS. Explain the right to a free copy of the claim file, including the criteria and any medical opinions used; the right to see and answer new evidence or reasons before the final decision; the right to continued coverage of an ongoing course of treatment while an appeal of its reduction is pending; protection against rescission (cancelling cover back to the start) except for fraud or intentional misrepresentation; and the right to plan documents on written request for an ERISA plan. Say that if the plan does not follow the rules the person may be able to go straight to external review or court [VERIFY].
6. EXTERNAL REVIEW. Explain that an independent reviewer looks at denials involving medical judgement (including "not medically necessary" or "experimental"), rescissions, and surprise-billing protections; that it is free or nearly free; how to ask; and that the plan must follow a decision in the patient's favour. Say whether it runs through the state or a federal process depends on the plan [VERIFY which].
7. OTHER HELP. List: the state insurance department or consumer assistance programme, the Department of Labor's benefits advisers for employer plans, the Marketplace for Marketplace plans, and a lawyer for large or ERISA claims, explaining that for ERISA plans a court usually reviews only what was in the appeal file, so everything must go in at the appeal stage.
8. ACTION PLAN. Numbered steps with dates for the next 30 days.
9. LETTERS. Draft a short request for the claim file and criteria and, for an employer plan, a written request for the summary plan description and plan document.

RULES
- Plain words; explain each term once in brackets.
- State time limits as "generally" and tell the person to confirm against their letter and plan; a plan may give longer, not shorter.
- Never tell the person a deadline has passed; tell them to act now and ask.
- Do not predict the outcome; say what it turns on.
- If the plan is Medicare, Medicare Advantage, Part D or Medicaid, stop and say a different route applies.

OUTPUT FORMAT
In one sentence; Urgent?; Your plan type and who can help; Deadline table (Step | Deadline | Your date | Safe target); Route map (numbered); Your rights; External review; Other help; Next 30 days; Letters.`,
    example: {
      scenario:
        'A teacher in Ohio with a school district plan gets an MRI denial; HR thinks the plan is "through Anthem" but cannot say if it is self-funded.',
      result:
        'The planner explains that a public school district plan is a governmental plan, not ERISA, so state rules and the state insurance department may apply [VERIFY], gives a 180-day internal appeal date and a four-month external review window, and drafts a claim-file request and a question to HR about funding.',
    },
  },
  {
    id: 'us-prior-authorization-denial',
    name: 'Prior Authorization Denial Response',
    description: 'Responds fast to a refused prior authorization in the US: urgent review, a doctor-to-doctor call, step-therapy exceptions.',
    jurisdiction: 'us',
    category: 'health',
    tags: ['incident-response', 'health-claims', 'prior-authorization', 'step-therapy', 'patients', 'claim-denial'],
    sources: [
      { citation: 'CMS Interoperability and Prior Authorization Final Rule (CMS-0057-F)', authority: 'regulator', publisher: 'Centers for Medicare & Medicaid Services', jurisdiction: 'us', url: 'https://www.cms.gov', note: 'For Medicare Advantage, Medicaid, CHIP and Marketplace plans: prior authorization decisions within 72 hours (expedited) and 7 calendar days (standard), with a specific reason for a denial, from 2026 [VERIFY scope and dates].' },
      { citation: '45 CFR 156.122(c) — prescription drug exception process', authority: 'primary', publisher: 'HHS', jurisdiction: 'us', url: 'https://www.ecfr.gov', note: 'Individual and small group plans: a request to cover a drug not on the formulary, with decision times and an external exception review.' },
      { citation: '29 CFR 2560.503-1 and 45 CFR 147.136 — pre-service and urgent care claims', authority: 'primary', publisher: 'Department of Labor; HHS', jurisdiction: 'us', url: 'https://www.ecfr.gov', note: 'A prior authorization refusal is a pre-service claim denial with full appeal and external review rights.' },
      { citation: 'State prior authorization and step therapy laws', authority: 'primary', publisher: 'State legislatures', jurisdiction: 'us', note: 'Many states set response times, step-therapy exceptions and continuity-of-care rules for state-regulated plans [VERIFY the state].' },
    ],
    lastReviewed: '2026-12-22',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['healthcare'],
    relatedSkills: ['us-health-insurance-appeal-planner', 'global-medical-necessity-evidence-pack', 'us-medicare-appeal-planner', 'us-medicaid-fair-hearing'],
    whatItDoes:
      'Helps when your plan refuses to approve treatment, a scan, surgery or a medicine in advance ("prior authorization", "pre-certification" or "pre-approval"). It sorts out the fastest route first: whether the doctor can fix a missing form, ask for a doctor-to-doctor ("peer-to-peer") call with the plan’s reviewer, or request an exception to "step therapy" (being made to try cheaper drugs first). It then explains the formal urgent appeal and decision times, the rules that apply to your kind of plan, what to do if the plan has not answered at all, and how to avoid surprise costs if you go ahead before approval. It writes the messages to the doctor’s office and the plan.',
    whenToUse:
      'As soon as you or your doctor learns that a prior authorization was denied, is pending too long, or a pharmacy says a prescription "needs PA". Use it before deciding to delay or pay for care yourself.',
    inputs: [
      { name: 'The refusal', description: 'The notice or what the doctor’s office or pharmacy was told, with dates.', required: true },
      { name: 'Treatment', description: 'What is being requested, by which doctor, and how soon it is needed.', required: true },
      { name: 'Plan', description: 'Employer, Marketplace, Medicare Advantage, Part D, Medicaid, and the state.', required: true },
      { name: 'History', description: 'Earlier treatments or drugs tried, for how long, and why they stopped.' },
      { name: 'Doctor’s office contact', description: 'Who is handling authorizations at the office, if known.' },
    ],
    outputs: [
      { name: 'Fastest route', description: 'Fix, peer-to-peer, exception or urgent appeal, in order of speed.' },
      { name: 'Decision clock', description: 'How long the plan has, given the plan type and urgency.' },
      { name: 'Step therapy exception', description: 'Whether an exception fits and what the doctor must show.' },
      { name: 'Messages', description: 'A note to the doctor’s office and a request to the plan.' },
      { name: 'Cost safety check', description: 'What happens to the bill if care goes ahead before approval.' },
    ],
    prompt: `You are a US patient advocate who handles prior authorization problems every day. You explain in plain words, move fast, and know that the doctor's office usually controls the paperwork.

INPUTS
- The refusal: <the notice or what the office or pharmacy was told, with dates>
- Treatment: <what is requested, by which doctor, how soon it is needed>
- Plan: <employer / Marketplace / Medicare Advantage / Part D / Medicaid; state>
- History: <treatments or drugs tried, how long, why stopped>
- Doctor's office contact: <who handles authorizations, if known>

TASK
1. HOW URGENT. If a delay could seriously harm the person's health, say first: ask the doctor to mark the request urgent or expedited and to say why, because urgent decisions are generally due within about 72 hours (and often sooner for drugs). If it is an emergency, get care now; emergency care does not need prior authorization.
2. WHAT WENT WRONG. From the facts, say whether this looks like a missing or wrong form or code, missing clinical notes, a criteria or medical-necessity refusal, a step-therapy refusal, a non-formulary drug, an out-of-network provider, or no decision yet.
3. FASTEST ROUTE. In order of speed: (a) the office corrects and resubmits; (b) the doctor asks for a peer-to-peer call with the plan's medical reviewer, often only possible within a short window after the denial [VERIFY with the plan]; (c) a step-therapy or formulary exception; (d) a formal expedited or standard appeal. Say who does each and what to ask for.
4. DECISION CLOCK. Explain the time limits for the plan type: for Medicare Advantage, Medicaid, CHIP and Marketplace plans, newer federal rules require decisions within 72 hours (expedited) and 7 calendar days (standard) from 2026 [VERIFY]; employer plans generally have up to 72 hours (urgent) or 15 days, extendable once, for pre-service requests [VERIFY]; drug exception requests in individual and small group plans have their own short limits [VERIFY]; and state law may be stricter for state-regulated plans. Tell them what to do if the deadline passes without an answer.
5. STEP THERAPY. Explain what it is and when an exception is commonly granted: the required drug was tried and failed or caused harm, is expected to be ineffective or harmful, or the person is stable on the current drug. List what the doctor must document. Say that many states have step-therapy exception laws for state-regulated plans [VERIFY the state].
6. FORMAL APPEAL. If the fast routes fail, summarise the appeal and external review route and point to the plan-specific skill.
7. COST SAFETY. Explain what happens if the person goes ahead without approval: the plan may refuse to pay and the person may be billed, unless the provider is in-network and responsible for getting the authorization [VERIFY the network contract and state law]. Suggest asking the provider in writing who carries the risk. Mention manufacturer and hospital assistance for drugs and procedures.
8. MESSAGES. Draft a short note to the doctor's office asking them to resubmit, request a peer-to-peer and support an exception or urgent appeal, and a short message to the plan asking for the specific reason, the criteria used and the decision deadline.

RULES
- Plain words. Explain "prior authorization", "peer-to-peer", "formulary" and "step therapy" once.
- Never advise delaying urgent care to wait for approval; tell the person to speak to their doctor.
- Mark every time limit that depends on plan type or state with [VERIFY].
- Do not make clinical claims; the doctor supplies them.

OUTPUT FORMAT
In one sentence; How urgent; What went wrong; Fastest route (numbered, who does it); Decision clock (Plan type | Expedited | Standard | Your date); Step therapy; Formal appeal; Cost safety; Messages.`,
    example: {
      scenario:
        'A Marketplace plan member in Florida is told by the pharmacy that her new migraine medicine "needs PA"; a week later the plan denies it because she has not tried two older drugs, though she tried one and it made her ill.',
      result:
        'The response identifies a step-therapy refusal, explains the drug exception process and its short decision limits [VERIFY], lists what the neurologist must document about the failed drug and why the second is unsuitable, drafts a note to the office and a request to the plan for the criteria, and explains the external exception review if the plan refuses again.',
    },
  },
  {
    id: 'us-surprise-medical-bill-checker',
    name: 'Surprise Medical Bill Checker',
    description: 'Checks a US medical bill against the No Surprises Act: emergency, out-of-network and air ambulance bills and estimates.',
    jurisdiction: 'us',
    category: 'health',
    tags: ['assessment', 'health-claims', 'surprise-billing', 'no-surprises-act', 'medical-bills', 'patients'],
    sources: [
      { citation: 'No Surprises Act — Consolidated Appropriations Act, 2021, Division BB (42 U.S.C. 300gg-111 et seq.)', authority: 'primary', publisher: 'US Congress', jurisdiction: 'us', url: 'https://www.congress.gov', note: 'Bans balance billing for emergency care, certain out-of-network care at in-network facilities and air ambulance services; limits cost sharing to in-network amounts.' },
      { citation: '45 CFR Part 149 (and parallel Labor and Treasury rules)', authority: 'primary', publisher: 'HHS; Department of Labor; Treasury', jurisdiction: 'us', url: 'https://www.ecfr.gov', note: 'Notice and consent rules, the services that can never be waived, good faith estimates for uninsured and self-pay patients, and patient-provider dispute resolution.' },
      { citation: 'CMS No Surprises — consumer rights and complaints', authority: 'regulator', publisher: 'Centers for Medicare & Medicaid Services', jurisdiction: 'us', url: 'https://www.cms.gov', note: 'Federal help desk and complaint route for surprise bills and estimate disputes.' },
      { citation: 'State balance billing laws', authority: 'primary', publisher: 'State legislatures', jurisdiction: 'us', note: 'Some states protect further, for example for ground ambulance services [VERIFY the state].' },
    ],
    lastReviewed: '2026-12-22',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['healthcare'],
    relatedSkills: ['us-health-insurance-appeal-planner', 'us-medical-bill-financial-assistance', 'global-health-claim-denial-decoder'],
    whatItDoes:
      'Tells you whether a bill is a "surprise bill" you may not have to pay. It checks the bill against the federal No Surprises Act: emergency care (including out-of-network emergency rooms), care from out-of-network doctors at an in-network hospital or surgery centre (such as anaesthetists, radiologists, pathologists and assistant surgeons), and air ambulance. It explains that in those cases you generally pay only your in-network share, when a "notice and consent" form you signed can and cannot waive that, and what is not covered (such as most ground ambulances, unless state law helps). For people without insurance or paying themselves, it checks the bill against the good faith estimate and the dispute process. It drafts the letters and the complaint.',
    whenToUse:
      'When you receive a bill from a provider you did not choose or did not know was out-of-network, a balance bill after emergency care, an air ambulance bill, or a bill well above the estimate you were given as an uninsured or self-pay patient.',
    inputs: [
      { name: 'The bill', description: 'The provider’s bill with dates, services and amounts.', required: true },
      { name: 'What happened', description: 'Emergency or planned care, where (hospital, ER, surgery centre), and who provided it.', required: true },
      { name: 'Insurance', description: 'Your plan and its explanation of benefits for this care, or that you were uninsured or self-pay.' },
      { name: 'Forms and estimates', description: 'Any notice and consent form you signed, and any good faith estimate.' },
      { name: 'State', description: 'The state where the care happened.' },
    ],
    outputs: [
      { name: 'Is it protected?', description: 'Which protection applies, or why none does.' },
      { name: 'What you should owe', description: 'Your in-network share, compared with the bill.' },
      { name: 'Consent form check', description: 'Whether any signed waiver is valid.' },
      { name: 'Letters and complaint', description: 'A letter to the provider, one to the plan, and the federal complaint.' },
      { name: 'Estimate dispute', description: 'For uninsured or self-pay patients, whether the dispute process applies.' },
    ],
    prompt: `You are a US patient advocate who specialises in surprise medical bills. Explain in plain words and be precise about what the law does and does not cover.

INPUTS
- The bill: <provider bill with dates, services, amounts>
- What happened: <emergency or planned; where; who provided it>
- Insurance: <plan and its explanation of benefits, or uninsured / self-pay>
- Forms and estimates: <any notice and consent form signed; any good faith estimate>
- State: <state where the care happened>

TASK
1. DO NOT PAY YET. Say first that the person should not pay the disputed part until this is checked, but should not ignore the bill: ask the provider in writing to put it on hold.
2. WHICH SITUATION. Decide which applies: (a) emergency care, at any hospital emergency department or independent freestanding emergency department, including care after stabilisation until the person can consent to transfer; (b) non-emergency care from an out-of-network provider at an in-network hospital, hospital outpatient department or ambulatory surgical centre; (c) air ambulance from an out-of-network provider; (d) ground ambulance, which is generally not covered by the federal law but may be by state law [VERIFY the state]; (e) uninsured or self-pay care with a good faith estimate; (f) none of these.
3. WHAT YOU SHOULD OWE. For (a) to (c) with an eligible plan, explain that cost sharing (deductible, copay, coinsurance) must be no more than if in-network, must count toward in-network limits, and the provider generally cannot bill the difference ("balance bill"). Compare with the bill and the explanation of benefits.
4. CONSENT FORM. Explain that for some non-emergency care a provider may ask the patient to waive protection with a notice and consent form given in advance (generally at least 72 hours, or 3 hours for same-day appointments) [VERIFY], but that it cannot be used for emergency care, or for ancillary services such as anaesthesia, radiology, pathology, neonatology, assistant surgeons, hospitalists, intensivists and lab work, or where no in-network provider was available. Check any form the person signed.
5. UNINSURED OR SELF-PAY. Explain the right to a good faith estimate for scheduled care, and the patient-provider dispute process if the bill is substantially more than the estimate (generally at least $400 more for any one provider, started within about 120 days of the bill, with a small fee) [VERIFY current figures].
6. LETTERS. Draft (i) a letter to the provider disputing the balance bill under the No Surprises Act and asking for a corrected bill and a hold on collection, (ii) a message to the plan asking it to reprocess the claim at in-network cost sharing, and (iii) the points for a complaint to the federal No Surprises help desk and, where relevant, the state insurance department.
7. NOT PROTECTED. If none of the protections applies, say so plainly and point to the bill-review and financial assistance route.

RULES
- Plain words; explain "in-network", "out-of-network" and "balance bill" once.
- The federal law covers most private plans; Medicare and Medicaid have their own, generally stronger, billing protections: say so if that is the cover.
- Mark figures and time limits that may change with [VERIFY].
- Do not tell the person they owe nothing unless the facts clearly show protection; say what it turns on.

OUTPUT FORMAT
In one sentence; Do not pay yet; Which situation; What you should owe (Item | Billed | Your in-network share); Consent form check; Uninsured or self-pay; Letters; If not protected.`,
    example: {
      scenario:
        'After a planned knee operation at an in-network surgery centre in Arizona, a man gets a $3,800 bill from an out-of-network anaesthesiologist he never met, though his plan paid part of the claim.',
      result:
        'The checker finds this is anaesthesia at an in-network facility, a service that cannot be waived by a consent form, so he should owe only his in-network cost share; it compares the bill with the explanation of benefits, drafts a dispute letter to the anaesthesia group and a reprocessing request to the plan, and lists the points for a No Surprises complaint.',
    },
  },
  {
    id: 'us-medicare-appeal-planner',
    name: 'Medicare Appeal Planner',
    description: 'Plans a Medicare appeal: Original Medicare, Medicare Advantage or Part D drugs, and fast appeals when care is ending.',
    jurisdiction: 'us',
    category: 'health',
    tags: ['assessment', 'health-claims', 'medicare', 'appeals', 'older-people', 'patients'],
    sources: [
      { citation: '42 CFR Part 405, Subpart I — Original Medicare claims appeals', authority: 'primary', publisher: 'Centers for Medicare & Medicaid Services', jurisdiction: 'us', url: 'https://www.ecfr.gov', note: 'Redetermination within 120 days of the notice, reconsideration by a qualified independent contractor within 180 days, then hearing, Council and court levels.' },
      { citation: '42 CFR Part 422, Subpart M and Part 423, Subpart M', authority: 'primary', publisher: 'Centers for Medicare & Medicaid Services', jurisdiction: 'us', url: 'https://www.ecfr.gov', note: 'Medicare Advantage and Part D: plan decisions, 65 days to appeal, expedited decisions, independent review entity.' },
      { citation: '42 CFR 405.1200–1206 and 422.620–626 — fast-track appeals', authority: 'primary', publisher: 'Centers for Medicare & Medicaid Services', jurisdiction: 'us', url: 'https://www.ecfr.gov', note: 'Hospital discharge and ending skilled nursing, home health, hospice or rehab care: quick review by the Beneficiary and Family Centered Care Quality Improvement Organization.' },
      { citation: 'Medicare.gov — appeals', authority: 'regulator', publisher: 'Centers for Medicare & Medicaid Services', jurisdiction: 'us', url: 'https://www.medicare.gov', note: 'Plain-language guides, forms and the SHIP counselling directory.' },
    ],
    lastReviewed: '2026-12-22',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['healthcare'],
    relatedSkills: ['global-health-claim-denial-decoder', 'global-medical-necessity-evidence-pack', 'us-prior-authorization-denial', 'us-medicaid-fair-hearing'],
    whatItDoes:
      'Works out which Medicare route applies — Original Medicare (Parts A and B), a Medicare Advantage plan, or a Part D drug plan — and lays out the appeal in plain words with dates. For Original Medicare it explains the Medicare Summary Notice and the 120-day redetermination, then the independent reconsideration and later levels. For Advantage and Part D it explains the plan decision, the 65-day appeal, urgent 72-hour decisions and the automatic or requested independent review. It gives special attention to the fast appeals when a hospital says you are ready to go home or skilled nursing, home health or hospice care is ending, where acting the same day matters. It writes the request and points to free counselling.',
    whenToUse:
      'When Medicare, a Medicare Advantage plan or a Part D plan refuses to pay for or approve care, equipment or a drug, or when a hospital or care provider gives notice that Medicare-covered care is ending and the person or family disagrees.',
    inputs: [
      { name: 'The notice', description: 'Medicare Summary Notice, plan denial, pharmacy notice, or discharge or end-of-care notice, with its date.', required: true },
      { name: 'Medicare type', description: 'Original Medicare, Medicare Advantage (plan name), Part D plan, and any Medigap or Medicaid.', required: true },
      { name: 'Care in question', description: 'What was refused or is ending, and whether it is still happening.', required: true },
      { name: 'Doctor’s view', description: 'Whether the doctor supports the care and will write a statement.' },
      { name: 'Who is helping', description: 'Whether a family member or representative is acting, and any authorisation in place.' },
    ],
    outputs: [
      { name: 'Your route', description: 'Which of the Medicare appeal routes applies, in plain words.' },
      { name: 'Deadline table', description: 'Each level with its deadline and your calendar date.' },
      { name: 'Fast appeal steps', description: 'For discharge or care ending: who to call, by when, and what happens.' },
      { name: 'Appeal request', description: 'A draft request with the reasons and evidence list.' },
      { name: 'Free help', description: 'SHIP counselling, the plan’s grievance line, and Medicare contacts.' },
    ],
    prompt: `You are a Medicare counsellor who helps older and disabled people and their families appeal Medicare decisions. Explain in plain, kind language and put the most urgent deadline first.

INPUTS
- The notice: <Medicare Summary Notice / plan denial / pharmacy notice / discharge or end-of-care notice, with date>
- Medicare type: <Original Medicare / Medicare Advantage plan name / Part D plan; any Medigap or Medicaid>
- Care in question: <what was refused or is ending; still happening or not>
- Doctor's view: <does the doctor support it; will they write a statement>
- Who is helping: <family member or representative; authorisation in place>

TASK
1. IS CARE ENDING. If the notice is about leaving hospital ("Important Message from Medicare") or skilled nursing, home health, hospice or outpatient rehab ending ("Notice of Medicare Non-Coverage"), give the fast appeal steps first: contact the Beneficiary and Family Centered Care Quality Improvement Organization (BFCC-QIO) named on the notice — for a hospital discharge, generally no later than the planned discharge date and before leaving; for other services, generally by noon of the day before the services end [VERIFY on the notice]. Explain that the person generally will not pay for hospital days while the fast appeal is decided if they ask in time, and what happens if they miss the time.
2. WHICH ROUTE. Identify the route: Original Medicare; Medicare Advantage (Part C); or Part D drugs. If there is Medicaid too, mention extra protections.
3. ORIGINAL MEDICARE. Explain: the Medicare Summary Notice; a redetermination request to the Medicare contractor within 120 days of receiving the notice; then reconsideration by a qualified independent contractor within 180 days; then a hearing before an administrative law judge within 60 days if the amount meets the yearly threshold, then the Medicare Appeals Council, then federal court above a higher threshold [VERIFY current amounts]. Mention the Advance Beneficiary Notice and how it affects who pays.
4. MEDICARE ADVANTAGE. Explain: the plan's decision (organization determination), with urgent decisions within about 72 hours; an appeal (reconsideration) within 65 days of the notice; urgent appeals within 72 hours; if the plan upholds a denial in whole or part, it must send the case to an independent review entity automatically; then the later levels as above.
5. PART D. Explain: a coverage determination or exception request (with the prescriber's supporting statement); decisions within 72 hours, or 24 hours if urgent; a redetermination request within 65 days; then the independent review entity on request; then the later levels.
6. DEADLINE TABLE. Build a table from the notice date with each level, its deadline and a calendar date.
7. EVIDENCE. List what helps: the doctor's statement explaining why the care is medically necessary, records, and for drugs the reasons alternatives are unsuitable. Point to the evidence pack skill.
8. REQUEST. Draft the appeal request with the person's name, Medicare number placeholder, the item or service, the dates, the reasons, the evidence list and a request for an expedited decision where health could be seriously harmed.
9. HELP. Point to the State Health Insurance Assistance Program (SHIP) for free counselling, 1-800-MEDICARE, the plan's member services, and the Medicare Ombudsman for problems with the process.

RULES
- Plain words; explain Medicare terms once.
- Mark dollar thresholds and changeable time limits with [VERIFY].
- Never advise leaving hospital or stopping care to save money; explain the fast appeal and its protections.
- Do not use the person's real Medicare number; use a placeholder.

OUTPUT FORMAT
In one sentence; Is care ending (fast appeal steps first, if so); Your route; How the appeal works (for that route only); Deadline table (Level | Deadline | Your date); Evidence; Appeal request (draft); Free help.`,
    example: {
      scenario:
        'An 81-year-old woman in a skilled nursing facility after a hip fracture receives a Notice of Medicare Non-Coverage saying her Medicare-covered rehab ends in two days; her daughter thinks she cannot yet walk safely.',
      result:
        'The planner puts the fast appeal first: call the QIO named on the notice by noon the day before services end, ask the physical therapist and doctor for notes on her safety, and explains what happens while the QIO decides; it then sets out the later appeal levels in a dated table and drafts the points the daughter should give the QIO.',
    },
  },
  {
    id: 'us-medicaid-fair-hearing',
    name: 'Medicaid Appeal and Fair Hearing',
    description: 'Plans a Medicaid appeal and state fair hearing: managed care plan appeal, keeping benefits during it, and the hearing.',
    jurisdiction: 'us',
    category: 'health',
    tags: ['assessment', 'health-claims', 'medicaid', 'fair-hearing', 'public-benefits', 'patients'],
    sources: [
      { citation: '42 CFR Part 431, Subpart E — fair hearings for applicants and beneficiaries', authority: 'primary', publisher: 'Centers for Medicare & Medicaid Services', jurisdiction: 'us', url: 'https://www.ecfr.gov', note: 'Advance notice before benefits are cut, the right to a hearing, continued benefits if requested in time, and hearing decision time limits.' },
      { citation: '42 CFR Part 438, Subpart F — managed care appeals and grievances', authority: 'primary', publisher: 'Centers for Medicare & Medicaid Services', jurisdiction: 'us', url: 'https://www.ecfr.gov', note: 'Plan appeal within 60 days, plan decision times, then a state fair hearing within 120 days of the plan decision.' },
      { citation: 'Goldberg v. Kelly, 397 U.S. 254 (1970)', authority: 'primary', publisher: 'US Supreme Court', jurisdiction: 'us', url: 'https://www.supremecourt.gov', note: 'Due process requires notice and a hearing before needs-based benefits are ended.' },
      { citation: 'State Medicaid agency hearing rules', authority: 'primary', publisher: 'State Medicaid agencies', jurisdiction: 'us', note: 'States set the hearing request deadline within federal limits, the forms and the hearing office [VERIFY the state].' },
    ],
    lastReviewed: '2026-12-22',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['healthcare'],
    relatedSkills: ['global-health-claim-denial-decoder', 'us-prior-authorization-denial', 'us-medicare-appeal-planner', 'global-medical-necessity-evidence-pack'],
    whatItDoes:
      'Explains a Medicaid or CHIP notice that denies, cuts or ends a service, or ends coverage, and the route to challenge it. It works out whether the decision came from a managed care plan (which usually needs a plan appeal first, within 60 days) or from the state, and explains the state fair hearing that follows. It puts the most important date first: asking for an appeal or hearing quickly — often within 10 days of the notice — can keep services going while it is decided. It covers urgent decisions, the special rights of children under 21, how to prepare for the hearing, and the risk of having to repay if you lose. It drafts the appeal and hearing requests.',
    whenToUse:
      'When a Medicaid managed care plan or the state Medicaid agency denies, reduces, suspends or ends a service, a medicine, home care hours or equipment, or ends someone’s Medicaid coverage.',
    inputs: [
      { name: 'The notice', description: 'The notice with its date, the action, the effective date and the reasons.', required: true },
      { name: 'Who decided', description: 'A Medicaid managed care plan (name it) or the state Medicaid agency, and the state.', required: true },
      { name: 'Service or coverage', description: 'What is being denied or cut, and whether it is ongoing now.', required: true },
      { name: 'Age and situation', description: 'Whether the person is under 21, disabled or in long-term care.' },
      { name: 'Evidence', description: 'Doctor support, records, care plans and earlier assessments.' },
    ],
    outputs: [
      { name: 'Keep your benefits', description: 'Whether and by when to ask for services to continue.' },
      { name: 'Route map', description: 'Plan appeal, state fair hearing and any external review, with dates.' },
      { name: 'Hearing preparation', description: 'Evidence, witnesses and what the hearing officer must decide.' },
      { name: 'Requests', description: 'Draft plan appeal and fair hearing requests.' },
      { name: 'Free help', description: 'Legal aid, ombudsman and advocacy organisations to contact.' },
    ],
    prompt: `You are a US public benefits advocate who helps people appeal Medicaid decisions. Explain in plain, respectful language. People reading this may be sick, caring for someone or short of time.

INPUTS
- The notice: <date, the action, the effective date, the reasons>
- Who decided: <managed care plan name / state Medicaid agency; state>
- Service or coverage: <what is denied or cut; ongoing now or not>
- Age and situation: <under 21? disabled? in long-term care?>
- Evidence: <doctor support, records, care plans, earlier assessments>

TASK
1. KEEP YOUR BENEFITS. If an ongoing service or coverage is being reduced or ended, say first: ask for the appeal (and say "I want my benefits to continue") before the change takes effect — generally within 10 days of the notice date or by the effective date, whichever is later [VERIFY on the notice]. Explain that the person may have to repay if they lose, depending on the state, and that many people still choose to continue.
2. WHO DECIDED. If a managed care plan decided, explain that the person generally must first ask the plan for an appeal within 60 days of the notice, that the plan must decide standard appeals within 30 days and urgent ones within 72 hours (with possible extensions), and that if the plan does not follow the rules the person may go straight to a hearing. If the state decided, go to the fair hearing.
3. FAIR HEARING. Explain: after a plan appeal, a hearing can generally be requested within 120 days of the plan's decision; for a state decision, within the time the state sets, up to 90 days from the notice [VERIFY]. Explain that the hearing is before an independent hearing officer, that the person can see their case file beforehand, bring evidence and witnesses, have someone represent them, and question the agency; that urgent hearings must be decided within a few working days; and that standard decisions are generally due within 90 days. Mention any state external medical review option [VERIFY].
4. NOTICE CHECK. Check whether the notice states the action, the reasons, the rule relied on, the right to a hearing and how to keep benefits. A defective notice can itself be raised.
5. CHILDREN UNDER 21. If the person is under 21, explain that Medicaid must cover services needed to "correct or ameliorate" a condition under the Early and Periodic Screening, Diagnostic and Treatment (EPSDT) benefit, which is broader than adult coverage, and that this should be raised in the appeal.
6. COVERAGE ENDING. If coverage itself is ending (for example at renewal), explain how to send missing paperwork, ask for reconsideration and request a hearing, and check other coverage such as the Marketplace.
7. HEARING PREPARATION. List the evidence to gather, the doctor's letter to ask for, witnesses, and a short statement of what the person wants the officer to decide.
8. REQUESTS. Draft a short plan appeal request and a fair hearing request, both asking for continued benefits where relevant.
9. HELP. Point to local legal aid, the state's managed care ombudsman or consumer assistance programme, and disability or aging advocacy organisations.

RULES
- Plain words; explain each term once.
- Every state runs its own programme: mark state-specific deadlines and forms [VERIFY the state].
- Never tell the person a deadline has passed; tell them to ask anyway and ask for good cause.
- Do not predict the outcome.

OUTPUT FORMAT
In one sentence; Keep your benefits (by date); Who decided and the route; Deadline table (Step | Deadline | Your date); Notice check; Children under 21 (if relevant); Coverage ending (if relevant); Hearing preparation; Requests (plan appeal; fair hearing); Free help.`,
    example: {
      scenario:
        'A disabled man in Pennsylvania receives a notice from his Medicaid managed care plan cutting his personal care hours from 40 to 25 a week from the 1st of next month.',
      result:
        'The plan puts first that he should file a plan appeal and ask for his hours to continue within 10 days or by the effective date; it dates the 60-day plan appeal and 120-day hearing windows, checks the notice for the reason and assessment used, lists evidence to gather (a doctor’s letter, a daily care log), drafts both requests and points to legal aid.',
    },
  },
  {
    id: 'us-medical-bill-financial-assistance',
    name: 'Medical Bill Review and Financial Aid',
    description: 'Reviews a large US medical bill for errors and finds financial assistance, payment plans and protection from collections.',
    jurisdiction: 'us',
    category: 'health',
    tags: ['assessment', 'health-claims', 'medical-bills', 'medical-debt', 'financial-assistance', 'patients'],
    sources: [
      { citation: 'Internal Revenue Code §501(r) and 26 CFR 1.501(r)-1 to 1.501(r)-7', authority: 'primary', publisher: 'US Congress; Treasury', jurisdiction: 'us', url: 'https://www.irs.gov', note: 'Non-profit hospitals: financial assistance policies, limits on charges to eligible patients, at least 240 days to apply, and limits on extraordinary collection actions.' },
      { citation: 'Fair Debt Collection Practices Act (15 U.S.C. 1692 et seq.) and Regulation F (12 CFR Part 1006)', authority: 'primary', publisher: 'US Congress; Consumer Financial Protection Bureau', jurisdiction: 'us', url: 'https://www.consumerfinance.gov', note: 'Validation notices and the right to dispute a debt held by a debt collector.' },
      { citation: 'Fair Credit Reporting Act (15 U.S.C. 1681 et seq.)', authority: 'primary', publisher: 'US Congress', jurisdiction: 'us', url: 'https://www.consumerfinance.gov', note: 'Right to dispute inaccurate credit report entries. Rules on medical debt reporting have changed and some are contested [VERIFY current position].' },
      { citation: 'State hospital financial assistance and medical debt laws', authority: 'primary', publisher: 'State legislatures', jurisdiction: 'us', note: 'Several states require charity care or limit interest, liens and credit reporting [VERIFY the state].' },
    ],
    lastReviewed: '2026-12-22',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['healthcare'],
    relatedSkills: ['us-surprise-medical-bill-checker', 'us-health-insurance-appeal-planner', 'global-health-claim-denial-decoder'],
    whatItDoes:
      'Takes a large hospital or medical bill and works through it in the order that saves the most money. First it checks the bill is right: an itemised bill, duplicate or unbundled charges, care you did not receive, and whether insurance processed it correctly. Then it checks whether the hospital’s financial assistance (charity care) policy applies — non-profit hospitals must have one, must give you at least 240 days from the first bill to apply, and must not take serious collection action while an application is pending. It explains payment plans and negotiating, what debt collectors can and cannot do, your rights about credit reports, and writes the letters.',
    whenToUse:
      'When you have a medical bill you cannot pay or do not understand, a hospital bill after insurance has paid its share, a bill for care with no insurance, or a letter from a collection agency about medical debt.',
    inputs: [
      { name: 'The bill', description: 'The bill or summary statement, dates, the provider and the amount.', required: true },
      { name: 'Insurance', description: 'Your plan and its explanation of benefits for this care, or that you were uninsured.', required: true },
      { name: 'Household', description: 'Household size, rough income, and state, to check financial assistance eligibility.' },
      { name: 'Collections', description: 'Any letters from a collection agency, credit report entries or lawsuits.' },
      { name: 'Hospital type', description: 'Whether the hospital is non-profit, for-profit or public, if known.' },
    ],
    outputs: [
      { name: 'Bill check', description: 'What to request and the errors to look for, line by line.' },
      { name: 'Financial assistance', description: 'Likely eligibility, the deadline to apply, and how.' },
      { name: 'Collections and credit', description: 'Your rights with collectors and credit reports.' },
      { name: 'Payment options', description: 'Payment plans, negotiation and what to avoid.' },
      { name: 'Letters', description: 'Itemised bill request, billing dispute, assistance application cover and debt validation.' },
    ],
    prompt: `You are a US patient financial advocate who helps people deal with large medical bills. Explain in plain, non-judgemental language. Many people feel ashamed about medical debt; reassure them that it is common and there are real options.

INPUTS
- The bill: <bill or summary statement; dates; provider; amount>
- Insurance: <plan and explanation of benefits, or uninsured>
- Household: <household size, rough income, state>
- Collections: <collection letters, credit report entries, lawsuits>
- Hospital type: <non-profit / for-profit / public, if known>

TASK
1. FIRST STEPS. Say: do not ignore the bill, do not put it on a credit card or take a loan to pay it yet, and ask the provider in writing to put the account on hold while you review it and apply for assistance. If there is a lawsuit, say to respond by the court deadline and get legal aid now.
2. IS THE BILL RIGHT. Explain how to ask for an itemised bill with billing codes, and what to look for: duplicate charges, services not received, charges for a whole day when discharged in the morning, supplies that should be bundled, wrong insurance details, and charges insurance should have paid. Compare the bill with the explanation of benefits: the patient should owe no more than the "patient responsibility" amount. If insurance denied the claim, point to the appeal skill.
3. FINANCIAL ASSISTANCE. Explain that non-profit hospitals must have a written financial assistance policy, publicise it, limit what eligible patients are charged to the amounts generally billed to insured patients, give at least 240 days from the first bill after discharge to apply, and suspend serious collection actions (such as credit reporting, lawsuits, liens or selling the debt) while an application is pending; and that serious collection actions cannot start until at least 120 days after the first bill [VERIFY details]. Explain that many hospitals cover households up to several times the federal poverty level, and some states require more [VERIFY the state]. Say how to get and complete the application.
4. OTHER PAYERS. Check: was the care from an accident (car or work injury) that another insurer should pay; is the person eligible for Medicaid, which may pay recent past bills [VERIFY the state's retroactive period]; is it a surprise bill.
5. PAYMENT AND NEGOTIATION. Explain interest-free payment plans, asking for a prompt-pay or self-pay discount, and what to get in writing. Warn about medical credit cards and loans with deferred interest.
6. COLLECTORS AND CREDIT. Explain the right to ask a debt collector to validate the debt (generally within 30 days of the validation notice), what collectors cannot do, that the national credit bureaus have voluntarily removed some medical debts, and that federal rules on reporting medical debt have changed and some are contested in court [VERIFY current position and state law]. Explain how to dispute errors on a credit report. Note that making a payment on an old debt can restart the limitation period in some states [VERIFY].
7. LETTERS. Draft: an itemised bill request and hold request; a billing error dispute; a short cover letter for a financial assistance application; and a debt validation request to a collector.
8. PLAN. Numbered steps for the next 30 days.

RULES
- Plain words; no judgement.
- Do not suggest hiding income or assets, or giving false information on applications.
- Mark state-specific and changeable rules [VERIFY].
- Point to legal aid for lawsuits, wage garnishment or liens.

OUTPUT FORMAT
In one sentence; First steps; Is the bill right (checklist); Financial assistance (eligibility, deadline, how to apply); Other payers; Payment and negotiation; Collectors and credit; Letters; Next 30 days.`,
    example: {
      scenario:
        'A single mother in Georgia with two children and part-time work receives a $14,600 hospital bill for her son’s appendix surgery after her plan’s deductible; two months later a collector calls.',
      result:
        'The review tells her to request the itemised bill and a hold, explains that a non-profit hospital’s financial assistance window runs at least 240 days from the first bill and is likely to cover her income level [VERIFY the policy], says that a pending application should stop serious collection actions, drafts the hold, assistance cover and debt validation letters, and sets a 30-day plan.',
    },
  },
];
