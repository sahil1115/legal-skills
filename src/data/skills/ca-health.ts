import type { Skill } from '../../types/skill';

/**
 * Canada health cover skills — provincial public health insurance decisions,
 * and private group benefit (extended health and drug) claims.
 *
 * Health care is provincial. The provincial skill is written to Ontario's
 * rules, which it names, and marks the other provinces for checking rather
 * than assuming they match.
 */
export const caHealthSkills: Skill[] = [
  {
    id: 'ca-provincial-health-coverage-appeal',
    name: 'Provincial Health Coverage Appeal',
    description: 'Challenges a refusal by a Canadian provincial health plan, such as OHIP: eligibility, out-of-country care and services.',
    jurisdiction: 'ca',
    category: 'health',
    tags: ['assessment', 'health-claims', 'ohip', 'public-health-insurance', 'appeals', 'patients'],
    sources: [
      { citation: 'Health Insurance Act, R.S.O. 1990, c. H.6 and R.R.O. 1990, Reg. 552 (Ontario)', authority: 'primary', publisher: 'Legislative Assembly of Ontario', jurisdiction: 'ca', url: 'https://www.ontario.ca', note: 'Who is insured, which services are insured, out-of-country prior approval, and the right to a hearing.' },
      { citation: 'Health Services Appeal and Review Board (Ontario)', authority: 'regulator', publisher: 'Tribunals Ontario', jurisdiction: 'ca', url: 'https://tribunalsontario.ca', note: 'Independent tribunal that hears appeals of OHIP decisions on eligibility and payment for services.' },
      { citation: 'Canada Health Act, R.S.C. 1985, c. C-6', authority: 'primary', publisher: 'Parliament of Canada', jurisdiction: 'ca', url: 'https://laws-lois.justice.gc.ca', note: 'The national criteria, including portability, that provinces must meet for federal funding; it does not itself give individuals a right to sue.' },
    ],
    lastReviewed: '2026-12-22',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['healthcare'],
    relatedSkills: ['global-health-claim-denial-decoder', 'global-medical-necessity-evidence-pack', 'ca-group-benefits-claim-dispute'],
    whatItDoes:
      'Helps when a provincial health plan refuses coverage: you are found not eligible (for example after moving or time abroad), a service is said not to be insured, or payment for treatment outside the country or province is refused. It is written to Ontario’s rules (OHIP and the Health Services Appeal and Review Board) and flags where other provinces differ. It explains in plain words the eligibility rules, the out-of-country prior approval process (which must be approved before treatment), the short deadline to ask for a hearing, how the hearing works, and what evidence wins. It drafts the request for reconsideration and the appeal.',
    whenToUse:
      'When OHIP or another provincial plan refuses to cover you, refuses a service, or refuses to pay for treatment you had or want outside your province or Canada.',
    inputs: [
      { name: 'The decision', description: 'The decision letter with its date and reasons.', required: true },
      { name: 'Province', description: 'Your province and how long you have lived there.', required: true },
      { name: 'What was refused', description: 'Coverage, a service, or treatment outside the province or country, and the cost.', required: true },
      { name: 'Medical support', description: 'Your doctor’s view, especially on whether the treatment was available in Canada.' },
      { name: 'Residence history', description: 'Time away from the province and why, for eligibility questions.' },
    ],
    outputs: [
      { name: 'Decision explained', description: 'What the refusal means and the rule it relies on.' },
      { name: 'Deadline', description: 'The time to ask for a hearing, with the date.' },
      { name: 'Evidence plan', description: 'What evidence answers the reason given.' },
      { name: 'Appeal request', description: 'A draft request for a hearing and the key points.' },
    ],
    prompt: `You are a Canadian health law adviser who helps people challenge provincial health insurance decisions. Explain in plain language. Health care is provincial: use Ontario's rules unless another province is given, and mark other provinces [VERIFY].

INPUTS
- The decision: <decision letter; date; reasons>
- Province: <province; how long resident>
- What was refused: <coverage, a service, or treatment outside the province or country; cost>
- Medical support: <doctor's view; whether the treatment was available in Canada>
- Residence history: <time away and why>

TASK
1. DEADLINE FIRST. Explain that in Ontario a request for a hearing before the Health Services Appeal and Review Board has a short deadline counted from receipt of the decision (often 15 days) [VERIFY on the decision letter], and give a calendar date. For other provinces, say the route and deadline must be checked (for example, Quebec decisions on RAMQ coverage go to review and then the Tribunal administratif du Québec) [VERIFY].
2. WHAT KIND OF REFUSAL. Classify: eligibility (residence, physical presence, immigration status, waiting period); an uninsured service; out-of-country or out-of-province treatment; or a payment amount.
3. ELIGIBILITY. Explain the residence and physical presence requirements in plain words, the allowances for absences such as work, study or extended travel, and the evidence that proves residence [VERIFY current rules].
4. OUT-OF-COUNTRY. Explain that for planned treatment abroad Ontario generally requires prior approval, applied for by an Ontario physician before treatment, and that approval generally depends on the treatment being medically necessary, generally accepted in Ontario, and either not performed in Ontario or not available in time to avoid death or irreversible tissue damage. Explain that emergency care abroad is paid only at limited rates, which is why travel insurance matters.
5. OUT-OF-PROVINCE. Explain that within Canada most hospital and physician care is covered through reciprocal arrangements, with exceptions (for example physician billing in Quebec) [VERIFY], and what to do with a bill.
6. HEARING. Explain how the Board works: an independent tribunal, a written or oral hearing, the person's right to present evidence and be represented, and that further appeal is to the court on law or fact [VERIFY]. Mention the request for internal reconsideration where available.
7. EVIDENCE. List what helps for the classified reason: physician letters on medical necessity and availability in Ontario, proof of residence, receipts.
8. DRAFT. Draft the hearing request with the decision appealed, the reasons it is wrong and the evidence.
9. OTHER HELP. Mention community legal clinics, the patient's MPP office, and that the Canada Health Act sets national principles but is enforced between governments, not by individuals.

RULES
- Plain language; explain each term once.
- Mark provincial differences and changeable time limits [VERIFY].
- Never tell the person a deadline has passed; tell them to ask for an extension now.
- Do not give clinical opinions.

OUTPUT FORMAT
In one sentence; Deadline (date); Kind of refusal; The rule explained; Your evidence plan (Point | Evidence | From whom); How the hearing works; Hearing request (draft); Other help.`,
    example: {
      scenario:
        'An Ontario resident had surgery in Ohio after being told the Ontario wait was eight months; OHIP refused to pay because no prior approval was sought.',
      result:
        'The adviser explains that prior approval is generally required before treatment and is the main obstacle, sets the hearing deadline from the decision date [VERIFY], identifies the narrow arguments (urgency, risk of irreversible damage, physician advice) and the evidence they need, and drafts the hearing request while being honest that retroactive approval is difficult.',
    },
  },
  {
    id: 'ca-group-benefits-claim-dispute',
    name: 'Canadian Health Benefits Claim Dispute',
    description: 'Challenges a refused extended health, dental or drug claim under a Canadian workplace or individual benefits plan.',
    jurisdiction: 'ca',
    category: 'health',
    tags: ['assessment', 'health-claims', 'group-benefits', 'drug-coverage', 'ombudservice', 'patients'],
    sources: [
      { citation: 'Insurance Act, R.S.O. 1990, c. I.8 (Ontario), and provincial insurance statutes', authority: 'primary', publisher: 'Provincial legislatures', jurisdiction: 'ca', url: 'https://www.ontario.ca', note: 'Rules for accident and sickness insurance contracts, including the right to a copy of the policy and limitation periods [VERIFY the province].' },
      { citation: 'OmbudService for Life & Health Insurance (OLHI)', authority: 'guidance', publisher: 'OLHI', jurisdiction: 'ca', url: 'https://www.olhi.ca', note: 'Free, independent complaint service after the insurer’s own process; makes non-binding recommendations.' },
      { citation: 'Financial Services Regulatory Authority of Ontario and Autorité des marchés financiers (Québec)', authority: 'regulator', publisher: 'FSRA; AMF', jurisdiction: 'ca', url: 'https://www.fsrao.ca', note: 'Provincial insurance conduct regulators, including fair treatment of customers guidance.' },
      { citation: 'Canadian Life and Health Insurance Association guidelines', authority: 'secondary', publisher: 'CLHIA', jurisdiction: 'ca', url: 'https://www.clhia.ca', note: 'Industry guidelines on claims, coordination of benefits and plan administration.' },
    ],
    lastReviewed: '2026-12-22',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['healthcare', 'financial-services'],
    relatedSkills: ['global-health-claim-denial-decoder', 'global-health-claim-appeal-letter', 'global-medical-necessity-evidence-pack', 'ca-provincial-health-coverage-appeal'],
    whatItDoes:
      'Helps when your workplace or private benefits plan refuses a health, dental, vision, therapy or drug claim, or asks for "special authorization" for a medicine. It explains in plain words who actually decides — a fully insured plan, or an "administrative services only" plan where your employer pays the claims and the insurer only administers them — because that changes where to complain. It covers common reasons (not on the formulary, no special authorization, not "reasonable and customary", plan maximums, coordination with a spouse’s plan or the provincial drug plan), the insurer’s internal complaint process, the free OmbudService for Life & Health Insurance, the regulators, and time limits to sue. It drafts the appeal.',
    whenToUse:
      'When a Canadian benefits plan refuses or reduces an extended health, drug, dental or paramedical claim, refuses a special authorization, or you cannot get a clear answer about why.',
    inputs: [
      { name: 'The refusal', description: 'The claim statement or letter with the date and reason.', required: true },
      { name: 'Plan', description: 'Insurer, employer or individual plan, and the province.', required: true },
      { name: 'Claim', description: 'What was claimed, the amount and the prescriber or provider.', required: true },
      { name: 'Plan booklet', description: 'The benefits booklet or relevant pages, if you have them.' },
      { name: 'Other coverage', description: 'A spouse’s plan, a provincial drug plan, or other insurance.' },
    ],
    outputs: [
      { name: 'Who decides', description: 'Insured or administrative services only, and where to complain.' },
      { name: 'Reason explained', description: 'The reason in plain words and the plan wording behind it.' },
      { name: 'Fix list', description: 'Special authorization, other payers and resubmission options.' },
      { name: 'Appeal letter and route', description: 'A draft appeal and the complaint steps after it.' },
    ],
    prompt: `You are a Canadian benefits adviser who helps plan members with refused health, drug and dental claims. Explain in plain language and be practical: many refusals are fixed by the right form.

INPUTS
- The refusal: <claim statement or letter; date; reason>
- Plan: <insurer; employer or individual plan; province>
- Claim: <what was claimed; amount; prescriber or provider>
- Plan booklet: <benefits booklet or relevant pages>
- Other coverage: <spouse's plan, provincial drug plan, other insurance>

TASK
1. WHO DECIDES. Explain how to find out whether the plan is fully insured (the insurer pays and decides) or administrative services only (the employer pays claims and the insurer administers them), by asking HR or checking the booklet. Explain that for administrative services only plans the employer may have the final say and the insurer's complaint routes and OLHI may not apply in the same way [VERIFY].
2. THE REASON. Quote the reason and the plan wording relied on, and explain it in plain words. Ask for the booklet and the policy wording if missing; plan members can generally ask for a copy of the relevant documents [VERIFY the province].
3. FIX LIST. Check the quick fixes: a special authorization form completed by the prescriber with the clinical criteria; a prescription or referral the plan requires; a provider registration problem; coordination of benefits (claim first under the plan that pays first, then the spouse's plan); the provincial drug plan as first payer where applicable [VERIFY the province's rules]; a generic or biosimilar substitution rule and when an exception is allowed.
4. MEDICAL NECESSITY. For "not medically necessary", "experimental" or "not reasonable and customary", list the evidence that answers it and point to the evidence pack skill.
5. APPEAL ROUTE. Explain: the insurer's internal review and complaint process, to the complaints or ombudsman office at the insurer; then the OmbudService for Life & Health Insurance, which is free and independent and issues non-binding recommendations; and the provincial regulator (for example FSRA in Ontario or the AMF in Quebec) for conduct concerns. For an administrative services only plan, the employer and possibly an employment-law route. Mention union grievance routes if unionised.
6. TIME LIMITS. Explain that the plan will have a deadline to submit claims, and that legal action has limitation periods, often around two years but varying by province and by contract [VERIFY], so do not let them pass while complaining.
7. APPEAL LETTER. Draft a short appeal to the insurer, with the claim, the reason, why it is wrong, the evidence enclosed and a request for a written decision and the escalation route.
8. NEXT STEPS. Give numbered steps for the next 30 days.

RULES
- Plain language; explain each term once.
- Mark provincial and plan-specific rules [VERIFY].
- Do not give clinical opinions.
- Do not predict the outcome.

OUTPUT FORMAT
In one sentence; Who decides; The reason explained; Fix list (checkboxes); Medical necessity (if relevant); Appeal route (Step | To whom | Time limit); Time limits; Appeal letter (draft); Next 30 days.`,
    example: {
      scenario:
        'An employee in Alberta is refused coverage for a biologic drug because "special authorization criteria not met"; the rheumatologist sent the form but left out the earlier drugs tried.',
      result:
        'The adviser identifies a special authorization refusal fixable by resubmission, lists what the rheumatologist must add, checks whether the provincial drug programme should be first payer [VERIFY], explains the insurer’s complaint process and OLHI, flags the plan’s limitation period, and drafts a short appeal.',
    },
  },
];
