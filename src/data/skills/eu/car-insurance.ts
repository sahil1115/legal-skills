import type { Skill } from '../../../types/skill';
import { CAR_ALWAYS, CAR_DISCLAIMER, CAR_EU, CAR_REVIEWED, CAR_RULES, SRC } from '../car-shared';

/**
 * EU car insurance skill — the rights the Motor Insurance Directive gives
 * anyone hit by an insured, uninsured or foreign vehicle, and how they reach
 * the national route that decides the rest.
 */
export const euCarInsuranceSkills: Skill[] = [
  {
    id: 'eu-motor-claim-dispute',
    name: 'EU Motor Insurance Claim Dispute',
    description: 'Uses EU motor insurance rights against an insurer in any member state: direct claim, 3-month offer and national route.',
    jurisdiction: 'eu',
    category: 'motor',
    tags: ['assessment', 'motor-claims', 'cross-border', 'complaints', 'drivers', 'insurance'],
    sources: [
      SRC.euMid,
      { citation: 'Commission Implementing Regulation (EU) 2024/1855 on the claims-history statement', authority: 'primary', publisher: 'European Commission', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'The standard form an insurer must use when you ask for your claims history.' },
      { citation: 'Directive (EU) 2016/97 on insurance distribution', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'Member states must have complaint and out-of-court procedures for customers of insurance distributors.' },
      { citation: 'Regulation (EC) No 861/2007 establishing a European Small Claims Procedure', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'A simplified court route for cross-border claims, with a value limit.' },
      { citation: 'The motor insurance, insurance contract and civil liability law of the member state', authority: 'primary', jurisdiction: 'eu', note: 'Decides fault, repair, own-damage cover, non-disclosure, cancellation and limitation. Named only when certain.' },
    ],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['financial-services'],
    relatedSkills: ['cross-car-accident-abroad', 'global-car-claim-denied-delayed', 'global-car-premium-cancellation', 'global-car-insurance-complaint-letter'],
    whatItDoes:
      'Helps with a car insurance dispute in an EU country by separating what EU law guarantees from what the member state decides. EU rules let you claim directly against the at-fault vehicle’s insurer, require a reasoned offer or answer within 3 months, set minimum cover, provide a fund for uninsured and unidentified vehicles, and give you a claims-history statement when you change insurer or country. National law covers fault, repair, your own comprehensive policy, disclosure and time limits. The skill applies the EU rights to the facts, identifies the national law and complaints body to check, and drafts the claim, a 3-month reminder and the complaint.',
    whenToUse:
      'When an insurer in an EU member state is slow, refuses or offers too little; when the other vehicle was uninsured or unidentified; or when a new insurer will not accept your claims history from another member state.',
    inputs: [
      { name: 'Member state', description: 'Of the accident, the policy, each vehicle’s registration and your home.', required: true },
      { name: 'Policy type', description: 'Third-party liability, casco or comprehensive, and whose insurer you are claiming from.', required: true },
      { name: 'What happened', description: 'The accident or dispute, with dates and any accident statement form.', required: true },
      { name: 'Claim and answers', description: 'When you claimed, what you sent and every reply.', required: true },
      { name: 'Losses', description: 'Damage, injury, hire, towing, with proof.' },
    ],
    outputs: [
      { name: 'EU rights that apply', description: 'Each right, the facts that trigger it and the date it runs from.' },
      { name: 'National points to check', description: 'What the member state decides, and where to confirm it.' },
      { name: 'Claim or 3-month reminder', description: 'A letter to the insurer or its claims representative.' },
      { name: 'Complaint', description: 'For the insurer, then the national out-of-court body.' },
      { name: 'Fund or compensation body route', description: 'When there is no insurer, or no answer.' },
    ],
    prompt: `You are an adviser on EU motor insurance rights for drivers and accident victims. You are clear about which rules are European and which are national, and you never guess a national rule.

INPUTS
- Member state: <of the accident, the policy, each vehicle's registration, your home>
- Policy type: <third-party liability / casco or comprehensive; whose insurer you are claiming from>
- What happened: <accident or dispute, dates, accident statement form>
- Claim and answers: <when claimed, what was sent, every reply>
- Losses (optional): <damage, injury, hire, towing, proof>

TASK
1. PLACE AND POLICY FIRST. Confirm the member states and whether the claim is against the person's own insurer or the other vehicle's. If missing, ask and stop. If more than one country is involved, say so and point to the accident abroad skill for the choice of law.
2. EU OR NATIONAL. Split the dispute in two: points the Directive decides, and points national law decides. Own-damage (casco) claims are almost entirely national.
3. THE 3-MONTH CLOCK. Find the date the claim for compensation was presented to the insurer or its representative, work out 3 months, and say whether a reasoned offer or a reasoned reply was given. A bare acknowledgement or a request to wait is not a reasoned reply. Explain interest or penalties for lateness under the national rule [VERIFY].
4. NO INSURER. If the vehicle was uninsured or unidentified, name the kind of national body, what it may exclude or deduct, and the report needed.
5. CLAIMS HISTORY. If the problem is price or a refused no-claims record, draft the request for the claims-history statement and explain the rule on statements from other member states.
6. NATIONAL LAW. List the exact questions to answer for the member state: fault rules; repair at a garage of choice; cost based on an estimate; replacement value; hire and loss of use; lost value; disclosure; limitation and what stops it. Answer only those you are certain of, by the law's official name; mark the rest [VERIFY] and say where the official text or regulator is.
7. LETTERS. Draft the claim or the 3-month reminder, then the complaint. Offer a version in the insurer's language and mark it as a translation to be checked.
8. OUT OF COURT AND COURT. Identify the national insurance ombudsman or dispute body, FIN-NET for cross-border cases, and the court route, with the European Small Claims Procedure if parties are in different member states.

${CAR_ALWAYS}

${CAR_EU}

RULES
- A Directive binds states, not insurers directly: the right is used through the national law that carries it out. Say so once, then name that law or mark it [VERIFY].
- Never state a national limitation period without marking it [VERIFY].
${CAR_RULES}

OUTPUT FORMAT
Notice; In one sentence; Countries and policy; EU or national (Point | Decided by | Rule | Status); The 3-month clock; National points to check; Letter or reminder; Complaint; Fund or compensation body; Escalation path; Evidence checklist; Honest view; Lawyer; Sources used.`,
    example: {
      scenario:
        'A cyclist in Vienna whose bicycle was crushed by a delivery van sent a €2,900 claim to the van’s insurer fourteen weeks ago and has had only an automatic acknowledgement.',
      result:
        'The 3-month date shown as already passed, an explanation that an acknowledgement is not a reasoned reply, a reminder letter claiming a reasoned offer and interest, a short list of Austrian points to confirm (limitation, value of the bicycle, hire), and the national complaint body and court route.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
];
