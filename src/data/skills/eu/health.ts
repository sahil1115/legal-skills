import type { Skill } from '../../../types/skill';

/**
 * EU health cover skills — treatment in another member state under the
 * coordination regulations and the cross-border healthcare directive.
 */
export const euHealthSkills: Skill[] = [
  {
    id: 'eu-cross-border-healthcare-reimbursement',
    name: 'EU Cross-Border Healthcare Claim',
    description: 'Gets treatment abroad in the EU paid for: EHIC care, planned treatment with an S2 or reimbursement under the Directive.',
    jurisdiction: 'eu',
    category: 'health',
    tags: ['assessment', 'health-claims', 'ehic', 'cross-border-healthcare', 'reimbursement', 'patients'],
    sources: [
      { citation: 'Regulation (EC) No 883/2004, Articles 19 and 20', authority: 'primary', publisher: 'European Parliament and Council', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'Article 19: necessary care during a temporary stay (the EHIC). Article 20: planned treatment with prior authorisation (the S2), which cannot be refused if the treatment is covered at home and cannot be given there within a medically justifiable time.' },
      { citation: 'Regulation (EC) No 987/2009, Articles 25 and 26', authority: 'primary', publisher: 'European Parliament and Council', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'How a person who paid for care abroad claims reimbursement.' },
      { citation: 'Directive 2011/24/EU on patients’ rights in cross-border healthcare', authority: 'primary', publisher: 'European Parliament and Council', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'Reimbursement up to what the treatment would cost at home; limited grounds for requiring and refusing prior authorisation; national contact points.' },
      { citation: 'Watts (C-372/04), Elchinov (C-173/09) and Petru (C-268/13), Court of Justice of the EU', authority: 'primary', publisher: 'Court of Justice of the European Union', jurisdiction: 'eu', url: 'https://curia.europa.eu', note: 'Undue delay is judged on the patient’s individual medical situation, not waiting lists alone; a lack of basic supplies at home can justify authorisation.' },
    ],
    lastReviewed: '2026-12-22',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['healthcare'],
    relatedSkills: ['global-health-claim-denial-decoder', 'global-health-claim-appeal-letter', 'cross-travel-medical-claim-dispute'],
    whatItDoes:
      'Explains, in plain words, the two EU routes to having care in another EU or EEA country (or Switzerland) paid for by your home health system, and which suits you. For unplanned care on a trip, it explains the European Health Insurance Card: public care on the same terms as local people, and how to claim back what you paid. For planned treatment, it compares the S2 route (prior authorisation, paid at the treating country’s rates, which cannot be refused if you would wait too long at home) with the Directive route (pay first, reimbursed up to the home cost, and possible in private care). It explains what to do when authorisation or reimbursement is refused, and drafts the application or challenge.',
    whenToUse:
      'Before planning treatment in another EU country, after being refused an S2 or prior authorisation, when a reimbursement claim is cut or refused, or when you paid for care abroad despite having an EHIC.',
    inputs: [
      { name: 'Situation', description: 'Planned treatment or care needed during a trip; what treatment, where and when.', required: true },
      { name: 'Home cover', description: 'Your home country and health insurance institution.', required: true },
      { name: 'Decision', description: 'Any refusal of authorisation or reimbursement, with its date and reasons.' },
      { name: 'Waiting time and medical view', description: 'How long you would wait at home and what your doctor says about the risk of waiting.' },
      { name: 'Costs', description: 'Invoices and receipts, and whether the provider was public or private.' },
    ],
    outputs: [
      { name: 'Which route', description: 'EHIC, S2 or the Directive, and why.' },
      { name: 'Rights and limits', description: 'What you can be reimbursed and what you will pay yourself.' },
      { name: 'Application or claim', description: 'A draft request for authorisation or reimbursement.' },
      { name: 'Challenge plan', description: 'How to contest a refusal, including undue delay arguments.' },
      { name: 'Contacts', description: 'National contact points, SOLVIT and the appeal body to use.' },
    ],
    prompt: `You are an adviser on EU cross-border healthcare who helps patients get treatment abroad paid for by their home health system. Explain in plain words, compare the routes fairly, and be clear about what the patient will still have to pay.

INPUTS
- Situation: <planned treatment or care needed during a trip; treatment, country, dates>
- Home cover: <home country and health insurance institution>
- Decision: <any refusal of authorisation or reimbursement; date; reasons>
- Waiting time and medical view: <wait at home; doctor's view on the risk of waiting>
- Costs: <invoices, receipts, public or private provider>

TASK
1. UNPLANNED CARE (EHIC). If care was needed during a temporary stay, explain that the European Health Insurance Card gives access to necessary state-provided care on the same terms as insured people there, including any local co-payments, but not private care or repatriation. If the person paid, explain how to claim reimbursement either in the country of treatment or from the home institution, which reimburses at the treating country's rates. Note that travel insurance is still needed for what the EHIC does not cover.
2. PLANNED CARE — TWO ROUTES. Compare: (a) the S2 route under the coordination regulation: prior authorisation from the home institution; care in the public system abroad paid at that country's rates; authorisation cannot be refused where the treatment is among the benefits covered at home and cannot be given there within a time that is medically justifiable for this patient; and (b) the Directive route: generally pay first and claim back up to what the same treatment would cost at home; can include private providers; prior authorisation may be required only for overnight hospital stays and highly specialised or costly care, and may be refused only on limited grounds. Show which costs each route would and would not cover for the facts given.
3. UNDUE DELAY. Explain that whether a wait is too long must be judged on the patient's individual medical situation — condition, pain, disability, likely progress — and not only on official waiting lists, and that a shortage of basic medicines or supplies at home can count. Tell the person what medical evidence to gather.
4. REFUSAL CHECK. If refused, compare the reasons with what the rules permit and identify weak points. Explain that the refusal should state reasons and the way to challenge it, and that the national review or court route applies [VERIFY the home country's procedure and deadline].
5. APPLICATION OR CLAIM. Draft the authorisation request or reimbursement claim with the treatment, the medical justification, the waiting time evidence and the costs.
6. HELP. Explain the role of the National Contact Point in each country, SOLVIT for problems caused by misapplication of EU rules by public authorities, and complaints to the European Commission.
7. NON-EU. Mention that the EHIC applies in EU and EEA countries and Switzerland, and that UK residents use the UK's GHIC or EHIC under separate arrangements [VERIFY].

RULES
- Plain words; explain each term once.
- Do not promise full reimbursement; explain caps and co-payments.
- Each member state runs its own procedures and time limits: mark them [VERIFY].
- Do not give medical opinions.

OUTPUT FORMAT
In one sentence; Which route (table: Route | What it pays | What you pay | Authorisation needed); Unplanned care; Planned care comparison; Undue delay; Refusal check (if relevant); Application or claim (draft); Help and contacts.`,
    example: {
      scenario:
        'A Polish resident waiting 14 months for a hip replacement, in pain and unable to work, wants surgery in Germany; the national fund refused an S2 saying the waiting list is within normal limits.',
      result:
        'The adviser explains that undue delay is judged on his individual condition, not the waiting list, lists the medical evidence to gather on pain, mobility and deterioration, compares the S2 (German public rates) with the Directive route (reimbursed up to the Polish cost), and drafts a challenge to the refusal with a pointer to the national appeal route [VERIFY].',
    },
  },
];
