import type { Skill } from '../../types/skill';

/**
 * Cross-border health cover skills — medical claims that cross a border, where
 * the route depends on where the policy was sold rather than where the care
 * happened.
 */
export const crossHealthSkills: Skill[] = [
  {
    id: 'cross-travel-medical-claim-dispute',
    name: 'Travel Medical Claim Dispute',
    description: 'Challenges a refused travel insurance medical claim, routed by where the policy was sold: complaint, then the right ombudsman.',
    jurisdiction: 'cross',
    category: 'health',
    tags: ['assessment', 'health-claims', 'travel-insurance', 'pre-existing-conditions', 'ombudsman', 'patients'],
    sources: [
      { citation: 'The travel insurance policy wording, schedule and emergency assistance terms', authority: 'primary', note: 'The cover, exclusions and claim conditions that decide the claim.' },
      { citation: 'Financial Ombudsman Service (UK), Australian Financial Complaints Authority, FIDReC (Singapore), OmbudService for Life & Health Insurance and General Insurance OmbudService (Canada)', authority: 'regulator', publisher: 'National dispute bodies', url: 'https://www.financial-ombudsman.org.uk', note: 'The free, independent bodies for travel insurance complaints in each country, after the insurer’s own process.' },
      { citation: 'FIN-NET — the financial dispute resolution network of the European Economic Area', authority: 'regulator', publisher: 'European Commission', jurisdiction: 'eu', url: 'https://finance.ec.europa.eu', note: 'Finds the right out-of-court body for a policy sold in another EEA country.' },
      { citation: 'Regulation (EC) No 883/2004, Article 19 — the European Health Insurance Card', authority: 'primary', publisher: 'European Parliament and Council', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'Public care during a temporary stay in the EEA; many travel policies expect it to be used.' },
    ],
    lastReviewed: '2026-12-22',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['healthcare', 'financial-services'],
    relatedSkills: ['global-health-claim-denial-decoder', 'global-health-claim-appeal-letter', 'eu-cross-border-healthcare-reimbursement', 'au-private-health-insurance-dispute'],
    whatItDoes:
      'Helps when a travel insurer refuses or cuts a medical claim from a trip — hospital bills abroad, an emergency evacuation or flight home, or extra costs from falling ill. It first works out whose rules apply (where the policy was sold, not where you were treated) and which free ombudsman can help. It explains the common reasons in plain words — a pre-existing condition not declared, alcohol or risky activities, not calling the emergency assistance line first, care not "medically necessary" or that could wait until home, or a credit-card cover condition — and what fair claims handling requires. If a hospital abroad is demanding payment now, it covers what to do first. It drafts the complaint and the escalation.',
    whenToUse:
      'When a travel insurance medical claim is refused, reduced or stuck, when an insurer refuses to pay a hospital abroad or arrange a flight home, or when you were billed for care abroad that you think should be covered.',
    inputs: [
      { name: 'The decision', description: 'The insurer’s letter or email with the date and reason.', required: true },
      { name: 'Policy', description: 'Insurer, where you bought it (or which credit card or bank), and the policy wording if you have it.', required: true },
      { name: 'What happened', description: 'Where you were, the illness or injury, the treatment and the costs.', required: true },
      { name: 'Health before the trip', description: 'Conditions, medicines and doctor visits before buying the policy and before travel.' },
      { name: 'Contact with the insurer', description: 'When you called the assistance line and what you were told.' },
    ],
    outputs: [
      { name: 'Whose rules and which ombudsman', description: 'The country whose rules apply and the free body to escalate to.' },
      { name: 'Reason explained', description: 'The insurer’s reason in plain words and the policy term behind it.' },
      { name: 'Urgent steps', description: 'What to do if a hospital abroad is demanding payment or you need to get home.' },
      { name: 'Complaint and escalation', description: 'A draft complaint and the next step with its time limit.' },
    ],
    prompt: `You are an adviser who helps travellers with refused travel insurance medical claims. Explain in plain words, put urgent safety and money steps first, and be fair to both sides.

INPUTS
- The decision: <insurer's letter or email; date; reason>
- Policy: <insurer; where bought or which card or bank; policy wording>
- What happened: <where; illness or injury; treatment; costs>
- Health before the trip: <conditions, medicines, doctor visits before buying and before travel>
- Contact with the insurer: <when the assistance line was called; what was said>

TASK
1. URGENT. If the person is still abroad: get needed care now; call the insurer's emergency assistance line and ask for a guarantee of payment to the hospital and a reference number; if the insurer refuses, ask for the refusal in writing; contact the embassy or consulate if stuck; do not sign anything you do not understand. If in the European Economic Area or Switzerland, use the EHIC or equivalent at a public hospital where possible.
2. WHOSE RULES. Decide where the policy was sold and to whom. Map the escalation body: United Kingdom — the Financial Ombudsman Service; Australia — the Australian Financial Complaints Authority; Singapore — FIDReC; Canada — OmbudService for Life & Health Insurance or the General Insurance OmbudService depending on the insurer [VERIFY]; United States — the state insurance department of the person's state; EU and EEA — the national insurance ombudsman or ADR body, found through FIN-NET; elsewhere — the national insurance regulator or ombudsman [VERIFY]. For credit-card cover, the card's insurer and the card issuer's country.
3. THE REASON. Quote the reason and the policy term. Classify it: undeclared pre-existing condition; alcohol or drugs; excluded activity; not calling the assistance line first or not getting approval; not medically necessary or could wait until home; repatriation not needed; cover conditions not met (for example the trip was not paid with the card); late claim or missing documents.
4. PRE-EXISTING. If the reason is an undeclared condition, explain that the question is what was asked when the policy was bought (and at any later change), what the honest answer was, and whether the condition caused the claim. Where consumer rules on misrepresentation apply (for example in the UK and Australia), explain that an honest, careless mistake may mean a proportionate payment rather than nothing [VERIFY the country].
5. OTHER REASONS. For each other type, say what evidence helps: medical reports from the treating hospital, translated if needed; evidence the assistance line was called; a doctor's view on whether care could wait; police or witness reports on alcohol claims.
6. COMPLAINT. Draft a complaint to the insurer setting out the facts, the policy terms, why the reason is wrong, the evidence, and a request for a final response and the escalation route.
7. ESCALATION. Explain the time the insurer has to respond and the time limit to go to the escalation body, where known (for example in the UK, eight weeks for a final response and generally six months after it to go to the Ombudsman) [VERIFY other countries].
8. BILLS MEANWHILE. Explain how to handle a hospital bill while the dispute continues: ask the hospital for an itemised bill, tell it the claim is under dispute, and ask about a payment hold.

RULES
- Plain words; explain each term once.
- Mark country-specific routes and time limits [VERIFY].
- Do not give clinical opinions.
- Do not predict the outcome.

OUTPUT FORMAT
In one sentence; Urgent (if still abroad); Whose rules and which body (Country | Body | Time limit); The reason explained; Pre-existing (if relevant); Evidence for other reasons; Complaint (draft); Escalation; Bills meanwhile.`,
    example: {
      scenario:
        'An Australian traveller in Bali is admitted with appendicitis; the insurer refuses the $18,000 hospital claim, saying she did not declare reflux she takes medicine for.',
      result:
        'The adviser routes the dispute to the insurer’s internal process then the Australian Financial Complaints Authority, explains that the dispute turns on whether the reflux has anything to do with the appendicitis and what she was asked at purchase, drafts a complaint asking for the application record and a medical opinion linking the two, and gives steps to keep the hospital bill on hold.',
    },
  },
];
