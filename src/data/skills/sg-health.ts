import type { Skill } from '../../types/skill';

/**
 * Singapore health cover skills — MediShield Life, Integrated Shield Plans,
 * riders and MediSave.
 */
export const sgHealthSkills: Skill[] = [
  {
    id: 'sg-integrated-shield-claim-dispute',
    name: 'Integrated Shield Plan Claim Dispute',
    description: 'Challenges a rejected or cut MediShield Life or Integrated Shield Plan claim in Singapore, through to FIDReC.',
    jurisdiction: 'sg',
    category: 'health',
    tags: ['assessment', 'health-claims', 'medishield-life', 'integrated-shield', 'fidrec', 'patients'],
    sources: [
      { citation: 'MediShield Life Scheme Act 2015', authority: 'primary', publisher: 'Parliament of Singapore', jurisdiction: 'sg', url: 'https://sso.agc.gov.sg', note: 'Universal basic health insurance, including cover for pre-existing conditions, and the claim limits, deductibles and co-insurance it applies.' },
      { citation: 'Central Provident Fund Act 1953 and the MediSave withdrawal rules', authority: 'primary', publisher: 'Parliament of Singapore', jurisdiction: 'sg', url: 'https://sso.agc.gov.sg', note: 'Use of MediSave for premiums and bills, and withdrawal limits.' },
      { citation: 'Ministry of Health — MediShield Life and Integrated Shield Plans', authority: 'regulator', publisher: 'Ministry of Health', jurisdiction: 'sg', url: 'https://www.moh.gov.sg', note: 'How Integrated Shield Plans sit on top of MediShield Life, rider co-payment rules, panel doctors and pre-authorisation.' },
      { citation: 'Financial Industry Disputes Resolution Centre (FIDReC)', authority: 'guidance', publisher: 'FIDReC', jurisdiction: 'sg', url: 'https://www.fidrec.com.sg', note: 'Independent mediation and adjudication of insurance claim disputes after the insurer’s final reply, within limits on claim size [VERIFY].' },
    ],
    lastReviewed: '2026-12-22',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['healthcare', 'financial-services'],
    relatedSkills: ['global-health-claim-denial-decoder', 'global-health-claim-appeal-letter', 'global-medical-necessity-evidence-pack', 'cross-travel-medical-claim-dispute'],
    whatItDoes:
      'Helps when a hospital claim under MediShield Life or an Integrated Shield Plan (with or without a rider) is rejected, paid only in part, or the insurer refuses a letter of guarantee or pre-authorisation. It explains in plain words how the layers fit together — MediShield Life, the private Integrated Shield Plan top-up, the rider, and MediSave — and the common reasons: a pre-existing condition excluded by the private plan (though MediShield Life still covers it), a stay in a higher ward class than the plan covers (pro-ration), a non-panel doctor or no pre-authorisation, charges above fee benchmarks, deductibles and co-payment. It plans the appeal to the insurer, then FIDReC, and drafts the letters.',
    whenToUse:
      'When a Singapore insurer rejects or reduces a hospital claim, refuses a letter of guarantee, applies pro-ration or a pre-existing exclusion, or the bill left to pay is much higher than expected.',
    inputs: [
      { name: 'The decision', description: 'The insurer’s letter or claim statement with the date and reason.', required: true },
      { name: 'Plan', description: 'Insurer, Integrated Shield Plan and rider names, ward class covered, and the start date.', required: true },
      { name: 'Hospital stay', description: 'Hospital, ward class, doctor (panel or not), dates and the treatment.', required: true },
      { name: 'Bill', description: 'The final bill and what was paid by MediShield Life, the plan, MediSave and cash.' },
      { name: 'Application answers', description: 'Health questions answered when buying the plan, and any exclusions in the policy.' },
    ],
    outputs: [
      { name: 'How your claim was calculated', description: 'Each layer — MediShield Life, plan, rider, MediSave, cash — explained.' },
      { name: 'Reason explained', description: 'The insurer’s reason in plain words and the policy term behind it.' },
      { name: 'Appeal points', description: 'What could change the decision and the evidence for it.' },
      { name: 'Appeal and FIDReC route', description: 'The insurer appeal, then FIDReC, with drafts.' },
      { name: 'Help with the bill', description: 'MediSave, payment plans and MediFund for those in need.' },
    ],
    prompt: `You are a Singapore health insurance adviser who helps patients and families with hospital claim disputes. Explain in plain English, simply and kindly.

INPUTS
- The decision: <insurer's letter or claim statement; date; reason>
- Plan: <insurer; Integrated Shield Plan and rider names; ward class covered; start date>
- Hospital stay: <hospital; ward class; doctor (panel or not); dates; treatment>
- Bill: <final bill; amounts paid by MediShield Life, the plan, MediSave and cash>
- Application answers: <health questions answered at purchase; exclusions>

TASK
1. THE LAYERS. Explain in plain words how the bill was paid: MediShield Life (basic cover for all citizens and permanent residents, including pre-existing conditions, sized for subsidised wards); the private Integrated Shield Plan top-up for higher ward classes or private hospitals; the rider, which pays part of the deductible and co-insurance (newer riders must leave the patient a minimum co-payment, generally 5% subject to a yearly cap) [VERIFY]; and MediSave, subject to withdrawal limits. Lay out the bill in that order.
2. THE REASON. Quote the reason and classify it: pre-existing condition exclusion in the private plan; non-disclosure at application; pro-ration for staying in a higher ward class than the plan covers; non-panel doctor or no pre-authorisation; charges above fee benchmarks or "not reasonable and customary"; not medically necessary; outpatient or day surgery limits; deductible or co-insurance; or other.
3. PRE-EXISTING AND DISCLOSURE. Explain that MediShield Life still covers pre-existing conditions even if the private plan excludes them, so part of the claim may still be payable. If the insurer says something was not disclosed, explain that the question is what was asked and answered at purchase and how the policy deals with non-disclosure, and ask for the application form [VERIFY the policy terms].
4. PRO-RATION AND PANEL. Explain pro-ration (the claim is reduced by a factor when you stay in a higher ward than covered) and whether exceptions apply, for example when a lower ward was unavailable [VERIFY the policy]. Explain panel doctors and pre-authorisation, and how a non-panel doctor or missing pre-authorisation can increase the co-payment [VERIFY the policy].
5. MEDICAL NECESSITY. For medical necessity and fee disputes, list the evidence (a doctor's memo, the fee benchmarks published by the Ministry of Health) and point to the evidence pack skill.
6. APPEAL. Draft an appeal to the insurer quoting the policy terms, with the evidence and a request for a written final reply.
7. FIDReC. Explain that if the insurer's final reply does not resolve it, FIDReC offers independent mediation and adjudication, free or for a small fee for consumers, within limits on the claim size and a time limit after the final reply [VERIFY current limits]; and that the Ministry of Health or CPF Board handle MediShield Life and MediSave questions.
8. HELP WITH THE BILL. Mention MediSave, payment plans with the hospital, and for those who cannot pay, medical social workers and MediFund at public healthcare institutions.

RULES
- Plain English; explain each term once.
- Mark policy-specific terms and changeable figures [VERIFY].
- Do not give clinical opinions.
- Do not predict the outcome.

OUTPUT FORMAT
In one sentence; How your claim was calculated (Layer | Paid | Notes); The reason explained; Pre-existing and disclosure (if relevant); Pro-ration and panel (if relevant); Appeal points (Point | Evidence); Appeal letter (draft); FIDReC and other routes; Help with the bill.`,
    example: {
      scenario:
        'A man with an Integrated Shield Plan covering private hospitals has heart surgery; the insurer rejects the private plan claim as pre-existing because he had high blood pressure before buying the plan, leaving a $48,000 bill.',
      result:
        'The adviser explains that MediShield Life still pays its share for the condition, lays out the bill layer by layer, checks whether the exclusion in his policy names hypertension or heart disease and what he was asked at purchase, drafts an appeal asking for the application record and exclusion wording, and explains the FIDReC route and help from the hospital’s medical social workers.',
    },
  },
];
