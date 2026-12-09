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

/**
 * The single prompt a user copies for an agent: orchestration, the checkpoint
 * mode, each stage with its skill's prompt unchanged, the final deliverable,
 * then the shared safety block exactly once — appended last, as for skills, so
 * it is not crowded out.
 */
export function composeAgentPrompt(
  agent: Agent,
  lookup: SkillLookup<Skill>,
  { checkpoints = true }: AgentPromptOptions = {},
): string {
  const skills = agentSkills(agent, lookup);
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
      skills[i].prompt.trimEnd(),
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
