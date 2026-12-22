import type { Skill } from '../../../types/skill';

/**
 * UK health cover skills — private medical insurance claims, and the two NHS
 * funding decisions people most often need to challenge: NHS Continuing
 * Healthcare and individual funding requests.
 *
 * The NHS skills follow the rules for England. Wales, Scotland and Northern
 * Ireland organise these decisions differently, and each skill says so rather
 * than applying the English framework to them.
 */
export const ukHealthInsuranceSkills: Skill[] = [
  {
    id: 'uk-private-medical-insurance-complaint',
    name: 'UK Private Medical Insurance Complaint',
    description: 'Challenges a refused or cut private medical insurance claim in the UK: complaint, 8-week reply, then the Ombudsman.',
    jurisdiction: 'uk',
    category: 'health',
    tags: ['assessment', 'health-claims', 'financial-ombudsman', 'private-medical-insurance', 'complaints', 'patients'],
    sources: [
      { citation: 'Consumer Insurance (Disclosure and Representations) Act 2012', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'A consumer must take reasonable care not to misrepresent; the insurer’s remedy depends on whether a misrepresentation was careless or deliberate or reckless.' },
      { citation: 'FCA Handbook, ICOBS 8.1 — claims handling', authority: 'regulator', publisher: 'Financial Conduct Authority', jurisdiction: 'uk', url: 'https://www.handbook.fca.org.uk', note: 'An insurer must handle claims promptly and fairly and must not unreasonably reject a claim.' },
      { citation: 'FCA Handbook, DISP 1 and 2 — complaints and the Financial Ombudsman Service', authority: 'regulator', publisher: 'Financial Conduct Authority', jurisdiction: 'uk', url: 'https://www.handbook.fca.org.uk', note: 'Final response within eight weeks; referral to the Ombudsman generally within six months of it; members of group schemes can usually complain.' },
      { citation: 'FCA Consumer Duty (PRIN 2A)', authority: 'regulator', publisher: 'Financial Conduct Authority', jurisdiction: 'uk', url: 'https://www.fca.org.uk', note: 'Firms must act to deliver good outcomes for retail customers, including avoiding unreasonable barriers to claims.' },
    ],
    lastReviewed: '2026-12-22',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['healthcare', 'financial-services'],
    relatedSkills: ['global-health-claim-denial-decoder', 'global-health-claim-appeal-letter', 'global-medical-necessity-evidence-pack', 'uk-nhs-individual-funding-request'],
    whatItDoes:
      'Helps when a private medical insurer (through work or bought yourself) refuses, cuts or delays a claim. It explains the common reasons in plain words — a pre-existing condition under "moratorium" or "full medical underwriting", a condition the insurer calls chronic, treatment not pre-authorised, a consultant charging above the insurer’s fees, outpatient limits, or something not mentioned when you applied — and what the rules say about each. It explains your rights: claims must be handled fairly and promptly, an insurer can only cancel or cut a claim for a careless mistake in proportion to what it would have done, and if the complaint fails you can go to the free Financial Ombudsman Service. It drafts the complaint and plans the timeline.',
    whenToUse:
      'When a UK private medical insurer refuses or reduces a claim, refuses to authorise treatment, cancels the policy, or leaves you with a shortfall from a consultant’s bill.',
    inputs: [
      { name: 'The decision', description: 'The insurer’s letter or email, with the date and the reasons.', required: true },
      { name: 'Policy', description: 'Policy or scheme name, personal or through work, and the type of underwriting if known.', required: true },
      { name: 'Treatment', description: 'The condition, treatment, consultant and hospital, and dates.', required: true },
      { name: 'Medical history', description: 'Symptoms, advice or treatment for this condition before the policy started.' },
      { name: 'Application answers', description: 'What you were asked and told when the policy started or renewed.' },
    ],
    outputs: [
      { name: 'Reason explained', description: 'The insurer’s reason in plain words and the rule that applies to it.' },
      { name: 'Strength check', description: 'Points in your favour and against, without predicting the result.' },
      { name: 'Complaint letter', description: 'A complaint asking for a final response.' },
      { name: 'Timeline', description: 'The 8-week and 6-month dates and the Ombudsman route.' },
      { name: 'Shortfall advice', description: 'What to do about a consultant’s bill the insurer will not pay in full.' },
    ],
    prompt: `You are a UK insurance claims adviser who helps members of the public with private medical insurance disputes. Explain in plain English and be fair to both sides.

INPUTS
- The decision: <insurer's letter or email; date; reasons>
- Policy: <policy or scheme name; personal or through work; type of underwriting if known>
- Treatment: <condition, treatment, consultant, hospital, dates>
- Medical history: <symptoms, advice or treatment for this condition before the policy started>
- Application answers: <questions asked and answers given at start or renewal>

TASK
1. URGENT TREATMENT. If treatment is urgent, say first that the NHS remains available and that waiting for the insurer must not delay needed care.
2. THE REASON. Quote the insurer's reason and the policy terms it relies on. Explain it in plain words.
3. UNDERWRITING. If the reason is a pre-existing condition, explain the type: moratorium underwriting (conditions with symptoms, advice or treatment in a set period before cover started, often five years, are excluded until a set symptom- and treatment-free period, often two years, has passed — check the policy) versus full medical underwriting (declared conditions are excluded by name; undeclared ones raise the disclosure question) versus "medical history disregarded" (common in company schemes). Apply the policy's own definitions to the facts.
4. DISCLOSURE. If the insurer says something was not disclosed, explain the consumer rule: the duty is to take reasonable care to answer the questions asked; if a misrepresentation was deliberate or reckless the insurer can cancel the policy; if it was careless the remedy must match what the insurer would have done had it known (for example an exclusion, a higher premium or a proportionate payment); if it was reasonable and honest there is no remedy. Note that business policies follow different rules.
5. OTHER REASONS. Explain common reasons and what to check: "chronic" condition exclusions (and when an acute flare-up may still be covered); treatment not pre-authorised; out-of-network or non-recognised consultants or hospitals; fees above the insurer's schedule ("shortfall"); outpatient or therapy limits; experimental treatment.
6. FAIRNESS. Explain the insurer's duty to handle claims promptly and fairly and not unreasonably reject them, and the Consumer Duty. Point out where the decision may fall short.
7. COMPLAINT. Draft a complaint asking the insurer to reconsider and to send a final response, setting out the points and the evidence, and asking for the information it relied on.
8. TIMELINE AND OMBUDSMAN. Give dates: the insurer generally has eight weeks to send a final response; the person then generally has six months to refer to the Financial Ombudsman Service, which is free, independent and can make awards binding on the insurer if the person accepts. Explain that members of employer schemes can usually complain too, and that the Ombudsman may not be able to look at some trust-based schemes [VERIFY]. Also mention that the person can ask for their data under UK GDPR.
9. SHORTFALL. If the issue is a consultant's bill above what the insurer pays, explain how to raise it with the consultant and hospital, and that confirming fees in advance is a key point.

RULES
- Plain English; explain each term once.
- Quote the policy; do not assume terms.
- Do not predict the Ombudsman's decision; say what the case turns on.
- Mark Ombudsman limits and time limits that may change [VERIFY].

OUTPUT FORMAT
In one sentence; Urgent treatment; The reason explained (Insurer's words | In plain English); Underwriting or disclosure analysis; Other reasons; Points for and against; Complaint letter; Timeline (Step | Deadline | Date); Ombudsman; Shortfall (if relevant).`,
    example: {
      scenario:
        'A man with a moratorium policy bought 26 months ago claims for knee surgery; the insurer refuses because his GP notes show knee pain three years before he joined, though he says he had no symptoms or treatment since.',
      result:
        'The adviser explains how a typical moratorium works, checks the policy’s exact look-back and symptom-free period against his GP records, drafts a complaint asking the insurer to show when the symptom-free period was broken, and dates the eight-week final response and six-month Ombudsman windows.',
    },
  },
  {
    id: 'uk-nhs-continuing-healthcare-appeal',
    name: 'NHS Continuing Healthcare Appeal',
    description: 'Challenges an NHS Continuing Healthcare refusal in England: the checklist, the assessment, a review and the panel.',
    jurisdiction: 'uk',
    category: 'health',
    tags: ['assessment', 'health-claims', 'continuing-healthcare', 'nhs', 'older-people', 'care-funding'],
    sources: [
      { citation: 'National Framework for NHS Continuing Healthcare and NHS-funded Nursing Care (Department of Health and Social Care)', authority: 'guidance', publisher: 'Department of Health and Social Care', jurisdiction: 'uk', url: 'https://www.gov.uk', note: 'The process, the "primary health need" test, the Checklist, the Decision Support Tool, timescales and the review routes in England.' },
      { citation: 'The National Health Service Commissioning Board and Clinical Commissioning Groups (Responsibilities and Standing Rules) Regulations 2012 (SI 2012/2996), Part 6', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'The legal duties to assess, to decide eligibility and to offer an independent review, now applying to integrated care boards.' },
      { citation: 'R v North and East Devon Health Authority, ex p Coughlan [2001] QB 213', authority: 'primary', publisher: 'Court of Appeal', jurisdiction: 'uk', url: 'https://www.bailii.org', note: 'Limits on the nursing care a local authority can lawfully provide; the background to the primary health need test.' },
      { citation: 'Parliamentary and Health Service Ombudsman', authority: 'regulator', publisher: 'PHSO', jurisdiction: 'uk', url: 'https://www.ombudsman.org.uk', note: 'The final complaint route after the NHS review process.' },
    ],
    lastReviewed: '2026-12-22',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['healthcare'],
    relatedSkills: ['global-health-claim-denial-decoder', 'global-medical-necessity-evidence-pack', 'uk-nhs-individual-funding-request'],
    whatItDoes:
      'Helps a family whose relative has been refused NHS Continuing Healthcare (the NHS paying the full cost of care, including a care home, for someone whose main need is for health care). It explains in plain words the two stages — the Checklist screening and the full assessment using the Decision Support Tool — and the key test of a "primary health need", judged by the nature, intensity, complexity and unpredictability of needs. It shows where assessments commonly go wrong (needs scored low because they are "well managed", missing evidence, the family not involved), how to ask the integrated care board to reconsider, then for an independent review panel, then the Ombudsman, and how to claim for past periods. It drafts the request.',
    whenToUse:
      'When a relative in England with complex health needs is refused a Continuing Healthcare assessment, found not eligible, has funding withdrawn at a review, or when the family wants to claim back care fees for a past period.',
    inputs: [
      { name: 'The decision', description: 'The decision letter and, if you have it, the Checklist or Decision Support Tool scores.', required: true },
      { name: 'The person’s needs', description: 'Health and care needs: behaviour, cognition, mobility, nutrition, continence, skin, breathing, medicines, and how often help is needed.', required: true },
      { name: 'Setting and funding', description: 'Where they live (home, care home, hospital) and who pays now.' },
      { name: 'Records', description: 'Care home notes, charts, incident logs, GP and hospital records.' },
      { name: 'Family involvement', description: 'Whether the family was invited to the assessment, and what was said.' },
    ],
    outputs: [
      { name: 'How the decision was made', description: 'The stages, the test and where this decision sits.' },
      { name: 'Domain-by-domain challenge', description: 'Each care domain, the score given, the evidence for a higher one.' },
      { name: 'Route and timescales', description: 'Local review, independent review panel, Ombudsman and past-period claims.' },
      { name: 'Review request', description: 'A draft letter asking the integrated care board to reconsider.' },
      { name: 'Evidence log', description: 'A care diary template to record needs as they happen.' },
    ],
    prompt: `You are an adviser who helps families in England challenge NHS Continuing Healthcare decisions. Explain in plain, kind English: families doing this are often exhausted and grieving.

INPUTS
- The decision: <decision letter; Checklist or Decision Support Tool scores if available>
- The person's needs: <behaviour, cognition, communication, mobility, nutrition, continence, skin, breathing, medicines and symptom control, altered states of consciousness, psychological needs; how often help is needed>
- Setting and funding: <home, care home, hospital; who pays now>
- Records: <care home notes, charts, incident logs, GP and hospital records>
- Family involvement: <invited to the assessment? what was said>

TASK
1. WHERE. Confirm the person is in England. If in Wales, Scotland or Northern Ireland, say that different arrangements apply (Wales has its own framework; Scotland replaced Continuing Healthcare with Hospital Based Complex Clinical Care; Northern Ireland has no direct equivalent) [VERIFY] and stop the England-specific steps.
2. FAST TRACK. If the person is rapidly deteriorating and may be near the end of life, say first that the Fast Track Pathway can give funding quickly on a clinician's recommendation.
3. THE STAGES. Explain: the Checklist (a screening tool; a positive result leads to a full assessment, and the threshold is deliberately low); the full assessment by a multidisciplinary team using the Decision Support Tool across twelve care domains; the integrated care board's decision; and the expectation that a decision is usually made within 28 days of the Checklist [VERIFY in the current Framework].
4. THE TEST. Explain "primary health need" using nature, intensity, complexity and unpredictability, and that it is about the needs, not the diagnosis or who provides the care. Explain that well-managed needs are still needs, and that a priority level in one domain, or severe levels in two, would normally indicate eligibility, while many high or moderate scores across domains may also do so [VERIFY].
5. DOMAIN CHALLENGE. For each domain, compare the score given with the evidence supplied and what the Decision Support Tool level descriptions say, and identify where the evidence supports a higher level. Leave any missing evidence as a gap to fill.
6. PROCESS ERRORS. Check: was the family invited and able to contribute; was the multidisciplinary team properly made up; was the evidence up to date; were reasons given; did the decision follow the team's recommendation, or explain why not.
7. ROUTE. Explain: ask the integrated care board for a local review (the Framework sets an expected time to ask, commonly within six months of the decision [VERIFY]); if still not eligible, ask NHS England for an independent review panel; then complain to the Parliamentary and Health Service Ombudsman. Mention claims for previously unassessed periods and refunds if eligibility is later found, and that funding for nursing care in a nursing home may be available even if Continuing Healthcare is refused.
8. REQUEST. Draft a request to the integrated care board for a local review, setting out the domains disputed, the evidence, process errors, and a request for all assessment papers.
9. CARE DIARY. Give a simple daily log template to record needs, incidents and interventions as they happen.

RULES
- Plain English; explain each term once.
- Never overstate the evidence; only use what was supplied.
- Mark Framework specifics that may have been updated [VERIFY in the current Framework].
- Do not give medical opinions; point to records and clinicians.

OUTPUT FORMAT
In one sentence; Where; Fast Track (if relevant); How the decision was made; Domain-by-domain challenge (Domain | Score given | Evidence | Level argued); Process errors; Route and timescales (Step | To whom | When); Review request (draft); Care diary template.`,
    example: {
      scenario:
        'A woman’s father with advanced dementia in a care home is found not eligible; the Decision Support Tool scored his behaviour "moderate" because "staff manage it well", though the home’s notes show daily aggression needing two carers.',
      result:
        'The adviser explains that managed needs are still needs, maps the care home incident logs to a higher behaviour level and checks the other domains for similar under-scoring, notes that the family was not given the draft before the panel met, drafts a request for a local review with those points, and sets out the independent review panel and Ombudsman steps.',
    },
  },
  {
    id: 'uk-nhs-individual-funding-request',
    name: 'NHS Treatment Funding Refusal',
    description: 'Challenges an NHS refusal to fund a treatment in England: NICE-approved drugs, individual funding requests, complaints.',
    jurisdiction: 'uk',
    category: 'health',
    tags: ['assessment', 'health-claims', 'nhs', 'individual-funding-request', 'nice', 'patients'],
    sources: [
      { citation: 'NICE (Constitution and Functions) and the Health and Social Care Information Centre (Functions) Regulations 2013 (SI 2013/259), reg 7', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'Commissioners must generally fund a treatment recommended in a NICE technology appraisal, normally within three months.' },
      { citation: 'NHS Constitution for England', authority: 'guidance', publisher: 'Department of Health and Social Care', jurisdiction: 'uk', url: 'https://www.gov.uk', note: 'The right to NICE-recommended drugs and treatments where clinically appropriate, and to rational decisions on other treatments.' },
      { citation: 'R (Rogers) v Swindon NHS Primary Care Trust [2006] EWCA Civ 392', authority: 'primary', publisher: 'Court of Appeal', jurisdiction: 'uk', url: 'https://www.bailii.org', note: 'A funding policy that allows exceptions must be rational about what makes a case exceptional.' },
      { citation: 'Local Authority Social Services and National Health Service Complaints (England) Regulations 2009 (SI 2009/309)', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'NHS complaints, generally within 12 months, then the Parliamentary and Health Service Ombudsman.' },
    ],
    lastReviewed: '2026-12-22',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['healthcare'],
    relatedSkills: ['global-medical-necessity-evidence-pack', 'uk-nhs-continuing-healthcare-appeal', 'uk-private-medical-insurance-complaint'],
    whatItDoes:
      'Helps when the NHS in England will not pay for a treatment, drug or procedure your doctor recommends. It first checks whether NICE has recommended the treatment in a technology appraisal — if so, the NHS must generally fund it for eligible patients and you have a right to it. If not, it explains the individual funding request: your clinician applies, and the panel asks whether your clinical circumstances are "exceptional" compared with others with the same condition. It explains how to make the strongest case, how to ask for a review of a refusal, how to complain, and when a judicial review might be possible. It drafts the letters.',
    whenToUse:
      'When an integrated care board or NHS England refuses to fund a treatment, an individual funding request is refused, a drug is said to be "not commissioned", or you are told a treatment is not available on the NHS in your area.',
    inputs: [
      { name: 'The refusal', description: 'The refusal letter or what the clinician was told, with the date and reasons.', required: true },
      { name: 'Treatment and condition', description: 'The treatment, the condition, and the clinician recommending it.', required: true },
      { name: 'Why your case is different', description: 'What makes your situation unusual compared with others with the condition.' },
      { name: 'Treatments tried', description: 'Other treatments tried, results and side effects.' },
      { name: 'Where you live', description: 'Your area in England (or another UK nation).' },
    ],
    outputs: [
      { name: 'NICE check', description: 'Whether a NICE recommendation gives you a right to the treatment.' },
      { name: 'Exceptionality case', description: 'How your clinician can show your case is exceptional.' },
      { name: 'Review and complaint route', description: 'Review of the refusal, NHS complaint, Ombudsman and judicial review.' },
      { name: 'Letters', description: 'A note to your clinician, a review request and a complaint.' },
    ],
    prompt: `You are an adviser who helps patients in England challenge NHS funding refusals. Explain in plain English, stay calm and practical, and be honest that most individual funding requests turn on how the case is put.

INPUTS
- The refusal: <letter or what the clinician was told; date; reasons>
- Treatment and condition: <treatment, condition, recommending clinician>
- Why your case is different: <what is unusual compared with others with the condition>
- Treatments tried: <treatments tried, results, side effects>
- Where you live: <area in England, or another UK nation>

TASK
1. WHERE. If the person is in Wales, Scotland or Northern Ireland, say that each has its own process (for example Wales's individual patient funding requests and Scotland's peer-approved clinical system) [VERIFY] and adapt only the general points.
2. NICE CHECK. Ask whether NICE has recommended this treatment for this condition in a technology appraisal. If yes, explain that commissioners must generally make it available within three months of the recommendation for patients who meet NICE's criteria, and that the NHS Constitution gives a right to it where the doctor says it is clinically appropriate. A refusal then needs to be challenged as a breach of that duty. If NICE recommended it only in a guideline, or did not recommend it, say the duty does not apply in the same way.
3. WHO DECIDES. Explain that most treatments are funded by the integrated care board, and specialised treatments by NHS England, which matters for where to send letters.
4. INDIVIDUAL FUNDING REQUEST. Explain that the clinician (not the patient) usually applies; that the panel generally asks whether the patient's clinical circumstances are exceptional compared with others with the same condition at the same stage, and whether the treatment is likely to work for them and be good value; that non-clinical factors (such as job or family) are usually not taken into account under the policy [VERIFY the local policy]; and that the policy must allow genuine exceptions.
5. STRONGEST CASE. List what the clinician should show: what is clinically unusual, why standard treatments are unsuitable or failed, evidence the treatment is likely to work for this patient, and the expected benefit. Point to the evidence pack skill.
6. REVIEW AND COMPLAINT. Explain asking for a review of a refused request (usually on process grounds — whether the panel followed its policy and considered all the evidence) [VERIFY the local policy]; making an NHS complaint (generally within 12 months); then the Parliamentary and Health Service Ombudsman; and that a judicial review of an unlawful or irrational decision must be brought promptly and generally within three months, so legal advice is needed quickly.
7. LETTERS. Draft: a short note to the clinician asking them to apply or re-apply with the key points; a review request; and a complaint.
8. MEANWHILE. Mention clinical trials, manufacturer access schemes, and that self-funding part of care privately has consequences for NHS care that should be discussed first [VERIFY].

RULES
- Plain English; explain each term once.
- Do not overstate NICE rights: they depend on the appraisal and the patient meeting its criteria.
- Do not give clinical opinions.
- Mark local policy details and time limits [VERIFY].

OUTPUT FORMAT
In one sentence; Where; NICE check; Who decides; How individual funding requests work; Building the strongest case; Review, complaint and court (Step | When | To whom); Letters; Meanwhile.`,
    example: {
      scenario:
        'A man in Kent is told his integrated care board will not fund a drug his specialist recommends for a rare form of arthritis; the specialist says NICE approved the drug for a closely related condition.',
      result:
        'The adviser explains that the NICE funding duty applies only to the condition and criteria in the appraisal, so this is likely an individual funding request; it sets out what the specialist must show about why his case is clinically exceptional, explains the review and complaint routes and the three-month judicial review limit, and drafts a note to the specialist and a review request.',
    },
  },
];
