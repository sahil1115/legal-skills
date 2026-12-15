import type { Skill } from '../../types/skill';

/**
 * Cross-border procedure: serving proceedings abroad, legal privilege across
 * systems, and whether an electronic signature is valid in each country.
 *
 * In all three the answer depends on more than one legal system at once, and
 * the safe course is usually set by the strictest of them. Prompts work
 * country by country and never merge regimes into a single conclusion.
 */

export const crossDisputesSkills: Skill[] = [
  {
    id: 'cross-service-of-process-planner',
    name: 'Cross-Border Service of Process Planner',
    description: 'Plans serving court papers abroad: Hague Service Convention routes, EU rules, translations, timing and default.',
    jurisdiction: 'cross',
    category: 'litigation',
    tags: ['assessment', 'disputes', 'service-of-process', 'cross-border', 'deadlines'],
    sources: [
      { citation: 'Hague Convention on the Service Abroad of Judicial and Extrajudicial Documents in Civil or Commercial Matters (1965)', authority: 'primary', publisher: 'Hague Conference on Private International Law', jurisdiction: 'global', url: 'https://www.hcch.net', note: 'Central Authority route, alternative channels, and each state’s declarations and objections. Check the state’s status table.' },
      { citation: 'Regulation (EU) 2020/1784 on the service of documents in civil or commercial matters', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'Service between EU member states, except Denmark under separate arrangements.' },
      { citation: 'Forum court rules on service abroad (for example Federal Rule of Civil Procedure 4(f) and the English Civil Procedure Rules Part 6)', authority: 'primary', note: 'Whether permission to serve out is needed and what alternative methods the court may allow.' },
      { citation: 'Water Splash, Inc. v. Menon (US Supreme Court, 2017)', authority: 'primary', publisher: 'Supreme Court of the United States', jurisdiction: 'us', url: 'https://www.supremecourt.gov', note: 'Service by mail under the Hague Convention is allowed if the receiving state has not objected and the forum’s law authorises it.' },
    ],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['cross-judgment-award-enforcement-planner', 'us-complaint-answer-builder', 'global-statement-of-claim-drafter', 'us-claim-deadline-calculator'],
    whatItDoes:
      'Plans how to serve proceedings on a defendant in another country so that the service stands up both in the court hearing the case and where any judgment will be enforced. It checks whether the destination is a Hague Service Convention or EU state, its declarations and objections (for example to service by mail), translation requirements, and whether a contractual agent for service or court-ordered alternative service is available. It estimates realistic timing against limitation and court deadlines, and sets out the protections that apply before a default judgment can be entered against a foreign defendant.',
    whenToUse:
      'When starting a case against a foreign defendant, when a limitation period is running and Central Authority service will be slow, when considering service by email, or when a default judgment is sought against a defendant abroad.',
    inputs: [
      { name: 'Forum and case', description: 'The court, the type of claim, filing date and any deadline for service.', required: true },
      { name: 'Defendant', description: 'Name, country, address, type of entity, and any agent, lawyer or email address known.', required: true },
      { name: 'Contract terms', description: 'Any clause appointing a process agent or agreeing a method of service.' },
      { name: 'Enforcement plans', description: 'Where the defendant’s assets are and where a judgment would need to be enforced.' },
    ],
    outputs: [
      { name: 'Route options', description: 'Each permitted method, with its legal basis in the forum and the destination.' },
      { name: 'Recommended plan', description: 'The method or combination to use, with documents and translations.' },
      { name: 'Timing table', description: 'Expected time for each route against service and limitation deadlines.' },
      { name: 'Default and enforcement notes', description: 'Protections before default and recognition risks where enforcing.' },
    ],
    prompt: `You are a cross-border litigation specialist planning service of process abroad.

INPUTS
- Forum and case: <court; claim type; filing date; deadline for service>
- Defendant: <name; country; address; entity type; known agent, lawyer or email>
- Contract terms (optional): <process agent clause; agreed method of service>
- Enforcement plans (optional): <asset locations; where a judgment would be enforced>

TASK
1. MISSING INFORMATION. List gaps. The destination country and any process agent clause come first.
2. FORUM RULES. State whether the forum needs permission to serve out of the jurisdiction and on what basis, and which methods the forum allows for service abroad [VERIFY].
3. DESTINATION REGIME. Identify whether the destination is party to the Hague Service Convention, is an EU member state (where the EU Service Regulation applies between member states), or has no treaty. For Convention states, list the declarations and objections that matter: objection to postal channels, to service by judicial officers or agents, translation requirements, and time limits for default [VERIFY in the HCCH status table].
4. ROUTES. Compare: contractual process agent; Central Authority request; postal service where not objected to and permitted by the forum; service through local agents where permitted; diplomatic or consular channels; and court-ordered alternative service such as email, noting that a court may refuse alternatives that the destination's objections would bar [VERIFY].
5. TRANSLATION AND DOCUMENTS. List the documents, forms and certified translations needed, and who can prepare them.
6. TIMING. Estimate a realistic range for each route [VERIFY] and compare with the deadline for service and limitation. If limitation is close, explain whether filing (rather than service) stops the clock in the forum [VERIFY].
7. DEFAULT. Explain the protections before a default judgment against a defendant served abroad under the Convention, including minimum waiting periods and proof of service or attempts [VERIFY].
8. ENFORCEMENT. Explain how the chosen method affects recognition of the judgment where assets are, since improper service is a common ground for refusal.

RULES
- Use the HCCH status table and the forum rules as the authority; mark each country-specific point [VERIFY].
- Do not recommend a method the destination has objected to unless the forum court authorises it and the enforcement risk is explained.
- Treat arbitration notices separately; they usually follow the arbitration agreement and rules, not the Convention.
- Mark every time estimate [VERIFY].

OUTPUT FORMAT
Start with the recommended method and whether it will meet the deadline. Then the route table (Route | Allowed in forum? | Allowed in destination? | Time | Enforcement risk), the document and translation list, the timing table and the default and enforcement notes. Close with: Questions for the client; [VERIFY] points.`,
    example: {
      scenario:
        'A US company files a breach of contract suit in federal court in New York against a supplier in China. The statute of limitations is close, the contract has no process agent clause, and the supplier’s main assets are in Hong Kong and Singapore.',
      result:
        'Explains that China has objected to postal service under the Convention, so the Central Authority route with a Chinese translation is the main method and may take a long time. Recommends asking the court for alternative service by email as well, while flagging the risk this creates when enforcing in Hong Kong or Singapore. Confirms that filing the complaint generally stops the limitation clock for a federal claim, subject to verification for the governing law.',
    },
  },
  {
    id: 'cross-privilege-assessor',
    name: 'Cross-Border Privilege Assessor',
    description: 'Tests whether legal advice and documents are privileged in each country involved, including in-house counsel advice.',
    jurisdiction: 'cross',
    category: 'litigation',
    tags: ['assessment', 'disputes', 'privilege', 'investigations', 'multi-jurisdiction'],
    sources: [
      { citation: 'US attorney-client privilege and work product doctrine, including Upjohn Co. v. United States and Federal Rule of Evidence 502', authority: 'primary', publisher: 'US courts', jurisdiction: 'us', url: 'https://www.supremecourt.gov', note: 'Corporate privilege covers in-house counsel; courts apply a primary purpose test to mixed communications.' },
      { citation: 'English legal professional privilege case law, including Three Rivers (No 5), SFO v ENRC and Civil Aviation Authority v R (Jet2.com)', authority: 'primary', jurisdiction: 'uk', note: 'Narrow definition of the client for legal advice privilege and a dominant purpose test.' },
      { citation: 'Akzo Nobel Chemicals v European Commission (Court of Justice of the EU, 2010) and later case law', authority: 'primary', publisher: 'Court of Justice of the European Union', jurisdiction: 'eu', url: 'https://curia.europa.eu', note: 'No privilege for in-house lawyers in European Commission competition investigations.' },
      { citation: 'National rules on professional secrecy in civil law countries', authority: 'primary', jurisdiction: 'global', note: 'Often a duty of the lawyer rather than a client right, and often not extended to in-house lawyers.' },
    ],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-privilege-log-builder', 'cross-dawn-raid-response', 'global-workplace-investigation-planner', 'us-regulatory-investigation-response'],
    whatItDoes:
      'Takes a set of communications or a planned investigation and tests privilege country by country rather than assuming the US or English rule applies everywhere. It identifies which law a court or regulator is likely to apply, whether in-house counsel advice is protected, who counts as the client, and whether the purpose test is met. It checks whether sharing with auditors, regulators, insurers or co-defendants waives privilege or is protected by common interest, and it designs a protocol for an investigation so that what must stay protected does.',
    whenToUse:
      'Before an internal investigation that spans several countries, when a regulator in one country requests documents created in another, during a dawn raid, before sharing advice with a regulator or auditor, or when reviewing documents for production.',
    inputs: [
      { name: 'Communications or plan', description: 'The documents or categories, who wrote and received them, when and why; or the planned investigation.', required: true },
      { name: 'Countries and forums', description: 'Where the people are, where proceedings or investigations are or may be, and which regulators are involved.', required: true },
      { name: 'Lawyers involved', description: 'In-house or external, where admitted, and their roles.', required: true },
      { name: 'Planned sharing', description: 'Auditors, regulators, insurers, co-defendants, parent companies or advisers.' },
    ],
    outputs: [
      { name: 'Country matrix', description: 'Each category of document tested under each relevant country’s rules.' },
      { name: 'Choice of law analysis', description: 'Which country’s privilege law each forum is likely to apply.' },
      { name: 'Waiver risk map', description: 'Planned sharing, the waiver risk and protections such as common interest agreements.' },
      { name: 'Investigation protocol', description: 'Who instructs whom, document labels, interview notes and reporting lines.' },
    ],
    prompt: `You are a cross-border litigation and investigations lawyer assessing privilege.

INPUTS
- Communications or plan: <documents or categories; authors, recipients, dates, purpose; or the planned investigation>
- Countries and forums: <where people are; where proceedings or investigations are or may be; regulators>
- Lawyers involved: <in-house or external; where admitted; roles>
- Planned sharing (optional): <auditors, regulators, insurers, co-defendants, parent, advisers>

TASK
1. MISSING INFORMATION. List gaps, especially the forums where documents may be demanded.
2. CHOICE OF LAW. For each forum, explain which country's privilege law it is likely to apply (forum law, the law of the place with the most direct connection to the communication, or another test) [VERIFY].
3. MATRIX. For each category of communication and each relevant country, test:
   a. Is there privilege or only professional secrecy, and who holds it?
   b. Is in-house counsel advice protected? Note that it is generally protected in the US and England, but not in European Commission competition investigations, and often not in civil law countries [VERIFY each country].
   c. Who is the client? Note England's narrow definition for legal advice privilege, which can leave employee interviews unprotected [VERIFY].
   d. Purpose: primary purpose (US), dominant purpose (England), or another test, for documents with mixed legal and business purposes.
   e. Litigation or work product protection: when was litigation reasonably in contemplation?
4. WAIVER. For each planned disclosure, assess waiver: sharing with auditors, regulators (selective waiver is rarely recognised in US federal courts [VERIFY]), insurers and parent companies; common interest arrangements and their limits; limited waiver agreements; and clawback orders.
5. RAIDS AND SEIZURE. Explain what can be protected during an on-site inspection in each country and the procedure for claiming it.
6. PROTOCOL. Design an investigation protocol: external counsel instructs and directs experts; a defined client group; interview notes written as lawyer work product with Upjohn-type warnings; labels; separate business and legal reporting; and data transfer and blocking statute issues [VERIFY].

RULES
- Never merge countries into one conclusion. Answer each country separately.
- A privilege label does not create privilege; say so when relying on labels.
- Mark every country-specific rule [VERIFY], and name the leading case only where sure.
- Flag documents that should be treated as disclosable in at least one forum.

OUTPUT FORMAT
Start with the documents at greatest risk and the forum where they are weakest. Then the matrix (Category | Country | Protected? | Why | Risk), the choice of law analysis, the waiver map (Recipient | Risk | Protection) and the protocol. Close with: Questions for the client; [VERIFY] points.`,
    example: {
      scenario:
        'A US-listed company’s German subsidiary may have joined a price-fixing cartel. The Munich in-house lawyer interviewed three sales managers and emailed notes to the US general counsel, and the company expects a European Commission inspection and US class actions.',
      result:
        'Finds the interview notes probably protected in US litigation but likely unprotected in a Commission investigation, because they were prepared by an in-house lawyer, and at risk in a German search. Recommends external EU counsel take over the interviews under a written instruction, separate the existing notes, and set a protocol for future interviews and for sharing with US counsel.',
    },
  },
  {
    id: 'cross-electronic-signature-checker',
    name: 'Electronic Signature Validity Checker',
    description: 'Checks whether a document can be signed electronically in each country and what form, witnesses or seals it needs.',
    jurisdiction: 'cross',
    category: 'contracts',
    tags: ['assessment', 'contract-lifecycle', 'execution-formalities', 'e-signatures', 'multi-jurisdiction'],
    sources: [
      { citation: 'US Electronic Signatures in Global and National Commerce Act (ESIGN) and state Uniform Electronic Transactions Act enactments', authority: 'primary', publisher: 'US Congress and state legislatures', jurisdiction: 'us', url: 'https://uscode.house.gov', note: 'General validity and the exclusions (such as wills and some family law and court documents). New York has its own statute.' },
      { citation: 'Regulation (EU) No 910/2014 (eIDAS), as amended by Regulation (EU) 2024/1183', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'Simple, advanced and qualified electronic signatures. National law still sets form requirements for many documents.' },
      { citation: 'UK Electronic Communications Act 2000 and the Law Commission report on electronic execution of documents (2019)', authority: 'primary', publisher: 'UK Parliament and Law Commission', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'Electronic signatures are generally valid; deeds that need a witness raise presence questions.' },
      { citation: 'Electronic transactions statutes in other jurisdictions (for example Singapore, Australia, Canadian provinces and India)', authority: 'primary', jurisdiction: 'global', note: 'Most exclude some documents such as wills, powers of attorney, negotiable instruments and land transfers. Lists differ and change.' },
    ],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-closing-checklist-builder', 'global-board-minutes-drafter', 'cross-contract-localizer', 'global-contract-amendment-drafter'],
    whatItDoes:
      'Checks, document by document and country by country, whether a document can be signed electronically and, if so, what kind of signature and process it needs. It covers excluded document types, statutory written-form rules that need a qualified or advanced signature, deeds and witnessing, notarisation and apostilles, corporate execution rules, and filing or registration requirements. It also checks evidence of intent and identity. The result is a signing matrix and a protocol for a cross-border closing.',
    whenToUse:
      'Before a cross-border closing or signing, when choosing an e-signature platform setting, when a counterparty refuses an electronic signature, or when a document will need to be filed with a registry or relied on in court abroad.',
    inputs: [
      { name: 'Documents', description: 'Each document to be signed, its type and governing law.', required: true },
      { name: 'Signatories and countries', description: 'Who signs, for which entity, and where each will be when signing.', required: true },
      { name: 'Use of the documents', description: 'Filings, registrations, land registries, banks or courts that will rely on them.', required: true },
      { name: 'Signing platform', description: 'The platform and signature levels available (simple, advanced, qualified).' },
    ],
    outputs: [
      { name: 'Signing matrix', description: 'Document by country: e-signature allowed, level needed, witness, notary or seal.' },
      { name: 'Exclusions and wet-ink list', description: 'Documents that must be signed on paper or in a special form.' },
      { name: 'Closing protocol', description: 'Order of signing, platform settings, witnessing and evidence to keep.' },
      { name: 'Registry and court notes', description: 'What each registry, bank or court will accept.' },
    ],
    prompt: `You are a cross-border transactions lawyer checking electronic execution.

INPUTS
- Documents: <each document; type; governing law>
- Signatories and countries: <who signs; for which entity; where they will be>
- Use of the documents: <filings, registries, banks or courts that will rely on them>
- Signing platform (optional): <platform; signature levels available>

TASK
1. MISSING INFORMATION. List gaps, especially where each signatory will physically be and which registries will receive the documents.
2. GENERAL VALIDITY. For each country involved (governing law, place of signing, place of use), state the general rule on electronic signatures [VERIFY].
3. EXCLUSIONS. Identify documents excluded from electronic signature or needing a specific form in that country (for example wills, powers of attorney, land transfers, negotiable instruments, guarantees, some employment documents, family law documents) [VERIFY each].
4. LEVEL. Where a written form or a high-assurance signature is required, state which level is needed (for example a qualified electronic signature under eIDAS for statutory written form in some EU states) [VERIFY].
5. DEEDS, WITNESSES AND NOTARIES. For deeds and witnessed documents, explain whether the witness must be physically present [VERIFY], whether remote or electronic notarisation is accepted, and whether an apostille or legalisation is needed for use abroad.
6. CORPORATE EXECUTION. Check the company law requirements for the signing entity: authorised signatories, seals or company chops, two-director rules and board approvals [VERIFY].
7. REGISTRIES AND COURTS. State what each registry, bank or court will accept, and whether paper originals are needed.
8. EVIDENCE. Specify the audit trail to keep: identity verification, intent, consent to sign electronically, and document integrity.
9. PROTOCOL. Draft a signing protocol: order of signing, platform settings per document, handling of signature pages, witnessing arrangements and release of signatures.

RULES
- Answer per document and per country. Do not apply one country's rules to another.
- Every exclusion and form requirement is [VERIFY] with the statute named; these lists change.
- When unsure, recommend the safer form (wet ink or a qualified signature) and say why.
- Flag where the place of signing, not the governing law, may decide formal validity.

OUTPUT FORMAT
Start with the documents that cannot be signed electronically and the signature level each other document needs. Then the signing matrix (Document | Country | E-signature OK? | Level | Witness/notary | Registry accepts? | Source), the wet-ink list, the closing protocol and the registry notes. Close with: Questions for the deal team; [VERIFY] points.`,
    example: {
      scenario:
        'A Singapore buyer is acquiring a German GmbH from a UK seller. The documents include an English-law share purchase agreement, a German-law share transfer, a UK deed of guarantee and powers of attorney for German filings.',
      result:
        'Finds the English-law agreement can be signed electronically, but the German share transfer needs a German notary, possibly through a remote procedure, and the powers of attorney need notarised form with an apostille. It also finds the UK deed needs its witness physically present. Gives a signing matrix and a protocol that keeps signature pages in escrow until the notarial step.',
    },
  },
];
