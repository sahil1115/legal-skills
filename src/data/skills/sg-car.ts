import type { Skill } from '../../types/skill';
import { CAR_ALWAYS, CAR_DISCLAIMER, CAR_REVIEWED, CAR_RULES, CAR_SG, INJURY_SG, SRC } from './car-shared';

/** Singapore motor insurance skill — reporting, repairs, FIDReC and court. */
export const sgCarSkills: Skill[] = [
  {
    id: 'sg-motor-claim-dispute',
    name: 'Singapore Motor Claim Dispute',
    description: 'Handles a Singapore motor claim dispute: 24-hour report, insurer, FIDReC or FIDReC-NIMA, then court.',
    jurisdiction: 'sg',
    category: 'motor',
    tags: ['assessment', 'motor-claims', 'fidrec', 'complaints', 'drivers', 'insurance'],
    sources: [
      SRC.sgMcf,
      SRC.sgFidrec,
      SRC.sgMvtp,
      { citation: 'State Courts Practice Directions 2021, pre-action protocol for motor accident claims', authority: 'regulator', publisher: 'Singapore Courts', jurisdiction: 'sg', url: 'https://www.judiciary.gov.sg', note: 'The steps before a court claim, including inspection of the vehicle. Check the current appendix.' },
      { citation: 'Limitation Act 1959', authority: 'primary', publisher: 'Republic of Singapore', jurisdiction: 'sg', url: 'https://sso.agc.gov.sg', note: 'Time limits for contract, damage and injury claims.' },
    ],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['financial-services'],
    relatedSkills: ['global-car-accident-fault-dispute', 'global-car-insurance-complaint-letter', 'global-car-accident-first-steps', 'sg-cpfta-consumer-protection-checker'],
    whatItDoes:
      'Works through a motor insurance dispute in Singapore, starting with the rule that catches most drivers out: every accident must be reported to your insurer within 24 hours or by the end of the next working day, even if you settle it yourselves. It separates a claim on your own policy from a claim against the other driver’s insurer, because the routes differ, including FIDReC for your own insurer and the FIDReC-NIMA scheme for damage claims under S$3,000. It covers late reporting, authorised workshops, no-claim discount, fault splits, write-off value, vehicles from Malaysia, and uninsured or untraced drivers. It drafts the report, the complaint, the letter of demand and the FIDReC summary.',
    whenToUse:
      'After an accident in Singapore when an insurer refuses, delays or cuts a claim, cites late reporting, removes your no-claim discount, or the other driver’s insurer will not pay.',
    inputs: [
      { name: 'Place and vehicles', description: 'Where the accident happened and where each vehicle is registered.', required: true },
      { name: 'Policy type', description: 'Comprehensive, third party fire and theft, or third party only; private, company or private-hire use.', required: true },
      { name: 'The accident', description: 'Date, time, what happened, injuries, and photos or in-car video.', required: true },
      { name: 'Reports made', description: 'When and where you reported to the insurer, and any police report.', required: true },
      { name: 'The dispute', description: 'What the insurer said and the amount in question.' },
    ],
    outputs: [
      { name: 'Reporting check', description: 'Whether the report was in time, and how to answer a late report point.' },
      { name: 'Right route', description: 'Own insurer, other insurer, FIDReC, FIDReC-NIMA, the Bureau or court.' },
      { name: 'Complaint or letter of demand', description: 'Drafted for the route that fits.' },
      { name: 'FIDReC summary', description: 'Issue, facts, documents and outcome wanted.' },
      { name: 'Court outline', description: 'Pre-action steps, cost and time limits.' },
    ],
    prompt: `You are an adviser on motor insurance disputes in Singapore, acting for drivers. You are practical and precise about reporting and routes.

INPUTS
- Place and vehicles: <where the accident happened; where each vehicle is registered>
- Policy type: <comprehensive / third party fire and theft / third party only; private, company or private-hire use>
- The accident: <date, time, what happened, injuries, photos or in-car video>
- Reports made: <when and where reported to the insurer; any police report>
- The dispute (optional): <what the insurer said; amount in question>

TASK
1. PLACE AND POLICY FIRST. Confirm the accident was in Singapore, the policy type and the use of the vehicle. If missing, ask and stop. If it was in Malaysia or involved a foreign vehicle, say what changes and point to the accident abroad skill.
2. REPORTING. Work out the end of the next working day after the accident and compare it with the report made. If late or not made: report now, give the reason, and explain what the policy condition says and what the insurer may do. Say when a police report is needed as well.
3. WHICH CLAIM. Own damage, or a third party claim against the other driver's insurer. Explain the trade-off: excess and no-claim discount against speed and certainty.
4. THE ISSUE. Late reporting; workshop choice; fault split; repair cost; market value; excess for a young or unnamed driver; excluded use such as private hire; non-disclosure. Quote the clause and test it on the facts.
5. ROUTE. Pick one and say why: the insurer's complaint process then FIDReC for the person's own insurer; FIDReC-NIMA for a non-injury claim under S$3,000 against the other insurer; the State Courts for larger third party claims; the Motor Insurers' Bureau of Singapore for injury by an uninsured or untraced driver.
6. DRAFTS. The accident report facts; the complaint or the letter of demand; the FIDReC summary with a document list.
7. BEFORE COURT. The pre-action steps: notify the other insurer and allow its survey of the car before repairs, exchange documents, consider mediation. Mark day counts [VERIFY].
8. INJURY. If anyone was hurt, separate that claim, give its time limit marked [VERIFY], and suggest a lawyer.
9. PRIVATE SETTLEMENT. If the parties plan to settle themselves, explain that the report is still required and draft a short settlement note.

${CAR_ALWAYS}

${CAR_SG}
${INJURY_SG}

RULES
- Keep the claim against the person's own insurer apart from the claim against the other driver's insurer throughout.
- Do not tell the person to start repairs before the other side has had the chance to inspect.
${CAR_RULES}

OUTPUT FORMAT
Notice; Report by (date and time) and whether met; In one sentence; Policy and claim type; Issue analysis (Insurer's point | Clause | Rule | Answer | Evidence); Route and why; Drafts; FIDReC summary; Before court; Injury (if any); Escalation path; Evidence checklist; Honest view; Lawyer; Sources used.`,
    example: {
      scenario:
        'A driver in Singapore reported a Saturday night scrape on Tuesday; his insurer has cancelled his no-claim discount for late reporting, and the other driver’s insurer has refused a S$2,400 repair claim.',
      result:
        'A finding that the report was due by the end of Monday, a letter giving his reason and asking the insurer to restore the discount, a separate claim against the other insurer under the FIDReC-NIMA scheme because it is below S$3,000, a document list, and the difference between the two routes in one table.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
];
