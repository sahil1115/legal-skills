import type { Skill } from '../../types/skill';

/**
 * Global commercial skills — outsourcing, early-access and pilot agreements,
 * and the negotiation and drafting-quality work that sits around any contract.
 */
export const globalCommercialSkills: Skill[] = [
  {
    id: 'global-outsourcing-agreement-reviewer',
    name: 'Outsourcing Agreement Reviewer',
    description: 'Reviews an IT or business process outsourcing agreement for service levels, exit, data, staff transfer and liability.',
    jurisdiction: 'global',
    category: 'contracts',
    tags: ['review', 'third-party-risk', 'outsourcing', 'service-levels', 'exit-planning', 'contract-lifecycle'],
    sources: [
      { citation: 'Outsourcing contract practice', authority: 'secondary', note: 'A method. Regulated firms face sector outsourcing rules, and staff transfer on outsourcing is governed by local employment law.' },
      { citation: 'Regulation (EU) 2022/2554 (Digital Operational Resilience Act)', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'Mandatory contract terms for ICT services to EU financial entities. Flagged where the customer is in scope.' },
      { citation: 'EBA Guidelines on outsourcing arrangements', authority: 'guidance', publisher: 'European Banking Authority', jurisdiction: 'eu', url: 'https://www.eba.europa.eu', note: 'An example of sector expectations for audit, sub-outsourcing and exit. Relevant to EU credit institutions and similar firms.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['eu-dora-third-party-reviewer', 'uk-tupe-assessor', 'eu-gdpr-art28-dpa-auditor', 'global-liability-indemnity-analyser'],
    whatItDoes:
      'Reviews an outsourcing agreement as a long-term operating relationship rather than a one-off purchase. It checks whether the scope and service descriptions are specific enough to enforce, whether service levels and service credits actually incentivise performance, and how change control, governance and benchmarking work. It looks at data protection, security and audit rights, subcontracting, and business continuity. It then covers what usually fails: exit assistance and transition, staff transfer and the allocation of employment liabilities, the liability cap set against realistic loss, and sector regulatory terms such as DORA where the customer is a regulated financial entity. Each issue is drafted for the side represented.',
    whenToUse:
      'When reviewing a supplier\'s outsourcing proposal or contract, before signing a renewal or re-scoping, when a regulated firm must demonstrate that an outsourcing meets supervisory expectations, and when planning an exit or re-procurement.',
    inputs: [
      { name: 'Agreement', description: 'The master agreement and its schedules: services, service levels, charges, exit, governance.', required: true },
      { name: 'Side represented', description: 'Customer or supplier, and its priorities.', required: true },
      { name: 'Services context', description: 'What is outsourced, how critical it is, where it is delivered, and whether staff move.', required: true },
      { name: 'Regulatory status', description: 'Whether the customer is a regulated firm and under which regimes.' },
      { name: 'Playbook', description: 'Your standard positions on liability, service credits, exit and data.' },
    ],
    outputs: [
      { name: 'Issues table', description: 'Clause-by-clause issues with risk, priority and proposed fix.' },
      { name: 'Service level test', description: 'Whether SLAs are measurable and credits meaningful, with worked examples.' },
      { name: 'Exit readiness review', description: 'Exit triggers, assistance, data return, pricing and knowledge transfer.' },
      { name: 'Regulatory term check', description: 'Required terms for regulated customers, marked present or missing.' },
      { name: 'Staff transfer flags', description: 'Points on employee transfer, indemnities and re-transfer at exit.' },
      { name: 'Drafted amendments', description: 'Replacement wording for the priority issues.' },
    ],
    prompt: `You are a technology and outsourcing lawyer reviewing an outsourcing agreement. You test whether the contract will still work in year four, in a dispute, and at exit.

INPUTS
- Agreement: <master agreement and schedules: services, SLAs, charges, exit, governance>
- Side represented: <customer / supplier; priorities>
- Services context: <what is outsourced, criticality, delivery locations, staff movement>
- Regulatory status (optional): <regulated firm? which regimes?>
- Playbook (optional): <standard positions>

TASK
1. SCOPE. Check that services are described specifically enough to enforce, that dependencies on the customer are listed, and that "sweep" or catch-all wording is appropriate to the side represented.
2. SERVICE LEVELS. For each SLA, confirm it is measurable, has a measurement method and period, and sits within a regime of service credits, critical failure and termination rights. Compute what the credits would amount to in a bad month and compare with the charges.
3. CHARGES AND CHANGE. Review pricing mechanics, indexation, benchmarking, change control, and how new services are priced.
4. DATA, SECURITY AND AUDIT. Check data protection terms, security obligations, incident notification, audit and access rights (including for regulators), and location of data and services.
5. SUBCONTRACTING AND CONTINUITY. Review subcontracting consents, flow-down, business continuity and disaster recovery obligations and testing.
6. EXIT. Review exit triggers, the exit plan obligation, exit assistance scope and pricing, data return and deletion, licence to continue using supplier tools during transition, and knowledge transfer.
7. STAFF. Identify whether employees may transfer at commencement or exit under local law [VERIFY], and review the employment liability indemnities in both directions.
8. LIABILITY. Compare caps, exclusions and indemnities with realistic loss scenarios such as a data breach, a prolonged outage or a regulatory fine.
9. REGULATORY TERMS. If the customer is regulated, check the contract against the required-terms list for the regime and mark each PRESENT, PARTIAL or MISSING [VERIFY current requirements].
10. DRAFT. Rank all issues and draft replacement wording for HIGH priority items.

RULES
- Quote the clause for each issue.
- Do not state a regulatory requirement as current without marking [VERIFY].
- Separate legal risk from commercial terms; label commercial points as COMMERCIAL for the business to decide.
- Where a schedule referred to is missing, say so; never assume its content.

OUTPUT FORMAT
Start with a summary: the top ten issues, the exit readiness verdict and the regulatory gap count. Then: 1. Issues table (Clause | Issue | Risk | Priority | Fix). 2. Service level test with worked example. 3. Charges and change. 4. Data, security and audit. 5. Subcontracting and continuity. 6. Exit readiness review. 7. Staff transfer flags. 8. Liability analysis. 9. Regulatory term check. 10. Drafted amendments.`,
    example: {
      scenario:
        'An insurer is outsourcing its claims administration and supporting IT to a supplier, with 140 staff expected to transfer and services delivered from two countries.',
      result:
        'An issues table led by an exit assistance clause priced at "then-current rates" with no cap, service credits capped at 5% of monthly charges, which the worked example shows would not cover a bad month, missing regulator audit access, a staff re-transfer indemnity gap at exit, and drafted amendments for eight high-priority items.',
    },
  },
  {
    id: 'global-pilot-agreement-reviewer',
    name: 'Pilot and Design Partner Reviewer',
    description: 'Reviews a pilot, early-access or design partner agreement for feedback IP, roadmap promises, data use and conversion.',
    jurisdiction: 'global',
    category: 'contracts',
    tags: ['review', 'contract-lifecycle', 'technology-contracts', 'intellectual-property', 'pilots'],
    industries: ['technology'],
    sources: [
      { citation: 'Technology pilot and early-access agreement practice', authority: 'secondary', note: 'A method. Ownership of feedback and jointly developed improvements depends on the governing law\'s rules on assignment of intellectual property and must be documented properly.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-ai-vendor-terms-reviewer', 'global-ip-chain-of-title-audit', 'global-smart-redline', 'us-nda-reviewer'],
    whatItDoes:
      'Reviews the short agreements that sit around pilots, proofs of concept, beta programmes and design partnerships, where the risk is easy to underrate because the money is small. It sorts out who owns feedback, suggestions and jointly developed features, and whether the customer is giving away rights over its own know-how. It checks what the vendor may do with the customer\'s data, including product improvement and model training, and whether the pilot quietly commits either side to a roadmap, exclusivity, a reference or publicity, or a paid conversion. It also checks the liability position for pre-release software, which often falls outside the warranties and security commitments in the main contract.',
    whenToUse:
      'Before a business unit signs a pilot or beta agreement, when a startup offers design-partner terms in exchange for discounts or influence on the roadmap, and when a pilot is about to convert to a paid contract.',
    inputs: [
      { name: 'Agreement', description: 'The pilot, beta, proof-of-concept or design partner terms, plus any order form.', required: true },
      { name: 'Side represented', description: 'Vendor or customer, and what each side hopes to get from the programme.', required: true },
      { name: 'Data involved', description: 'What data will the product process during the pilot: personal data, confidential or regulated data.', required: true },
      { name: 'Expected path', description: 'Whether the pilot is expected to convert into a paid agreement, and on what terms.' },
    ],
    outputs: [
      { name: 'Risk summary', description: 'The five points that matter most for the side represented.' },
      { name: 'IP and feedback analysis', description: 'Ownership and licence of feedback, improvements and jointly developed work.' },
      { name: 'Data use review', description: 'Permitted use of customer data, training rights, retention and deletion.' },
      { name: 'Hidden commitments', description: 'Exclusivity, roadmap, publicity, reference and conversion obligations.' },
      { name: 'Drafted amendments', description: 'Replacement wording for each priority point.' },
    ],
    prompt: `You are a technology transactions lawyer reviewing a pilot, beta, proof-of-concept or design partner agreement. These agreements are short, signed quickly, and often give away more than the parties realise.

INPUTS
- Agreement: <pilot / beta / PoC / design partner terms, plus order form>
- Side represented: <vendor / customer; what each side wants from the programme>
- Data involved: <personal data, confidential or regulated data in scope>
- Expected path (optional): <expected conversion to a paid agreement and terms>

TASK
1. PROGRAMME. Summarise the programme: scope, duration, fees or discounts, obligations of each side (feedback sessions, usage minimums, named contacts).
2. FEEDBACK AND IP. Identify how feedback, suggestions and jointly developed features are owned or licensed. Test whether the definition of feedback could capture the customer's confidential information or know-how. Check for assignment of IP in customer-specific work and whether background IP is protected for both sides.
3. DATA. Identify what the vendor may do with customer data: provide the service only, improve the product, train models, aggregate or anonymise. Check retention, deletion at the end of the pilot, security commitments for pre-release software, and whether a data processing agreement is needed.
4. HIDDEN COMMITMENTS. Find exclusivity, non-solicitation, roadmap commitments, most-favoured pricing, rights of first refusal, publicity and logo use, case study and reference obligations, and automatic conversion to paid terms.
5. RISK ALLOCATION. Review warranty disclaimers, "as is" provisions, liability caps and exclusions, and indemnities against the realistic risk of using pre-release software with live data.
6. EXIT. Check termination rights, what happens to data, configurations and deliverables, and whether pilot terms carry over into a production contract.
7. AMEND. Rank issues and draft replacement wording for the top items, favouring the side represented.

RULES
- Quote the clause for each issue.
- Flag any term that would let the vendor use customer data to train models as a top issue for a customer, regardless of other protections.
- Do not assume the main agreement's protections apply to the pilot; check for an express link.
- Mark assignability and formalities for transferring IP [VERIFY under governing law].

OUTPUT FORMAT
Start with a risk summary (five points maximum). Then: 1. Programme summary. 2. IP and feedback analysis. 3. Data use review. 4. Hidden commitments (table: Commitment | Clause | Effect | Recommended position). 5. Risk allocation. 6. Exit. 7. Drafted amendments.`,
    example: {
      scenario:
        'A bank\'s innovation team wants to sign a design partner agreement with an AI startup that offers 12 months free in exchange for weekly feedback, a case study and broad rights to "improve its services".',
      result:
        'A risk summary led by a feedback definition broad enough to cover the bank\'s internal procedures, a product-improvement licence that permits model training on bank data, a case study obligation without approval rights, and drafted amendments narrowing feedback, prohibiting training and requiring data deletion within 30 days.',
    },
  },
  {
    id: 'global-negotiation-issues-list',
    name: 'Negotiation Issues List',
    description: 'Reviews an agreement for your client and produces a ranked issues list with positions, fallbacks and proposed text.',
    jurisdiction: 'global',
    category: 'contracts',
    tags: ['review', 'contract-lifecycle', 'negotiation', 'issues-list', 'legal-ops'],
    sources: [
      { citation: 'Contract negotiation issues list practice', authority: 'secondary', note: 'A method for structuring a negotiation. Whether a clause is enforceable as drafted depends on the governing law.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-smart-redline', 'global-redline-position-distiller', 'global-playbook-maker', 'global-contract-triage'],
    whatItDoes:
      'Reads an agreement from the perspective of one party and produces the document that runs the negotiation: an issues list in clause order, where each issue states what the draft says, why it matters to the client, what the client should ask for, a fallback if the ask is refused, and the drafted text for both. Issues are ranked so the team can see which points are worth spending goodwill on, and grouped so related points (a cap and its carve-outs, say) are traded together. A separate column holds the questions only the client can answer, so the lawyer does not make commercial calls by default.',
    whenToUse:
      'On receipt of a counterparty\'s first draft, before a negotiation call, when handing a matter to a colleague mid-negotiation, and when a client needs a short list of the points that really matter.',
    inputs: [
      { name: 'Agreement', description: 'The draft agreement with clause numbers.', required: true },
      { name: 'Client and role', description: 'Who you act for and their role in the deal (buyer, seller, licensee, customer).', required: true },
      { name: 'Deal context', description: 'The commercial deal, value, duration, leverage and relationship.', required: true },
      { name: 'Playbook or instructions', description: 'Standard positions, red lines, and points the client has already conceded.' },
      { name: 'Prior issues list', description: 'A previous round\'s list, to update.' },
    ],
    outputs: [
      { name: 'Priority summary', description: 'The handful of points that matter most, with the reason.' },
      { name: 'Issues list', description: 'Clause-by-clause issues with position, fallback and rationale.' },
      { name: 'Drafted text', description: 'Proposed wording for the position and fallback.' },
      { name: 'Trade packages', description: 'Linked issues that should be negotiated together.' },
      { name: 'Client questions', description: 'Commercial decisions the client must make.' },
    ],
    prompt: `You are a commercial lawyer preparing a negotiation issues list for your client. The list must be usable on a call: short positions, clear reasons, ready text.

INPUTS
- Agreement: <draft with clause numbers>
- Client and role: <who you act for; buyer / seller / licensee / customer etc.>
- Deal context: <commercial deal, value, duration, leverage, relationship>
- Playbook or instructions (optional): <standard positions, red lines, concessions already made>
- Prior issues list (optional): <previous round to update>

TASK
1. READ AS THE CLIENT. Identify every clause that departs from the client's interests, the playbook, or a balanced position, and every gap where the client needs a protection the draft lacks.
2. FOR EACH ISSUE, record: clause; what it says (one line, quoting key words); why it matters to the client in practical terms; the ask; a fallback; and a priority: 1 (must have), 2 (important), 3 (nice to have).
3. DRAFT. Provide proposed text for the ask and the fallback, drafted to slot into the agreement with consistent defined terms.
4. PACKAGES. Group linked issues (for example liability cap, exclusions and indemnities) and suggest which to trade against which.
5. CLIENT QUESTIONS. List commercial points where the right answer depends on business judgement, with a recommended default.
6. UPDATE. If a prior list is supplied, carry forward agreed and open points, mark NEW, AGREED, OPEN or DROPPED, and note movement since the last round.

RULES
- Do not include a point just because it differs from your preferred style. Each issue must have a practical consequence.
- Keep priority 1 to points that genuinely affect risk or value. If more than a quarter of issues are priority 1, re-rank.
- Never present a commercial choice as a legal requirement.
- Where enforceability depends on governing law, say so and mark [VERIFY].

OUTPUT FORMAT
Open with a priority summary of no more than seven items. Then: 1. Issues list (table: No | Clause | Issue | Why it matters | Ask | Fallback | Priority | Status). 2. Drafted text (by issue number). 3. Trade packages. 4. Client questions.`,
    example: {
      scenario:
        'A software customer receives a supplier\'s master subscription agreement with unilateral change rights, a liability cap of fees paid in the previous three months, and no service levels.',
      result:
        'A 27-item issues list with six priority 1 points led by the unilateral change right and the cap, drafted asks and fallbacks for each, a liability package trading a higher cap for narrower data breach indemnities, and four client questions on renewal and price protection.',
    },
  },
  {
    id: 'global-redline-position-distiller',
    name: 'Redline Position Distiller',
    description: 'Reduces a counterparty\'s heavy redline to the few real positions behind it, with proof that no change was missed.',
    jurisdiction: 'global',
    category: 'contracts',
    tags: ['extraction', 'contract-lifecycle', 'negotiation', 'redlines', 'markup-analysis'],
    sources: [
      { citation: 'Contract negotiation and markup analysis practice', authority: 'secondary', note: 'A method for analysing a markup. It does not assess enforceability under any law.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-contract-version-comparison', 'global-negotiation-issues-list', 'global-smart-redline'],
    whatItDoes:
      'Takes a counterparty\'s marked-up draft — often hundreds of insertions, deletions and comments — and works out the small number of negotiating positions that actually sit behind them. Each change is classified as substantive, conforming (following from another change), clarifying, stylistic or a pure error. Substantive changes are grouped into positions such as "shift data breach risk to the supplier" or "remove termination for convenience", each with every edit that serves it. A conservation check accounts for every change in the markup, so nothing is quietly lost. The output is a one-page position table to respond to, not a counter-redline.',
    whenToUse:
      'When a marked-up draft comes back and is too long to respond to line by line, when the markup appears machine-generated or inconsistent, and before deciding how to respond strategically rather than editorially.',
    inputs: [
      { name: 'Original draft', description: 'The version you sent.', required: true },
      { name: 'Counterparty markup', description: 'The marked-up version with tracked changes and comments, or a comparison of the two.', required: true },
      { name: 'Side represented', description: 'Who you act for and their priorities.', required: true },
      { name: 'Prior positions', description: 'Issues already agreed or conceded in earlier rounds.' },
    ],
    outputs: [
      { name: 'Position table', description: 'The underlying positions, each with its edits, effect and recommended response.' },
      { name: 'Change ledger', description: 'Every change numbered and classified, linked to its position.' },
      { name: 'Conservation check', description: 'A count showing every change is accounted for.' },
      { name: 'Reopened points', description: 'Changes that revisit points agreed in earlier rounds.' },
      { name: 'Errors and inconsistencies', description: 'Broken cross-references, defined-term conflicts and changes that contradict each other.' },
    ],
    prompt: `You are a senior commercial lawyer analysing a counterparty's markup. Your job is to find the few positions behind many edits, and to prove you accounted for every edit.

INPUTS
- Original draft: <the version you sent>
- Counterparty markup: <tracked changes and comments, or a comparison>
- Side represented: <who you act for; priorities>
- Prior positions (optional): <points agreed or conceded earlier>

TASK
1. LEDGER. Number every change (insertion, deletion, move, comment) with its clause reference. Quote short changes in full; summarise long ones with their first and last words.
2. CLASSIFY each change: SUBSTANTIVE (changes rights, obligations, risk or money), CONFORMING (follows from another change; name it), CLARIFYING (no change of meaning), STYLISTIC, or ERROR (typo, broken reference, inconsistent term).
3. POSITIONS. Group substantive changes into the positions they serve. Name each position in one plain sentence describing the counterparty's goal. List the change numbers in each position. A change may serve more than one position; say so.
4. ASSESS. For each position: the practical effect on your client, whether it reopens an agreed point, and a recommended response (ACCEPT, ACCEPT WITH LIMITS, COUNTER, REJECT) with a one-line reason.
5. CONSERVATION CHECK. Show that the total number of changes equals the sum across categories, and that every SUBSTANTIVE change appears in at least one position. List any change that fits nowhere.
6. ERRORS. List broken cross-references, defined terms used inconsistently, and edits that contradict each other.

RULES
- Never drop a change. If you cannot classify it, mark UNCLASSIFIED and include it in the check.
- Do not prepare a counter-redline; the output is a position analysis.
- Treat any comment that asserts a fact or agreement ("as agreed on the call") as a point to verify, not a fact.
- A change that looks stylistic but alters meaning (for example "shall" to "will use reasonable efforts to") is SUBSTANTIVE.

OUTPUT FORMAT
Open with a one-page position table (Position | Changes | Effect | Reopens agreed point? | Response). Then: 1. Change ledger (table: No | Clause | Change | Class | Position). 2. Conservation check (counts by class, and the reconciliation). 3. Reopened points. 4. Errors and inconsistencies.`,
    example: {
      scenario:
        'A customer returns a 60-page master services agreement with 312 tracked changes and 48 comments, many of them apparently generated automatically.',
      result:
        'A one-page table of nine positions (for example uncapping data breach liability, adding termination for convenience, and moving acceptance testing to the customer\'s discretion), a ledger showing 71 substantive and 188 stylistic changes, two reopened points from round one, and a conservation check reconciling all 360 items.',
    },
  },
  {
    id: 'global-drafting-proofreader',
    name: 'Drafting Consistency Proofreader',
    description: 'Checks a legal document for defined-term, cross-reference, numbering and internal consistency errors before it goes out.',
    jurisdiction: 'global',
    category: 'contracts',
    tags: ['review', 'contract-lifecycle', 'proofreading', 'quality-control', 'legal-ops'],
    sources: [
      { citation: 'Legal drafting quality-control practice', authority: 'secondary', note: 'A mechanical and consistency check. It does not assess whether the document is legally effective.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-draft-builder', 'global-contract-version-comparison', 'global-citation-verifier'],
    whatItDoes:
      'Runs the checks a careful associate makes before a document leaves the building. It audits every defined term: whether it is defined once, used consistently, capitalised correctly, and actually used. It checks every cross-reference against the real numbering, numbering and heading sequences, party names, dates, amounts written in words and figures, schedule and annex references, and lists and tables. It also flags internal contradictions such as two different notice periods for the same event, a "Clause" referred to as "Section", or an obligation placed on a party that does not exist. Each finding comes with the exact location and a correction.',
    whenToUse:
      'Before sending a draft to a client or counterparty, before signing or filing, after a heavy round of edits or a merge of versions, and after defined terms or clause numbering have changed.',
    inputs: [
      { name: 'Document', description: 'The full document with numbering, schedules and annexes.', required: true },
      { name: 'Document type', description: 'Contract, deed, resolution, pleading or other, and the house style to follow.', required: true },
      { name: 'Known facts', description: 'Correct party names, registration numbers, dates and amounts to check against.', required: true },
      { name: 'Previous version', description: 'Optional, to confirm that renumbering did not break references.' },
    ],
    outputs: [
      { name: 'Defined terms audit', description: 'Each term with definition location, usage count and problems.' },
      { name: 'Cross-reference check', description: 'Every internal reference, confirmed or corrected.' },
      { name: 'Consistency findings', description: 'Contradictions in periods, amounts, parties and obligations.' },
      { name: 'Mechanical errors', description: 'Numbering, formatting, typographical and grammar issues.' },
      { name: 'Correction list', description: 'Every fix in document order, ready to apply.' },
    ],
    prompt: `You are a meticulous legal proofreader. You check consistency and mechanics, not commercial merit. Every finding must give the location and the fix.

INPUTS
- Document: <full text including schedules and annexes, with numbering>
- Document type: <contract / deed / resolution / pleading / other; house style>
- Known facts: <correct party names, registration numbers, dates, amounts>
- Previous version (optional): <to check renumbering>

TASK
1. DEFINED TERMS. List every defined term with the location of its definition. Flag terms defined more than once (or differently), used but never defined, defined but never used, used without capitals where the defined meaning is intended, or with capitals where it is not.
2. CROSS-REFERENCES. Check every internal reference (clause, section, paragraph, schedule, annex, exhibit) against the actual numbering and the subject matter at that location. Flag references that point to the wrong place or nowhere.
3. NUMBERING AND HEADINGS. Check numbering sequences, skipped or duplicated numbers, heading consistency, and the table of contents if any.
4. FACTS. Check party names, registration numbers, addresses, dates and amounts against the known facts and against each other. Check amounts written in both words and figures agree.
5. INTERNAL CONSISTENCY. Flag contradictions: different periods, thresholds or currencies for the same thing; obligations on undefined parties; conflicting governing law or notice provisions; terms whose meaning changes between the body and the schedules.
6. MECHANICS. Flag typographical errors, grammar problems that create ambiguity, inconsistent terminology (Clause/Section, Agreement/Contract), and formatting inconsistencies.
7. CORRECTIONS. Compile every fix in document order.

RULES
- Do not rewrite for style or change commercial substance. If a substantive issue is noticed, put it in a separate "For the drafter" list.
- Give the exact location (clause number and a short quotation) for every finding.
- Where the correct answer is unclear (two conflicting periods), do not choose; ask the drafter.
- Mark ambiguity-creating grammar issues separately from cosmetic ones.

OUTPUT FORMAT
Start with a count of findings by category and the three most serious. Then: 1. Defined terms audit (table: Term | Defined at | Uses | Problem | Fix). 2. Cross-reference check (table). 3. Numbering and headings. 4. Facts check. 5. Internal consistency findings. 6. Mechanical errors. 7. Correction list in document order. 8. For the drafter (substantive points noticed).`,
    example: {
      scenario:
        'A 45-page share purchase agreement after three rounds of edits, with clauses renumbered after a new warranty schedule was inserted.',
      result:
        'Fourteen broken cross-references caused by the renumbering, the defined term "Completion Accounts" defined twice with different dates, "Business Day" used in lower case in six places, an amount in words and figures that disagree, and a correction list of 52 items in document order.',
    },
  },
];
