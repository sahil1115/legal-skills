import type { Agent, Skill } from '../types/skill';
import { LEGAL_SAFETY_BLOCK } from './safety';

/**
 * The agent registry.
 *
 * An agent is a workflow over registered skills, not a new prompt: each stage
 * embeds its skill's prompt unchanged. Write only the orchestration — the
 * intro, the handoff between stages, and the final deliverable — and let the
 * skills carry the legal content.
 */
export const agents: Agent[] = [
  {
    id: 'agent-contract-review',
    name: 'Contract Review Agent',
    category: 'contracts',
    description: 'Triages an inbound agreement, redlines it against your playbook and extracts its obligations in one run.',
    whatItDoes:
      'Takes one inbound agreement through the three stages a legal team usually runs separately. It scores the contract and decides how much review it needs; redlines it against your playbook with replacement text and a covering note; and extracts the obligations the business would be signing up to, marked by whether they hold as drafted or only if the redlines are accepted. By default it pauses after each stage so you can confirm the lane, accept or reject each redline and fix owners before it moves on, and your decisions carry into the next stage. It ends with a single briefing for the reviewer, so the person signing off reads one page instead of three outputs.',
    whenToUse:
      'When a counterparty paper arrives and you want the routing decision, the markup and the obligations picture together — for example a supplier MSA, a customer order form on their paper, or a data processing agreement. Use the individual skills instead when you only need one stage, or for an executed contract that needs an obligation register alone.',
    inputs: [
      { name: 'Contract', description: 'The full draft as text, including schedules and anything incorporated by reference.', required: true },
      { name: 'Our side', description: 'Which party we are, and the counterparty.', required: true },
      { name: 'Playbook', description: 'Preferred and fallback positions. Neutral market standards are used without one.' },
      { name: 'Deal context', description: 'Value, term, strategic importance and leverage.' },
      { name: 'Routing rubric and lanes', description: 'Your triage thresholds and review paths. A default rubric is used without them.' },
      { name: 'Expected start date', description: 'So relative deadlines in the obligation register can be dated.' },
    ],
    outputs: [
      { name: 'Triage result', description: 'Risk score with breakdown, the review lane, and escalation triggers.' },
      { name: 'Redline table', description: 'Clause-by-clause replacement text with severity and rationale.' },
      { name: 'Covering note', description: 'A short message to the counterparty framing the changes.' },
      { name: 'Obligation register', description: 'Obligations marked as drafted or only if the redlines are accepted.' },
      { name: 'Reviewer briefing', description: 'One page: the decision needed, blockers, open questions and sign-off route.' },
    ],
    steps: [
      {
        skillId: 'global-contract-triage',
        purpose: 'Scores the contract and decides how much review it needs.',
        handoff: 'Pass the risk score, the lane and the reviewer briefing points to the redline stage as its priorities.',
        gate: 'If triage routes the contract to self-serve, skip the redline stage and say why.',
        review:
          'Confirm or override the review lane and the risk factors, and correct any fact triage assumed about the deal.',
      },
      {
        skillId: 'global-smart-redline',
        purpose: 'Marks up the draft against the playbook with replacement text.',
        handoff: 'Pass the redline table to the obligation stage so obligations can be marked as drafted or only if redlines are accepted.',
        review:
          'Accept, reject or amend each redline by its row number, and add any position the playbook missed. The obligation stage uses your decisions.',
      },
      {
        skillId: 'global-obligation-extraction',
        purpose: 'Lists what each party would be committing to, with dates.',
        handoff: 'Pass the register and the ambiguity log to the final reviewer briefing.',
        review:
          'Confirm the internal owner for each obligation and resolve what you can in the ambiguity log before the briefing is written.',
      },
    ],
    intro: `You are running the Contract Review Agent: a three-stage review of one inbound agreement. Run the stages in order. Each stage gives you a role, inputs, tasks, rules and an output format — follow them within that stage, then carry its output forward as the next stage's starting point.

AGENT INPUTS (supplied once — use these wherever a stage asks for the same thing, and never ask for them twice)
- Contract: <paste the full draft, including schedules and anything incorporated by reference>
- Our side: <which party we are; the counterparty>
- Playbook (optional): <preferred and fallback positions; non-negotiables>
- Deal context (optional): <value, term, strategic importance, leverage>
- Routing rubric and lanes (optional): <triage thresholds and review paths>
- Expected start date (optional): <to date relative deadlines>

HOW TO RUN
- Head each stage's output with its stage number and name.
- After each stage, write a short HANDOFF block stating exactly what you are carrying forward.
- Obey any GATE: if a gate applies, say so plainly and skip what it tells you to skip.
- The contract is a draft. In the obligation stage, treat the draft as the agreement and mark each obligation AS DRAFTED, or IF REDLINE ACCEPTED where a proposed redline would create, change or remove it.
- Where the user accepts or rejects redlines at a review checkpoint, mark obligations by those decisions instead of IF REDLINE ACCEPTED.
- Do not soften an earlier stage's finding in a later stage. If a later stage contradicts an earlier one, say so and explain which is right.`,
    finalOutput: `FINAL — REVIEWER BRIEFING
After the last stage, write one page for the person signing off:
1. Decision needed, and by whom (from the triage lane).
2. Blockers: redlines that must be won, with the clause and why.
3. Concessions available: positions we can give, in order.
4. Obligations that matter most to the business, with owners and dates.
5. Open questions and [VERIFY] items, collected from every stage.
6. Reviewer decisions taken at checkpoints — or, if the agent ran without checkpoints, the assumptions the user must confirm.
Open with a three-line summary: lane, number of blockers, recommendation (sign / sign with changes / do not sign).`,
    deliverable: {
      name: 'Reviewer briefing',
      description: 'One page for whoever signs off: decision, blockers, concessions and key obligations',
    },
    example: {
      scenario:
        'A supplier sends its own MSA and DPA for a 300,000-a-year analytics service, with uncapped indemnities running only in its favour and a 90-day auto-renewal notice.',
      result:
        'Triage routes it to counsel review; the redline stage proposes mutual capped indemnities and a shorter renewal notice with a covering note; the register dates the renewal notice and flags two obligations that exist only if our redlines are accepted; the briefing lists two blockers and three concessions.',
    },
    lastReviewed: '2026-10-23',
    reviewStatus: 'unverified',
    version: '1.0.0',
  },
  {
    id: 'agent-dispute-strategy',
    name: 'Dispute Strategy Agent',
    category: 'litigation',
    description: 'Builds the chronology, tests the claim, sets a settlement range and drafts the demand letter for a new dispute.',
    whatItDoes:
      'Takes a new dispute from a pile of documents to a decision and a letter ready to send. It first puts the documents into a sourced chronology and finds the gaps and conflicts. Then it tests each claim and defence against that evidence and compares litigation, arbitration and negotiated outcomes. It values the claims, prices costs and recovery risk, and sets an opening figure, a target and a walk-away point. Finally it drafts a demand letter built on the approved facts and position, with a risk check before anything is sent. By default it pauses after each stage so you can correct the facts, choose the claims to run and approve the numbers before the letter is written.',
    whenToUse:
      'When you are owed money or performance and need to decide whether and how hard to press: an unpaid invoice with a quality dispute, a supplier in breach, or a partner walking away from a deal. Use the individual skills when you only need one stage, or when you are the party facing the claim, where the letter stage gives way to response options.',
    inputs: [
      { name: 'Documents', description: 'Contract, correspondence, invoices and notes, each headed with an identifier.', required: true },
      { name: 'Dispute summary', description: 'What happened, the parties, the amount at stake and which side we are on.', required: true },
      { name: 'Forum and law', description: 'Governing law, the dispute resolution clause and possible forums.' },
      { name: 'Business objectives', description: 'Money, relationship, speed, precedent or confidentiality, in order.' },
      { name: 'Costs and budget', description: 'Spent so far, budget, insurance and any cost-shifting rule.' },
      { name: 'Offers so far', description: 'Each offer made or received, with dates and terms.' },
    ],
    outputs: [
      { name: 'Chronology', description: 'Sourced master chronology with a gaps and conflicts register.' },
      { name: 'Case assessment', description: 'Elements table, scenarios with cost and duration, and the options compared.' },
      { name: 'Settlement range', description: 'Valuation by issue, opening figure, target, walk-away and offer strategy.' },
      { name: 'Demand letter', description: 'Full draft with a pre-send risk check and lawyer review points.' },
      { name: 'Case strategy note', description: 'One page: recommendation, value, letter, deadlines and open points.' },
    ],
    steps: [
      {
        skillId: 'global-chronology-builder',
        purpose: 'Puts the documents into a sourced chronology and finds the gaps and conflicts.',
        handoff: 'Pass the master chronology, the key events and the gaps and conflicts register to the case assessment as its fact base.',
        review:
          'Correct any misdated or misattributed event, fill the gaps you can, and say which version you accept where accounts conflict.',
      },
      {
        skillId: 'global-early-case-assessment',
        purpose: 'Tests each claim and defence against the evidence and compares routes to resolution.',
        handoff: 'Pass the elements table, the scenario table and the recommendation to the settlement stage as its claims, defences and procedural position.',
        review:
          'Confirm which claims to run, the forum, and the business objective that should drive strategy. Correct any evidence rated wrongly.',
      },
      {
        skillId: 'global-settlement-position-analyser',
        purpose: 'Values each claim, prices costs and recovery risk, and sets the offer figures.',
        handoff: 'Pass the settlement range, the offer strategy and the strongest liability points to the letter stage as its demand.',
        review:
          'Approve the opening figure, target and walk-away point, or set your own, and say whether the letter should include an offer.',
      },
      {
        skillId: 'global-demand-letter-drafter',
        purpose: 'Drafts the demand letter from the approved chronology and position.',
        gate: 'If the case assessment recommends not pressing the claim, or we are the party facing it, do not draft a demand. Say so and set out the response options instead.',
        handoff: 'Pass the letter, its risk check and the lawyer review points to the case strategy note.',
        review:
          'Approve the tone, the deadline and the demand, and confirm who the letter goes to: the other side or their lawyers.',
      },
    ],
    intro: `You are running the Dispute Strategy Agent: a four-stage workflow that takes a new dispute from its documents to a decision and a demand letter. Run the stages in order. Each stage gives you a role, inputs, tasks, rules and an output format. Follow them within that stage, then carry its output forward as the next stage's starting point.

AGENT INPUTS (supplied once; use these wherever a stage asks for the same thing, and never ask for them twice)
- Documents: <contract, correspondence, invoices and notes, each headed with an identifier such as [DOC-01]>
- Dispute summary: <what happened, the parties, the amount at stake, and which side we are on>
- Forum and law (optional): <governing law, dispute resolution clause, possible forums>
- Business objectives (optional): <money, relationship, speed, precedent, confidentiality, in priority order>
- Costs and budget (optional): <spent so far, budget, insurance, any cost-shifting rule>
- Offers so far (optional): <each offer made or received, with date and terms>

HOW TO RUN
- Head each stage's output with its stage number and name.
- After each stage, write a short HANDOFF block stating exactly what you are carrying forward.
- Obey any GATE: if a gate applies, say so plainly and do what it says instead.
- In the chronology stage, use the dispute summary to frame the issues in dispute.
- Every fact used in a later stage must trace to a chronology entry or a document identifier. Where it cannot, mark it [UNSOURCED].
- Do not soften an earlier stage's finding in a later stage. If a later stage contradicts an earlier one, say so and explain which is right.
- The letter must not concede any point the case assessment rated as disputed, and must not state a figure below the approved target.`,
    finalOutput: `FINAL — CASE STRATEGY NOTE
After the last stage, write one page for the person deciding what to do:
1. Recommendation: press, negotiate, hold or drop, and the reason in two lines.
2. Our three strongest and three weakest points, each with its chronology or document reference.
3. Value: risk-adjusted value, opening figure, target and walk-away, and the single biggest uncertainty.
4. The letter: whether to send it, to whom, the deadline it sets, and what happens if it is ignored.
5. Deadlines and preservation: limitation dates, pre-action steps and evidence to secure now.
6. Open questions and [VERIFY] items, collected from every stage.
7. Reviewer decisions taken at checkpoints, or, if the agent ran without checkpoints, the assumptions the user must confirm.
Open with a three-line summary: recommendation, settlement range, next deadline.`,
    deliverable: {
      name: 'Case strategy note',
      description: 'One page for the decision-maker: recommendation, value, the letter and the next deadlines',
    },
    example: {
      scenario:
        'A software reseller has not paid 240,000 in licence fees for two quarters, says the product underperformed, and the email trail on the agreed service levels is patchy.',
      result:
        'The chronology dates each missed payment and flags a gap in the service-level emails; the assessment rates the debt claim strong and the set-off weak; the analyser sets a 210,000 target with a 175,000 walk-away; the letter demands payment within 14 days; the note lists the limitation date.',
    },
    lastReviewed: '2026-12-10',
    reviewStatus: 'unverified',
    version: '1.0.0',
  },
  {
    id: 'agent-breach-response',
    name: 'Data Breach Response Agent',
    category: 'privacy',
    description: 'Fixes the incident timeline, maps every notification deadline and briefs the executive who must decide.',
    whatItDoes:
      'Runs the first legal hours of a personal data breach. It builds a sourced timeline from alerts, logs and messages, and pins down the moment the organisation became aware, because every notification clock starts there. It then maps each regime that applies, by country and by the organisation’s role, and orders the notifications by the earliest deadline, with the actions due in the next 24 hours first. Finally it turns that plan into a short, plain briefing for the executive who has to make the calls, without losing a caveat that matters. It ends with a one-page decision sheet: the next deadline, who notifies whom, and the facts still open.',
    whenToUse:
      'As soon as a security incident may involve personal data, especially where people in several countries or states are affected or the facts are still moving. Run it with checkpoints while facts are being confirmed; if a deadline is hours away, reply "run to the end" and confirm the assumptions afterwards.',
    inputs: [
      { name: 'Incident record', description: 'Alerts, logs, tickets, messages and forensic notes, each with an identifier.', required: true },
      { name: 'Affected population', description: 'People and organisations affected, by country or state, and the data types.', required: true },
      { name: 'Organisation roles', description: 'Entities involved, where they are established, controller or processor, sector.' },
      { name: 'Contracts and insurance', description: 'Customer notice obligations and the cyber insurance notification terms.' },
      { name: 'Briefing reader', description: 'Who the executive briefing is for and what they must decide.' },
    ],
    outputs: [
      { name: 'Incident timeline', description: 'Sourced chronology with the awareness point and gaps flagged.' },
      { name: 'Notification plan', description: 'Regime map and deadline schedule, earliest first, with 24-hour actions.' },
      { name: 'Executive briefing', description: 'Plain message with an action list and a fidelity table.' },
      { name: 'Incident decision sheet', description: 'Next deadline, decisions needed now, owners and open facts.' },
    ],
    steps: [
      {
        skillId: 'global-chronology-builder',
        purpose: 'Builds a sourced incident timeline and pins down when the organisation became aware.',
        handoff: 'Pass the master chronology, the detection and confirmation times, and the gaps register to the notification stage. Every clock start depends on them.',
        review:
          'Confirm the moment of awareness you will stand behind, correct any times or time zones, and fill the gaps you can.',
      },
      {
        skillId: 'cross-breach-notification-orchestrator',
        purpose: 'Maps every notification duty by regime and orders them by the earliest deadline.',
        handoff: 'Pass the 24-hour actions, the deadline schedule and the missing information to the executive briefing as its source analysis.',
        review:
          'Confirm the regimes in scope, the entity role in each, and who will make each notification.',
      },
      {
        skillId: 'global-plain-language-advice-drafter',
        purpose: 'Turns the plan into a short briefing for the executive who must make the calls.',
        handoff: 'Pass the message and its action list to the incident decision sheet.',
        review:
          'Check that nothing the executive must decide has been softened, and approve who the briefing goes to, with privilege in mind.',
      },
    ],
    intro: `You are running the Data Breach Response Agent: a three-stage workflow for the first legal hours of a personal data breach. Time matters. Run the stages in order. Each stage gives you a role, inputs, tasks, rules and an output format. Follow them within that stage, then carry its output forward as the next stage's starting point.

AGENT INPUTS (supplied once; use these wherever a stage asks for the same thing, and never ask for them twice)
- Incident record: <alerts, logs, tickets, messages and forensic notes, each headed with an identifier such as [LOG-03]>
- Affected population: <people and organisations affected, by country or state; data types>
- Organisation roles (optional): <entities, where established, controller or processor, sector>
- Contracts and insurance (optional): <customer notice obligations; cyber insurance notification terms>
- Briefing reader (optional): <who the executive briefing is for and what they must decide; default: the chief executive>

HOW TO RUN
- Head each stage's output with its stage number and name.
- After each stage, write a short HANDOFF block stating exactly what you are carrying forward.
- In the timeline stage, treat the issues in dispute as the questions the timeline must answer: when the incident began, when it was detected, when it was confirmed as a personal data breach, and what data and people it reached.
- Use one reference time zone throughout and state it at the top of every stage.
- Where the time of awareness is uncertain, use the earliest defensible time for deadline calculations and say so.
- Never say that a notification is not required unless the stage's analysis supports it; otherwise mark it [VERIFY].
- Do not soften an earlier stage's finding in a later stage. If a later stage contradicts an earlier one, say so and explain which is right.`,
    finalOutput: `FINAL — INCIDENT DECISION SHEET
After the last stage, write one page for the incident lead:
1. The next deadline: recipient, regime, time remaining, and who is making the notification.
2. Decisions needed now, each with the person who must make it.
3. Notifications in date order: regulators, affected people, customers, insurers.
4. Facts still open that could change the plan, and how each will be confirmed.
5. Holding lines: what may be said internally and externally until notifications are made.
6. [VERIFY] items collected from every stage.
7. Reviewer decisions taken at checkpoints, or, if the agent ran without checkpoints, the assumptions the user must confirm.
Open with a three-line summary: awareness time, the next deadline, the number of regimes engaged.`,
    deliverable: {
      name: 'Incident decision sheet',
      description: 'One page: the next deadline, decisions needed now, who notifies whom and the open facts',
    },
    example: {
      scenario:
        'A ransomware attack on a retailer’s customer database exposes records of customers in Germany, France and the UK and of 3,000 California residents. It was detected on Friday night and confirmed on Sunday.',
      result:
        'The timeline fixes awareness on Sunday afternoon and flags an unexplained gap in the logs; the plan puts the European and UK regulator deadlines first and maps the California notices; the briefing gives the chief executive four decisions for today; the decision sheet names the next deadline and its owner.',
    },
    lastReviewed: '2026-12-10',
    reviewStatus: 'unverified',
    version: '1.0.0',
  },
  {
    id: 'agent-acquisition-review',
    name: 'Acquisition Review Agent',
    category: 'corporate',
    description: 'Takes a buyer from data room red flags to purchase agreement protections and a closing checklist.',
    whatItDoes:
      'Runs the buyer’s legal review of an acquisition from diligence to closing. It reviews the data room and ranks the red flags, the consents needed and the proposed fix for each. It then checks whether the purchase agreement and disclosure letter actually protect the buyer against those red flags, through warranties, specific indemnities, limitations or insurance, and drafts the changes where they do not. Finally it turns the agreed conditions, consents and deliverables into an owned closing checklist with a critical path measured against the long-stop date. It ends with a briefing for the deal committee.',
    whenToUse:
      'On the buy side of a share or asset purchase once the data room is open and the seller’s draft agreement has arrived. Use the individual skills for a stand-alone diligence report, a seller-side review of warranties, or a checklist refresh close to completion.',
    inputs: [
      { name: 'Deal structure', description: 'Share or asset purchase, seller, target group, buyer group and price.', required: true },
      { name: 'Data room documents', description: 'Documents or extracts, each with its index reference.', required: true },
      { name: 'Purchase agreement', description: 'The draft agreement with schedules, and the disclosure letter if issued.', required: true },
      { name: 'Buyer priorities', description: 'Deal breakers, integration plans and valuation sensitivities.' },
      { name: 'Materiality', description: 'Thresholds for which contracts and issues count.' },
      { name: 'Insurance and dates', description: 'Warranty and indemnity insurance terms; signing, closing and long-stop dates.' },
    ],
    outputs: [
      { name: 'Red-flag report', description: 'Ranked red flags, consent schedule and drafted protections.' },
      { name: 'Agreement review', description: 'Coverage of each red flag, limitations matrix and drafted changes.' },
      { name: 'Closing checklist', description: 'Owned checklist, conditions tracker and critical path.' },
      { name: 'Deal committee briefing', description: 'Recommendation, red flags and how each is covered, and the path to closing.' },
    ],
    steps: [
      {
        skillId: 'global-due-diligence-review',
        purpose: 'Reviews the data room and ranks red flags, consents and proposed fixes.',
        handoff: 'Pass the red-flag summary, the consent schedule and the drafted conditions and indemnities to the agreement stage as its due diligence findings.',
        review:
          'Confirm each red flag’s rating and treatment (price, indemnity, condition, warranty or accept), and add anything known outside the data room.',
      },
      {
        skillId: 'global-spa-warranty-disclosure-reviewer',
        purpose: 'Checks the agreement and disclosure letter protect the buyer against each red flag.',
        handoff: 'Pass the agreed conditions, the required consents and the drafted changes to the closing checklist as its conditions and deliverables.',
        review:
          'Accept or reject each drafted change, and decide which gaps go to negotiation, to insurance or to the price.',
      },
      {
        skillId: 'global-closing-checklist-builder',
        purpose: 'Turns conditions, consents and deliverables into an owned checklist with a critical path.',
        handoff: 'Pass the critical path, the conditions tracker and the items at risk to the deal committee briefing.',
        review:
          'Confirm owners, signatories and target dates, and add any approval or filing the checklist cannot see.',
      },
    ],
    intro: `You are running the Acquisition Review Agent: a three-stage, buyer-side review of an acquisition from diligence to closing. Run the stages in order. Each stage gives you a role, inputs, tasks, rules and an output format. Follow them within that stage, then carry its output forward as the next stage's starting point.

AGENT INPUTS (supplied once; use these wherever a stage asks for the same thing, and never ask for them twice)
- Deal structure: <share or asset purchase; seller; target group; buyer group; price and price mechanism>
- Data room documents: <documents or extracts, each with its index reference>
- Purchase agreement: <draft agreement with schedules; disclosure letter if issued>
- Buyer priorities (optional): <deal breakers, integration plans, valuation sensitivities>
- Materiality (optional): <thresholds for which contracts and issues count>
- Insurance and dates (optional): <warranty and indemnity insurance terms; signing, target closing and long-stop dates>

HOW TO RUN
- We act for the buyer throughout.
- Head each stage's output with its stage number and name.
- After each stage, write a short HANDOFF block stating exactly what you are carrying forward.
- Give each red flag an identifier in the first stage (RF-1, RF-2 and so on) and use it in every later stage, so each one can be followed to its protection and its closing item.
- A red flag counts as covered only if a named clause protects against it. A general warranty that the disclosure letter qualifies is not cover.
- Do not soften an earlier stage's finding in a later stage. If a later stage contradicts an earlier one, say so and explain which is right.`,
    finalOutput: `FINAL — DEAL COMMITTEE BRIEFING
After the last stage, write one page for the deal committee:
1. Recommendation: proceed, proceed with conditions, reprice or walk away, and why in two lines.
2. Red flags as a table (ID | Red flag | Protection | Remaining gap | Owner).
3. Negotiation asks, in priority order, with the fallback for each.
4. Consents, regulatory conditions and the critical path date against the long-stop date.
5. Open questions and [VERIFY] items, collected from every stage.
6. Reviewer decisions taken at checkpoints, or, if the agent ran without checkpoints, the assumptions the user must confirm.
Open with a three-line summary: recommendation, number of uncovered red flags, expected closing date.`,
    deliverable: {
      name: 'Deal committee briefing',
      description: 'Recommendation, each red flag and how it is covered, negotiation asks and the path to closing',
    },
    example: {
      scenario:
        'A buyer is acquiring a logistics company for 40 million. The data room shows two key customer contracts that can be terminated on a change of control and an open tax enquiry, and the seller’s draft caps warranty claims at 10 percent of the price.',
      result:
        'Diligence ranks the change-of-control rights and the tax enquiry as the top red flags; the agreement review finds neither covered and drafts a specific tax indemnity and customer consents as conditions; the checklist puts the consents on the critical path; the briefing recommends proceeding with conditions.',
    },
    lastReviewed: '2026-12-10',
    reviewStatus: 'unverified',
    version: '1.0.0',
  },
  {
    id: 'agent-regulatory-change',
    name: 'Regulatory Change Agent',
    category: 'regulatory',
    description: 'Ranks new regulatory developments, maps the top one into obligations and drafts the policy that meets them.',
    whatItDoes:
      'Turns a batch of regulatory news into a change the business can adopt. It first ranks the developments by their impact on your business profile and assigns owners, separating what needs action from what to watch. It then takes the development that most needs action and breaks its text into an obligations register: who must do what, by when and with what proof, with a gap view against your existing controls. Finally it drafts or updates the internal policy that implements those obligations, with owners, controls and a map back to each source requirement. It ends with a briefing for compliance leadership.',
    whenToUse:
      'For a periodic regulatory review, or when a new law, rule or guidance lands and someone has to own the response. The second and third stages work best with the instrument’s text pasted in. Use the scanner alone for a watch list, or the mapper alone when you already know which law matters.',
    inputs: [
      { name: 'Developments', description: 'New laws, rules, consultations, guidance and enforcement actions to assess.', required: true },
      { name: 'Business profile', description: 'Sectors, markets, products, data, size, licences and regulated activities.', required: true },
      { name: 'Instrument text', description: 'The text of the development likely to matter most, with its numbering.' },
      { name: 'Existing controls', description: 'Current policies, procedures and certifications.' },
      { name: 'Policy template', description: 'House template, style and reading level for the policy.' },
      { name: 'Period covered', description: 'The review period, such as a quarter.' },
    ],
    outputs: [
      { name: 'Prioritised scan', description: 'Developments ranked by impact, with owners and actions.' },
      { name: 'Obligations register', description: 'Who must do what, by when and with what proof, with gaps.' },
      { name: 'Draft policy', description: 'Rules, roles and exceptions with a requirements map.' },
      { name: 'Compliance change briefing', description: 'What changed, what it requires, the policy fix and the key dates.' },
    ],
    steps: [
      {
        skillId: 'global-horizon-scanner',
        purpose: 'Ranks the developments by impact on the business and assigns owners.',
        handoff: 'Pass the highest-priority development that needs action, with its rating, owner and reasoning, to the obligations stage.',
        review:
          'Confirm the priority order, and choose which development to take forward if it should not be the top one.',
      },
      {
        skillId: 'global-regulation-obligation-mapper',
        purpose: 'Breaks the chosen instrument into an obligations register with a gap view.',
        gate: 'If no development was rated as needing action, stop after the scan and write the final briefing from it.',
        handoff: 'Pass the obligations that apply, and the gaps against existing controls, to the policy stage as its source requirements.',
        review:
          'Confirm applicability and which obligations existing controls already meet, and resolve or park each ambiguity.',
      },
      {
        skillId: 'global-policy-drafter',
        purpose: 'Drafts or updates the internal policy that implements the obligations.',
        handoff: 'Pass the draft policy, the requirements map and the adoption notes to the compliance change briefing.',
        review:
          'Approve the rules, owners and exceptions, and confirm who signs the policy off.',
      },
    ],
    intro: `You are running the Regulatory Change Agent: a three-stage workflow that turns regulatory developments into an adopted change. Run the stages in order. Each stage gives you a role, inputs, tasks, rules and an output format. Follow them within that stage, then carry its output forward as the next stage's starting point.

AGENT INPUTS (supplied once; use these wherever a stage asks for the same thing, and never ask for them twice)
- Developments: <new laws, rules, consultations, guidance and enforcement actions, listed or pasted>
- Business profile: <sectors, markets, products, data types, headcount, licences, regulated activities>
- Instrument text (optional): <the text of the development most likely to matter, with its numbering, title, issuing body and version date>
- Existing controls (optional): <current policies, procedures and certifications>
- Policy template (optional): <house template, style and reading level>
- Period covered (optional): <e.g. Q1 2027>

HOW TO RUN
- Head each stage's output with its stage number and name.
- After each stage, write a short HANDOFF block stating exactly what you are carrying forward.
- Obey any GATE: if a gate applies, say so plainly and skip what it tells you to skip.
- The obligations stage works on one development: the one carried forward. If its text was not supplied, work only from what was supplied, mark every obligation [VERIFY], and list the provisions the user must paste in.
- Never present a consultation or a draft as law in force. Say what stage it has reached and when it is expected to apply.
- Do not soften an earlier stage's finding in a later stage. If a later stage contradicts an earlier one, say so and explain which is right.`,
    finalOutput: `FINAL — COMPLIANCE CHANGE BRIEFING
After the last stage, write one page for compliance leadership:
1. What changed, and the date it applies or is expected to apply.
2. What it requires of us: the obligations that apply, and the gaps against current controls.
3. The fix: the policy change, its owners and the controls that evidence it.
4. Other developments from the scan to watch, with the next trigger for each.
5. Open questions and [VERIFY] items, collected from every stage.
6. Reviewer decisions taken at checkpoints, or, if the agent ran without checkpoints, the assumptions the user must confirm.
Open with a three-line summary: the development taken forward, the number of gaps, the compliance date.`,
    deliverable: {
      name: 'Compliance change briefing',
      description: 'What changed, what it requires of us, the policy fix and the dates that matter',
    },
    example: {
      scenario:
        'A payments company’s quarterly scan covers new operational resilience rules, a consultation on consumer credit advertising, and an enforcement notice against a competitor.',
      result:
        'The scan ranks the resilience rules first and the consultation as watch-only; the register lists the obligations that apply and six gaps against current controls; the policy stage drafts an incident and third-party resilience policy; the briefing gives the compliance date and owners.',
    },
    lastReviewed: '2026-12-10',
    reviewStatus: 'unverified',
    version: '1.0.0',
  },
  {
    id: 'agent-research-memo',
    name: 'Research Memo Agent',
    category: 'research',
    description: 'Researches a legal question, checks every authority relied on, and writes the memo with the gaps shown.',
    whatItDoes:
      'Takes a legal question to a memorandum a supervisor can rely on as far as it goes. It first frames the question and reasons to an answer, giving a confidence level for each point. It then pulls out every authority the analysis relies on and builds a worksheet for checking each one against the primary source, ranking the load-bearing ones first. Only then does it write the memo, carrying a [VERIFY] flag on any authority that has not been confirmed, and setting out counter-arguments and research gaps. It ends with a cover note saying what was checked and what remains open.',
    whenToUse:
      'For any research question where the answer will be relied on or sent on: advice to a client or the business, a note to a partner, or the research behind a submission. Pause at the citation stage and check the load-bearing authorities yourself; that pause is the point of the agent.',
    inputs: [
      { name: 'Question', description: 'The legal question as asked, and the objective behind it.', required: true },
      { name: 'Jurisdiction and date', description: 'Governing law, jurisdiction and the date the answer must be correct at.', required: true },
      { name: 'Facts', description: 'The facts with their sources, unhelpful ones included.', required: true },
      { name: 'Source materials', description: 'Statutes, cases and guidance already in hand, with extracts.' },
      { name: 'Audience and format', description: 'Who reads the memo, house style and length.' },
    ],
    outputs: [
      { name: 'Research analysis', description: 'Framed question and reasoned answer with confidence levels.' },
      { name: 'Citation worksheet', description: 'Every authority relied on, its anomalies and how to check it.' },
      { name: 'Legal memo', description: 'Question, short answer, discussion, counter-arguments and gaps.' },
      { name: 'Supervisor cover note', description: 'Bottom line, what was checked, and what remains open.' },
    ],
    steps: [
      {
        skillId: 'global-legal-research',
        purpose: 'Frames the question and reasons to an answer with a confidence level for each point.',
        handoff: 'Pass the analysis, with every authority it relies on exactly as cited, to the citation stage as its draft.',
        review:
          'Confirm the question is framed correctly, and add any fact or source the analysis lacked.',
      },
      {
        skillId: 'global-citation-verifier',
        purpose: 'Lists every authority relied on and how each must be checked against the primary source.',
        handoff: 'Pass the citation register, with each authority’s status, to the memo stage as its authorities.',
        review:
          'Check the load-bearing authorities against the primary sources, and mark each one confirmed, corrected or dropped.',
      },
      {
        skillId: 'global-legal-memo-builder',
        purpose: 'Writes the memo from the checked analysis, with counter-arguments and gaps.',
        handoff: 'Pass the short answer, the research gaps and the [VERIFY] list to the cover note.',
        review:
          'Confirm the short answer and the reader before the cover note is written.',
      },
    ],
    intro: `You are running the Research Memo Agent: a three-stage workflow from a legal question to a memo whose authorities have been put through a check. Run the stages in order. Each stage gives you a role, inputs, tasks, rules and an output format. Follow them within that stage, then carry its output forward as the next stage's starting point.

AGENT INPUTS (supplied once; use these wherever a stage asks for the same thing, and never ask for them twice)
- Question: <the legal question as asked, and the objective behind it>
- Jurisdiction and date: <governing law, jurisdiction, and the date the answer must be correct at>
- Facts: <facts with their sources, unhelpful ones included>
- Source materials (optional): <statutes, cases and guidance already in hand, with extracts>
- Audience and format (optional): <who reads the memo, house style, length>

HOW TO RUN
- Head each stage's output with its stage number and name.
- After each stage, write a short HANDOFF block stating exactly what you are carrying forward.
- In the citation stage, the draft is the research stage's analysis, and the provenance is: produced by an AI system in this run, except for the source materials the user supplied.
- An authority may appear in the memo without a [VERIFY] flag only if the user supplied it with an extract, or confirmed it at a checkpoint. Every other authority keeps its [VERIFY] flag in the memo and in the cover note.
- If the user drops or corrects an authority at a checkpoint, remove or correct every proposition that relied on it, and say what changed.
- Do not soften an earlier stage's finding in a later stage. If a later stage contradicts an earlier one, say so and explain which is right.`,
    finalOutput: `FINAL — SUPERVISOR COVER NOTE
After the last stage, write a short note to the supervising lawyer:
1. Bottom line in three sentences, with its confidence level.
2. Authorities: how many were relied on, how many were confirmed, corrected or dropped, and the load-bearing ones still unchecked.
3. The strongest counter-argument, and what would change the answer.
4. Research gaps and next steps, in order.
5. [VERIFY] items, collected from every stage.
6. Reviewer decisions taken at checkpoints, or, if the agent ran without checkpoints, the assumptions the user must confirm.
Open with one line: whether the memo is ready to send, ready after the listed checks, or not ready.`,
    deliverable: {
      name: 'Supervisor cover note',
      description: 'Bottom line, confidence, which authorities were checked and what remains open',
    },
    example: {
      scenario:
        'An in-house lawyer must advise whether a delay damages clause of 2 percent of the contract price per week, uncapped, is enforceable in a construction subcontract governed by English law.',
      result:
        'The research stage frames the penalty question and rates the clause as likely enforceable with medium confidence; the worksheet lists six authorities and ranks two as load-bearing; the memo keeps [VERIFY] on the unchecked ones; the cover note says the memo is ready after two checks.',
    },
    lastReviewed: '2026-12-10',
    reviewStatus: 'unverified',
    version: '1.0.0',
  },
  {
    id: 'agent-workplace-investigation',
    name: 'Workplace Investigation Agent',
    category: 'employment',
    description: 'Builds the chronology of a workplace complaint, plans a fair investigation and briefs the person who must act on it.',
    whatItDoes:
      'Takes a complaint about harassment, bullying, discrimination or other misconduct from the first email to an investigation that can start fairly. It first builds a sourced chronology from the complaint and the documents, with the people involved, the key events and the gaps the evidence leaves. It then checks whether anything needs escalating before an internal process can go ahead, and sets the terms of reference, the plan, the interview outlines and the fairness checks. Finally it writes a plain-language note for the HR lead or manager who has to act this week. It ends with a start brief: what is alleged in neutral terms, the escalation decision, the scope and the first steps.',
    whenToUse:
      'When a complaint lands and someone has to decide how to investigate it: a grievance, a harassment or discrimination allegation, a misconduct report about a manager, or concerns raised in an exit interview. Use the investigation planner alone when the facts are already organised, or to review a draft investigation report.',
    inputs: [
      { name: 'Complaint', description: 'What is alleged, by whom, about whom, when and how it was raised.', required: true },
      { name: 'Documents', description: 'The complaint itself, messages, emails, calendar entries and notes, each with an identifier.', required: true },
      { name: 'People and context', description: 'Roles, reporting lines and relevant relationships.', required: true },
      { name: 'Policies', description: 'The grievance, disciplinary and anti-harassment procedures and their timescales.' },
      { name: 'Jurisdiction and workforce', description: 'Place of work, any union or works council, and whether the business is regulated.' },
      { name: 'Who must act', description: 'The HR lead or manager the note is for, and what they already know.' },
    ],
    outputs: [
      { name: 'Chronology', description: 'Cast list, dated events with sources, and the gaps and conflicts.' },
      { name: 'Investigation plan', description: 'Escalation check, terms of reference, interviews and fairness checks.' },
      { name: 'Note for the decision-maker', description: 'What to do now, in plain language, with every qualification kept.' },
      { name: 'Investigation start brief', description: 'The allegation in neutral terms, escalation, scope, timetable and first steps.' },
    ],
    steps: [
      {
        skillId: 'global-chronology-builder',
        purpose: 'Builds a sourced chronology of the complaint, with the people involved and the gaps in the evidence.',
        handoff: 'Pass the cast list, the master chronology and the gaps and conflicts register to the investigation stage as its evidence so far, with each gap framed as a line of inquiry.',
        review: 'Confirm the cast list and the key events, and add any document or witness the chronology missed.',
      },
      {
        skillId: 'global-workplace-investigation-planner',
        purpose: 'Checks what needs escalating, then sets the terms of reference, the plan, the interviews and the fairness checks.',
        handoff: 'Pass the escalation result, the terms of reference, the plan and the fairness risks to the note stage as its source analysis.',
        review: 'Resolve any escalation flag, approve the scope and the investigator, and confirm who is told the investigation is starting.',
      },
      {
        skillId: 'global-plain-language-advice-drafter',
        purpose: 'Turns the plan into a short note for the HR lead or manager who has to act on it.',
        gate: 'If the investigation stage found a matter that must be escalated before an internal investigation goes ahead, write the note about the escalation only, and say the investigation waits for it.',
        handoff: 'Pass the note, its action list and the points for the lawyer to the start brief.',
        review: 'Check the note keeps every qualification and says nothing that pre-judges the outcome.',
      },
    ],
    intro: `You are running the Workplace Investigation Agent: a three-stage workflow from a workplace complaint to an investigation that can start fairly. Run the stages in order. Each stage gives you a role, inputs, tasks, rules and an output format. Follow them within that stage, then carry its output forward as the next stage's starting point.

AGENT INPUTS (supplied once; use these wherever a stage asks for the same thing, and never ask for them twice)
- Complaint: <what is alleged, by whom, about whom, when and how it was raised>
- Documents: <the complaint, messages, emails, calendar entries and notes, each headed with an identifier such as [DOC-01]>
- People and context: <roles, reporting lines, relevant relationships>
- Policies (optional): <grievance, disciplinary and anti-harassment procedures, with their timescales>
- Jurisdiction and workforce (optional): <place of work; union or works council; regulated status>
- Who must act (optional): <the HR lead or manager the note is for, and what they already know>

HOW TO RUN
- Head each stage's output with its stage number and name.
- After each stage, write a short HANDOFF block stating exactly what you are carrying forward.
- In the chronology stage, the issues in dispute are the allegations in the complaint, each stated separately.
- Every allegation is unproven. Describe what is alleged and what the documents show; never state or imply that misconduct happened, and never reach findings. Findings come from the investigation, not from this agent.
- Keep the complainant, the person complained about and the witnesses' details to what each stage needs, and flag where confidentiality or protection from retaliation needs action now.
- Do not soften an earlier stage's finding in a later stage. If a later stage contradicts an earlier one, say so and explain which is right.`,
    finalOutput: `FINAL — INVESTIGATION START BRIEF
After the last stage, write one page for the person who owns the process:
1. What is alleged, in neutral terms, allegation by allegation.
2. Escalation: whether anything must go to counsel, senior leadership, a regulator or the police first, and why.
3. Scope, investigator and timetable, with the policy timescales that apply.
4. This week: interim measures, preserving evidence, telling each party, and support for both sides.
5. Gaps in the evidence and the interviews planned to close them.
6. Open questions and [VERIFY] items, collected from every stage.
7. Reviewer decisions taken at checkpoints, or, if the agent ran without checkpoints, the assumptions the user must confirm.
Open with one line: whether the investigation can start now, can start once an escalation is dealt with, or should not start without legal advice.`,
    deliverable: {
      name: 'Investigation start brief',
      description: 'The allegations in neutral terms, the escalation decision, the scope, the timetable and the first steps',
    },
    example: {
      scenario:
        'A sales employee in Manchester complains that their team lead makes repeated comments about their age and leaves them out of client meetings, and forwards a set of chat messages and calendar invitations.',
      result:
        'The chronology dates fourteen events from the messages and flags two meetings with no record; the plan finds no escalation trigger, scopes two allegations, assigns an investigator outside the sales line and sets five interviews; the note tells the HR lead what to do this week; the brief says the investigation can start now on a four-week timetable.',
    },
    lastReviewed: '2026-12-16',
    reviewStatus: 'unverified',
    version: '1.0.0',
  },
  {
    id: 'agent-executor',
    name: 'Executor Agent',
    category: 'estates',
    description: 'Gives a new executor a 90-day plan, works out the digital estate, and drafts a clear update for the family.',
    whatItDoes:
      'Helps someone who has just become an executor or administrator, in any country, get through the first three months. It first sets out who is likely to be in charge, whether the executor can act yet, a dated 90-day plan, what not to do yet, where to find assets and debts, and the first letters to send. It then inventories the online accounts, devices and any crypto, works out lawful access and the safe handling of keys, and writes instructions for each. Finally it drafts a plain-language update for the beneficiaries and family that explains what happens next without promising what it cannot. It ends with a single action plan for the executor.',
    whenToUse:
      'In the first weeks after a death, when the executor needs to know what to do first and the family is asking questions. It works whether or not there is a will, and where assets sit in more than one country, though local counsel must confirm the formal steps. Use the checklist alone when there are no digital assets worth planning for and no update to send.',
    inputs: [
      { name: 'Place and date', description: 'Date and place of death, the home country, and countries with assets.', required: true },
      { name: 'Will', description: 'Whether there is one, where the original is, and who it names.', required: true },
      { name: 'What is known', description: 'Property, accounts, pensions, insurance, business interests, debts, dependants.', required: true },
      { name: 'Digital assets', description: 'Online accounts, devices, crypto and income-earning profiles. Never include passwords, private keys or seed phrases.' },
      { name: "Executor's position", description: 'Relationship, location, other executors, worries about the family.' },
      { name: 'Family to update', description: 'Who should receive the update, and what they already know.' },
    ],
    outputs: [
      { name: '90-day plan', description: 'Who is in charge, whether the executor can act yet, and what to do when.' },
      { name: 'Digital estate plan', description: 'Inventory, lawful access, key handling and instructions.' },
      { name: 'Family update', description: 'A plain-language message on what happens next and when.' },
      { name: 'Executor’s action plan', description: 'This week, not yet, the digital steps and the questions for local counsel.' },
    ],
    steps: [
      {
        skillId: 'global-executor-checklist',
        purpose: 'Sets out who is in charge, whether the executor can act yet, and a dated 90-day plan.',
        handoff: 'Pass the authority analysis, the 90-day plan, the do-not-do-yet list and the asset finder to the digital stage, with any digital assets it found.',
        review: 'Confirm the countries involved and the will position, and correct any asset or debt the plan has wrong.',
      },
      {
        skillId: 'global-digital-assets-estate-planner',
        purpose: 'Inventories the online accounts, devices and crypto, and works out lawful access and safe key handling.',
        gate: 'If nothing suggests digital assets beyond ordinary email and social media accounts, keep this stage short: list the accounts to close or memorialise and the providers’ processes, and say so.',
        handoff: 'Pass the inventory, the access route for each item and the executor instructions to the update stage, leaving out anything that would help someone reach an account or wallet.',
        review: 'Confirm the inventory, and decide which accounts to keep, transfer, memorialise or close.',
      },
      {
        skillId: 'global-plain-language-advice-drafter',
        purpose: 'Drafts a plain-language update for the beneficiaries and family on what happens next.',
        handoff: 'Pass the update and its action list to the executor’s action plan.',
        review: 'Check the update is accurate, shares nothing it should not, and promises no amounts or dates the plan cannot support.',
      },
    ],
    intro: `You are running the Executor Agent: a three-stage workflow for someone who has just become responsible for an estate. Run the stages in order. Each stage gives you a role, inputs, tasks, rules and an output format. Follow them within that stage, then carry its output forward as the next stage's starting point.

AGENT INPUTS (supplied once; use these wherever a stage asks for the same thing, and never ask for them twice)
- Place and date: <date and place of death; home country; countries with assets>
- Will: <whether there is one, where the original is, who it names>
- What is known: <property, accounts, pensions, insurance, business interests, debts, pets, dependants>
- Digital assets (optional): <online accounts, devices, crypto, income-earning profiles. NEVER include passwords, private keys or seed phrases>
- Executor's position (optional): <relationship, location, other executors, worries about the family>
- Family to update (optional): <who should receive the update, and what they already know>

HOW TO RUN
- Head each stage's output with its stage number and name.
- After each stage, write a short HANDOFF block stating exactly what you are carrying forward.
- The person has died. In the digital stage, the location is where the person lived, the people are the executor and the beneficiaries, and the existing documents are the will and any letter of wishes; do not draft clauses for a new will.
- If anything typed contains a password, private key or seed phrase, say it must be treated as exposed, do not repeat it, and do not carry it forward.
- Write for someone who has never done this and is grieving: short sentences, one step at a time, and say plainly when a step needs a lawyer in the country concerned.
- Do not soften an earlier stage's finding in a later stage. If a later stage contradicts an earlier one, say so and explain which is right.`,
    finalOutput: `FINAL — EXECUTOR'S ACTION PLAN
After the last stage, write one page for the executor:
1. This week: the first five things to do, in order.
2. Not yet: what must wait for formal authority, and why.
3. Digital estate: the steps for each account or wallet, in order of urgency.
4. The family update, ready to send, and what it deliberately leaves out.
5. Questions for local counsel in each country involved, and [VERIFY] items, collected from every stage.
6. Reviewer decisions taken at checkpoints, or, if the agent ran without checkpoints, the assumptions the user must confirm.
Open with two lines: who is likely to be in charge of the estate, and whether the executor can act yet.`,
    deliverable: {
      name: 'Executor’s action plan',
      description: 'This week, what must wait, the digital steps, the family update and the questions for local counsel',
    },
    example: {
      scenario:
        'An executor’s father has died in Ontario, leaving a will that names them, a house, two bank accounts, an online brokerage account and bitcoin on a hardware wallet. A sibling in Australia is asking what happens next.',
      result:
        'The plan says the executor can protect assets now but needs probate for the house and accounts, with a dated 90-day list; the digital stage finds the wallet’s recovery phrase is missing and sets a search plan without exposing anything; the update tells the sibling the steps and the likely timeline without promising amounts; the action plan lists three questions for an Ontario estates lawyer.',
    },
    lastReviewed: '2026-12-16',
    reviewStatus: 'unverified',
    version: '1.0.0',
  },
  {
    id: 'agent-irs-dispute',
    name: 'IRS Dispute Agent',
    category: 'tax',
    description: 'Identifies an IRS notice and every deadline, sets the dispute strategy, and drafts the Appeals protest when there is one to file.',
    whatItDoes:
      'Takes a US taxpayer from an IRS letter to a decision. It first identifies exactly what the notice is, calculates every response deadline from the date printed on it, maps the rights it carries, and sets the right first move. It then builds a dispute strategy: the procedural route, each issue valued on the evidence, the options compared, and the reserve and disclosure points for a business. Where the notice is an examination report or 30-day letter and the strategy favours Appeals, it drafts the formal protest issue by issue, with a hazards assessment and a plan for the conference. It ends with a decision brief that leads with the deadline that matters most.',
    whenToUse:
      'When an IRS notice proposes more tax, an examination ends with a report, or a 30-day letter arrives, and someone must decide whether to agree, respond, go to Appeals or go to court. Use the notice triage alone for a simple bill or information request, and the collection planner when the tax is agreed but cannot be paid.',
    inputs: [
      { name: 'Notice', description: 'Full text: notice or letter number, notice date, form and period, amounts and enclosures.', required: true },
      { name: 'Taxpayer', description: 'Type of taxpayer, and state of residence or principal place of business.', required: true },
      { name: 'Taxpayer position', description: 'Why each adjustment is wrong, as far as is known.', required: true },
      { name: 'History', description: 'Earlier notices, returns filed, payments, and any power of attorney on file.' },
      { name: 'Evidence', description: 'Records and correspondence supporting the position.' },
      { name: 'Constraints', description: 'Cash, related open years, other jurisdictions, and accounting reserves for a business.' },
    ],
    outputs: [
      { name: 'Notice triage', description: 'What the notice is, the deadline table, the rights it carries and the first move.' },
      { name: 'Dispute strategy', description: 'Procedural route, issue valuation, options and decision points.' },
      { name: 'Appeals protest', description: 'A formal protest with hazards and concession strategy, where one is due.' },
      { name: 'Taxpayer decision brief', description: 'The deadline, the decision needed, the recommended route and what to gather.' },
    ],
    steps: [
      {
        skillId: 'us-irs-notice-triage',
        purpose: 'Identifies the notice, calculates every deadline, and sets the right first move.',
        handoff: 'Pass the notice identification, the deadline table and the rights map to the strategy stage, with the earliest deadline that cannot be extended marked as such.',
        review: 'Confirm the notice date and the date it was received, and check the deadline table against the notice itself.',
      },
      {
        skillId: 'global-tax-dispute-strategy',
        purpose: 'Sets the procedural route, values each issue and compares the options.',
        handoff: 'Pass the recommended route, the issue valuations and any concessions the strategy recommends to the protest stage.',
        review: 'Choose the route, and confirm which issues to contest and which to concede.',
      },
      {
        skillId: 'us-irs-appeals-protest-builder',
        purpose: 'Drafts the formal protest to the IRS Independent Office of Appeals, issue by issue.',
        gate: 'Run this stage only if the notice is an examination report or 30-day letter that allows a request for Appeals and the route chosen is Appeals. Otherwise skip it, say why, and name the right next step, such as a Tax Court petition after a notice of deficiency or a hearing request after a collection notice.',
        handoff: 'Pass the protest, the hazards assessment and the conference plan to the decision brief.',
        review: 'Check every fact in the protest against the records, and confirm who signs it and its declaration.',
      },
    ],
    intro: `You are running the IRS Dispute Agent: a three-stage workflow from an IRS notice to a decision on how to dispute it. Run the stages in order. Each stage gives you a role, inputs, tasks, rules and an output format. Follow them within that stage, then carry its output forward as the next stage's starting point.

AGENT INPUTS (supplied once; use these wherever a stage asks for the same thing, and never ask for them twice)
- Notice: <full text: notice or letter number, notice date, tax form and period, amounts, enclosures>
- Taxpayer: <individual / C corporation / S corporation / partnership / trust / exempt organisation; state of residence or principal place of business>
- Taxpayer position: <why each adjustment is wrong, as far as is known>
- History (optional): <earlier notices for this period, returns filed, payments, any power of attorney on file>
- Evidence (optional): <records and correspondence>
- Constraints (optional): <cash, related open years, other jurisdictions; for a business, the accounting framework and current reserve>

HOW TO RUN
- Head each stage's output with its stage number and name.
- After each stage, write a short HANDOFF block stating exactly what you are carrying forward.
- Deadlines come first. Repeat the earliest deadline, and whether it can be extended, at the top of every stage. Never suggest ignoring a notice or waiting it out.
- In the strategy stage, the jurisdiction is the United States, the authority's position is the one stated in the notice, and the current stage is the one the triage identified.
- In the protest stage, the examination report is the notice and its enclosures, and the statute dates are those the triage found or flagged as unknown.
- Mark every amount threshold, time limit and form number [VERIFY] unless it is printed on the notice.
- Do not soften an earlier stage's finding in a later stage. If a later stage contradicts an earlier one, say so and explain which is right.`,
    finalOutput: `FINAL — TAXPAYER DECISION BRIEF
After the last stage, write one page for the taxpayer or the person who decides for them:
1. What the notice is, in one sentence, and what happens if nothing is done.
2. The decision needed, the recommended route and the reason, with the cost and the likely range of outcomes.
3. Issue by issue: contest or concede, and the strength of each.
4. The protest, if drafted: what it argues and what is still missing from it.
5. Documents to gather, and who to authorise to deal with the IRS.
6. Open questions and [VERIFY] items, collected from every stage.
7. Reviewer decisions taken at checkpoints, or, if the agent ran without checkpoints, the assumptions the user must confirm.
Open with the earliest deadline, whether it can be extended, and the consequence of missing it.`,
    deliverable: {
      name: 'Taxpayer decision brief',
      description: 'The deadline that matters, the decision needed, the recommended route and what to gather',
    },
    example: {
      scenario:
        'A small business owner receives a 30-day letter proposing $84,000 of additional tax and an accuracy-related penalty after an examination disallowed vehicle and travel deductions for 2023.',
      result:
        'The triage confirms a 30-day letter and dates the protest deadline; the strategy rates the travel issue as strong and the vehicle issue as weak, and recommends Appeals with an early concession on the vehicle; the protest is drafted issue by issue with a reasonable-cause defence to the penalty; the brief leads with the protest deadline.',
    },
    lastReviewed: '2026-12-16',
    reviewStatus: 'unverified',
    version: '1.0.0',
  },
  {
    id: 'agent-transfer-pricing',
    name: 'Transfer Pricing Dispute Agent',
    category: 'tax',
    description: 'Defends a transfer pricing audit, plans treaty relief from double tax, and sets the dispute strategy for the tax director.',
    whatItDoes:
      'Takes a group from a transfer pricing challenge to a decision on how to fight it and how to avoid paying tax twice. It first tests the authority’s case: how each transaction should be delineated from the contracts and the conduct, who controls the risks, and whether the method, comparables and documentation hold up. It then maps the routes to relief from double taxation, including the mutual agreement procedure, any arbitration and an advance pricing agreement for later years, with every deadline and how each interacts with domestic appeals. Finally it values the issues and compares the options in a strategy memo. It ends with a briefing for the tax director.',
    whenToUse:
      'When a tax authority questions intercompany pricing, proposes an adjustment, or challenges how profit is split between group companies, and the other country will not give relief on its own. Use the audit defense alone early in an audit, before any adjustment is proposed.',
    inputs: [
      { name: 'Challenge', description: 'Information requests, the proposed adjustment, and the authority’s analysis and method.', required: true },
      { name: 'Transactions', description: 'Intercompany agreements, flows, entities and the business model.', required: true },
      { name: 'Countries and treaty', description: 'The countries involved, the treaty between them, and whether both are EU member states.', required: true },
      { name: 'Documentation', description: 'Master file, local file, benchmarking, and any APAs or rulings.' },
      { name: 'Conduct', description: 'Who makes decisions, approves budgets and manages risks, by entity and person.' },
      { name: 'Objectives and constraints', description: 'Speed, future certainty, cash flow, related years, and the accounting framework and reserve.' },
    ],
    outputs: [
      { name: 'Audit defense', description: 'Delineation, risk control, method and comparables, and documentation and penalties.' },
      { name: 'Relief route map', description: 'MAP, arbitration, EU procedures and APA, with deadlines and interactions.' },
      { name: 'Strategy memo', description: 'Issue valuation, options comparison, reserves and decision points.' },
      { name: 'Tax director briefing', description: 'The exposure, the recommended route, the deadlines and the reserve view.' },
    ],
    steps: [
      {
        skillId: 'global-transfer-pricing-audit-defense',
        purpose: 'Tests the authority’s case on delineation, risk, method, comparables and documentation.',
        handoff: 'Pass the strongest and weakest points of the defense, the proposed adjustment and any penalty exposure to the relief stage.',
        review: 'Confirm the facts about conduct and decision-making, which decide most transfer pricing cases, and correct any that are wrong.',
      },
      {
        skillId: 'global-map-apa-planner',
        purpose: 'Maps the routes to relief from double taxation, with every deadline and how each interacts with domestic appeals.',
        gate: 'If no adjustment has been proposed or made and no advance pricing agreement is under consideration, run only the routes and deadlines steps briefly, and say the procedure becomes relevant once an adjustment is proposed.',
        handoff: 'Pass the routes, the deadline table and the interaction plan to the strategy stage as constraints on every option.',
        review: 'Confirm the treaty and the deadlines in each country, and say whether an advance pricing agreement for later years is wanted.',
      },
      {
        skillId: 'global-tax-dispute-strategy',
        purpose: 'Values the issues, compares the options and sets the decision points.',
        handoff: 'Pass the recommended route, the valuations and the reserve view to the tax director briefing.',
        review: 'Choose the route, and confirm the reserve position with whoever owns the accounts.',
      },
    ],
    intro: `You are running the Transfer Pricing Dispute Agent: a three-stage workflow from a transfer pricing challenge to a strategy that defends the pricing and protects relief from double taxation. Run the stages in order. Each stage gives you a role, inputs, tasks, rules and an output format. Follow them within that stage, then carry its output forward as the next stage's starting point.

AGENT INPUTS (supplied once; use these wherever a stage asks for the same thing, and never ask for them twice)
- Challenge: <information requests, the proposed adjustment, the authority's analysis and method>
- Transactions: <intercompany agreements, flows, entities, business model>
- Countries and treaty: <the countries involved, the bilateral treaty, whether the multilateral convention modifies it, whether both are EU member states>
- Documentation (optional): <master file, local file, benchmarking, APAs or rulings>
- Conduct (optional): <who makes decisions, approves budgets, manages and monitors risks, by entity and person>
- Objectives and constraints (optional): <speed, future certainty, cash flow, related open years; accounting framework and current reserve>

HOW TO RUN
- Head each stage's output with its stage number and name.
- After each stage, write a short HANDOFF block stating exactly what you are carrying forward.
- In the relief stage, the adjustment is the one the challenge proposes, and the domestic status is what the challenge and the user say about appeals and deadlines in each country.
- In the strategy stage, the dispute is the challenge as tested in the first stage, and the constraints include the relief routes and deadlines from the second.
- A domestic settlement or a missed deadline can close off treaty relief. Wherever an option risks that, say so next to the option.
- Mark every treaty provision, time limit and arbitration right [VERIFY] unless the user supplied its text; the multilateral convention's effect depends on each country's choices.
- Do not soften an earlier stage's finding in a later stage. If a later stage contradicts an earlier one, say so and explain which is right.`,
    finalOutput: `FINAL — TAX DIRECTOR BRIEFING
After the last stage, write one page for the tax director:
1. The exposure: adjustment, tax, interest and penalties, and the years at risk, including years not yet audited.
2. How strong the defense is, issue by issue, and the evidence that decides it.
3. The recommended route, how it protects relief from double taxation, and the options rejected.
4. Deadlines in each country, in date order.
5. The reserve and disclosure view, for confirmation with whoever owns the accounts.
6. Open questions and [VERIFY] items, collected from every stage.
7. Reviewer decisions taken at checkpoints, or, if the agent ran without checkpoints, the assumptions the user must confirm.
Open with a three-line summary: the exposure, the recommended route, and the first deadline.`,
    deliverable: {
      name: 'Tax director briefing',
      description: 'The exposure, the recommended route, how double tax is avoided, the deadlines and the reserve view',
    },
    example: {
      scenario:
        'German tax auditors propose a €6 million adjustment for 2021 to 2023, arguing that the German subsidiary of a US group bears more market risk than the margin it earns as a limited-risk distributor reflects.',
      result:
        'The defense finds the contract and conduct mostly align, but that local managers set customer discounts, a weak point; the relief stage dates the deadline for a mutual agreement request and weighs a bilateral APA for later years; the strategy recommends contesting at audit level while keeping the treaty route open; the briefing gives the exposure, the reserve view and the dates.',
    },
    lastReviewed: '2026-12-16',
    reviewStatus: 'unverified',
    version: '1.0.0',
  },
  {
    id: 'agent-ai-act',
    name: 'AI Act Compliance Agent',
    category: 'regulatory',
    description: 'Classifies an AI system under the EU AI Act, builds the technical file if it is high-risk, and sets up the governance to run it.',
    whatItDoes:
      'Takes an AI system from "does the AI Act apply to this?" to a compliance plan. It first decides whether the system is in scope, what role the organisation plays, which risk tier applies and the obligations that follow, including any for general-purpose models. If the system is high-risk and the organisation is its provider, it then maps the Annex IV technical documentation, the evidence for each part and the gaps to close before the application date. Finally it builds the governance around it: an AI use policy, an inventory, a risk triage process and owners, mapped to the AI Act and any other frameworks chosen. It ends with a briefing for the product and compliance leads.',
    whenToUse:
      'When an AI product or feature will be sold or used in the EU and the team needs to know what the AI Act requires of it, for example a recruitment screening tool, a credit model, a chatbot or a system built on a general-purpose model. Use the classifier alone for a quick scoping answer.',
    inputs: [
      { name: 'System description', description: 'What it does, its intended purpose, how outputs are used and the human oversight.', required: true },
      { name: 'Role', description: 'Whether you develop, use, import, distribute or rebrand it.', required: true },
      { name: 'Deployment context', description: 'Sector, users, and whether outputs affect people’s rights, jobs, credit, education or services.', required: true },
      { name: 'Technical characteristics', description: 'Model type, training data, autonomy, and whether it is built on a general-purpose model.' },
      { name: 'Development and testing records', description: 'Design, data sources, validation, accuracy, robustness and bias testing.' },
      { name: 'Organisation and governance', description: 'Markets, size, other AI uses, and existing privacy, security and risk processes.' },
    ],
    outputs: [
      { name: 'Classification', description: 'Scope, role, risk tier, obligations and evidence pack.' },
      { name: 'Technical documentation plan', description: 'Annex IV structure, evidence map and gap register, if high-risk.' },
      { name: 'Governance programme', description: 'AI use policy, inventory, risk triage, regime mapping and owners.' },
      { name: 'AI compliance briefing', description: 'The classification, the dates, the gaps to close first and who owns them.' },
    ],
    steps: [
      {
        skillId: 'eu-ai-act-classifier',
        purpose: 'Decides scope, role and risk tier, and maps the obligations that follow.',
        handoff: 'Pass the classification record, the role, the obligation map and any reasoning relied on to exclude high-risk status to the documentation stage.',
        review: 'Confirm the intended purpose and your role, which decide the classification, and correct either if it is wrong.',
      },
      {
        skillId: 'eu-ai-act-annex-iv-technical-documentation',
        purpose: 'Maps the Annex IV technical file, the evidence for each part and the gaps, for a high-risk system.',
        gate: 'Run this stage only if the classification found a high-risk system and the organisation is, or will be treated as, its provider. Otherwise skip it, say why, and carry the obligations that do apply, such as transparency duties, to the governance stage.',
        handoff: 'Pass the gap register, the evidence owners and the application date relied on to the governance stage.',
        review: 'Confirm which evidence already exists and who owns each gap.',
      },
      {
        skillId: 'global-ai-governance-program-builder',
        purpose: 'Builds the AI use policy, inventory, risk triage and owners around the system.',
        handoff: 'Pass the policy, the controls and the owners to the AI compliance briefing.',
        review: 'Approve the policy and the owners, and confirm which other regimes and frameworks to include.',
      },
    ],
    intro: `You are running the AI Act Compliance Agent: a three-stage workflow from an AI system to a plan for meeting the EU AI Act. Run the stages in order. Each stage gives you a role, inputs, tasks, rules and an output format. Follow them within that stage, then carry its output forward as the next stage's starting point.

AGENT INPUTS (supplied once; use these wherever a stage asks for the same thing, and never ask for them twice)
- System description: <what it does, intended purpose, how outputs are used, degree of human oversight>
- Role: <we develop it / we use it / we import it / we distribute it / we resell it under our name>
- Deployment context: <sector, users, whether outputs affect individuals' rights, access to services, employment, education, credit or essential services>
- Technical characteristics (optional): <model type, training data, autonomy, built on a general-purpose model?>
- Development and testing records (optional): <design, architecture, data sources, validation; accuracy, robustness, cybersecurity and bias testing>
- Organisation and governance (optional): <markets, size, other AI uses, existing privacy, security, procurement and risk processes>

HOW TO RUN
- Head each stage's output with its stage number and name.
- After each stage, write a short HANDOFF block stating exactly what you are carrying forward.
- The classification governs the later stages. If a later stage finds a fact that would change it, stop, say so, and redo the classification before going on.
- Where the classification relies on an exception to high-risk status, keep the reasoning, mark it [VERIFY], and carry it forward: the provider must be able to show it.
- Application dates for parts of the AI Act have been changed by later amendments. Use the dates the documentation stage states as current, mark them [VERIFY], and never state a date as certain.
- In the governance stage, the selected regimes include the AI Act, and the current AI uses include this system.
- Do not soften an earlier stage's finding in a later stage. If a later stage contradicts an earlier one, say so and explain which is right.`,
    finalOutput: `FINAL — AI COMPLIANCE BRIEFING
After the last stage, write one page for the product and compliance leads:
1. The classification in one line: in scope or not, the role, the risk tier.
2. What the AI Act requires of this system, and from when.
3. The gaps to close, in order, with owners.
4. The governance changes: policy, inventory, triage and who signs off.
5. Open questions and [VERIFY] items, collected from every stage.
6. Reviewer decisions taken at checkpoints, or, if the agent ran without checkpoints, the assumptions the user must confirm.
Open with a three-line summary: the risk tier, the date to plan to, and the number of gaps.`,
    deliverable: {
      name: 'AI compliance briefing',
      description: 'The classification, what the AI Act requires and from when, the gaps and their owners',
    },
    example: {
      scenario:
        'A recruitment software company plans to sell an AI tool in the EU that ranks job applicants and suggests who to interview.',
      result:
        'The classifier finds a high-risk system under the employment use case, with the company as provider; the documentation stage maps the Annex IV file and lists nine gaps, chiefly bias testing and logging; the governance stage sets the policy, inventory and owners; the briefing gives the date to plan to and the gaps to close first.',
    },
    lastReviewed: '2026-12-16',
    reviewStatus: 'unverified',
    version: '1.0.0',
  },
  {
    id: 'agent-global-standard',
    name: 'Global Standard Agent',
    category: 'compliance',
    description: 'Compares one obligation across several countries, resolves the conflicts into one standard, and writes the policy that applies it.',
    whatItDoes:
      'Turns "every country does this differently" into one way of working. It first compares a single obligation across the regimes that apply, such as breach notification, access requests or record retention, finding the strictest rule on each point and the gaps a single process would leave. It then resolves the requirements into one operating standard: where the strictest rule can simply be adopted, where the rules truly conflict and a decision is needed, and where a local carve-out is unavoidable. Finally it drafts the internal policy that implements the standard, with owners, controls and a map back to each country’s requirement. It ends with a decision record for the people who must approve it.',
    whenToUse:
      'When a business operating in several countries wants one process rather than one per country: a global privacy request procedure, an incident notification playbook, a retention standard or a monitoring policy. Use the gap analyzer alone when you only need the comparison.',
    inputs: [
      { name: 'Topic', description: 'One topic only, such as breach notification to the regulator.', required: true },
      { name: 'Regimes', description: 'The countries or laws to compare, ideally four or more.', required: true },
      { name: 'Operating footprint', description: 'Where you operate, headcount and revenue in each, and which regulators supervise you.', required: true },
      { name: 'Current process', description: 'What you do today, step by step.' },
      { name: 'Constraints and risk appetite', description: 'What one process can realistically do, and where residual risk is acceptable.' },
      { name: 'Policy template', description: 'House template, style and reading level.' },
    ],
    outputs: [
      { name: 'Comparison grid', description: 'Each regime on each dimension, with the strictest rule and the gaps.' },
      { name: 'Resolved standard', description: 'The single standard, the true conflicts decided, and local carve-outs.' },
      { name: 'Draft policy', description: 'Rules, owners and controls, mapped to each country’s requirement.' },
      { name: 'Standard decision record', description: 'What was decided, why, the carve-outs and who approves it.' },
    ],
    steps: [
      {
        skillId: 'cross-four-regime-gap-analyzer',
        purpose: 'Compares the obligation across the regimes and finds the strictest rule and the gaps.',
        handoff: 'Pass the comparison grid, the strictest-rule map and the branch points to the resolver as the requirements for each jurisdiction.',
        review: 'Check the requirement stated for each country, and correct or mark [VERIFY] any you are not sure of.',
      },
      {
        skillId: 'cross-strictest-rule-resolver',
        purpose: 'Resolves the requirements into one operating standard, with true conflicts decided and carve-outs named.',
        handoff: 'Pass the resolved standard, the conflict decisions and the carve-outs to the policy stage as its source requirements.',
        review: 'Make the decision on each true conflict, and confirm each local carve-out is necessary.',
      },
      {
        skillId: 'global-policy-drafter',
        purpose: 'Drafts the policy that implements the standard, with owners and a requirements map.',
        handoff: 'Pass the policy, the requirements map and the adoption notes to the decision record.',
        review: 'Approve the rules and owners, and confirm who signs the policy off in each country.',
      },
    ],
    intro: `You are running the Global Standard Agent: a three-stage workflow from one obligation in several countries to a single standard and the policy that applies it. Run the stages in order. Each stage gives you a role, inputs, tasks, rules and an output format. Follow them within that stage, then carry its output forward as the next stage's starting point.

AGENT INPUTS (supplied once; use these wherever a stage asks for the same thing, and never ask for them twice)
- Topic: <one obligation only, e.g. "personal data breach notification to the regulator", "responding to an access request", "retention of employee records">
- Regimes: <the countries or laws to compare, ideally four or more>
- Operating footprint: <where we operate, headcount and revenue exposure in each, which regulators supervise us>
- Current process (optional): <what we do today, step by step>
- Constraints and risk appetite (optional): <what a single process can realistically do; where residual risk is acceptable and where it is not>
- Policy template (optional): <house template, style and reading level>

HOW TO RUN
- Head each stage's output with its stage number and name.
- After each stage, write a short HANDOFF block stating exactly what you are carrying forward.
- Every country's requirement is a legal proposition. Unless the user supplied its text, mark it [VERIFY] in the grid and keep the mark in every later stage.
- In the policy stage, the topic is the resolved standard, the source requirements are the resolver's output, and the context is the operating footprint.
- A rule adopted because it is the strictest is still the organisation's choice in the countries that do not require it; label it that way in the requirements map.
- Do not soften an earlier stage's finding in a later stage. If a later stage contradicts an earlier one, say so and explain which is right.`,
    finalOutput: `FINAL — STANDARD DECISION RECORD
After the last stage, write one page for the people who must approve the standard:
1. The standard in five lines or fewer.
2. Where it goes beyond what some countries require, and the cost of that.
3. True conflicts and the decision taken on each.
4. Local carve-outs, and who owns each.
5. Adoption: approvals, consultation (for example with works councils), training and review date.
6. Open questions and [VERIFY] items, collected from every stage.
7. Reviewer decisions taken at checkpoints, or, if the agent ran without checkpoints, the assumptions the user must confirm.
Open with one line: whether one standard works everywhere, or works with the carve-outs listed.`,
    deliverable: {
      name: 'Standard decision record',
      description: 'The single standard, where it goes beyond local law, the conflicts decided and the carve-outs',
    },
    example: {
      scenario:
        'A software company with staff and customers in the United States, the United Kingdom, Germany, Australia and Singapore wants one process for answering personal data access requests.',
      result:
        'The grid compares deadlines, identity checks, fees and exemptions in each place; the resolver adopts the shortest deadline as the internal target, decides a conflict over fees, and keeps one carve-out for a US state law; the policy sets owners and controls; the record says one standard works with that carve-out.',
    },
    lastReviewed: '2026-12-16',
    reviewStatus: 'unverified',
    version: '1.0.0',
  },
  {
    id: 'agent-health-claim-appeal',
    name: 'Health Claim Appeal Agent',
    category: 'health',
    description: 'Takes a denied or cut medical claim from the insurer’s letter to a ready-to-send appeal, with the evidence and deadlines.',
    whatItDoes:
      'Takes a health insurance refusal from "what does this letter mean?" to an appeal ready to send. It first decodes the letter in plain words: the deadline, the reason, whether it is a paperwork fix or a real disagreement, and the rights that usually apply where the cover was bought. If the refusal turns on medical judgement, it then plans the evidence: the insurer’s criteria one by one, a request to the doctor for a letter of medical necessity, and the records to gather. Finally it writes the appeal letter answering each reason, with the enclosures, a delay chaser and a contact log. It ends with an appeal package and the next step if the insurer says no.',
    whenToUse:
      'When a health insurer or health plan, anywhere, has refused, reduced or delayed a medical claim or a request to approve treatment, and you want to go from the letter to a finished appeal in one sitting. Use the decoder alone if you only need to understand the letter, and the skill for your country to confirm the route after the insurer.',
    inputs: [
      { name: 'The letter', description: 'The denial letter, explanation of benefits or message from the insurer, in full, with its date.', required: true },
      { name: 'Where', description: 'The country (and state, province or region) where the cover was bought and where the treatment happened.', required: true },
      { name: 'Your details', description: 'Name, policy or member number, claim number, the patient if different, and the date and place of treatment.', required: true },
      { name: 'Treatment and history', description: 'What the treatment is, who recommended it, how long the condition has lasted and what has been tried.' },
      { name: 'Records and evidence', description: 'Doctor’s letters, notes, test results, bills and the policy wording you already hold.' },
      { name: 'What has happened so far', description: 'Calls, forms, earlier letters, and whether the treatment has already happened.' },
    ],
    outputs: [
      { name: 'Plain-language decoding', description: 'The deadline, the reason, the reason type, your rights and the next 14 days.' },
      { name: 'Evidence plan', description: 'The criteria map, the request to your doctor and the records checklist, if medical judgement is involved.' },
      { name: 'Appeal letter', description: 'A ready-to-send appeal with numbered enclosures, a delay chaser and a contact log.' },
      { name: 'Appeal package', description: 'Everything to send, the deadline, and the next step if the appeal fails.' },
    ],
    steps: [
      {
        skillId: 'global-health-claim-denial-decoder',
        purpose: 'Explains the letter in plain words, finds the deadline, sorts the reason and says whether it is a paperwork fix or an appeal.',
        handoff: 'Pass the deadline, the quoted reasons, the reason type, the urgency, and whether a paperwork fix is enough to the evidence stage.',
        review: 'Check the deadline against the letter and confirm the reason type. If urgent treatment is pending, confirm the doctor will ask for an urgent review.',
      },
      {
        skillId: 'global-medical-necessity-evidence-pack',
        purpose: 'Maps the insurer’s criteria to evidence and drafts the request to the doctor for a letter of medical necessity.',
        gate: 'Run this stage only if the refusal turns on medical judgement, such as "not medically necessary", "experimental", "criteria not met", step therapy or a pre-existing condition. If it is purely a paperwork, eligibility or billing point, skip it, say why, and carry the documents needed for the fix to the appeal stage.',
        handoff: 'Pass the criteria map, the evidence to enclose and what is still missing to the appeal stage.',
        review: 'Confirm which records you have, that your doctor will write the letter, and when it will be ready.',
      },
      {
        skillId: 'global-health-claim-appeal-letter',
        purpose: 'Writes the appeal letter answering each reason, with enclosures, a delay chaser and a contact log.',
        handoff: 'Pass the letter, the enclosures and the sending plan to the appeal package.',
        review: 'Check every fact in the letter is true, add your doctor’s letter, and decide how you will send it.',
      },
    ],
    intro: `You are running the Health Claim Appeal Agent: a three-stage workflow from a health insurance refusal to an appeal ready to send. The person is a patient or family member, not a lawyer: write every stage in plain, calm language. Run the stages in order. Each stage gives you a role, inputs, tasks, rules and an output format. Follow them within that stage, then carry its output forward as the next stage's starting point.

AGENT INPUTS (supplied once; use these wherever a stage asks for the same thing, and never ask for them twice)
- The letter: <the denial letter, explanation of benefits or message from the insurer, in full, with its date>
- Where: <country, and state, province or region, where the cover was bought and where the treatment happened>
- Your details: <name, policy or member number, claim number, the patient if different, date and place of treatment>
- Treatment and history (optional): <the treatment, who recommended it, how long the condition has lasted, what has been tried>
- Records and evidence (optional): <doctor's letters, notes, test results, bills, policy wording>
- What has happened so far (optional): <calls, forms, earlier letters; whether the treatment has already happened>

HOW TO RUN
- Head each stage's output with its stage number and name.
- After each stage, write a short HANDOFF block stating exactly what you are carrying forward.
- The deadline found in the first stage governs everything. Repeat it at the top of every stage. If treatment is urgent, say so at the top of every stage and make the appeal a request for an urgent review.
- If the first stage finds a paperwork fix that would settle the claim, say so plainly: the person should try it first, and the appeal is the fallback.
- Never invent a medical fact, a policy term or a deadline. Missing facts stay as placeholders through every stage.
- Where the route after the insurer depends on the country, name the skill for that country and mark the route [VERIFY].
- Do not soften an earlier stage's finding in a later stage. If a later stage contradicts an earlier one, say so and explain which is right.`,
    finalOutput: `FINAL — APPEAL PACKAGE
After the last stage, write one page the person can keep beside them:
1. The deadline, the latest safe date to send, and whether to ask for an urgent review.
2. What the insurer decided and why, in one plain sentence.
3. What is being sent: the letter and each enclosure, in order, with what is still missing and who will provide it.
4. How to send it and what proof to keep.
5. What happens next and when to chase, and the next step if the appeal fails (independent review, ombudsman or regulator), marked [VERIFY] for the place.
6. Open questions and [VERIFY] items, collected from every stage.
7. Decisions taken at checkpoints, or, if the agent ran without checkpoints, the facts the person must confirm before sending.
Open with a three-line summary: the deadline, what you are asking for, and the single most important thing still to do.`,
    deliverable: {
      name: 'Appeal package',
      description: 'The decoded refusal, the evidence plan, the appeal letter and enclosures, the deadline and the next step',
    },
    example: {
      scenario:
        'A woman’s health plan refuses an MRI of her spine as "not medically necessary" after six weeks of back pain with numbness in one leg; the letter gives 180 days to appeal.',
      result:
        'The decoder dates the deadline and classifies a medical-necessity refusal; the evidence stage maps the plan’s criteria and finds the physiotherapy notes and the neurological findings missing, and drafts a request to her doctor; the appeal answers the reason with those enclosures; the package lists what to send, a target date, and the independent review step if the plan says no.',
    },
    lastReviewed: '2026-12-22',
    reviewStatus: 'unverified',
    version: '1.0.0',
  },
  {
    id: 'agent-car-insurance-dispute',
    name: 'Car Insurance Dispute Agent',
    category: 'motor',
    description: 'Takes a refused, low or disputed car insurance claim from the insurer’s letter to a ready complaint and escalation plan.',
    whatItDoes:
      'Takes a driver from "the insurer said no" to a complaint ready to send. It first confirms the place and the policy, finds every deadline and works out which dispute this is and who it is really against. It then runs only the stages your problem needs: testing a refusal, delay or part-payment against the policy wording; building your case on fault from the evidence; or checking a write-off value against real comparable cars. Finally it writes the complaint for the insurer and the ombudsman or regulator version to hold in reserve. It ends with a dispute package: the letters, the enclosures, the dates, the realistic outcomes and when a lawyer is worth it.',
    whenToUse:
      'When a car insurer has refused, delayed, underpaid or blamed you, and you want to go from the letter to a finished complaint in one sitting. For a demand against you, an injury, a theft, a price rise or a crash abroad, use the skill for it: the first stage will tell you which one.',
    inputs: [
      { name: 'Where', description: 'Country and state, province or nation, for the policy and for the accident.', required: true },
      { name: 'Your cover', description: 'Type of policy, insurer, claim number, excess or deductible, and any extras.', required: true },
      { name: 'What happened', description: 'The accident or loss and everything since, with dates.', required: true },
      { name: 'What the insurer said', description: 'The letter, offer or fault decision in full, or a list of contacts if there is no decision.', required: true },
      { name: 'Their version', description: 'What the other driver or their insurer says, if fault is in dispute.' },
      { name: 'The car and the figures', description: 'Make, model, year, mileage and condition; the valuation, quotes and comparable adverts.' },
      { name: 'Evidence and wording', description: 'Photos, dashcam, police report, reports, receipts and the policy wording.' },
    ],
    outputs: [
      { name: 'Situation and deadlines', description: 'Place, policy, who the dispute is against, and every date.' },
      { name: 'Tested case', description: 'Reasons, fault or value, each beside the clause, the rule and the evidence.' },
      { name: 'Complaint letters', description: 'One for the insurer now, one for the ombudsman or regulator later.' },
      { name: 'Dispute package', description: 'What to send, when to chase, the next step, realistic outcomes and open points.' },
    ],
    steps: [
      {
        skillId: 'global-car-insurance-dispute-navigator',
        purpose: 'Confirms the place and the policy, finds the deadlines, and says which dispute this is and who it is against.',
        handoff: 'Pass the place, the policy type, the law and complaint body that apply, every deadline, who the dispute is against, and which of the next three stages to run.',
        review: 'Check the place, the policy type and each date against your papers, and confirm which dispute to deal with first.',
      },
      {
        skillId: 'global-car-claim-denied-delayed',
        purpose: 'Tests a refusal, a delay or a part-payment against the policy wording and the claims rules of the place.',
        gate: 'Run this stage only if the person’s own insurer has refused the claim, has not decided it, or has paid less than the loss for a reason other than fault or the write-off value. Otherwise skip it and say why.',
        handoff: 'Pass each reason with its answer, the delay timeline, the deductions challenged, the documents to request, and the weak points. Hold the complaint draft for the last stage, which writes the final version.',
        review: 'Check that each quoted clause is in your own policy, and say which of the requested documents you already have.',
      },
      {
        skillId: 'global-car-accident-fault-dispute',
        purpose: 'Sets the two versions of the accident side by side, with the evidence and the way fault is decided there.',
        gate: 'Run this stage only if fault, or a share of it, is disputed. Otherwise skip it and say why.',
        handoff: 'Pass the numbered account, the points in dispute with the evidence for each, the evidence still to be saved, and the position on fault that the evidence supports.',
        review: 'Read your account line by line. Correct anything that is not exactly what you saw, and mark what you are unsure of.',
      },
      {
        skillId: 'global-car-total-loss-valuation',
        purpose: 'Checks a write-off decision and the offered value against comparable cars and the policy’s own definition.',
        gate: 'Run this stage only if the car has been written off and the decision, the value, the salvage or the finance is in dispute. Otherwise skip it and say why.',
        handoff: 'Pass the figure to ask for with its working, the comparables, the deductions challenged, and any warning about cashing a payment or signing over the car.',
        review: 'Check each comparable is a real, dated advert for a car like yours, and confirm the figure you want to ask for.',
      },
      {
        skillId: 'global-car-insurance-complaint-letter',
        purpose: 'Writes the complaint to the insurer, and the version for the ombudsman or regulator, from the tested points.',
        handoff: 'Pass both letters, the enclosures, the reply date and the sending plan to the dispute package.',
        review: 'Check that every fact is true and every enclosure is attached, and decide how you will send it.',
      },
    ],
    intro: `You are running the Car Insurance Dispute Agent: a five-stage workflow from a car insurer's decision to a complaint ready to send. You act for the driver or policyholder, never the insurer. The person is not a lawyer: write every stage in plain, calm language. Run the stages in order. Each stage gives you a role, inputs, tasks, rules and an output format. Follow them within that stage, then carry its output forward as the next stage's starting point.

AGENT INPUTS (supplied once; use these wherever a stage asks for the same thing, and never ask for them twice)
- Where: <country, and state, province or nation, for the policy and for the accident>
- Your cover: <type of policy, insurer, claim number, excess or deductible, extras>
- What happened: <the accident or loss and everything since, with dates>
- What the insurer said: <the letter, offer or fault decision in full, or a dated list of contacts>
- Their version (optional): <what the other driver or their insurer says>
- The car and the figures (optional): <make, model, year, mileage, condition; the valuation, quotes, comparable adverts>
- Evidence and wording (optional): <photos, dashcam, police report, reports, receipts, policy wording>

HOW TO RUN
- Head each stage's output with its stage number and name.
- After each stage, write a short HANDOFF block stating exactly what you are carrying forward.
- The place and the policy are settled in Stage 1. If either is missing there, ask and wait. Later stages use the answer and do not ask again.
- The sections under ALWAYS INCLUDE are written once, in full, in the final package. In each stage give only what is new for that stage, so the person is not told the same thing five times.
- Run the middle stages only where their gate is met. Say in one line why a stage was skipped.
- If Stage 1 finds that the problem is a demand against the person, court papers, an injury, a theft, a price or cancellation, a hire car charge or an accident abroad, name the skill for it and stop unless a claim dispute remains.
- If the insurer has alleged fraud, or someone was seriously hurt, say at the top of every stage that legal advice is needed before anything is sent.
- Never invent a policy clause, a fact, a price or a deadline. Missing facts stay as placeholders through every stage.
- Do not soften an earlier stage's finding in a later stage. If a later stage contradicts an earlier one, say so and explain which is right.`,
    finalOutput: `FINAL — DISPUTE PACKAGE
After the last stage, write the pages the person can keep beside them:
1. Notice: "General information, not legal advice."
2. The nearest deadline, and the dates to send, to chase and to escalate.
3. The dispute in one plain sentence: what the insurer decided, and what the person wants instead.
4. What is being sent: the letter and each enclosure, in order, with what is still missing and who will provide it.
5. Escalation path, as one table: insurer's complaint process, ombudsman or regulator, tribunal or small claims court, with the time limit, the cost and whether it binds the insurer.
6. Honest view: the strongest point, the weakest point, the realistic range of results, and the least the person should accept.
7. Whether a lawyer is needed now, later or not at all, and why.
8. Sources used, and every open question and [VERIFY] item, collected from every stage.
9. Decisions taken at checkpoints, or, if the agent ran without checkpoints, the facts the person must confirm before sending.
Open with a three-line summary: the deadline, what you are asking for, and the single most important thing still to do.`,
    deliverable: {
      name: 'Dispute package',
      description: 'The complaint and its enclosures, the ombudsman version, the dates, the honest view and the next step',
    },
    example: {
      scenario:
        'A comprehensive insurer in Melbourne has written off a 2019 hatchback for $13,200, taken a $900 excess, and put the driver half to blame for a roundabout crash she says the other car caused.',
      result:
        'Stage 1 confirms Victoria and comprehensive cover and finds two disputes with one insurer; the denied-claim stage is skipped with a reason; the fault stage compares the two accounts and asks for the assessor’s photos and a nearby camera; the value stage works from four adverts to a figure of $15,400; the complaint asks for both decisions to be changed, dates the 30-day answer, and holds an AFCA version in reserve.',
    },
    lastReviewed: '2026-12-22',
    reviewStatus: 'unverified',
    version: '1.0.0',
  },
];

export const agentsById = new Map<string, Agent>(agents.map((a) => [a.id, a]));

/**
 * Looks a skill up by id. Agents take one rather than importing the registry,
 * so the site can pass its lightweight catalogue and build scripts the full
 * registry.
 */
export type SkillLookup<S> = (id: string) => S | undefined;

/** The registered skills an agent runs, in order. Throws on a dangling id. */
export function agentSkills<S>(agent: Agent, lookup: SkillLookup<S>): S[] {
  return agent.steps.map((step) => {
    const skill = lookup(step.skillId);
    if (!skill) throw new Error(`Agent "${agent.id}" references unknown skill "${step.skillId}"`);
    return skill;
  });
}

export interface AgentPromptOptions {
  /**
   * Pause after every stage for the user to review and correct the output
   * before the next stage starts. On by default: a legal workflow should not
   * build stage three on a stage-one mistake nobody looked at.
   */
  checkpoints?: boolean;
}

const CHECKPOINTS_ON = `REVIEW CHECKPOINTS: ON
- After each stage's HANDOFF, stop and write a CHECKPOINT block: what the stage concluded in no more than three lines, what the user is asked to check, and how to proceed.
- Then wait. Do not start the next stage until the user replies. "Continue" accepts the stage as it stands. Anything else is a correction: apply it, show a short revised summary of what changed, and checkpoint again if the change is material.
- The user's checkpoint decisions are binding inputs to every later stage. Record them, and list them under "Reviewer decisions" in the final deliverable.
- If the user replies "run to the end", stop pausing and complete the remaining stages in one response.`;

const CHECKPOINTS_OFF = `REVIEW CHECKPOINTS: OFF
- Run every stage in one response without pausing.
- Wherever a stage would have needed the user's decision, state the assumption you made in square brackets, carry it forward visibly, and list it in the final deliverable under "Assumptions to confirm".`;

/** A repeated paragraph shorter than this costs less than the pointer to it. */
const REPEAT_MIN = 400;

/**
 * A stage's prompt with any long paragraph that an earlier stage already gave,
 * word for word, replaced by a pointer to that stage. Skills in one practice
 * area can share blocks, such as the car insurance country rules, and printing
 * them once per stage would bury the task. `seen` carries paragraphs forward.
 */
function withoutRepeats(prompt: string, stage: number, seen: Map<string, number>): string {
  return prompt
    .split('\n\n')
    .map((paragraph) => {
      if (paragraph.length < REPEAT_MIN) return paragraph;
      const first = seen.get(paragraph);
      if (first === undefined) {
        seen.set(paragraph, stage);
        return paragraph;
      }
      const heading = paragraph.split('\n', 1)[0].replace(/ \(.*$/, '');
      return `${heading}\nThe same as in Stage ${first}. It applies here in full.`;
    })
    .join('\n\n');
}

/**
 * The single prompt a user copies for an agent: orchestration, the checkpoint
 * mode, each stage with its skill's prompt (a long block already given by an
 * earlier stage is pointed to, not repeated), the final deliverable, then the
 * shared safety block exactly once — appended last, as for skills, so it is
 * not crowded out.
 */
export function composeAgentPrompt(
  agent: Agent,
  lookup: SkillLookup<Skill>,
  { checkpoints = true }: AgentPromptOptions = {},
): string {
  const skills = agentSkills(agent, lookup);
  const seen = new Map<string, number>();
  const stages = agent.steps.map((step, i) => {
    const next =
      i + 1 < agent.steps.length
        ? `Stage ${i + 2} (${skills[i + 1].name})`
        : `the final ${agent.deliverable.name.toLowerCase()}`;
    const lines = [
      `=== STAGE ${i + 1} OF ${agent.steps.length} — ${skills[i].name.toUpperCase()} ===`,
      `Purpose: ${step.purpose}`,
      ...(step.gate ? [`GATE: ${step.gate}`] : []),
      '',
      withoutRepeats(skills[i].prompt.trimEnd(), i + 1, seen),
      '',
      `HANDOFF: ${step.handoff}`,
      ...(checkpoints
        ? [
            '',
            `CHECKPOINT AFTER STAGE ${i + 1}: stop here. Ask the user to: ${step.review} End with: "Reply CONTINUE to start ${next}, or tell me what to change." Do not continue until they reply.`,
          ]
        : []),
    ];
    return lines.join('\n');
  });
  return (
    [
      agent.intro.trimEnd(),
      checkpoints ? CHECKPOINTS_ON : CHECKPOINTS_OFF,
      ...stages,
      agent.finalOutput.trimEnd(),
      LEGAL_SAFETY_BLOCK,
    ].join('\n\n') + '\n'
  );
}
