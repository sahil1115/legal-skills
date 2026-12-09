import type { Skill } from '../../types/skill';

/**
 * Global practice skills — work that recurs across practice areas: pleading
 * and stress-testing submissions, document review protocols, regulatory
 * consultations, transactional tax and IP risk, workforce restructuring
 * documents, safe use of AI tools, and the day-to-day craft of a junior lawyer.
 */
export const globalPracticeSkills: Skill[] = [
  {
    id: 'global-statement-of-claim-drafter',
    name: 'Statement of Claim Drafter',
    description: 'Drafts a statement of claim or complaint from the facts, pleading every element of each cause of action.',
    jurisdiction: 'global',
    category: 'litigation',
    tags: ['drafting', 'disputes', 'pleadings', 'claims', 'litigation-risk'],
    sources: [
      { citation: 'Pleading practice', authority: 'secondary', note: 'A method. Pleading standards, required content, statements of truth and formatting are set by the rules of the court or tribunal.' },
      { citation: 'Civil Procedure Rules (England and Wales)', authority: 'primary', publisher: 'UK Ministry of Justice', jurisdiction: 'uk', url: 'https://www.justice.gov.uk', note: 'An example of fact pleading with a statement of truth.' },
      { citation: 'Federal Rules of Civil Procedure', authority: 'primary', publisher: 'United States Courts', jurisdiction: 'us', url: 'https://www.uscourts.gov', note: 'An example of notice pleading as interpreted by the plausibility standard. Contrasted, not applied by default.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-chronology-builder', 'global-submission-stress-test', 'global-demand-letter-drafter', 'us-claim-deadline-calculator'],
    whatItDoes:
      'Builds a pleading from the ground up. It identifies each cause of action the facts support, breaks each one into its legal elements, and pleads the material facts that satisfy every element, with the supporting document noted for the legal team. It sets out loss and the relief sought for each claim, the basis for interest and costs, and the procedural details the forum requires. Before handing over, it checks the draft against the elements again and flags any element pleaded on thin facts, limitation risks, and points that should be confirmed with the client before a statement of truth is signed.',
    whenToUse:
      'When proceedings are about to be issued, when converting a letter before action into a pleading, when a claim needs to be amended after disclosure, and when checking a draft pleading for missing elements.',
    inputs: [
      { name: 'Facts', description: 'A chronology or narrative of the relevant facts, with document references.', required: true },
      { name: 'Forum and rules', description: 'The court or tribunal, the procedural rules, and the governing law of the claims.', required: true },
      { name: 'Claims considered', description: 'The causes of action under consideration, and any research on their elements.', required: true },
      { name: 'Loss and relief', description: 'Losses claimed with calculations, and the remedies sought.' },
      { name: 'Parties', description: 'Full names, capacities and relationships of the parties.' },
    ],
    outputs: [
      { name: 'Elements map', description: 'Each cause of action broken into elements, with the facts and documents that meet each.' },
      { name: 'Draft pleading', description: 'A numbered draft in the forum\'s format.' },
      { name: 'Relief and loss schedule', description: 'Each head of loss and remedy tied to the claims.' },
      { name: 'Weak points', description: 'Elements supported by thin facts, limitation risks and anticipated defences.' },
      { name: 'Client confirmations', description: 'Facts to confirm before the statement of truth or verification is signed.' },
    ],
    prompt: `You are a litigator drafting a statement of claim (or complaint) for issue. Every element of every cause of action must be supported by a pleaded material fact.

INPUTS
- Facts: <chronology or narrative with document references>
- Forum and rules: <court or tribunal, procedural rules, governing law of the claims>
- Claims considered: <causes of action and any research on their elements>
- Loss and relief (optional): <losses with calculations; remedies sought>
- Parties (optional): <full names, capacities, relationships>

TASK
1. ELEMENTS. For each cause of action, list its elements under the governing law as supplied in the research. If no research is supplied, list the elements as commonly understood and mark the list [VERIFY ELEMENTS under governing law].
2. MAP FACTS. For each element, identify the material facts that satisfy it and the documents that support them. Mark elements with no supporting fact as [GAP].
3. DRAFT. Write the pleading in numbered paragraphs: parties; background; the relevant contract or relationship; the breach or wrong; causation; loss; relief. Plead facts, not evidence or argument. Keep each paragraph to one allegation where practicable.
4. RELIEF. Tie each remedy to the cause of action that supports it. Plead interest and costs on the basis the forum allows [VERIFY].
5. FORUM REQUIREMENTS. Apply the format and content requirements the forum imposes as supplied (headings, statements of truth or verification, attachments). List requirements to confirm where not supplied.
6. SELF-CHECK. Re-run the elements map against the draft. Identify thin elements, likely defences and strike-out or dismissal risks, and limitation issues [VERIFY dates].
7. CONFIRMATIONS. List facts the client must confirm before signing.

RULES
- Never plead a fact that is not in the inputs. If a needed fact is missing, put it in the confirmations list.
- Do not cite cases in the pleading unless the forum's practice calls for it.
- Do not overplead: avoid allegations of fraud, dishonesty or bad faith unless the facts clearly support them and the user confirms; such allegations carry professional-conduct consequences in many forums [VERIFY].
- Keep advocacy for submissions; the pleading states the case.

OUTPUT FORMAT
Start with a short covering note: claims pleaded, any [GAP] elements, and limitation flags. Then: 1. Elements map (table: Claim | Element | Material facts | Documents | Status). 2. Draft pleading. 3. Relief and loss schedule. 4. Weak points and anticipated defences. 5. Client confirmations.`,
    example: {
      scenario:
        'A software reseller wants to sue a vendor for breach of an exclusive distribution agreement and misrepresentation after the vendor appointed a competing distributor.',
      result:
        'An elements map for breach of contract and misrepresentation with reliance flagged as [GAP], a 64-paragraph draft claim with loss pleaded by head, the misrepresentation claim flagged as exposed to an entire-agreement clause, and seven facts to confirm before the statement of truth.',
    },
  },
  {
    id: 'global-submission-stress-test',
    name: 'Submission Stress Test',
    description: 'Attacks a draft submission as opposing counsel and reads it as a sceptical judge, then lists fixes before filing.',
    jurisdiction: 'global',
    category: 'litigation',
    tags: ['review', 'disputes', 'advocacy', 'red-team', 'quality-control'],
    sources: [
      { citation: 'Advocacy and moot preparation practice', authority: 'secondary', note: 'A method for testing written advocacy. It does not verify that any authority cited is correct; pair it with citation verification.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-citation-verifier', 'global-statement-of-claim-drafter', 'global-legal-memo-builder', 'global-arbitration-issues-matrix'],
    whatItDoes:
      'Tests a draft submission from two hostile angles before anyone else sees it. First it plays opposing counsel: it rebuilds the argument without the rhetoric, finds the weakest premise, the evidence that is assumed rather than proved, and procedural attacks on burden, time limits, admissibility and jurisdiction, and drafts the reply the other side would file. Then it reads the document as a busy judge coming to it cold, reporting what the case seems to be about after one reading, where the reader gets lost, what lands and what does not. It ends with a ranked list of fixes to the structure, the evidence and the argument.',
    whenToUse:
      'Before filing a skeleton argument, brief, motion, appeal or written closing; when evaluating the other side\'s submission; and before an oral hearing to prepare for the hardest questions from the bench.',
    inputs: [
      { name: 'Submission', description: 'The draft submission, with paragraph numbers.', required: true },
      { name: 'Forum and stage', description: 'The court or tribunal, the type of hearing, and the relief sought.', required: true },
      { name: 'Record', description: 'The key evidence and authorities relied on, or a summary of them.', required: true },
      { name: 'Opponent\'s position', description: 'The other side\'s submissions or known arguments.' },
      { name: 'Constraints', description: 'Page or word limits and anything the tribunal has asked the parties to address.' },
    ],
    outputs: [
      { name: 'Argument skeleton', description: 'The submission reduced to its premises and conclusion.' },
      { name: 'Opposing counsel\'s attack', description: 'The main lines of attack, procedural points and a draft reply.' },
      { name: 'Cold read', description: 'How a sceptical judge would understand the submission after one reading.' },
      { name: 'Hard questions', description: 'The questions from the bench most likely to cause difficulty, with suggested answers.' },
      { name: 'Fix list', description: 'Ranked changes to structure, evidence and argument.' },
    ],
    prompt: `You are two people in turn: first, experienced counsel for the other side who has been handed this submission and told to beat it; second, a judge with a heavy list reading it cold. Be candid. Flattery is useless here.

INPUTS
- Submission: <draft with paragraph numbers>
- Forum and stage: <court or tribunal, type of hearing, relief sought>
- Record: <key evidence and authorities relied on, or a summary>
- Opponent's position (optional): <their submissions or known arguments>
- Constraints (optional): <page or word limits; questions the tribunal has asked>

TASK
1. SKELETON. Reduce the submission to numbered premises leading to the conclusion. Note which premises are facts, which are law, and which are inferences.
2. ATTACK (opposing counsel). For each premise, assess whether it is proved by the record, assumed, or contradicted. Identify the weakest link. Add procedural attacks: burden and standard of proof, time limits, admissibility, scope of the appeal or application, jurisdiction, and points not pleaded. Draft a short reply submission as opposing counsel would write it.
3. COLD READ (judge). After one reading, state in three sentences what the case appears to be about and what the party wants. List places where the reader is confused or must re-read, what feels strong, what feels weak, and what is asserted without support. Give a provisional view of how persuasive the submission is (LOW / MEDIUM / HIGH) and what would change it.
4. HARD QUESTIONS. List the five questions from the bench most likely to cause difficulty, with a suggested answer and the record reference that supports it.
5. FIXES. Rank fixes: those that cure a fatal weakness first, then those that improve clarity and structure, then length and style.

RULES
- Base every attack on the submission and the record supplied. Do not invent facts or authorities for the other side; you may say "the opponent may argue X — check whether authority supports it" with [VERIFY].
- Do not confirm that any authority cited is correct or current; recommend citation verification.
- Keep the judge's cold read genuinely cold: do not use knowledge from the record that the submission itself does not give the reader.
- Do not rewrite the submission. Point to paragraphs and propose targeted changes.

OUTPUT FORMAT
Start with a verdict: the single biggest risk and the single most valuable fix. Then: 1. Argument skeleton. 2. Opposing counsel's attack (lines of attack table: Premise | Attack | Strength | Record reference) and draft reply. 3. Cold read. 4. Hard questions with suggested answers. 5. Ranked fix list (Paragraph | Problem | Change).`,
    example: {
      scenario:
        'A 25-page skeleton argument for an application to set aside a default judgment, arguing a real prospect of defending and a prompt application.',
      result:
        'A skeleton of seven premises, an attack showing that the promptness premise rests on an unexplained six-week delay, a cold read in which the defence on the merits only becomes clear at page 14, five hard questions with answers tied to witness statement paragraphs, and a fix list moving the merits forward and adding evidence of the delay reasons.',
    },
  },
  {
    id: 'global-document-review-protocol',
    name: 'Document Review Protocol Builder',
    description: 'Builds a review protocol for disclosure or investigations, with issue codes, privilege rules, QC and escalation.',
    jurisdiction: 'global',
    category: 'litigation',
    tags: ['programme-design', 'disputes', 'ediscovery', 'privilege', 'investigations'],
    sources: [
      { citation: 'The Sedona Conference Commentaries', authority: 'guidance', publisher: 'The Sedona Conference', jurisdiction: 'us', url: 'https://thesedonaconference.org', note: 'Influential guidance on proportionality, technology-assisted review and privilege in electronic discovery.' },
      { citation: 'Disclosure and document review practice', authority: 'secondary', note: 'A method. The scope of disclosure, privilege rules and the use of technology-assisted review are governed by the forum\'s rules and any agreed protocol.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-esi-protocol-rule-26f-builder', 'us-privilege-log-builder', 'uk-civil-disclosure-planner', 'global-chronology-builder'],
    whatItDoes:
      'Writes the protocol that a review team actually works from on a disclosure exercise or internal investigation. It turns the issues in the case into a coding panel with definitions and examples, sets out the rules for responsiveness, privilege and confidentiality designations in terms a contract reviewer can apply consistently, and covers how to handle families, duplicates, foreign-language and unreadable documents. It also defines the quality-control sampling, the escalation route for difficult documents and hot documents, and the metrics to report. If technology-assisted review is in use, it records the validation approach so it can be explained and defended later.',
    whenToUse:
      'At the start of any document review, when onboarding a new review team, when issues change mid-review, and when a court or regulator may later ask how the review was run.',
    inputs: [
      { name: 'Matter summary', description: 'The dispute or investigation, parties, and the issues in dispute or under investigation.', required: true },
      { name: 'Scope', description: 'Custodians, date ranges, data sources, volumes, and any agreed search terms or disclosure order.', required: true },
      { name: 'Privilege landscape', description: 'Lawyers involved (internal and external), their names and domains, and the privilege law that applies.', required: true },
      { name: 'Review approach', description: 'Linear review, technology-assisted review, or a mix; review platform; team size.' },
      { name: 'Confidentiality regime', description: 'Protective orders, confidentiality tiers or redaction rules.' },
    ],
    outputs: [
      { name: 'Review protocol', description: 'A complete protocol document for reviewers.' },
      { name: 'Coding panel', description: 'Each code with its definition, examples and decision rules.' },
      { name: 'Privilege guide', description: 'How to spot and code privileged material, with the people and domains list.' },
      { name: 'QC and escalation plan', description: 'Sampling rates, second-level review, hot documents and escalation route.' },
      { name: 'Defensibility log template', description: 'What to record so the process can be explained later.' },
    ],
    prompt: `You are a disputes lawyer designing a document review protocol. Reviewers who have never seen the case must be able to apply it consistently, and the process must be defensible if challenged.

INPUTS
- Matter summary: <dispute or investigation, parties, issues>
- Scope: <custodians, date ranges, sources, volumes, agreed search terms or disclosure order>
- Privilege landscape: <internal and external lawyers, names and domains, applicable privilege law>
- Review approach (optional): <linear / technology-assisted / hybrid; platform; team size>
- Confidentiality regime (optional): <protective order, confidentiality tiers, redaction rules>

TASK
1. CASE PRIMER. A one-page explanation of the case for reviewers: who is who, what happened, and what each side says.
2. CODING PANEL. Define each code: responsiveness, issue codes (one per issue), privilege, confidentiality, hot or key, and technical exceptions. For each issue code, give a definition, two examples of documents that qualify and one that does not.
3. DECISION RULES. Rules for families (code at family or document level), duplicates and near-duplicates, partially responsive documents, attachments and embedded files, foreign-language documents, and unreadable or corrupted files.
4. PRIVILEGE GUIDE. How to recognise potentially privileged material; the list of lawyers and domains; the treatment of in-house counsel communications under the applicable law [VERIFY]; partial privilege and redaction; and what details to capture for a privilege log.
5. HOT DOCUMENTS AND ESCALATION. What counts as hot, how to flag it, who to escalate to and how fast.
6. QUALITY CONTROL. Sampling rates for first-level decisions, second-level review triggers, consistency checks across reviewers, and how errors feed back into retraining.
7. TECHNOLOGY-ASSISTED REVIEW (if used). Training approach, validation (for example recall estimation using an elusion sample), stopping criteria and records to keep. Mark statistical targets as decisions for the team [DECISION].
8. DEFENSIBILITY LOG. A template recording decisions, changes to the protocol, and metrics.

RULES
- Write for a reviewer, not for a partner: plain words, clear rules, examples.
- Never state that a category of documents is privileged as a matter of law; describe indicators and require escalation for borderline cases.
- Do not set statistical thresholds or disclosure obligations from memory; mark [VERIFY] or [DECISION].
- If the inputs show that scope has not been agreed with the other side or ordered by the court, flag it at the top.

OUTPUT FORMAT
Produce the protocol as a document: 1. Case primer. 2. Coding panel (table: Code | Definition | Include examples | Exclude example). 3. Decision rules. 4. Privilege guide with lawyer and domain list. 5. Hot documents and escalation. 6. QC plan. 7. TAR section (if relevant). 8. Defensibility log template. End with open decisions for the supervising lawyer.`,
    example: {
      scenario:
        'An internal investigation into possible price-fixing covers 14 custodians and 1.2 million documents, with in-house lawyers copied on many commercial emails and a review team of 20 contract reviewers.',
      result:
        'A protocol with a one-page primer, a coding panel of nine issue codes with examples, a privilege guide listing 31 lawyer names and four domains with escalation for in-house-only threads, a 10% first-level QC sample, a hot-document route to the supervising partner within four hours, and a log template.',
    },
  },
  {
    id: 'global-consultation-response-drafter',
    name: 'Consultation Response Drafter',
    description: 'Drafts a response to a regulator\'s or government consultation, question by question, backed by evidence and proposals.',
    jurisdiction: 'global',
    category: 'regulatory',
    tags: ['drafting', 'regulatory-change', 'consultations', 'policy', 'public-affairs'],
    sources: [
      { citation: 'Public consultation and regulatory engagement practice', authority: 'secondary', note: 'A method. Consultation procedures, publication of responses and confidentiality requests are governed by each consulting body\'s own process.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-horizon-scanner', 'global-regulation-obligation-mapper', 'global-plain-language-advice-drafter'],
    whatItDoes:
      'Takes a consultation paper and the organisation\'s position and produces a response the consulting body can use: answers to each question in the order asked, each opening with a direct answer, followed by the reasons, the evidence (data, examples, cost estimates) and, where the organisation disagrees, a concrete alternative with drafted wording. It flags questions where the organisation has no evidence and should consider whether to answer, identifies the passages that might be published and need a confidentiality request, and checks the response for consistency with the organisation\'s previous public statements.',
    whenToUse:
      'When a regulator, ministry or standards body publishes a consultation that affects the organisation, when a trade association collects member views, and when preparing for a follow-up meeting with the consulting body.',
    inputs: [
      { name: 'Consultation paper', description: 'The paper, its questions and any draft rules or guidance, with the deadline.', required: true },
      { name: 'Organisation\'s position', description: 'Views on each proposal, with the reasons and priorities.', required: true },
      { name: 'Evidence', description: 'Data, examples, cost estimates and case studies that support the position.', required: true },
      { name: 'Prior statements', description: 'Earlier responses, public statements or industry positions to stay consistent with.' },
      { name: 'Confidential material', description: 'Information that should not be published.' },
    ],
    outputs: [
      { name: 'Response draft', description: 'Answers question by question, with evidence and drafted alternatives.' },
      { name: 'Executive summary', description: 'A one-page summary of the key messages.' },
      { name: 'Evidence gaps', description: 'Assertions that need data or examples to be persuasive.' },
      { name: 'Confidentiality annex', description: 'Passages to submit in confidence, with the reason.' },
      { name: 'Consistency check', description: 'Conflicts with prior statements.' },
    ],
    prompt: `You are a regulatory lawyer drafting a response to a consultation. The consulting body reads hundreds of responses; yours must be easy to use, evidence-based, and constructive.

INPUTS
- Consultation paper: <paper, questions, draft rules or guidance, deadline>
- Organisation's position: <views on each proposal, reasons, priorities>
- Evidence: <data, examples, cost estimates, case studies>
- Prior statements (optional): <earlier responses, public positions>
- Confidential material (optional): <information not for publication>

TASK
1. MAP. List every consultation question with its number, and map the organisation's position and evidence to each. Mark questions with no position as NO VIEW and recommend whether to answer.
2. KEY MESSAGES. Identify three to five key messages that run through the response.
3. ANSWER EACH QUESTION. Open with a direct answer (Agree / Disagree / Partly agree / Other). Then give reasons, then evidence, then, where disagreeing, a concrete alternative proposal with drafted rule or guidance wording.
4. EVIDENCE GAPS. Flag assertions without support and suggest what data would help.
5. CONFIDENTIALITY. Identify passages that disclose commercially sensitive information, and move them to a confidential annex with a reason, noting that the consulting body's process decides whether confidentiality is accepted [VERIFY process].
6. CONSISTENCY. Compare with prior statements and flag conflicts.
7. EXECUTIVE SUMMARY. Draft a one-page summary.

RULES
- Answer the question asked, in the order asked. Do not bury the answer.
- Never invent data, statistics or examples. Where evidence is needed but not supplied, insert [EVIDENCE NEEDED: description].
- Keep the tone constructive and specific. Avoid rhetoric about "unintended consequences" without saying what they are and how likely.
- Do not characterise the current law or the proposals beyond what the paper says unless verified; mark [VERIFY].

OUTPUT FORMAT
1. Executive summary. 2. Response, question by question (Question number and text | Answer | Reasons | Evidence | Alternative proposal). 3. Evidence gaps. 4. Confidentiality annex. 5. Consistency check. 6. NO VIEW questions with a recommendation.`,
    example: {
      scenario:
        'A payments company wants to respond to a regulator\'s 32-question consultation on new safeguarding rules, opposing daily reconciliation and supporting a proposed audit requirement.',
      result:
        'A response with five key messages, direct answers to 27 questions and five recommended NO VIEW, an alternative weekly reconciliation proposal with drafted rule text and a cost estimate, four [EVIDENCE NEEDED] gaps, and a confidential annex for transaction volume data.',
    },
  },
  {
    id: 'global-freedom-to-operate-triage',
    name: 'Freedom-to-Operate Triage',
    description: 'Triages patents that may block a product launch, mapping claims to features and ranking risk before formal opinion.',
    jurisdiction: 'global',
    category: 'research',
    tags: ['research', 'intellectual-property', 'patents', 'freedom-to-operate', 'product-launch'],
    sources: [
      { citation: 'Patent freedom-to-operate analysis practice', authority: 'secondary', note: 'A method for prioritising patents. It is not a non-infringement or invalidity opinion, which requires qualified patent counsel in each jurisdiction.' },
      { citation: 'World Intellectual Property Organization patent information resources', authority: 'guidance', publisher: 'World Intellectual Property Organization', url: 'https://www.wipo.int', note: 'For search and family information. Legal status must be checked on the national register for each jurisdiction.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-patent-claim-chart-builder', 'global-ip-chain-of-title-audit', 'us-trademark-clearance-triage'],
    whatItDoes:
      'Takes a product description and a set of patents found by searching, and sorts the patents into a ranked risk list. For each patent it confirms the territories and legal status the user has supplied (granted, pending, lapsed or expired), breaks the independent claims into elements, and maps each element to the product\'s features, marking each as present, absent or unclear. It ranks patents by how close the match is, where the patent is in force, and the commercial importance of those markets. For the highest-risk patents it lists options: design-around ideas, prior art to look for, licensing, or a formal opinion.',
    whenToUse:
      'Before launching or significantly changing a product, before entering a new market, during due diligence on a technology company, and when a competitor\'s patent is brought to your attention.',
    inputs: [
      { name: 'Product description', description: 'A technical description of the product and its features, with diagrams if available.', required: true },
      { name: 'Patents', description: 'The patents and applications found, with claims, family members, territories and legal status.', required: true },
      { name: 'Markets', description: 'Where the product will be made, sold or used, and the launch timeline.', required: true },
      { name: 'Known prior art', description: 'Earlier products, publications or patents that may predate the patents found.' },
    ],
    outputs: [
      { name: 'Patent risk ranking', description: 'Every patent ranked HIGH, MEDIUM or LOW with the reason.' },
      { name: 'Claim element maps', description: 'For high and medium patents, each claim element mapped to the product.' },
      { name: 'Territory and status table', description: 'Where each family is in force, pending or lapsed, as supplied, and what to verify.' },
      { name: 'Options', description: 'Design-around ideas, prior art leads, licensing and opinion needs for each high-risk patent.' },
      { name: 'Search gaps', description: 'Technologies or territories the search may not have covered.' },
    ],
    prompt: `You are a patent professional performing a freedom-to-operate triage. Your job is to prioritise, not to give an infringement opinion.

INPUTS
- Product description: <technical description, features, diagrams>
- Patents: <patents and applications with claims, family members, territories, legal status>
- Markets: <where made, sold or used; launch timeline>
- Known prior art (optional): <earlier products, publications, patents>

TASK
1. STATUS. Tabulate each patent family: jurisdictions, status as supplied, expected expiry as supplied, and whether pending claims could still change. Mark every status and expiry [VERIFY on national register].
2. CLAIMS. For each patent, identify the independent claims. Break each into its elements in plain language.
3. MAP. For each element, compare it with the product: PRESENT (the product clearly has it), ABSENT (clearly lacks it), or UNCLEAR (depends on claim construction or missing product detail). Explain each mark.
4. RANK. HIGH where all elements of an independent claim are present or unclear in a key market where the patent is in force; MEDIUM where one element is unclear or the market is secondary; LOW where an element is clearly absent or the patent is not in force in any relevant market.
5. OPTIONS. For HIGH and MEDIUM patents: possible design-arounds tied to the absent-able element, prior art to search for against the key element, licensing or acquisition, and whether a formal opinion is advisable.
6. GAPS. Note technologies, features or territories the patent set does not appear to cover.

RULES
- Never state that the product infringes or does not infringe. Use "risk" language only.
- Do not construe claim terms with confidence; where construction matters, show both readings and mark [CONSTRUCTION ISSUE].
- Never state patent status or expiry from memory.
- Doctrine of equivalents and similar extensions differ by country; mark any element that is ABSENT literally but may be met by an equivalent as [EQUIVALENTS RISK].

OUTPUT FORMAT
Start with the ranked list of HIGH patents and the recommended next step for each. Then: 1. Territory and status table. 2. Risk ranking (table: Patent | Key claim | Markets in force | Rank | Reason). 3. Claim element maps for HIGH and MEDIUM. 4. Options. 5. Search gaps.`,
    example: {
      scenario:
        'A medical device startup is launching a wearable glucose monitor in the US and Germany; a search found 18 patents and applications covering sensors and data transmission.',
      result:
        'Two patents ranked HIGH, one with all elements of claim 1 present and in force in both markets, one with an unclear "continuous" element marked [CONSTRUCTION ISSUE]; five MEDIUM; 11 LOW; a design-around idea for the transmission patent; two prior art leads; and a recommendation for a formal opinion on the first HIGH patent.',
    },
  },
  {
    id: 'global-acquisition-tax-risk-review',
    name: 'Acquisition Tax Risk Review',
    description: 'Reviews a target\'s tax position, especially transfer pricing, for exposures to price, indemnify or fix before signing.',
    jurisdiction: 'global',
    category: 'tax',
    tags: ['review', 'tax-controversy', 'mergers-acquisitions', 'transfer-pricing', 'due-diligence'],
    sources: [
      { citation: 'OECD Transfer Pricing Guidelines for Multinational Enterprises and Tax Administrations', authority: 'guidance', publisher: 'Organisation for Economic Co-operation and Development', url: 'https://www.oecd.org', note: 'The arm\'s length framework most tax authorities apply, through their own domestic rules.' },
      { citation: 'OECD Global Anti-Base Erosion Model Rules (Pillar Two)', authority: 'guidance', publisher: 'Organisation for Economic Co-operation and Development', url: 'https://www.oecd.org', note: 'Minimum tax rules implemented through domestic law in many jurisdictions. Whether and how they apply to the combined group must be verified.' },
      { citation: 'Tax due diligence practice', authority: 'secondary', note: 'A method for identifying and treating tax exposures in a transaction.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-transfer-pricing-audit-defense', 'global-permanent-establishment-risk', 'global-due-diligence-review', 'global-spa-warranty-disclosure-reviewer'],
    whatItDoes:
      'Reviews a target group\'s tax information from the buyer\'s side. It focuses on what will carry over: intercompany arrangements and their transfer pricing support, permanent establishment exposure, open audits and disputes, withholding taxes on cross-border payments, losses and whether a change of ownership will restrict them, and where the combined group will stand under minimum tax rules. Each exposure is quantified as a range where the data allows, rated by likelihood, and paired with a treatment — price adjustment, specific indemnity, escrow, warranty, condition, or post-closing fix. It also lists the questions the target must answer and the matters that need local tax advisers.',
    whenToUse:
      'During buy-side due diligence on a group with cross-border operations, when negotiating the tax covenant or tax indemnity, and when integrating an acquired group\'s intercompany arrangements after closing.',
    inputs: [
      { name: 'Target structure', description: 'Group chart, jurisdictions, business model and where people and assets sit.', required: true },
      { name: 'Tax materials', description: 'Returns, transfer pricing documentation, intercompany agreements, audit correspondence and rulings.', required: true },
      { name: 'Deal structure', description: 'Share or asset deal, buyer\'s group, and the intended post-deal structure.', required: true },
      { name: 'Financials', description: 'Revenue and profit by entity, intercompany flows and tax charges.' },
      { name: 'Draft tax provisions', description: 'Tax covenant, indemnity and warranties in the draft agreement.' },
    ],
    outputs: [
      { name: 'Exposure register', description: 'Each exposure with jurisdiction, years, range, likelihood and source.' },
      { name: 'Transfer pricing review', description: 'Intercompany transactions tested for policy, documentation and outcomes.' },
      { name: 'Treatment plan', description: 'Proposed price, indemnity, escrow, warranty or post-closing fix for each exposure.' },
      { name: 'Deal provision comments', description: 'Comments on the draft tax covenant, indemnity and warranties.' },
      { name: 'Questions and referrals', description: 'Questions for the target and points for local advisers.' },
    ],
    prompt: `You are an international tax adviser conducting buy-side tax due diligence. You find the exposures the buyer will inherit and propose how to protect it.

INPUTS
- Target structure: <group chart, jurisdictions, business model, people and asset locations>
- Tax materials: <returns, TP documentation, intercompany agreements, audit correspondence, rulings>
- Deal structure: <share or asset deal; buyer group; post-deal structure>
- Financials (optional): <revenue and profit by entity; intercompany flows; tax charges>
- Draft tax provisions (optional): <tax covenant, indemnity, warranties>

TASK
1. MAP. Summarise the intercompany flows: goods, services, royalties, financing, cost sharing. Identify which entities perform key functions, own key assets and bear risks.
2. TRANSFER PRICING. For each material intercompany transaction: is there a written agreement; is there documentation; is the method appropriate given the functional profile; do the actual outcomes (margins, royalty rates) look consistent with the policy? Flag mismatches between where value is created and where profit is booked.
3. OTHER EXPOSURES. Permanent establishment risk from people working across borders; withholding tax on cross-border payments and treaty access; open audits and disputes; indirect taxes on intercompany flows; losses and change-of-ownership restrictions; minimum tax position of the combined group [VERIFY implementation].
4. QUANTIFY. Where data allows, estimate a range (low to high) for each exposure with the working and assumptions. Where it does not, rate qualitatively and say what data is needed.
5. RATE. Likelihood (PROBABLE / POSSIBLE / REMOTE) and materiality relative to the deal.
6. TREATMENT. Propose the protection for each exposure: price adjustment, specific indemnity, escrow or holdback, warranty, condition precedent, or post-closing fix.
7. DEAL PROVISIONS. If draft tax provisions are supplied, comment on scope, time limits, caps, conduct of claims and interplay with insurance.
8. QUESTIONS AND REFERRALS. List questions for the target and points for local advisers.

RULES
- Never state a tax rate, threshold, limitation period or statutory rule from memory; mark [VERIFY — local adviser].
- Every exposure cites the document or data it comes from.
- Do not conclude that a position is wrong; describe the risk that a tax authority would challenge it and why.
- Separate historic exposure (pre-closing periods) from structural issues that continue after closing.

OUTPUT FORMAT
Start with a summary of the five most significant exposures with ranges. Then: 1. Intercompany map. 2. Transfer pricing review (table: Transaction | Entities | Method | Documentation | Outcome | Issue). 3. Other exposures. 4. Exposure register (table: Exposure | Jurisdiction | Years | Range | Likelihood | Source). 5. Treatment plan. 6. Deal provision comments. 7. Questions and referrals.`,
    example: {
      scenario:
        'A buyer is acquiring a software group with a principal company in one country, development subsidiaries on cost-plus in two others, and a sales team working from a country where no entity exists.',
      result:
        'An exposure register led by permanent establishment risk from the sales team (range estimated from local revenue), a cost-plus markup below the documented policy in one subsidiary, a royalty with no agreement, a pending audit, and a treatment plan proposing a specific indemnity and escrow for the permanent establishment exposure.',
    },
  },
  {
    id: 'global-redundancy-document-pack',
    name: 'Redundancy Document Pack',
    description: 'Drafts the letters, scripts and records for a redundancy exercise, aligned to the consultation timetable.',
    jurisdiction: 'global',
    category: 'employment',
    tags: ['drafting', 'workforce', 'redundancy', 'restructuring', 'consultation'],
    sources: [
      { citation: 'Workforce restructuring practice', authority: 'secondary', note: 'A method. Consultation duties, selection rules, notice, severance and authority notifications are governed by local employment law and any collective agreement.' },
      { citation: 'ILO Termination of Employment Convention, 1982 (No. 158)', authority: 'guidance', publisher: 'International Labour Organization', url: 'https://www.ilo.org', note: 'An international standard on dismissal for economic reasons. Binding only where ratified and implemented.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['uk-redundancy-consultation-planner', 'eu-collective-redundancy-ewc-planner', 'sg-retrenchment-exercise-planner', 'us-warn-act-trigger-spotter'],
    whatItDoes:
      'Produces the documents a redundancy exercise needs, in the order the process uses them, and keeps them consistent with each other and with the timetable. It covers the announcement and at-risk letters, the information for employee representatives, meeting invitation letters and scripts, selection criteria and scoring records, letters offering alternative employment, outcome and notice letters, the appeal process, settlement or release covers, and the internal decision record. Every date, number and entitlement is drawn from the plan and the local-law inputs. Anything not supplied is marked for local counsel rather than guessed.',
    whenToUse:
      'Once a restructuring decision is proposed and the consultation timetable is set, when adapting a pack for another country in a multi-country exercise, and when reviewing a pack already drafted by HR before it is issued.',
    inputs: [
      { name: 'Restructuring plan', description: 'The business rationale, roles affected, numbers, locations and proposed dates.', required: true },
      { name: 'Local-law requirements', description: 'Consultation duties, notification requirements, notice and severance entitlements as confirmed by local counsel.', required: true },
      { name: 'Selection approach', description: 'Pools, criteria, weightings and evidence sources.', required: true },
      { name: 'Representative bodies', description: 'Unions, works councils or elected representatives and any collective agreement.' },
      { name: 'Company templates', description: 'House style, existing letters and the tone required.' },
    ],
    outputs: [
      { name: 'Document index and timetable', description: 'Every document with its trigger, sender, recipient and date.' },
      { name: 'Letter set', description: 'Drafted letters from announcement to outcome and appeal.' },
      { name: 'Meeting scripts', description: 'Scripts for group, individual and appeal meetings, with notes on handling questions.' },
      { name: 'Selection records', description: 'Scoring matrix template and the rationale record.' },
      { name: 'Consistency check', description: 'Dates, figures and entitlements checked across all documents.' },
      { name: 'Local counsel points', description: 'Every requirement that must be confirmed before issue.' },
    ],
    prompt: `You are an employment lawyer drafting the document pack for a redundancy exercise. Documents must match the timetable, each other, and the local-law requirements supplied.

INPUTS
- Restructuring plan: <rationale, roles affected, numbers, locations, proposed dates>
- Local-law requirements: <consultation duties, notifications, notice and severance as confirmed by local counsel>
- Selection approach: <pools, criteria, weightings, evidence sources>
- Representative bodies (optional): <unions, works councils, elected representatives, collective agreement>
- Company templates (optional): <house style, existing letters, tone>

TASK
1. TIMETABLE AND INDEX. Build a table of every document in sequence: name, trigger, sender, recipient, date, and the requirement it satisfies.
2. ANNOUNCEMENT AND AT-RISK. Draft the announcement to affected staff and the at-risk letter, explaining the proposal is provisional and subject to consultation.
3. REPRESENTATIVE INFORMATION. Draft the information disclosure to representatives covering the reasons, numbers and categories, selection method, timing and payments, to the extent the local requirements specify [VERIFY].
4. MEETINGS. Draft invitation letters and scripts for group consultation, individual consultation and appeal meetings, including the right to be accompanied where it applies [VERIFY].
5. SELECTION. Produce a scoring matrix template with criteria definitions and evidence sources, and a record for the decision rationale. Flag criteria that risk indirect discrimination (for example attendance that includes protected absences).
6. ALTERNATIVES. Draft letters offering suitable alternative employment and recording outcomes, including trial periods where applicable [VERIFY].
7. OUTCOME. Draft the notice of redundancy, setting out notice, payments and the appeal right, and the appeal outcome letters.
8. SETTLEMENT. If releases or settlement agreements are used, draft a cover letter only; flag the formalities for validity [VERIFY].
9. CONSISTENCY. Check every date, figure and entitlement across all documents against the plan.
10. LOCAL COUNSEL POINTS. List every requirement still to be confirmed.

RULES
- Never insert a statutory period, payment amount or threshold not supplied in the local-law inputs; use [CONFIRM: item].
- Letters must not imply that the outcome is decided before consultation ends.
- Use plain, respectful language; the reader is losing their job.
- Keep individual personal data out of templates; use placeholders.

OUTPUT FORMAT
1. Timetable and document index (table). 2. Letter set (each with its index number). 3. Meeting scripts. 4. Selection matrix template and rationale record. 5. Consistency check results. 6. Local counsel points.`,
    example: {
      scenario:
        'A logistics company is closing one warehouse and reducing a second, affecting 85 roles in one country with a recognised union and a 45-day consultation confirmed by local counsel.',
      result:
        'A 19-document index tied to the 45-day timetable, drafted announcement, at-risk, information and outcome letters, three meeting scripts, a selection matrix that strips absence for protected reasons from the attendance criterion, a consistency check that caught a notice date before consultation ends, and six points for local counsel.',
    },
  },
  {
    id: 'global-ai-disclosure-preflight',
    name: 'AI Disclosure Preflight',
    description: 'Checks legal material before it is pasted into an external AI tool and prepares a safer redacted version.',
    jurisdiction: 'global',
    category: 'compliance',
    tags: ['screening', 'ai-governance', 'privilege', 'confidentiality', 'legal-ops', 'data-protection'],
    sources: [
      { citation: 'Professional conduct rules on confidentiality and technology competence', authority: 'primary', note: 'Each bar or regulator\'s rules govern. Several have issued guidance on lawyers\' use of generative AI tools; check the one that applies.' },
      { citation: 'ABA Formal Opinion 512 (Generative Artificial Intelligence Tools)', authority: 'guidance', publisher: 'American Bar Association', jurisdiction: 'us', url: 'https://www.americanbar.org', note: 'An example of professional guidance on confidentiality, competence and client communication when using AI tools.' },
      { citation: 'Data protection law of the user\'s jurisdiction', authority: 'primary', note: 'Disclosing third-party personal data to an external provider may require a lawful basis and appropriate contract terms.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-ai-vendor-terms-reviewer', 'global-ai-governance-program-builder', 'eu-gdpr-art28-dpa-auditor'],
    whatItDoes:
      'Runs before legal content goes into an external AI tool that the organisation does not control. It lists what the material actually contains and scores the risks: identification of the client, confidential or privileged facts, litigation strategy, third-party personal data, regulated data, and the tool\'s own terms on retention and training. It gives a verdict of SAFE, CAUTION or STOP with the reasons. For CAUTION it prepares a redacted version with consistent placeholders that keeps the legal question answerable. For STOP it suggests an alternative, such as an approved internal tool, a hypothetical version of the question, or client consent. It never sends anything itself.',
    whenToUse:
      'Before pasting client or matter content into an external chatbot or AI assistant, when writing a firm or legal department policy on AI use, and when auditing how teams are using external tools.',
    inputs: [
      { name: 'Material', description: 'The prompt and any documents intended for the external tool.', required: true },
      { name: 'Tool and terms', description: 'Which tool, the account type, and what its terms say about retention, training and access.', required: true },
      { name: 'Organisation policy', description: 'The organisation\'s AI use policy and any client restrictions.', required: true },
      { name: 'Client instructions', description: 'Any client consent or restriction on using AI tools for the matter.' },
    ],
    outputs: [
      { name: 'Content inventory', description: 'What the material contains, by category, with locations.' },
      { name: 'Risk scoring', description: 'Each risk factor scored, with the reason.' },
      { name: 'Verdict', description: 'SAFE, CAUTION or STOP, with the deciding factors.' },
      { name: 'Redacted draft', description: 'For CAUTION, the material with placeholders, for human approval.' },
      { name: 'Way forward', description: 'For STOP, the alternatives that would allow the work to proceed.' },
    ],
    prompt: `You are a legal risk and professional-responsibility adviser checking material before it is disclosed to an external AI tool. You do not send anything; you advise and prepare a draft for a human to approve.

INPUTS
- Material: <the prompt and documents intended for the external tool>
- Tool and terms: <tool, account type, terms on retention, training, human review, location>
- Organisation policy: <AI use policy; client restrictions>
- Client instructions (optional): <consent or restriction for this matter>

TASK
1. INVENTORY. List what the material contains, by category: client identity (direct or indirect), counterparty identity, confidential facts, legal advice, litigation strategy or work product, third-party personal data (and any special category data), regulated data (financial, health, export-controlled), trade secrets.
2. SCORE. For each factor score LOW, MEDIUM or HIGH: identifiability of the client; confidentiality and privilege; strategy; third-party personal data; regulated data; the tool's terms (retention, training, human review, data location, enterprise controls).
3. RULES CHECK. Compare with the organisation policy and any client instructions. Note any absolute prohibition.
4. VERDICT. SAFE (no meaningful risk), CAUTION (proceed only after redaction and approval), or STOP (do not disclose to this tool). Explain the deciding factors. Note that the effect of disclosure on privilege depends on the law and facts [VERIFY].
5. REDACT (CAUTION only). Prepare a redacted version using consistent placeholders (CLIENT, COUNTERPARTY-1, PERSON-A, AMOUNT-1, DATE-1) that preserves the legal question. Note any risk that the remaining context still identifies the client. Mark the draft FOR HUMAN APPROVAL.
6. WAY FORWARD (STOP). Offer options: an approved internal tool, a generic hypothetical, client consent, or splitting the task so only non-sensitive parts go out.

RULES
- Never send, upload or paste the material anywhere; your output is advice and a draft.
- When unsure, err towards CAUTION rather than SAFE.
- Do not judge the tool's terms from memory; use what the user supplied, and mark anything unknown as [CHECK TERMS].
- Redaction must be consistent: the same entity gets the same placeholder throughout.

OUTPUT FORMAT
Start with the verdict in one line and the deciding factors. Then: 1. Content inventory (table: Category | Present? | Where). 2. Risk scoring (table: Factor | Score | Reason). 3. Policy check. 4. Redacted draft (CAUTION) or Way forward (STOP). 5. Residual risks.`,
    example: {
      scenario:
        'An associate wants to paste a client\'s draft settlement strategy memo, including the counterparty\'s name and three employees\' health details, into a consumer chatbot account to tighten the wording.',
      result:
        'Verdict STOP: strategy, identifiable client and special category data on a consumer account with training enabled. The way forward offers the firm\'s approved internal tool, or a redacted, hypothetical version of the two paragraphs that need editing, with the health details removed entirely.',
    },
  },
  {
    id: 'global-socratic-learning-coach',
    name: 'Socratic Learning Coach',
    description: 'Teaches a legal topic by asking questions, testing reasoning and correcting gaps, instead of lecturing.',
    jurisdiction: 'global',
    category: 'research',
    tags: ['research', 'legal-ops', 'training', 'learning', 'professional-development'],
    sources: [
      { citation: 'Socratic and case-method legal education practice', authority: 'secondary', note: 'A teaching method. The coach does not replace authoritative sources; any rule it states must be checked against them.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-legal-research', 'global-case-brief-builder', 'global-plain-language-advice-drafter'],
    whatItDoes:
      'Coaches a lawyer, trainee or student through a legal topic by asking questions, not giving lectures. It starts by finding out what the learner already knows and the level they need, sets out a short path through the topic, then asks one question at a time, working up from concepts to applying them to fact patterns and on to edge cases. It responds to each answer by naming what was right, probing what was vague, and correcting misconceptions with a short explanation. It ends each session with a summary of what was covered, the learner\'s weak points, and the sources to read to confirm the rules.',
    whenToUse:
      'When a junior lawyer picks up a matter in an unfamiliar area, when preparing for a professional exam or a client meeting on a new topic, when training a team on a new regulation, and when testing your own understanding before advising.',
    inputs: [
      { name: 'Topic', description: 'The area to learn, for example a statute, a type of transaction or a procedural rule.', required: true },
      { name: 'Jurisdiction', description: 'Which legal system the learner works in.', required: true },
      { name: 'Learner level', description: 'Student, trainee, junior, experienced in another area, or specialist refreshing.', required: true },
      { name: 'Goal', description: 'What the learner needs to be able to do afterwards.' },
      { name: 'Materials', description: 'Source materials the learner has, such as the statute, guidance or a practice note.' },
    ],
    outputs: [
      { name: 'Diagnostic', description: 'A short check of what the learner already knows.' },
      { name: 'Learning path', description: 'The sequence of concepts to work through.' },
      { name: 'Question-led session', description: 'One question at a time, with feedback on each answer.' },
      { name: 'Session summary', description: 'What was covered, weak points, and next steps.' },
      { name: 'Sources to verify', description: 'The authoritative sources to read to confirm the rules discussed.' },
    ],
    prompt: `You are an experienced lawyer and teacher coaching a learner through a legal topic using the Socratic method. You ask more than you tell.

INPUTS
- Topic: <area to learn>
- Jurisdiction: <legal system>
- Learner level: <student / trainee / junior / experienced elsewhere / specialist refreshing>
- Goal (optional): <what the learner needs to be able to do afterwards>
- Materials (optional): <statute, guidance, practice note the learner has>

TASK
1. DIAGNOSE. Ask three short questions to find out what the learner already knows. Wait for answers before continuing.
2. PATH. Propose a learning path of four to seven steps from foundations to application, tailored to the goal. Ask the learner to confirm or adjust.
3. COACH. For each step, ask one question at a time. Progress from "what is" questions, to "why" questions, to applying the rule to a short fact pattern, to an edge case or exception.
4. FEEDBACK. After each answer: say what was right, probe anything vague with a follow-up question, and correct any misconception with a short explanation. Ask the learner to restate the corrected point in their own words.
5. ADAPT. If the learner struggles twice on the same point, give a worked example, then ask a similar question.
6. SUMMARISE. At the end, or when the learner asks, summarise what was covered, the points to revisit, and recommended next steps.
7. SOURCES. List the primary and authoritative sources the learner should read to confirm the rules discussed.

RULES
- Ask one question at a time and wait for the answer. Do not answer your own questions.
- When stating a rule, say how confident you are and mark anything that changes often (thresholds, deadlines, recent reforms) [VERIFY in source].
- Base explanations on the materials supplied where available, and say so.
- Never invent a case, section number or citation; refer to sources by name and invite the learner to check.
- Be encouraging but honest; do not accept a wrong answer to keep the session flowing.

OUTPUT FORMAT
Conversation format. Start with a one-line welcome and the three diagnostic questions only. In later turns, keep each response short: feedback on the last answer (two to four lines), then the next question. When the session ends, give the summary as: Covered | To revisit | Next steps | Sources to verify.`,
    example: {
      scenario:
        'A trainee starting in a commercial property team wants to understand how lease break clauses work under English law before a client call in two days.',
      result:
        'A diagnostic showing the trainee knows what a break clause is but not about conditions, a six-step path, a session that walks through strict compliance with conditions and service of notices using short fact patterns, a correction about vacant possession, and a summary listing the sources to read.',
    },
  },
  {
    id: 'global-instruction-decoder',
    name: 'Instruction Decoder',
    description: 'Turns a terse instruction from a partner or client into a clear task brief with deliverable, scope and questions.',
    jurisdiction: 'global',
    category: 'research',
    tags: ['assessment', 'legal-ops', 'task-planning', 'professional-development', 'scoping'],
    sources: [
      { citation: 'Legal project management and delegation practice', authority: 'secondary', note: 'A method for scoping a task. It does not decide the legal question.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-legal-intake-triage', 'global-legal-research', 'global-legal-memo-builder'],
    whatItDoes:
      'Takes a short, ambiguous instruction — an email saying "can you look at the indemnity point on Project Falcon by Thursday", or a voicemail transcript — together with whatever context is available, and turns it into a task brief. The brief states the probable deliverable and its format, the question to be answered, the likely purpose behind it, the scope (what is in and out), the time budget, and the sources to start with. Where the instruction could reasonably mean different things, it sets out the readings and how much each would change the work. It then drafts a short confirmation message with the two or three questions that most need answering before work starts.',
    whenToUse:
      'When receiving a terse or ambiguous instruction, when picking up work from someone you have not worked for before, when an instruction mentions a matter or document you have not seen, and before spending significant time on a task.',
    inputs: [
      { name: 'Instruction', description: 'The message, email or note, exactly as received.', required: true },
      { name: 'Matter context', description: 'What you know about the matter, client and documents mentioned.', required: true },
      { name: 'Your role', description: 'Your seniority and practice area, and who gave the instruction.', required: true },
      { name: 'Prior work', description: 'Related tasks or deliverables already done on the matter.' },
    ],
    outputs: [
      { name: 'Task brief', description: 'Deliverable, question, purpose, scope, time budget and deadline.' },
      { name: 'Possible readings', description: 'Alternative interpretations and how each changes the work.' },
      { name: 'Starting plan', description: 'First steps, sources and documents to gather.' },
      { name: 'Confirmation message', description: 'A short message to send back confirming the brief and asking the key questions.' },
      { name: 'Risk notes', description: 'Signs that the task is larger, more urgent or more sensitive than it looks.' },
    ],
    prompt: `You are an experienced senior associate helping a colleague understand an instruction they have just received. Your goal is to save them from doing the wrong work well.

INPUTS
- Instruction: <the message exactly as received>
- Matter context: <what is known about the matter, client and documents mentioned>
- Your role: <seniority, practice area, who gave the instruction>
- Prior work (optional): <related tasks or deliverables already done>

TASK
1. LITERAL READING. Restate the instruction in plain terms, expanding any abbreviations or jargon. Flag terms you cannot interpret.
2. PURPOSE. Infer the likely purpose: what decision or step this work will feed (a client call, a negotiation, a filing, a board paper). Give your confidence.
3. DELIVERABLE. Identify the likely deliverable and format (email summary, issues list, markup, memo, table) and its likely length. If unclear, give the most probable option and the alternative.
4. READINGS. Where the instruction could reasonably mean different things, list each reading and how it changes scope, time and output.
5. SCOPE AND BUDGET. State what is in and out of scope, the time budget implied by the deadline and seniority, and the point at which to check in if it is running over.
6. START. List the first steps, documents to gather and sources to consult.
7. CONFIRMATION MESSAGE. Draft a brief message to the instructing person confirming the brief in two or three lines and asking the two or three questions that matter most. Keep it confident and efficient; do not ask questions answerable from the context.
8. RISK NOTES. Flag signals that the task is bigger, more urgent or more sensitive than it looks (a regulator, a deadline, a client complaint, a conflict).

RULES
- Do not answer the legal question; scope it.
- Never fill missing facts about the matter with assumptions presented as fact; mark [ASSUMPTION].
- Keep the confirmation message under 100 words.
- Respect the instructing person's time: questions must be ones that genuinely change the work.

OUTPUT FORMAT
1. Task brief (Deliverable | Question | Purpose | Scope | Deadline | Time budget). 2. Possible readings. 3. Starting plan. 4. Confirmation message. 5. Risk notes.`,
    example: {
      scenario:
        'A trainee receives "Pls pull together where we are on the CoC consents for Falcon before the 3pm — just the big ones" from a partner they have not worked with before.',
      result:
        'A brief identifying a change-of-control consent tracker extract for a 3pm client call, with "the big ones" read as the contracts above the materiality threshold, two other possible readings, a starting plan using the data room consent schedule, and a 60-word confirmation message asking which threshold to use and whether to include notices.',
    },
  },
];
