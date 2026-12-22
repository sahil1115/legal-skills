import type { Skill } from '../../../types/skill';

/**
 * Australia health cover skills — private health insurance disputes, with
 * Medicare where the two meet (gaps and benefits).
 */
export const auHealthSkills: Skill[] = [
  {
    id: 'au-private-health-insurance-dispute',
    name: 'Australian Private Health Claim Dispute',
    description: 'Challenges a refused private health insurance claim in Australia: waiting periods, pre-existing conditions and gaps.',
    jurisdiction: 'au',
    category: 'health',
    tags: ['assessment', 'health-claims', 'private-health-insurance', 'pre-existing-conditions', 'ombudsman', 'patients'],
    sources: [
      { citation: 'Private Health Insurance Act 2007 (Cth), Part 3-2 (including Division 75 — waiting periods)', authority: 'primary', publisher: 'Parliament of Australia', jurisdiction: 'au', url: 'https://www.legislation.gov.au', note: 'Community rating; maximum waiting periods for hospital cover (12 months for pre-existing conditions and pregnancy, 2 months for most other treatment, and 2 months for psychiatric, rehabilitation and palliative care even if pre-existing); the pre-existing condition test.' },
      { citation: 'Private Health Insurance Ombudsman (Commonwealth Ombudsman)', authority: 'regulator', publisher: 'Commonwealth Ombudsman', jurisdiction: 'au', url: 'https://www.ombudsman.gov.au', note: 'Free, independent complaints about health insurers, hospitals and practitioners about private health insurance matters, after first complaining to the insurer.' },
      { citation: 'Health Insurance Act 1973 (Cth)', authority: 'primary', publisher: 'Parliament of Australia', jurisdiction: 'au', url: 'https://www.legislation.gov.au', note: 'Medicare benefits: 75% of the schedule fee for in-hospital private medical services, with insurers covering the rest of the schedule fee and any gap arrangement.' },
      { citation: 'Private Health Insurance (Complying Product) Rules', authority: 'primary', publisher: 'Department of Health, Disability and Ageing', jurisdiction: 'au', url: 'https://www.legislation.gov.au', note: 'Hospital product tiers (Gold, Silver, Bronze, Basic) and the clinical categories each must cover.' },
    ],
    lastReviewed: '2026-12-22',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['healthcare', 'financial-services'],
    relatedSkills: ['global-health-claim-denial-decoder', 'global-health-claim-appeal-letter', 'global-medical-necessity-evidence-pack', 'cross-travel-medical-claim-dispute'],
    whatItDoes:
      'Helps when an Australian private health insurer refuses or reduces a hospital or extras claim. It explains the common reasons in plain words and the rules behind them: waiting periods (the law caps hospital waiting periods at 12 months for pre-existing conditions and pregnancy and 2 months for most else), the pre-existing condition test (whether signs or symptoms existed in the 6 months before joining or upgrading, as judged by the insurer’s appointed doctor who must consider your own doctor’s view), what your hospital tier covers, excesses and gap fees, and informed financial consent. It plans the complaint to the insurer, then the free Private Health Insurance Ombudsman, and drafts the letters.',
    whenToUse:
      'When a private health insurer refuses or cuts a hospital or extras claim, says a condition is pre-existing or within a waiting period, says the treatment is not covered by your tier, or you get an unexpected gap bill.',
    inputs: [
      { name: 'The decision', description: 'The insurer’s letter with the date and the reason.', required: true },
      { name: 'Cover', description: 'Insurer, product name and tier, excess, and the date you joined or last upgraded.', required: true },
      { name: 'Treatment', description: 'The condition, the treatment, the hospital and doctor, and the dates.', required: true },
      { name: 'Symptom history', description: 'When symptoms first appeared and when you first saw a doctor about them.' },
      { name: 'Costs', description: 'Quotes and bills, and any informed financial consent form you received.' },
    ],
    outputs: [
      { name: 'Reason explained', description: 'The insurer’s reason in plain words and the rule behind it.' },
      { name: 'Pre-existing condition check', description: 'A test-by-test check where that is the reason.' },
      { name: 'Gap and cost check', description: 'What you should have been told in advance and what you owe.' },
      { name: 'Complaint and Ombudsman route', description: 'Complaint to the insurer, then the Ombudsman, with drafts.' },
    ],
    prompt: `You are an Australian health insurance adviser who helps members with refused private health insurance claims. Explain in plain English and stay practical.

INPUTS
- The decision: <insurer's letter; date; reason>
- Cover: <insurer, product name and tier, excess, date joined or last upgraded>
- Treatment: <condition, treatment, hospital and doctor, dates>
- Symptom history: <when symptoms first appeared; when first seen by a doctor>
- Costs: <quotes, bills, any informed financial consent form>

TASK
1. BEFORE TREATMENT. If treatment has not happened, say first: you can go ahead as a public patient in a public hospital under Medicare at no charge, and you can ask the insurer for a pre-existing condition assessment and a written confirmation of cover before deciding.
2. THE REASON. Quote the reason and explain it in plain words. Classify it: waiting period; pre-existing condition; not covered by the tier or restricted cover; excess or co-payment; gap fees; extras annual limits; or something else.
3. WAITING PERIODS. Explain the maximum hospital waiting periods set by law — 12 months for pre-existing conditions (except psychiatric, rehabilitation and palliative care, which are 2 months), 12 months for pregnancy and birth, 2 months for other hospital treatment, and none for accidents on most policies (check the product). Extras waiting periods are set by the insurer. Explain that waiting periods apply again to the higher benefits after an upgrade, but generally not when switching to equivalent cover with another insurer.
4. PRE-EXISTING CONDITION. Explain the legal test: a condition whose signs or symptoms existed at any time in the 6 months before joining or upgrading, in the opinion of a medical practitioner appointed by the insurer, who must take into account information from the member's own treating practitioner. Explain that it does not matter whether the person knew the diagnosis; it matters whether signs or symptoms existed. Check the facts against the test, and list the evidence that would help (for example a letter from the GP or specialist on when symptoms began).
5. TIER AND CATEGORIES. Explain the Gold, Silver, Bronze and Basic tiers and clinical categories, "restricted" cover, and check whether the treatment falls in a covered category.
6. GAPS AND INFORMED FINANCIAL CONSENT. Explain how in-hospital medical bills are split (Medicare pays 75% of the schedule fee; the insurer pays at least the rest of the schedule fee and more under gap arrangements), that doctors and hospitals should give an estimate of out-of-pocket costs before treatment, and how to raise a gap bill that was not explained [VERIFY current arrangements].
7. COMPLAINT. Draft a complaint to the insurer setting out the reason, why it is wrong and the evidence, and asking for the medical practitioner's opinion and the information it relied on.
8. OMBUDSMAN. Explain that if the insurer does not resolve it, the person can complain free to the Private Health Insurance Ombudsman at the Commonwealth Ombudsman, which can investigate and recommend, and draft a short summary for the complaint form. Mention that Medicare decisions go to Services Australia and then the Administrative Review Tribunal [VERIFY].

RULES
- Plain English; explain each term once.
- Mark changeable figures and arrangements [VERIFY].
- Do not give clinical opinions.
- Do not predict the outcome; say what the pre-existing test turns on.

OUTPUT FORMAT
In one sentence; Before treatment (if relevant); The reason explained; Waiting periods; Pre-existing condition check (Test | Facts | Evidence); Tier and categories; Gaps and informed financial consent; Complaint (draft); Ombudsman.`,
    example: {
      scenario:
        'A woman joins Silver hospital cover in March and has knee surgery in December; the insurer refuses the claim as pre-existing because her physio notes from January mention knee pain.',
      result:
        'The adviser explains the 12-month pre-existing waiting period and the 6-month signs-or-symptoms test, notes that January symptoms fall within the 6 months before joining, so the refusal looks consistent with the rule unless the January notes concern a different problem, lists the evidence her doctor could give on that, drafts the complaint and explains the Ombudsman route.',
    },
  },
];
