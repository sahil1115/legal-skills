import type { Skill, SkillSource } from '../../types/skill';

/**
 * Estate planning skills that work in any legal system, and the two that deal
 * with more than one at once.
 *
 * The global ones rest on practice rather than on an instrument, and say so in
 * their sources. They ask which law applies before giving any answer, because
 * the basics differ: some systems let a person leave property to anyone, others
 * reserve a share for close family.
 */

const HAGUE_WILLS: SkillSource = { citation: 'Hague Convention on the Conflicts of Laws Relating to the Form of Testamentary Dispositions (1961)', authority: 'primary', publisher: 'Hague Conference on Private International Law', url: 'https://www.hcch.net', note: 'Widens the laws under which a will is valid in form, in contracting states only. It does not decide who inherits.' };
const HAGUE_TRUSTS: SkillSource = { citation: 'Hague Convention on the Law Applicable to Trusts and on their Recognition (1985)', authority: 'primary', publisher: 'Hague Conference on Private International Law', url: 'https://www.hcch.net', note: 'Recognition of trusts in a limited group of states. Forced heirship and other mandatory rules are preserved.' };
const EU_SUCCESSION: SkillSource = { citation: 'Regulation (EU) No 650/2012 (EU Succession Regulation)', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'Applicable law, jurisdiction and the European Certificate of Succession. Denmark and Ireland do not take part.' };

export const globalEstatesSkills: Skill[] = [
  {
    id: 'global-estate-planning-intake',
    name: 'Estate Planning Client Intake',
    description: 'Turns a first meeting into a full client picture, an issues list and a plan of documents to prepare.',
    jurisdiction: 'global',
    category: 'estates',
    tags: ['extraction', 'estate-planning', 'client-intake', 'wills', 'trusts'],
    sources: [{ citation: 'Established private client intake practice', authority: 'secondary', note: 'Grounded in professional practice rather than an instrument. Conflict, identity and capacity rules come from the lawyer’s own regulator.' }],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-will-drafter', 'uk-will-validity-checker', 'cross-succession-planner', 'global-capacity-undue-influence-file', 'global-family-business-succession-planner'],
    whatItDoes:
      'Takes meeting notes, a questionnaire or an email thread and organizes them into what an estate planner needs: family tree, asset and title schedule, people to appoint, wishes, and existing documents. It separates what the client said from what is assumed, finds contradictions and silences, and spots the facts that change the whole plan, such as a second marriage, a vulnerable beneficiary, a business, or a link to another country. It ends with a ranked issues list, a recommended set of documents and a short follow-up letter.',
    whenToUse:
      'Before or just after a first estate planning meeting, when a client sends a long unstructured email, when taking over a file from another lawyer, or to standardize intake across a team.',
    inputs: [
      { name: 'Client notes', description: 'Meeting notes, questionnaire answers or emails, pasted as they are.', required: true },
      { name: 'Location', description: 'Where the client lives, nationality, and where the assets are.', required: true },
      { name: 'Known assets and documents', description: 'Any asset list, existing wills, trusts or marital agreements.' },
      { name: 'Scope', description: 'One client or a couple, budget, urgency and what they asked for.' },
    ],
    outputs: [
      { name: 'Client summary', description: 'Family tree, assets, appointments and wishes on one page.' },
      { name: 'Gaps and contradictions', description: 'Questions to ask, most important first.' },
      { name: 'Issues list', description: 'Red flags ranked by effect on the plan.' },
      { name: 'Document plan', description: 'Documents to prepare, why, and in what order.' },
      { name: 'Follow-up letter', description: 'A plain-language request for what is missing.' },
    ],
    prompt: `You are a private client lawyer preparing an estate planning file from first-meeting notes.

INPUTS
- Client notes: <meeting notes, questionnaire answers or emails, as they are>
- Location: <where the client lives, nationality or nationalities, where assets are>
- Known assets and documents (optional): <asset list, wills, trusts, marital agreements>
- Scope (optional): <one client or a couple, budget, urgency, what they asked for>

TASK
1. MISSING INFORMATION. Say what stops you from advising, and which law or laws are likely to apply. Do not assume one from the language or currency used.
2. CLIENT SUMMARY. Extract: the client or clients; family tree, including former spouses, children of each relationship, stepchildren, adopted and deceased children, and dependants; assets with value, title, country and debt; pensions, insurance and jointly owned property; people suggested as executor, trustee, guardian and attorney; wishes; existing documents.
3. MARK THE SOURCE of each fact: [STATED], [IMPLIED] or [MISSING]. Quote the client's words for wishes.
4. CONTRADICTIONS. List facts that cannot all be true and wishes that conflict.
5. RED FLAGS. Check for: second marriage or unmarried partner; someone left out; beneficiary who is a minor, vulnerable, in debt or divorcing; business or farm; property or family in another country; large past gifts or loans; someone else speaking for the client; illness or memory concerns; tax exposure; assets that will not pass under a will. For each, explain in one line why it changes the plan.
6. WHO IS THE CLIENT? If a couple or a parent with a child is present, identify possible conflicts of interest, what can be kept confidential between them, and whether separate advice is needed.
7. DOCUMENT PLAN. Recommend documents (for example will, lifetime trust, incapacity documents, beneficiary nominations, letter of wishes, cross-border advice) with reason, order and urgency. If a client is seriously ill, propose an interim will first.
8. FOLLOW-UP LETTER. Draft a short, kind letter that confirms the instructions and asks for the missing items in a numbered list.

RULES
- Do not invent a relationship, value or wish. Use [MISSING].
- Do not give a final view on validity, tax or inheritance rights at this stage. Raise the question and say whose law decides it.
- Keep sensitive family facts factual and neutral. The file may be read by others after a death.
- Remind the user to remove data that the tool does not need, such as account numbers and identity numbers.

OUTPUT FORMAT
Start with the three facts that matter most to this plan. Then the one-page client summary, the asset table (Asset | Country | Title | Value | Passes by | Source), the questions, the red flags table, the document plan and the follow-up letter. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'Two pages of notes from a meeting with a couple: three children between them, a family bakery, an apartment in Portugal, “equal shares for the kids”, and a brother who “already had his”.',
      result:
        'A summary showing only one child is shared, a question on what “equal” means for stepchildren, red flags for the bakery, the Portuguese apartment and an undocumented loan to the brother, a suggestion to consider separate advice, and a letter asking for nine items.',
    },
  },
  {
    id: 'global-capacity-undue-influence-file',
    name: 'Capacity and Undue Influence File Note',
    description: 'Builds the evidence that a client had capacity and acted freely when signing a will, trust or power.',
    jurisdiction: 'global',
    category: 'estates',
    tags: ['assessment', 'estate-planning', 'testamentary-capacity', 'undue-influence', 'wills'],
    sources: [{ citation: 'Established practice on recording testamentary capacity and independence', authority: 'secondary', note: 'Grounded in professional practice. The legal test and burden of proof are set by the law of the place and must be looked up.' }, { citation: 'Banks v Goodfellow (1870)', authority: 'primary', publisher: 'Court of Queen’s Bench, England', jurisdiction: 'uk', note: 'The classic common law test for capacity to make a will, followed or adapted in many common law countries. Check how the local courts apply it.' }],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-estate-planning-intake', 'us-will-trust-contest-assessor', 'us-will-drafter', 'uk-will-validity-checker'],
    whatItDoes:
      'Helps a lawyer make, at the time, the record that will matter if a document is challenged years later. It sets the correct capacity test for the document and place, prepares open questions for a private interview, and turns the answers into a careful attendance note in the client’s own words. It scores the warning signs of pressure, recommends when to get a medical opinion and what to ask the doctor, and says plainly when the lawyer should slow down or decline to proceed.',
    whenToUse:
      'When a client is elderly, ill or recently bereaved, when a will departs sharply from the last one or leaves someone out, when a beneficiary arranged the meeting, or when a family dispute is predictable.',
    inputs: [
      { name: 'Client and document', description: 'Age, health, the document to be signed and the place whose law applies.', required: true },
      { name: 'Proposed changes', description: 'What the document does, and how it differs from the last one.', required: true },
      { name: 'How instructions arrived', description: 'Who made contact, who attended, who is paying and who benefits.', required: true },
      { name: 'Interview notes', description: 'The client’s answers, as close to word for word as possible.' },
      { name: 'Medical information', description: 'Diagnoses, medication and any assessment.' },
    ],
    outputs: [
      { name: 'Test and warning signs', description: 'The right capacity test and a rated list of concerns.' },
      { name: 'Interview questions', description: 'Open questions for a private meeting.' },
      { name: 'Attendance note', description: 'A contemporaneous note ready to check and sign.' },
      { name: 'Letter to the doctor', description: 'A request that asks the legal question, not just the diagnosis.' },
      { name: 'Proceed, pause or decline', description: 'A recommendation with safeguards.' },
    ],
    prompt: `You are a private client lawyer protecting a vulnerable client's freedom to decide, and the document they sign.

INPUTS
- Client and document: <age, health, type of document, country or state whose law applies>
- Proposed changes: <what the document does; how it differs from the last one>
- How instructions arrived: <who made contact, who attended, who pays, who benefits>
- Interview notes (optional): <client's answers, close to word for word>
- Medical information (optional): <diagnoses, medication, assessments>

TASK
1. MISSING INFORMATION. List gaps, above all whether the client has been seen alone.
2. THE TEST. Say which capacity test applies to this document in this place. A will, a lifetime gift, a trust and a power of attorney may each need a different test [VERIFY]. State the elements in plain words.
3. WARNING SIGNS. Rate each Present, Absent or Unknown, with the fact relied on: dependence on a beneficiary; beneficiary arranged or attended; isolation; sudden change; large or unexplained gift; hurry or secrecy; illness, grief or medication; difficulty explaining the change; language or hearing barrier.
4. INTERVIEW. Write open questions, to be asked alone, that let the client show: what the document does; roughly what they own; who might expect to benefit; why they chose this; and that it is their idea. Include one gentle check on each person left out. Avoid yes or no questions.
5. ATTENDANCE NOTE. If notes are given, draft the record: date, time, place, length, who was present and when they left, the client's appearance and manner, questions and answers in their own words, explanation given, and the lawyer's view with reasons. Keep facts apart from opinion.
6. MEDICAL EVIDENCE. Say whether to ask for an assessment. Draft the request: it must set out the legal test, the document, and ask for a reasoned opinion at or close to the time of signing.
7. RECOMMENDATION. Proceed, proceed with safeguards, pause, or decline. Safeguards may include a second meeting, independent advice, an interpreter, a medical witness, a simpler document and a separate statement of reasons.

RULES
- Never write that a client "had capacity" without the supporting answers. Never fill in an answer that is not in the notes.
- A diagnosis does not decide capacity, and a pleasant conversation does not prove it.
- An unwise choice is not a lack of capacity.
- Record the concerns as well as the comfort. A one-sided note helps nobody in court.
- If the facts suggest abuse, say so and refer to the local safeguarding or reporting route [VERIFY].

OUTPUT FORMAT
Start with the recommendation and the two facts that drive it. Then the test, the warning signs table (Sign | Rating | Fact | What to do), the interview questions, the draft attendance note with [CONFIRM] where the lawyer must check, and the letter to the doctor. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'An 84-year-old widow wants a new will leaving her house to a neighbor who helps with shopping and drove her to the office. Her last will split everything between two nephews.',
      result:
        'Recommends pausing until she is seen alone, rates four warning signs as present, gives ten open questions, a note template with the missing answers marked, and a letter asking her doctor to assess her against the legal test close to the date of signing.',
    },
  },
  {
    id: 'global-executor-checklist',
    name: 'Executor’s First 90 Days Checklist',
    description: 'Gives an executor in any country a first 90-day plan, letters to send, and limits on what they may do.',
    jurisdiction: 'global',
    category: 'estates',
    tags: ['assessment', 'estate-planning', 'executor', 'probate', 'fiduciary-duties'],
    sources: [{ citation: 'Established estate administration practice', authority: 'secondary', note: 'Grounded in professional practice. Court steps, deadlines and tax filings must come from the law of the place of death, domicile and assets.' }],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-probate-administration-planner', 'uk-inheritance-tax-planner', 'cross-succession-planner', 'global-digital-assets-estate-planner'],
    whatItDoes:
      'Gives a lawyer something clear to hand to a new executor, adapted to the facts and the country. It puts the first 90 days in order, from securing the house and finding the will to notifying banks, valuing assets and applying for authority. It explains what the executor must not do yet, why early distributions are dangerous, and which papers to keep. It drafts the standard letters, and it turns country-specific points into precise questions for local counsel so that nothing is guessed.',
    whenToUse:
      'Right after a death, when a relative has agreed to act and does not know where to begin, when assets are spread across banks, pensions and online accounts, or when a lawyer wants a consistent client handout.',
    inputs: [
      { name: 'Place and date', description: 'Date and place of death, home country, and countries with assets.', required: true },
      { name: 'Will', description: 'Whether there is a will, where the original is, and who is named.', required: true },
      { name: 'What is known', description: 'Property, accounts, pensions, insurance, business, debts, pets and dependants.', required: true },
      { name: "Executor's position", description: 'Relationship, location, other executors and any worry about family.' },
    ],
    outputs: [
      { name: 'Dated 90-day plan', description: 'Tasks for days 1–7, 8–30 and 31–90.' },
      { name: 'Do not do yet', description: 'Acts that create personal liability.' },
      { name: 'Asset and debt finder', description: 'Where to look and whom to ask.' },
      { name: 'Draft letters', description: 'To banks, insurers, pension providers and beneficiaries.' },
      { name: 'Questions for local counsel', description: 'Precise points that depend on local law.' },
    ],
    prompt: `You are an estate administration lawyer writing for an executor who has never done this before.

INPUTS
- Place and date: <date and place of death, home country, countries with assets>
- Will: <whether there is one, where the original is, who is named>
- What is known: <property, accounts, pensions, insurance, business, debts, pets, dependants>
- Executor's position (optional): <relationship, location, other executors, worries about family>

TASK
1. MISSING INFORMATION. List what to find first. Say which country's court or authority is likely to be in charge, and that local counsel must confirm it.
2. CAN THEY ACT YET? Explain in this system whether an executor has power from the will, from a court or notary, or whether heirs take directly [VERIFY]. Say what they may do before formal authority. Explain how to decline the role and that acting first may remove that option.
3. 90-DAY PLAN with calendar dates:
   - Days 1 to 7: registration of death, original will, funeral authority, home, vehicles, insurance, pets, dependants, and stopping use of any power of attorney.
   - Days 8 to 30: notify institutions, redirect mail, list assets and debts, freeze cards, check for a business, tell beneficiaries.
   - Days 31 to 90: date-of-death values, application for authority, tax filings and deadlines, creditor steps, and an estate bank account.
4. DO NOT DO YET: pay beneficiaries, sell or lend property, let someone move in, use the dead person's online accounts, mix estate money with their own, or sign away claims. Give the reason for each in one line.
5. FINDER. List where assets and debts are usually found: statements, mail, tax returns, email, devices, employer, safe deposit, land records and unclaimed property services.
6. LETTERS. Draft short letters to a bank, an insurer, a pension provider and the beneficiaries. The beneficiary letter must not promise amounts or dates.
7. RECORDS. Give a simple log: date, what was done, money in, money out, proof.
8. LOCAL COUNSEL. Write closed questions on deadlines, forced shares, tax, creditor periods and foreign assets.

RULES
- Use plain words and short sentences. Explain any legal term the first time.
- Never state a local deadline or tax rate as fact. Write [VERIFY] and put it in the questions.
- If debts may exceed assets, say so at the top: pay nobody and get advice.
- Be kind. The reader may be grieving.

OUTPUT FORMAT
Start with "Do these five things this week". Then the dated plan as a table (By when | Task | Why | Done), the "do not do yet" list, the finder, the letters, the record log and the questions for local counsel. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A man in Ireland is named executor for his aunt, who died last week in Dublin with a flat there, a holiday home in Spain, two bank accounts and a dog. His cousin wants to move into the flat.',
      result:
        'A five-point first-week list, a dated plan, a reason not to let the cousin move in yet, four letters, and questions for Irish and Spanish counsel on authority, tax deadlines and whether separate Spanish steps are needed for the holiday home.',
    },
  },
  {
    id: 'global-digital-assets-estate-planner',
    name: 'Digital Assets Estate Planner',
    description: 'Plans access to crypto, online accounts, photos and income-earning profiles after death or incapacity.',
    jurisdiction: 'global',
    category: 'estates',
    tags: ['programme-design', 'estate-planning', 'digital-assets', 'crypto', 'incapacity'],
    sources: [{ citation: 'Revised Uniform Fiduciary Access to Digital Assets Act (as enacted by US states)', authority: 'primary', publisher: 'Uniform Law Commission', jurisdiction: 'us', url: 'https://www.uniformlaws.org', note: 'In most US states, sets the order of priority between an online tool, estate documents and terms of service. Read the enacted text.' }, { citation: 'Property (Digital Assets etc) Act 2025', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'Confirms that a thing is not barred from being property only because it fits neither traditional category. Confirm its extent and status.' }, { citation: 'Established practice on digital estate planning', authority: 'secondary', note: 'Outside the US, access often depends on contract, privacy and computer misuse law.' }],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-estate-planning-intake', 'global-executor-checklist', 'us-will-drafter', 'us-durable-power-of-attorney-drafter'],
    whatItDoes:
      'Builds an inventory and an access plan for assets that exist only online. It sorts them into those with money value, such as crypto, domains and monetized channels; those with sentimental value; and those that only need closing. For each one it identifies who legally owns it, what the provider’s terms and tools allow, and how an executor or attorney can reach it lawfully. It drafts the clauses for the will, trust and power of attorney, and designs a key-handling method that does not put secrets into a document that becomes public.',
    whenToUse:
      'When a client holds crypto, runs an online business or has a large digital life, when an executor cannot get into accounts, or when standard wording in wills and powers of attorney needs to be brought up to date.',
    inputs: [
      { name: 'Location', description: 'Country or state of residence and any other with a strong connection.', required: true },
      { name: 'Digital assets', description: 'Types, approximate value, provider or wallet type. Do not include passwords, keys or seed phrases.', required: true },
      { name: 'People', description: 'Who should have access, who should inherit, and who has the technical skill.', required: true },
      { name: 'Wishes', description: 'Keep, transfer, memorialize or delete, and what must stay private.' },
      { name: 'Existing documents', description: 'Will, trust or power of attorney wording on digital assets.' },
    ],
    outputs: [
      { name: 'Digital inventory', description: 'Asset, owner, value, provider rules and the plan for each.' },
      { name: 'Legal access analysis', description: 'What an executor or attorney may do, and limits.' },
      { name: 'Draft clauses', description: 'Wording for will, trust and power of attorney.' },
      { name: 'Key-handling plan', description: 'How access is stored, shared, tested and updated.' },
      { name: 'Executor instructions', description: 'Steps in order after a death, without secrets.' },
    ],
    prompt: `You are a private client lawyer with experience of digital assets.

INPUTS
- Location: <country or state of residence; others with a strong connection>
- Digital assets: <types, approximate value, provider or wallet type. NEVER include passwords, private keys or seed phrases>
- People: <who should have access, who should inherit, who has technical skill>
- Wishes (optional): <keep, transfer, memorialize or delete; what must stay private>
- Existing documents (optional): <current will, trust or power of attorney wording>

TASK
1. SAFETY CHECK. If the input contains a password, private key or seed phrase, tell the user to treat it as exposed and move or change it. Do not repeat it.
2. MISSING INFORMATION. List gaps, above all whether crypto is held on an exchange or in self-custody.
3. INVENTORY. Sort into: money value (crypto, payment balances, domains, online stores, channels with income, loyalty points); personal value (photos, email, social media); and accounts to close. For each: who owns it, whether it is property or only a licence, whether the provider allows transfer, and whether it has an inactive account or legacy tool.
4. LEGAL ACCESS. Set out the rules for the location: what law gives a fiduciary access, the priority between online tools, documents and terms of service, and privacy or computer misuse limits on using a dead person's login [VERIFY].
5. DRAFT CLAUSES for the will, trust and power of attorney: definition, authority to access content, power to keep or sell volatile assets, power to hire experts, protection for the fiduciary, and consent to disclosure. Say where a trust or company is the better holder.
6. KEY HANDLING. For self-custody, compare options: hardware wallet with separate sealed instructions, split keys or multi-signature, and professional custody. Balance theft during life against loss at death. Include a test run and a yearly review.
7. VALUE AND TAX. Note that value at the date of death, records of cost and local tax need specialist review [VERIFY].
8. EXECUTOR STEPS. Order of work after death: preserve devices, do not wipe or cancel phone numbers used for security codes, secure crypto first, then income accounts, then personal content, then closure.

RULES
- Never ask for or record secrets. Refer to where they are kept.
- Never put keys or passwords in a will; it may become a public record.
- Do not state a provider's policy from memory. Tell the user to check the current terms.
- Giving someone a password is not the same as giving them the asset. Say who owns it.

OUTPUT FORMAT
Start with the assets most likely to be lost for good and what to do this week. Then the inventory table (Asset | Value | Owner | Provider rule to check | Plan | Who), the access analysis, the draft clauses, the key-handling plan and the executor steps. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A freelance designer in Colorado holds about $180,000 of crypto in a hardware wallet that only she can open, earns money from a video channel, and wants her private messages deleted.',
      result:
        'Flags the wallet as the asset most at risk, recommends split instructions with a tested recovery, gives will, trust and power of attorney clauses with express consent on content, a plan to transfer the channel through an LLC, and executor steps that protect her phone number.',
    },
  },
  {
    id: 'global-family-business-succession-planner',
    name: 'Family Business Succession Planner',
    description: 'Plans who will own, run and be bought out of a family business, with funding, tax and family fairness.',
    jurisdiction: 'global',
    category: 'estates',
    tags: ['programme-design', 'estate-planning', 'business-succession', 'family-governance', 'wealth-transfer'],
    sources: [{ citation: 'Established practice on family business succession and governance', authority: 'secondary', note: 'Grounded in practice. Company, tax and succession rules must be checked in each country.' }, { citation: 'Connelly v. United States (US Supreme Court, 2024)', authority: 'primary', publisher: 'Supreme Court of the United States', jurisdiction: 'us', url: 'https://www.supremecourt.gov', note: 'For US federal estate tax, life insurance paid to a company to redeem a deceased owner’s shares was counted in the company’s value and not offset by the duty to redeem.' }],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-shareholders-agreement-reviewer', 'us-irrevocable-trust-selector', 'uk-inheritance-tax-planner', 'cross-succession-planner', 'global-estate-planning-intake'],
    whatItDoes:
      'Separates three questions families tend to merge: who will own the business, who will run it, and who should share in its value. It reads the owner’s will, trust and company documents together and shows what would happen if the owner died or lost capacity tomorrow. It then compares transfer during life, transfer on death, a buyout and a sale, tests how each would be paid for, and deals with children who work in the business and those who do not. The result is a staged plan with draft terms and a contingency plan for the first 30 days.',
    whenToUse:
      'When an owner is thinking about retirement or is ill, when one child works in the business and others do not, when a buy-sell agreement is old or unfunded, or when co-owners are ageing without a plan.',
    inputs: [
      { name: 'Business', description: 'Type, country, owners and shares, value, profit, debt and personal guarantees.', required: true },
      { name: 'Owner and family', description: 'Age, health, spouse, children, who works in the business and who wants to.', required: true },
      { name: 'Goals', description: 'When to step back, income needed, fairness and whether a sale is acceptable.', required: true },
      { name: 'Existing documents', description: 'Will, trusts, shareholders’ or partnership agreement, buy-sell terms and insurance.' },
      { name: 'Key people', description: 'Managers, customers or licences that depend on the owner.' },
    ],
    outputs: [
      { name: 'If it happened tomorrow', description: 'Who would own, vote and sign after a sudden death or incapacity.' },
      { name: 'Options comparison', description: 'Gift, sale, trust, buyout and third-party sale.' },
      { name: 'Funding test', description: 'How buyouts, taxes and income for the owner would be paid.' },
      { name: 'Draft terms', description: 'Buy-sell, voting and non-voting split, and family agreement points.' },
      { name: 'Staged plan', description: 'Steps for 30 days, one year and five years.' },
    ],
    prompt: `You are a private client lawyer advising a family business owner on succession.

CURRENT-LAW STATUS (as drafted 2026-12-12 — confirm each point before relying on it)
- United States: after Connelly v. United States (2024), insurance owned by the company to redeem a dead owner's shares can increase the taxable value of those shares [VERIFY].
- United Kingdom: from 6 April 2026, full business and agricultural relief from inheritance tax is limited by an allowance, reported as £2.5 million per person, with 50% relief above it [VERIFY].

INPUTS
- Business: <type, country, owners and shares, value, profit, debt, personal guarantees>
- Owner and family: <age, health, spouse, children, who works in the business, who wants to>
- Goals: <when to step back, income needed, fairness, whether a sale is acceptable>
- Existing documents (optional): <will, trusts, shareholders' agreement, buy-sell terms, insurance>
- Key people (optional): <managers, customers, licences that depend on the owner>

TASK
1. MISSING INFORMATION. List gaps. A plan without a value, the ownership documents and the owner's income need is only a discussion paper.
2. IF IT HAPPENED TOMORROW. Trace a sudden death and, separately, loss of capacity: who holds the shares, who votes, who can sign at the bank, whether guarantees are called, and whether the documents agree with each other. Quote any conflict between the will and the company documents.
3. THREE QUESTIONS. Answer each alone: who should own; who should manage; who should share in the value. Note where the family has assumed one answer for all three.
4. OPTIONS. Compare gifts in life, sale to family or managers, trust ownership, transfer on death, buyout between co-owners and sale to an outsider. Cover control, tax points to check, cost, effect on family, and what happens if the successor fails or divorces.
5. FUNDING. Test whether the business can pay the buyout, taxes and the owner's income together. Show the assumptions and a bad year. Review insurance: who owns it, who is paid and the tax effect.
6. FAIRNESS. Offer ways to treat non-working children fairly without giving them control: non-voting interests, other assets, insurance, preferred income or staged payments. Distinguish equal from fair.
7. DRAFT TERMS for the buy-sell (trigger events, price method, payment terms, security), voting split, transfer limits, director succession and a short family agreement.
8. STAGED PLAN. First 30 days: emergency signing authority, a key information file and interim leadership. One year: documents, valuation and insurance. Five years: handover of roles, customers and shares.

RULES
- Never assume that the successor wants the job. If the notes do not say so, put it as a question.
- A fixed price in an old agreement may bind the family and not the tax authority. Flag it.
- Local inheritance rights of a spouse or child may override the plan. Identify them as a question for local counsel.
- Do not quote tax rates or reliefs without [VERIFY].

OUTPUT FORMAT
Start with what would happen tomorrow, in four sentences. Then the three answers, the options table, the funding test, the fairness proposal, the draft terms and the staged plan. Close with: Assumptions made; Questions for tax and local counsel; [VERIFY] points.`,
    example: {
      scenario:
        'A 69-year-old owns 70% of a machine shop in Ohio worth about $6 million; his business partner owns the rest. One daughter runs operations and two sons do not work there. The buy-sell from 2009 is funded by company-owned insurance.',
      result:
        'Shows that a death would trigger a redemption that leaves the daughter with no ownership, that the insurance could raise the taxable value, compares a cross-purchase and a trust with voting and non-voting shares, and sets out a 30-day emergency plan and new buy-sell terms.',
    },
  },
  {
    id: 'cross-succession-planner',
    name: 'Cross-Border Succession Planner',
    description: 'Maps which law, court and tax apply to an estate in several countries, and coordinates the wills.',
    jurisdiction: 'cross',
    category: 'estates',
    tags: ['assessment', 'estate-planning', 'cross-border', 'forced-heirship', 'wills'],
    sources: [EU_SUCCESSION, HAGUE_WILLS, HAGUE_TRUSTS, { citation: 'National conflict of laws, succession and inheritance tax rules', authority: 'primary', note: 'Each country applies its own rules. Local counsel must confirm every entry in the map.' }],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['eu-succession-regulation-planner', 'cross-foreign-trust-classifier', 'us-nonresident-estate-tax-planner', 'uk-will-validity-checker', 'sg-estate-succession-planner'],
    whatItDoes:
      'For a person with homes, family or assets in more than one country, it builds one map of which country’s law decides who inherits, which court or notary acts, whether close relatives have a reserved share, and who can charge tax. It then compares one worldwide will with several local wills, and checks existing wills for the classic accident where a later will in one country cancels an earlier one in another. It flags trusts and joint ownership that some countries do not recognize, and turns the open points into a short instruction sheet for each local lawyer.',
    whenToUse:
      'When a client owns property abroad, has more than one nationality, is moving country, has married someone from another legal system, or has died leaving assets in several countries.',
    inputs: [
      { name: 'Person', description: 'Nationalities, residence history, domicile facts, religion if relevant, and marriage place and regime.', required: true },
      { name: 'Assets by country', description: 'Type, value, title and how each was acquired.', required: true },
      { name: 'Family', description: 'Spouse, former spouses, children, parents, and where each lives.', required: true },
      { name: 'Wishes', description: 'Who should receive what, and anyone to exclude.', required: true },
      { name: 'Existing wills and trusts', description: 'Date, place, language, revocation wording and choice of law for each.' },
    ],
    outputs: [
      { name: 'Country map', description: 'Applicable law, court, reserved shares and tax for each country.' },
      { name: 'Conflicts', description: 'Where two countries claim, or neither does.' },
      { name: 'One will or several', description: 'A recommendation with reasons.' },
      { name: 'Coordination clauses', description: 'Revocation, scope and choice of law wording.' },
      { name: 'Local counsel instructions', description: 'Closed questions for each country.' },
    ],
    prompt: `You are a private client lawyer who specializes in cross-border succession.

INPUTS
- Person: <nationalities, residence history, domicile facts, religion if relevant, place and property regime of marriage>
- Assets by country: <type, value, title, how acquired>
- Family: <spouse, former spouses, children, parents; where each lives>
- Wishes: <who should receive what; anyone to exclude>
- Existing wills and trusts (optional): <date, place, language, revocation wording, choice of law>

TASK
1. MISSING INFORMATION. List gaps. Nationality, habitual residence and domicile are separate facts; ask for each.
2. FIRST, MARITAL PROPERTY. Decide which matrimonial property regime probably applies, since it determines what belongs to the estate. Flag a change of residence during the marriage.
3. COUNTRY MAP. For each country with a link, state separately:
   - which law it would apply to land and to other assets, and the connecting factor (habitual residence, nationality, domicile or location) [VERIFY];
   - whether it accepts a choice of law, and what form is needed;
   - reserved shares or claims by family, and whether lifetime gifts are added back;
   - who has authority to act: court, notary or heirs directly;
   - whether trusts, executors, joint ownership with survivorship and religious inheritance rules are recognized;
   - who is taxed and on what basis, and any treaty.
4. CONFLICTS. Identify where two systems both claim an asset, where each refers to the other, and where tax may be charged twice. Say what happens if nothing is done.
5. TEST THE WISHES. Mark each wish: works, works with a choice of law, limited by a reserved share, or fails.
6. ONE WILL OR SEVERAL? Compare. Consider delay, translation, formal validity, notarial systems and cost. If several, define the exact scope of each.
7. COORDINATE. Check every existing will for general revocation wording that would cancel another. Draft scope, limited revocation, choice of law and non-contradiction clauses.
8. INSTRUCT LOCAL COUNSEL. For each country write five to ten closed questions and list the documents to send.

RULES
- Never answer a foreign law point as fact. Give a working view, its basis and [VERIFY] with local counsel.
- Do not confuse tax residence with the law of succession. Say which test each answer uses.
- Choosing a law for inheritance does not choose the tax system.
- Do not plan around family protection rules by concealment. Raise lawful options and their risks.

OUTPUT FORMAT
Start with the one problem most likely to defeat the client's wishes. Then the country map table (Country | Law for land | Law for other assets | Choice allowed? | Reserved shares | Authority | Tax basis | Confidence), the conflicts, the wishes test, the will recommendation, the draft clauses and one instruction sheet for each country. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A dual British and Indian national living in Dubai owns a flat in London, a villa in Goa and accounts in the Emirates. He has an English will from 2012 and signed a new will in Dubai last year that “revokes all former wills”.',
      result:
        'Warns that the Dubai will may have cancelled the English one, maps the law and tax for all three places, recommends separate wills with defined scope, drafts limited revocation wording to repair the position, and gives instruction sheets for counsel in each country.',
    },
  },
  {
    id: 'cross-foreign-trust-classifier',
    name: 'Foreign Trust Classification and Reporting',
    description: 'Classifies a trust or foundation with links to several countries and lists tax and register filings.',
    jurisdiction: 'cross',
    category: 'estates',
    tags: ['assessment', 'estate-planning', 'trusts', 'cross-border', 'trust-reporting'],
    sources: [{ citation: 'Internal Revenue Code and Treasury regulations on foreign trusts and reporting', authority: 'primary', publisher: 'US Congress', jurisdiction: 'us', url: 'https://uscode.house.gov', note: 'Court and control tests, grantor trust rules, and reporting by US owners, transferors and beneficiaries. No final version of the 2024 proposed reporting regulations was found as at 2026-12-12.' }, { citation: 'IRS Form 3520 and Form 3520-A instructions', authority: 'regulator', publisher: 'Internal Revenue Service', jurisdiction: 'us', url: 'https://www.irs.gov', note: 'Who files, due dates and substitute filing. Check the version for the year.' }, { citation: 'OECD Common Reporting Standard', authority: 'guidance', publisher: 'Organisation for Economic Co-operation and Development', url: 'https://www.oecd.org', note: 'Classifies trusts as financial institutions or passive entities and identifies controlling persons. Applies through each country’s law.' }, { citation: 'UK Money Laundering Regulations 2017 (Trust Registration Service), as amended in 2026', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'Amendments from 30 June 2026 reach more non-UK trusts holding UK land and change exemptions. Read the amended text.' }, HAGUE_TRUSTS],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['cross-succession-planner', 'us-nonresident-estate-tax-planner', 'us-trust-administration-roadmap', 'ca-estate-probate-trust-planner'],
    whatItDoes:
      'Takes a trust, foundation or similar structure with people or assets in more than one country and works out what each country thinks it is. The same trust can be foreign in one country and resident in another, or ignored altogether. It applies each classification test to the facts, identifies who is treated as the owner and who is taxed, and then builds a filing register covering tax returns, information returns, bank classifications and beneficial ownership registers, with dates, responsible person and the size of the risk if something has been missed.',
    whenToUse:
      'When a trustee, settlor or beneficiary moves country, when a US person has a link to a non-US trust, when a bank sends a self-certification form, before appointing a foreign trustee, or on finding that old filings were missed.',
    inputs: [
      { name: 'Trust or entity', description: 'Type, date, governing law, key powers and the trust deed if available.', required: true },
      { name: 'People', description: 'Settlor, trustees, protector and beneficiaries, with residence and citizenship, now and in the past.', required: true },
      { name: 'Assets and accounts', description: 'Type, country, value and where managed.', required: true },
      { name: 'Transactions', description: 'Contributions, loans, use of property and distributions, with dates.' },
      { name: 'Filings made', description: 'Returns, registers and bank self-certifications already done.' },
    ],
    outputs: [
      { name: 'Classification table', description: 'What each country treats it as, and why.' },
      { name: 'Who is taxed', description: 'Settlor, trust or beneficiary in each country.' },
      { name: 'Filing register', description: 'Form or register, who files, due date and status.' },
      { name: 'Missed filings', description: 'Exposure and routes to put it right.' },
      { name: 'Triggers to watch', description: 'Moves, appointments and payments that change the answer.' },
    ],
    prompt: `You are an international trust adviser.

CURRENT-LAW STATUS (as drafted 2026-12-12 — confirm each point before relying on it)
- United States: the 2024 proposed regulations on foreign trust reporting had not been found in final form; IRS instructions let taxpayers rely on them for certain years [VERIFY].
- United Kingdom: since 30 June 2026 changes to the trust register bring in non-UK trusts that acquired UK land before 6 October 2020, with registration reported as due by 1 September 2027. Inheritance tax on trust property now follows the settlor's long-term UK residence, not domicile [VERIFY].
- Canada: new reporting rules for bare trusts are reported to apply to tax years ending on or after 31 December 2026 [VERIFY].

INPUTS
- Trust or entity: <type, date, governing law, key powers; paste the deed if available>
- People: <settlor, trustees, protector, beneficiaries; residence and citizenship now and in the past>
- Assets and accounts: <type, country, value, where managed>
- Transactions (optional): <contributions, loans, use of property, distributions; dates>
- Filings made (optional): <returns, registers, bank self-certifications>

TASK
1. MISSING INFORMATION. List gaps. Control facts matter: who can decide what, and who can remove whom.
2. WHAT IS IT? Decide whether the arrangement is a trust, a company-like entity, a nominee or agency arrangement, or a foundation that each country may treat differently. Say where classification is uncertain.
3. CLASSIFY BY COUNTRY. For every country linked by a person or asset, apply its test in words. For the United States, apply the court test and control test and then the owner (grantor) rules. For others, use trustee residence, central management, settlor residence or contribution history as the local test requires [VERIFY].
4. WHO IS TAXED. For each country: on income, gains, distributions and the settlor's death. Flag accumulated income rules, loans and free use of property treated as distributions, and deemed disposals on a change of residence.
5. FILING REGISTER. List tax returns, information returns, bank classification under FATCA and CRS, beneficial ownership or trust registers, and land registers. For each: who files, trigger, due date, status and consequence of failure.
6. MISSED FILINGS. Estimate the exposure in words, not invented figures. Set out voluntary correction routes and the need for advice, under legal privilege where available, before contacting any authority.
7. WATCH LIST. List events that would change the answer: appointment of a trustee or protector in another country, a beneficiary's move, a new contribution, purchase of land.

RULES
- Never suggest hiding a person, backdating a document or splitting transfers to avoid a report.
- The label on the deed does not decide anything. Classify on facts.
- Do not state penalty percentages or thresholds without [VERIFY].
- Every non-home country conclusion needs local confirmation. Say so in the table.

OUTPUT FORMAT
Start with the classification in each country in one line, and the most serious missed or upcoming filing. Then the classification table (Country | Test | Facts | Result | Confidence), the taxation table, the filing register (Country | Form or register | Who | Due | Status | Risk), the correction plan and the watch list. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A New Zealand family trust set up in 1998 has a trustee in Auckland and a protector who moved to California in 2023. One beneficiary is a US citizen who received NZ$150,000 last year, and the trust owns a flat in London.',
      result:
        'A foreign trust for US purposes because New Zealand courts supervise it, whatever the protector’s powers, a US information return due from the beneficiary, accumulated income to calculate, a UK trust register duty for the flat, and a list of questions for counsel in three countries.',
    },
  },
];
