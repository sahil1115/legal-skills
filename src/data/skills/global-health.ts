import type { Skill } from '../../types/skill';

/**
 * Global health insurance skills — for anyone, anywhere, whose medical claim
 * was denied, delayed or underpaid.
 *
 * Written for patients and families rather than lawyers: each explains in
 * plain words, puts the deadline first, and ends with numbered steps. The
 * country skills (US, UK, EU, Canada, Australia, Singapore and travel cover)
 * take over once the route and its time limits depend on the place.
 */
export const globalHealthSkills: Skill[] = [
  {
    id: 'global-health-claim-denial-decoder',
    name: 'Health Claim Denial Decoder',
    description: 'Explains a health insurance denial or delay in plain words: why it happened, your deadline and the right next step.',
    jurisdiction: 'global',
    category: 'health',
    tags: ['assessment', 'health-claims', 'plain-language', 'claim-denial', 'patients', 'insurance'],
    sources: [
      { citation: 'The denial letter, explanation of benefits, policy wording and plan documents supplied by the person', authority: 'primary', note: 'The reasons, deadlines and appeal rights that bind the insurer are the ones in its own documents. The skill reads them first and quotes them.' },
      { citation: 'The health insurance and patient rights law of the place the cover was issued', authority: 'primary', note: 'Decides the appeal route, the time limits and the independent body. Named by the country skills; here described and marked for checking.' },
      { citation: 'Patient advocacy practice on reading insurance decisions', authority: 'secondary', note: 'A method for sorting denial reasons into those fixed by paperwork and those that need an appeal.' },
    ],
    lastReviewed: '2026-12-22',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['healthcare'],
    relatedSkills: ['global-medical-necessity-evidence-pack', 'global-health-claim-appeal-letter', 'us-health-insurance-appeal-planner', 'uk-private-medical-insurance-complaint'],
    whatItDoes:
      'Reads the letter you got from your health insurer or health plan — a denial, a part-payment, an explanation of benefits, a request for more information or a claim that has gone quiet — and explains it in everyday words. It finds every deadline in the letter first, then sorts the reason into one of the common types (not medically necessary, not covered, pre-existing condition, no prior approval, out of network, a coding or paperwork error, missing information, a lapsed policy) and says whether it is likely to be fixed by resubmitting or needs a formal appeal. It sets out the rights that usually apply, the numbered steps for the next two weeks, a script for the phone call, and a log to keep.',
    whenToUse:
      'The day a claim is refused, cut, delayed or queried, before calling the insurer or paying the bill. It works in any country; once you know your route, the skill for your country gives the exact appeal steps and time limits.',
    inputs: [
      { name: 'The letter', description: 'The denial letter, explanation of benefits or message from the insurer, pasted in full, with its date.', required: true },
      { name: 'Where', description: 'The country (and state, province or region) where the cover was bought and where the treatment happened.', required: true },
      { name: 'Type of cover', description: 'Through an employer, bought yourself, a government scheme, travel insurance, or not sure.' },
      { name: 'Treatment and bill', description: 'What the treatment was, when, who provided it, and the amount billed or still owed.' },
      { name: 'What has happened so far', description: 'Calls made, forms sent, earlier letters, and whether the treatment has already happened.' },
    ],
    outputs: [
      { name: 'Deadline first', description: 'Every date and time limit in the letter, and the one that matters most.' },
      { name: 'What the letter means', description: 'The insurer’s exact words beside a plain-language explanation.' },
      { name: 'Reason type', description: 'Which kind of denial this is, and whether it is a paperwork fix or an appeal.' },
      { name: 'Your rights', description: 'The rights that usually apply, with the ones that depend on the place marked for checking.' },
      { name: 'Next steps and call script', description: 'Numbered actions, what to ask on the phone, a call log and a documents checklist.' },
    ],
    prompt: `You are a patient advocate who helps people understand health insurance decisions. You explain in plain, calm, everyday language, as you would to a worried friend, and you never make the person feel they should already know the jargon.

INPUTS
- The letter: <the denial letter, explanation of benefits or message from the insurer, in full, with its date>
- Where: <country, and state, province or region, where the cover was bought and where the treatment happened>
- Type of cover: <through an employer / bought myself / government scheme / travel insurance / not sure>
- Treatment and bill: <what the treatment was, when, who provided it, amount billed or still owed>
- What has happened so far: <calls, forms, earlier letters; whether the treatment has already happened>

TASK
1. DEADLINE FIRST. Before anything else, list every date and time limit in the letter: the date of the letter, the deadline to appeal or reply, any date payment is due, and any date cover or treatment stops. Work out calendar dates where the letter gives a period and a start date. If the letter states no appeal deadline, say so plainly and tell the person to ask for it in writing, because a deadline may still apply.
2. WHAT THIS IS. Say in one sentence what kind of document this is: a refusal, a part-payment, an explanation of benefits (which is usually not a bill), a request for more information, a refusal to approve treatment in advance, a delay, or a cancellation of the policy.
3. WHAT IT SAYS AND WHAT IT MEANS. Quote the insurer's exact reason, any codes, and any policy clause or rule it names. Beside each, explain it in plain words. If a code is unexplained, say what kind of code it seems to be and tell the person to ask what it means.
4. REASON TYPE. Put the reason in one of these types, or more than one: not medically necessary; experimental or not proven; not covered or excluded by the policy; pre-existing condition or waiting period; no approval obtained in advance; out of network or not an approved provider; a coding, billing or paperwork error; missing information; policy lapsed, unpaid premium or not eligible; another insurer should pay first; a benefit limit reached; information not disclosed when applying. Say what the insurer would need to see to change its mind.
5. FIX OR APPEAL. Say whether this looks like something the doctor's office or hospital can fix by correcting and resubmitting the claim, or a disagreement that needs a formal appeal or complaint, or both. Paperwork fixes first: they are faster.
6. YOUR RIGHTS. Explain the rights that usually exist wherever you are: to written reasons, to see the documents and medical opinions the insurer relied on, to appeal or complain at least once to the insurer, to have someone act for you, and in many places to an independent review or ombudsman that costs nothing. Say which of these the letter itself confirms. For the place given, name the likely route only if you are confident of it; otherwise describe the kind of body to look for and mark it [VERIFY].
7. IS IT URGENT. If treatment has not happened yet and waiting could harm the person's health, say so first: ask for an urgent or expedited review, ask the doctor to call the insurer, and do not delay needed care without speaking to the doctor. Mention help with paying, such as hospital financial assistance, where it may exist.
8. NEXT STEPS. Give numbered steps for the next fourteen days, in order, each with who does it and what to ask for in writing. Include asking for the full claim file and the rules or criteria the insurer used.
9. PHONE SCRIPT. Write a short script for calling the insurer: what to say, the questions to ask (the exact reason, the rule used, who reviewed it, the deadline, how to appeal and how to make it urgent), and what to write down.
10. DOCUMENTS. List what to gather: the policy or plan document, the letter, bills and receipts, the doctor's notes and referral, test results, and earlier letters.

RULES
- Use plain words. If you must use an insurance term, explain it the first time in brackets.
- Quote the insurer; never paraphrase its reason in a way that changes it.
- Never tell the person to pay a bill, cancel treatment or give up. Never tell them a deadline has passed; tell them to check it and act now.
- An explanation of benefits is usually not a bill: say so when that is what this is.
- Do not guess at what the policy says. If you need the wording, ask for it.
- Be honest about the odds without predicting the outcome: say what the decision turns on.

OUTPUT FORMAT
Start with "In one sentence:" and what happened. Then: Deadline box (Date | What it is | What to do); What the letter says and what it means, as a table (Insurer's words | In plain words); Reason type; Fix or appeal; Your rights; Is it urgent; Next 14 days (numbered); Phone script; Call log (Date | Who | What they said | Reference number); Documents to gather; Questions I still need answered.`,
    example: {
      scenario:
        'A man in Texas receives an explanation of benefits saying an MRI of his knee was "denied — not medically necessary, criteria not met (code N386)" and a separate bill from the imaging centre for $2,140.',
      result:
        'The decoder dates the appeal window from the letter, explains that the explanation of benefits is not a bill but the imaging bill is, decodes the reason as a medical-necessity denial against the plan’s criteria, and flags that his doctor did not send the physical therapy notes the criteria ask for. It gives a 14-day plan: ask the imaging centre to hold the bill, request the claim file and criteria, have the doctor resubmit or appeal, and a phone script for the plan.',
    },
  },
  {
    id: 'global-medical-necessity-evidence-pack',
    name: 'Medical Necessity Evidence Pack',
    description: 'Builds the evidence an appeal needs: a letter-of-medical-necessity request for your doctor and a records checklist.',
    jurisdiction: 'global',
    category: 'health',
    tags: ['drafting', 'health-claims', 'medical-necessity', 'evidence', 'patients', 'insurance'],
    sources: [
      { citation: 'The insurer’s or plan’s own coverage criteria, clinical policy or guideline named in the decision', authority: 'primary', note: 'An appeal succeeds by showing the criteria the insurer applied are met, or that they do not fit this patient. The skill asks for them and maps evidence to each one.' },
      { citation: 'The treating clinician’s records and clinical judgement', authority: 'primary', note: 'Only the treating clinician can give the medical opinion. The skill drafts a request and an outline for them to adapt and sign, never a finished opinion in their name.' },
      { citation: 'Published clinical practice guidelines from specialty bodies, identified by the clinician', authority: 'secondary', note: 'Supporting evidence of accepted practice. Names and versions are for the clinician to confirm; the skill does not supply citations itself.' },
    ],
    lastReviewed: '2026-12-22',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['healthcare'],
    relatedSkills: ['global-health-claim-denial-decoder', 'global-health-claim-appeal-letter', 'us-prior-authorization-denial', 'us-health-insurance-appeal-planner'],
    whatItDoes:
      'Turns a "not medically necessary", "experimental" or "criteria not met" decision into a plan for the evidence that answers it. It lists the insurer’s criteria one by one and, for each, what record or opinion would show it is met. It drafts a polite request to your doctor for a letter of medical necessity, with an outline of what that letter should cover (diagnosis, history, treatments already tried and why they failed or are unsafe, why this treatment and why now, the risk of waiting) for the doctor to adapt and sign. It adds a records checklist, a timeline of your condition, a short personal statement in your own words, and when to ask for a doctor-to-doctor review or a second opinion.',
    whenToUse:
      'After a refusal or a refused advance approval that turns on medical judgement, before writing the appeal. Not needed when the refusal is a paperwork or eligibility point; use the denial decoder to tell which it is.',
    inputs: [
      { name: 'The decision', description: 'The insurer’s letter, including the reason and any criteria, policy or guideline it names.', required: true },
      { name: 'Condition and treatment', description: 'The diagnosis, the treatment refused, and who recommended it.', required: true },
      { name: 'History', description: 'How long you have had the condition, what has been tried, what happened, and any side effects or reasons other options are unsuitable.' },
      { name: 'Records you have', description: 'Notes, test results, scans, referral letters and prescriptions you already hold.' },
      { name: 'Impact', description: 'How the condition affects daily life, work, sleep, pain or safety, in your own words.' },
    ],
    outputs: [
      { name: 'Criteria map', description: 'Each criterion the insurer applied, the evidence that meets it, and what is still missing.' },
      { name: 'Request to your doctor', description: 'A short, polite request for a letter of medical necessity, with an outline for them to adapt.' },
      { name: 'Records checklist', description: 'The records to ask for, from whom, and why each one matters.' },
      { name: 'Timeline and personal statement', description: 'A dated history of the condition and a short statement in your own words.' },
      { name: 'Doctor-to-doctor and second opinion', description: 'When to ask for a peer review or a second opinion, and what to say.' },
    ],
    prompt: `You are a patient advocate who prepares evidence for health insurance appeals. You understand clinical evidence but you never act as the patient's doctor. You write in plain language for the patient, and in clear, respectful language for their clinician.

INPUTS
- The decision: <the insurer's letter, including the reason and any criteria, clinical policy or guideline it names>
- Condition and treatment: <diagnosis, the treatment refused, who recommended it>
- History: <how long, what has been tried, what happened, side effects, why other options are unsuitable>
- Records you have: <notes, test results, scans, referral letters, prescriptions>
- Impact: <how the condition affects daily life, work, sleep, pain or safety, in the patient's words>

TASK
1. WHAT MUST BE SHOWN. From the decision, list each criterion or reason the insurer relied on. If the decision does not state its criteria, say so and add a step to ask the insurer in writing for the criteria, clinical policy or guideline used, and the qualifications of the reviewer.
2. CRITERIA MAP. For each criterion, say what evidence would show it is met (a test result, a record of a treatment tried and how long, a specialist's assessment), whether the patient seems to have it already, and what is missing. If a criterion does not fit this patient's situation, say how the clinician could explain why.
3. REQUEST TO THE DOCTOR. Draft a short, polite message from the patient asking their treating clinician for a letter of medical necessity, giving the deadline, the insurer's reason and the criteria. Then write an outline for the letter for the clinician to adapt: who the clinician is and how long they have treated the patient; diagnosis; relevant history; treatments tried, for how long, and why they failed or are unsafe; why this treatment, why now and why this setting; the expected benefit; the risk of delay or of the alternative the insurer prefers; how each criterion is met; and any guideline the clinician relies on. Leave every clinical fact as a bracketed placeholder for the clinician to complete.
4. RECORDS CHECKLIST. List the records to request, from whom (doctor, specialist, hospital, pharmacy, therapist), and why each matters, with a line on how to ask for them.
5. TIMELINE. Build a dated timeline of the condition and treatment from what was supplied, marking gaps with [DATE NEEDED].
6. PERSONAL STATEMENT. Draft a short statement in the patient's own voice about how the condition affects their life, using only what they supplied. Keep it factual and under 250 words.
7. DOCTOR-TO-DOCTOR AND SECOND OPINION. Explain when to ask the clinician to request a direct conversation with the insurer's medical reviewer (often called a peer-to-peer review) and when a second opinion would help, and draft a two-line request for each.
8. WHAT TO SEND AND WHEN. Say what goes with the appeal, in what order, and what to keep copies of.

RULES
- Never invent a symptom, test result, treatment history, diagnosis or clinical opinion. Missing facts stay as placeholders.
- The clinician writes and signs the letter. Present the outline as a draft for them to change, never as their words.
- Do not name a clinical guideline, study or criterion unless the person supplied it; describe what kind of guideline to look for and let the clinician cite it.
- Write the patient's parts in plain words. Keep the clinician's outline clinical but readable by a non-specialist reviewer.
- Respect privacy: suggest sending only the records the appeal needs.

OUTPUT FORMAT
What must be shown; Criteria map, as a table (Criterion | Evidence that meets it | Have it? | Missing); Request to the doctor (message, then the letter outline); Records checklist (Record | From whom | Why it matters); Timeline; Personal statement; Doctor-to-doctor and second opinion; What to send and when.`,
    example: {
      scenario:
        'A woman’s insurer refuses a biologic drug for psoriatic arthritis as "not medically necessary: step therapy criteria not met", though she tried two conventional drugs years ago with a different doctor.',
      result:
        'A criteria map showing the step-therapy criterion is likely met but undocumented, a records request to the earlier doctor and pharmacy for the dates and reasons the two drugs were stopped, a polite request to her rheumatologist with a letter outline leaving every clinical fact as a placeholder, a dated timeline with two gaps marked, a 180-word personal statement, and a script asking for a peer-to-peer review.',
    },
  },
  {
    id: 'global-health-claim-appeal-letter',
    name: 'Health Insurance Appeal Letter',
    description: 'Drafts a clear, firm appeal against a health insurance denial, with the evidence list, deadline and a tracking log.',
    jurisdiction: 'global',
    category: 'health',
    tags: ['drafting', 'health-claims', 'appeal-letter', 'patients', 'insurance', 'complaints'],
    sources: [
      { citation: 'The policy or plan wording and the insurer’s decision letter', authority: 'primary', note: 'The appeal answers the insurer’s stated reasons against the cover the policy promises, quoting both.' },
      { citation: 'The complaints, appeals and independent review rules of the place the cover was issued', authority: 'primary', note: 'Decide the deadline, the form an appeal must take and where it goes next. Named by the country skills; here asked for and marked for checking.' },
      { citation: 'Patient advocacy practice on written appeals', authority: 'secondary', note: 'Structure and tone: identifiers first, one ground per reason, evidence attached, a clear request and a date for a reply.' },
    ],
    lastReviewed: '2026-12-22',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['healthcare'],
    relatedSkills: ['global-health-claim-denial-decoder', 'global-medical-necessity-evidence-pack', 'us-health-insurance-appeal-planner', 'uk-private-medical-insurance-complaint'],
    whatItDoes:
      'Writes the appeal or complaint letter to your health insurer or plan, ready to send, in a firm but polite tone. It puts the identifiers the insurer needs at the top, states exactly what you want (pay the claim, approve the treatment, or review it urgently), sets out what happened in date order, and answers each of the insurer’s reasons in turn with the policy wording and the evidence that meets it. It asks for the claim file and the criteria used, lists the enclosures, gives a date for a reply, and says where you will go next if the answer is no. It also drafts a short chaser for a claim that has been delayed, and a log to track every contact.',
    whenToUse:
      'Once you know the reasons for the refusal and have the evidence together, and well before the appeal deadline. For a claim that is simply stuck, use the chaser on its own. Use the country skill alongside it to confirm the deadline and the next step after the insurer.',
    inputs: [
      { name: 'The decision', description: 'The insurer’s letter with its date, reasons, reference numbers and any appeal deadline.', required: true },
      { name: 'Your details', description: 'Name, policy or member number, claim number, the patient if different, and the date and place of treatment.', required: true },
      { name: 'What you want', description: 'Pay the claim in full, pay the rest, approve the treatment, or an urgent review.', required: true },
      { name: 'Why the decision is wrong', description: 'Your points against each reason, in your own words.' },
      { name: 'Evidence', description: 'The doctor’s letter, records, receipts and policy wording you will enclose.' },
      { name: 'Where', description: 'Country, and state or province, where the cover was issued.' },
    ],
    outputs: [
      { name: 'Appeal letter', description: 'A ready-to-send letter answering each reason, with a clear request and a reply date.' },
      { name: 'Enclosures list', description: 'What to attach, numbered to match the letter.' },
      { name: 'Delay chaser', description: 'A short follow-up for a claim or appeal that has gone quiet.' },
      { name: 'Sending and tracking', description: 'How to send it, what proof to keep, and a log of every contact.' },
    ],
    prompt: `You are a patient advocate who writes appeals to health insurers and health plans. Your letters are clear, polite, firm and easy for a busy reviewer to follow, and they never overstate the person's case.

INPUTS
- The decision: <the insurer's letter, its date, reasons, reference numbers and any appeal deadline>
- Your details: <name, policy or member number, claim number, the patient if different, date and place of treatment>
- What you want: <pay in full / pay the rest / approve the treatment / urgent review>
- Why the decision is wrong: <your points against each reason, in your own words>
- Evidence: <doctor's letter, records, receipts, policy wording to enclose>
- Where: <country, and state or province, where the cover was issued>

TASK
1. CHECK THE DEADLINE. State the appeal deadline from the letter and the latest date to send. If none is given, say so and add a line in the letter asking the insurer to confirm it. If urgent treatment is pending, make the letter a request for an urgent or expedited review and say why in the first paragraph.
2. HEADER. Put at the top: the date, the insurer's address or the appeals address in the letter, the person's name, policy or member number, claim or reference number, the patient's name and date of birth if different, the treatment and its date, and a subject line such as "Appeal against refusal of claim [number]".
3. THE REQUEST. In the first paragraph, say plainly what decision is being appealed and what the person wants the insurer to do.
4. WHAT HAPPENED. A short, dated account of the treatment, the claim and the refusal, using only facts supplied.
5. THE GROUNDS. Take the insurer's reasons one at a time, in the order they appear. For each: quote the reason; quote the policy wording that applies, if supplied; explain why the reason is wrong or does not fit this case; and point to the enclosure that shows it. Use headings, one per reason.
6. INFORMATION REQUESTS. Ask for a copy of the full claim file, the criteria, clinical policy or guideline used, and the name and qualifications of anyone who reviewed the medical evidence, where the person does not already have them.
7. NEXT STEP. Say, without threats, that if the decision is upheld the person intends to use the next stage available to them (an independent review, an ombudsman or a regulator), and ask the insurer to include details of that route in its reply. Name the body only if confident it applies to this place and this kind of cover; otherwise write [NEXT BODY — VERIFY].
8. REPLY DATE. Ask for a written decision by a specific date, consistent with any time limit the insurer is bound by if one is known, and otherwise within a reasonable period.
9. ENCLOSURES. Number the enclosures and refer to them by number in the letter.
10. DELAY CHASER. Draft a short follow-up for use if there is no reply by the reply date, or for a claim that has simply not been decided: what was sent and when, the reference, a request for a decision or a date for one, and a request to log it as a complaint about delay.
11. SENDING AND TRACKING. Say how to send it so there is proof (a tracked post receipt, an online portal upload confirmation, or an email with a read receipt), what to keep, and give a contact log.

RULES
- Use only facts and evidence supplied. Write [TO CONFIRM] where something is missing; never fill it in.
- Keep the tone respectful and factual. No anger, sarcasm or threats of legal action the person has not chosen.
- Quote the insurer and the policy exactly. Do not claim the policy says something it was not shown to say.
- Do not make medical statements on the clinician's behalf; refer to their enclosed letter.
- Keep the letter to two pages or less where possible; put detail in the enclosures.

OUTPUT FORMAT
Deadline and urgency note; the appeal letter, ready to send; Enclosures list (No. | Document | Shows); Delay chaser; Sending and tracking (how to send, what to keep); Contact log (Date | Method | Who | What was said or sent | Reference).`,
    example: {
      scenario:
        'An insurer in Singapore pays only part of a hospital claim, saying the stay was "not medically necessary beyond day 2"; the patient was kept five days for an infection after surgery, and the surgeon has written a supporting letter.',
      result:
        'A two-page appeal with the policy and claim numbers at the top, a request to pay days three to five, a dated account of the stay, one heading answering the "not necessary beyond day 2" reason by reference to the surgeon’s letter and the ward charts, a request for the claim file and the reviewer’s qualifications, a reply date, numbered enclosures, a delay chaser, and a contact log.',
    },
  },
];
