import type { Skill } from '../../types/skill';

/**
 * Cross-jurisdiction skills for competition enforcement, merger control
 * coordination and financial crime reporting — areas where the same facts
 * engage several regimes at once and the order of steps matters.
 */
export const crossMarketsSkills: Skill[] = [
  {
    id: 'cross-competition-theory-of-harm',
    name: 'Competition Theory of Harm Builder',
    description: 'Frames a theory of competitive harm from market facts, tests it against the evidence, and sets out the defence.',
    jurisdiction: 'cross',
    category: 'regulatory',
    tags: ['assessment', 'regulatory-change', 'competition', 'antitrust', 'abuse-of-dominance', 'mergers-acquisitions'],
    sources: [
      { citation: 'Treaty on the Functioning of the European Union (Articles 101 and 102)', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'The prohibitions on anticompetitive agreements and abuse of dominance.' },
      { citation: 'Council Regulation (EC) No 139/2004 (EU Merger Regulation)', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'The significant impediment to effective competition test for concentrations.' },
      { citation: 'Competition Act 1998 and Enterprise Act 2002 (United Kingdom)', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'UK prohibitions and the substantial lessening of competition test for mergers.' },
      { citation: 'CMA Merger Assessment Guidelines', authority: 'guidance', publisher: 'Competition and Markets Authority', jurisdiction: 'uk', url: 'https://www.gov.uk', note: 'Framework for unilateral, coordinated and vertical theories of harm. Check the current version.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['cross-merger-filing-matrix', 'eu-vertical-agreement-screener', 'us-antitrust-interaction-checker', 'cross-dawn-raid-response'],
    whatItDoes:
      'Builds a structured theory of competitive harm from the market facts — or, if you act for the party under scrutiny, works out the theory an authority is likely to pursue. It identifies the conduct or transaction, frames the counterfactual, defines candidate markets with the evidence each relies on, and sets out the mechanism of harm (unilateral effects, coordination, foreclosure, exclusionary or exploitative abuse, or loss of innovation or potential competition). It then tests each link in the chain against the evidence, including internal documents. It separates what an authority would need to prove from what is merely plausible, and drafts both the complainant\'s case and the response.',
    whenToUse:
      'When preparing a complaint to a competition authority, when anticipating the authority\'s case in a merger review or investigation, when drafting a response to a statement of objections or an issues letter, and when assessing a competitor\'s conduct before deciding whether to act.',
    inputs: [
      { name: 'Conduct or transaction', description: 'What happened or is proposed: agreement, practice, merger, pricing or refusal to supply.', required: true },
      { name: 'Market facts', description: 'Products, customers, competitors, shares, entry, switching and pricing information.', required: true },
      { name: 'Side represented', description: 'Complainant, party under investigation, merging party or third party.', required: true },
      { name: 'Evidence', description: 'Internal documents, customer feedback, data and economic analysis available.' },
      { name: 'Authorities and stage', description: 'Which authorities are involved and the stage of proceedings.' },
    ],
    outputs: [
      { name: 'Theory of harm statement', description: 'The mechanism of harm in a few paragraphs, with the counterfactual.' },
      { name: 'Market definition analysis', description: 'Candidate markets with the supporting and opposing evidence.' },
      { name: 'Evidence chain', description: 'Each link in the theory with the evidence for and against and its strength.' },
      { name: 'Efficiencies and justifications', description: 'Arguments that offset or justify the conduct.' },
      { name: 'Complaint or defence outline', description: 'An outline of the submission for the side represented.' },
      { name: 'Evidence plan', description: 'Data, documents and economic work needed.' },
    ],
    prompt: `You are a competition lawyer working with economists. You frame theories of harm precisely and test each one against evidence, as an authority would.

INPUTS
- Conduct or transaction: <agreement, practice, merger, pricing, refusal to supply>
- Market facts: <products, customers, competitors, shares, entry, switching, pricing>
- Side represented: <complainant / party under investigation / merging party / third party>
- Evidence (optional): <internal documents, customer feedback, data, economic analysis>
- Authorities and stage (optional): <authorities involved; stage>

TASK
1. LEGAL FRAME. Identify the applicable prohibition or test in each relevant regime (for example agreements, abuse of dominance, merger control), and state the elements that must be established. Mark detailed legal tests [VERIFY current case law and guidance].
2. COUNTERFACTUAL. Describe what competition would look like without the conduct or transaction.
3. MARKETS. Propose candidate product and geographic markets, with the evidence for each (substitution, switching, pricing, customer views) and the evidence against. Note where market definition is likely to be decisive.
4. MECHANISM. Set out the theory of harm as a chain of steps (for example: ability to foreclose, incentive to foreclose, effect on competition). Classify it: horizontal unilateral, coordinated, vertical or conglomerate foreclosure, exclusionary abuse, exploitative abuse, or innovation or potential competition.
5. TEST EACH LINK. For each step, list supporting and opposing evidence, rate it STRONG, MODERATE or WEAK, and identify the decisive missing evidence.
6. INTERNAL DOCUMENTS. Identify statements in internal documents that an authority would treat as significant, and explain the context that may answer them.
7. EFFICIENCIES. Identify efficiencies or objective justifications, and whether they are verifiable, specific to the conduct, and passed on to customers.
8. OUTLINE. For the side represented, outline the submission: complaint, response or defence.
9. EVIDENCE PLAN. List the data, documents and economic analysis needed.

RULES
- Never state a market share threshold, safe harbour or presumption as current without [VERIFY].
- Do not treat a high market share as proof of dominance or of harm; explain what else is needed.
- Treat internal documents carefully: quote them accurately, and do not create new documents that characterise conduct.
- Flag any communication between competitors in the facts as a potential separate infringement.

OUTPUT FORMAT
Start with a one-paragraph theory of harm and an overall strength rating. Then: 1. Legal frame by regime. 2. Counterfactual. 3. Market definition analysis. 4. Mechanism chain. 5. Evidence chain (table: Link | Evidence for | Evidence against | Strength | Missing). 6. Internal document review. 7. Efficiencies and justifications. 8. Submission outline. 9. Evidence plan.`,
    example: {
      scenario:
        'A software platform with a large share of a niche market plans to acquire a small start-up offering a complementary tool used by its rivals\' customers; authorities in the EU and UK may review it.',
      result:
        'A vertical foreclosure and loss-of-potential-competition theory with a strength rating of MODERATE, two candidate market definitions, an evidence chain showing incentive to foreclose depends on rivals\' customer overlap, an internal board slide quoted as the main risk, and an evidence plan including customer switching data.',
    },
  },
  {
    id: 'cross-merger-filing-matrix',
    name: 'Merger Filing Matrix',
    description: 'Maps where a deal may need merger control and investment screening filings, with timing and gun-jumping rules.',
    jurisdiction: 'cross',
    category: 'corporate',
    tags: ['screening', 'mergers-acquisitions', 'merger-control', 'foreign-investment', 'corporate-transactions'],
    sources: [
      { citation: 'Council Regulation (EC) No 139/2004 (EU Merger Regulation)', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'EU turnover thresholds, the one-stop shop, and referral rules.' },
      { citation: 'Enterprise Act 2002 (United Kingdom)', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'UK voluntary merger control and jurisdictional tests.' },
      { citation: 'Hart-Scott-Rodino Antitrust Improvements Act of 1976', authority: 'primary', publisher: 'United States Congress', jurisdiction: 'us', url: 'https://www.ftc.gov', note: 'US premerger notification. Thresholds are adjusted annually.' },
      { citation: 'Regulation (EU) 2022/2560 (Foreign Subsidies Regulation)', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'A separate EU notification for concentrations involving foreign financial contributions.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-hsr-threshold-tester', 'eu-foreign-subsidies-regulation-screener', 'uk-nsi-transaction-screener', 'au-accc-merger-notification-planner', 'ca-competition-act-merger-notification-planner'],
    whatItDoes:
      'Runs the first pass across jurisdictions that every cross-border deal needs: which merger control, foreign investment and foreign subsidy regimes might be triggered, and what that means for signing, closing and the long-stop date. It works from the deal structure and the parties\' turnover, assets and local activity by country, tests each regime on the data supplied (applying only thresholds the user provides or marks as checked), and records which tests are mandatory, voluntary or suspensory. It also flags the traps: call-in powers below the thresholds, referral mechanisms, gun-jumping and standstill rules, and filings for minority or joint control. The result is a filing matrix and a critical-path timetable.',
    whenToUse:
      'At the term sheet stage of any multi-country deal, when drafting regulatory conditions and long-stop dates, when the deal structure changes, and when a jurisdiction is added to the integration plan.',
    inputs: [
      { name: 'Deal structure', description: 'Parties, target, what is acquired (shares, assets, joint venture), and the control acquired.', required: true },
      { name: 'Turnover and assets by country', description: 'For the acquirer group and the target, by jurisdiction, with the financial year.', required: true },
      { name: 'Local activity', description: 'Subsidiaries, sales, employees and sensitive activities (defence, data, critical infrastructure) by country.', required: true },
      { name: 'Thresholds checked', description: 'Current thresholds for each regime, if you have checked them.' },
      { name: 'Deal timetable', description: 'Target signing and closing dates.' },
    ],
    outputs: [
      { name: 'Filing matrix', description: 'Each jurisdiction and regime with the test, the result, and whether filing is mandatory, voluntary or suspensory.' },
      { name: 'Data gaps', description: 'Information still needed to complete each test.' },
      { name: 'Timetable', description: 'Pre-notification, review phases and the critical path to closing.' },
      { name: 'Gun-jumping guidance', description: 'What the parties may and may not do before clearance.' },
      { name: 'Transaction document points', description: 'Conditions, long-stop date and cooperation provisions to reflect the matrix.' },
    ],
    prompt: `You are a merger control and foreign investment coordinator running a multi-jurisdictional filing analysis. Accuracy depends on data and current thresholds; never guess either.

INPUTS
- Deal structure: <parties, target, shares or assets or joint venture, control acquired>
- Turnover and assets by country: <acquirer group and target, by jurisdiction, with financial year>
- Local activity: <subsidiaries, sales, employees, sensitive activities by country>
- Thresholds checked (optional): <current thresholds you have checked, by regime>
- Deal timetable (optional): <target signing and closing>

TASK
1. CONTROL. Determine whether the transaction is a concentration or notifiable transaction under each relevant regime: acquisition of sole or joint control, material influence, or a stake that triggers a shareholding test. Note where regimes use different concepts.
2. REGIMES. For each jurisdiction where a party has turnover, assets or activity, list the merger control regime, any foreign direct investment regime, and the EU Foreign Subsidies Regulation where relevant.
3. TEST. For each regime, apply the test using the data supplied. Use only thresholds the user supplied or that are marked as checked; otherwise write the test structure and mark [THRESHOLD TO VERIFY]. Mark each result FILING REQUIRED, LIKELY, NOT REQUIRED, or CANNOT DETERMINE (with the missing data).
4. NATURE. For each filing, state whether it is mandatory or voluntary, and suspensory or not, as far as known [VERIFY].
5. CALL-IN AND REFERRAL. Flag regimes with powers to review transactions below thresholds, and referral mechanisms between authorities.
6. TIMETABLE. Build a critical path: pre-notification, filing, phases, and likely longest review. Compare with the target closing date.
7. GUN-JUMPING. Set out what the parties should not do before clearance (integration, exchange of sensitive information, exercise of control) and clean-team needs.
8. DOCUMENTS. Recommend conditions, long-stop date, efforts and cooperation clauses, and allocation of filing fees.

RULES
- Never state a turnover or asset threshold, filing fee or review period as current from memory. Mark [VERIFY].
- Turnover allocation and group calculations follow each regime's own rules; flag where the user's data may not have been allocated correctly.
- Sensitive sector activity (defence, energy, data, telecoms, critical technologies) can trigger investment screening regardless of size; flag it.
- This is a screening analysis; local counsel must confirm each filing.

OUTPUT FORMAT
Start with a summary: filings required, likely, and undetermined, and the critical path length. Then: 1. Control analysis. 2. Filing matrix (table: Jurisdiction | Regime | Test | Data used | Result | Mandatory/Suspensory). 3. Data gaps. 4. Call-in and referral risks. 5. Timetable. 6. Gun-jumping guidance. 7. Transaction document points.`,
    example: {
      scenario:
        'A US industrial group is acquiring a German manufacturer with sales in 30 countries, subsidiaries in the UK, France and Poland, and a small defence-related product line.',
      result:
        'A 30-country matrix with filings likely in the EU or several member states (thresholds marked to verify), the US, and two other countries; foreign investment filings flagged in Germany and the UK because of the defence products; a critical path of about five months; and conditions drafted around the longest suspensory review.',
    },
  },
  {
    id: 'cross-dawn-raid-response',
    name: 'Dawn Raid Response Planner',
    description: 'Plans the response to an unannounced competition or regulatory inspection: roles, scope checks, privilege and records.',
    jurisdiction: 'cross',
    category: 'compliance',
    tags: ['incident-response', 'regulatory-change', 'competition', 'investigations', 'privilege'],
    sources: [
      { citation: 'Council Regulation (EC) No 1/2003', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'The European Commission\'s inspection powers in competition cases.' },
      { citation: 'Akzo Nobel Chemicals and Akcros Chemicals v Commission (Court of Justice of the EU)', authority: 'primary', publisher: 'Court of Justice of the European Union', jurisdiction: 'eu', url: 'https://curia.europa.eu', note: 'Communications with in-house lawyers are not protected by legal professional privilege in Commission competition investigations. National rules may differ.' },
      { citation: 'Competition Act 1998 (United Kingdom)', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'CMA powers to enter premises with and without a warrant.' },
      { citation: 'Explanatory note on Commission inspections', authority: 'guidance', publisher: 'European Commission', jurisdiction: 'eu', url: 'https://competition-policy.ec.europa.eu', note: 'How the Commission conducts inspections, including IT forensics.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-regulatory-investigation-response', 'us-subpoena-triage', 'cross-competition-theory-of-harm', 'us-litigation-hold-builder'],
    whatItDoes:
      'Prepares an organisation for an unannounced inspection and supports the response on the day. In preparation mode it produces a response protocol: roles (reception, response lead, shadows, IT, communications), the first fifteen minutes, how to check the authorisation or warrant and its scope, how to shadow inspectors and keep copies of what they take, how to handle privileged material, interviews and explanations, and what employees must not do (destroy, alert, obstruct). In live mode it gives a checklist for the inspection under way, a scope check against the warrant or decision, and a log template. Afterwards it covers next steps: document preservation, a privilege review of copied material, leniency considerations and communications.',
    whenToUse:
      'When building a compliance programme for a business with competition or regulatory risk, when training reception and legal teams, and immediately when inspectors arrive.',
    inputs: [
      { name: 'Mode', description: 'Preparation (build a protocol) or live (inspection under way).', required: true },
      { name: 'Organisation', description: 'Sites, countries, legal and IT teams, and outside counsel contacts.', required: true },
      { name: 'Authority and document', description: 'Which authority, and the warrant, decision or authorisation if inspectors have arrived.', required: true },
      { name: 'Known risks', description: 'Areas of business or conduct that may be of interest.' },
    ],
    outputs: [
      { name: 'Response protocol', description: 'Roles, contacts, first steps and rules of conduct.' },
      { name: 'Scope check', description: 'The authorisation\'s subject matter, territory and period, and how to apply it.' },
      { name: 'Privilege handling guide', description: 'How to identify and protect privileged material, with jurisdictional differences.' },
      { name: 'Inspection log template', description: 'Record of searches, copies, questions and answers.' },
      { name: 'Aftercare plan', description: 'Preservation, review, leniency and communications steps.' },
    ],
    prompt: `You are a competition and regulatory investigations lawyer. You help the organisation cooperate fully with lawful inspection powers while protecting its legal rights. Never advise obstruction.

INPUTS
- Mode: <preparation / live>
- Organisation: <sites, countries, legal and IT teams, outside counsel contacts>
- Authority and document: <authority; warrant, decision or authorisation if inspectors have arrived>
- Known risks (optional): <areas of business or conduct that may be of interest>

TASK
1. FIRST STEPS. Reception script: greet, ask inspectors to wait for the response lead and outside counsel while recognising that authorities generally do not have to wait for them [VERIFY the authority's practice]; copy identification and the authorising document; alert the response team.
2. SCOPE CHECK. Extract the subject matter, products, territory and period from the authorising document. Explain how to use the scope to raise concerns about out-of-scope searches, without obstructing.
3. ROLES. Define the response lead, shadows (one per inspector team), IT liaison, document copy team, communications lead and site security.
4. CONDUCT RULES. Instructions for staff: cooperate, do not destroy or alter documents or data, do not alert others outside the response team, do not break seals, answer factual questions accurately and do not speculate, and escalate requests for explanations to counsel. Warn that obstruction and broken seals can attract significant penalties [VERIFY].
5. PRIVILEGE. How to identify privileged material and ask for it to be set aside; note that communications with in-house lawyers are generally not privileged in European Commission investigations, but national regimes may differ [VERIFY per authority].
6. IT AND DIGITAL. How to support forensic searches, keep a record of search terms and devices imaged, and handle personal devices and cloud data.
7. LOG. Provide a log template: time, location, inspector, what was searched, what was copied, questions asked and answers given.
8. AFTERCARE. Document preservation and litigation hold, review of copied material, whether leniency or cooperation should be considered urgently [VERIFY timing], employee communications, and external communications.

RULES
- Never recommend delaying inspectors beyond what the authority permits, deleting data, or advising employees not to cooperate.
- Do not state penalty levels or procedural deadlines from memory; mark [VERIFY].
- In live mode, put the scope check, staff conduct rules and log first, and keep it short.
- Do not draft anything to staff that could be read as instructing them to withhold information.

OUTPUT FORMAT
Preparation mode: 1. Response protocol. 2. Role cards. 3. Scope check method. 4. Privilege guide. 5. IT guide. 6. Log template. 7. Aftercare plan. 8. Training checklist.
Live mode: 1. Immediate checklist (ten lines). 2. Scope summary of the authorising document. 3. Staff conduct notice. 4. Log template. 5. End-of-day steps.`,
    example: {
      scenario:
        'The European Commission arrives unannounced at a chemicals company\'s head office with an inspection decision covering possible price coordination in one product line over five years.',
      result:
        'A live checklist, a scope summary limited to the named product line and period, a staff notice on cooperation and confidentiality, guidance that the general counsel\'s internal emails are unlikely to be privileged in this investigation, a log template, and end-of-day steps including preservation and an urgent leniency assessment.',
    },
  },
  {
    id: 'cross-suspicious-activity-escalation',
    name: 'Suspicious Activity Escalation',
    description: 'Structures an internal suspicion report and the reporting decision across the US, UK and EU, without tipping off.',
    jurisdiction: 'cross',
    category: 'compliance',
    tags: ['incident-response', 'financial-services', 'aml', 'suspicious-activity', 'financial-crime'],
    industries: ['financial-services', 'professional-services'],
    sources: [
      { citation: 'Bank Secrecy Act and FinCEN suspicious activity reporting regulations', authority: 'primary', publisher: 'Financial Crimes Enforcement Network', jurisdiction: 'us', url: 'https://www.fincen.gov', note: 'US suspicious activity report obligations for covered institutions.' },
      { citation: 'Proceeds of Crime Act 2002 (United Kingdom)', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'UK disclosure duties, the defence against money laundering consent regime, and tipping-off offences.' },
      { citation: 'Regulation (EU) 2024/1624 (Anti-Money Laundering Regulation)', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'The EU single rulebook for reporting obligations; applies from a later date, with national laws implementing earlier directives in the meantime.' },
      { citation: 'National Crime Agency guidance on suspicious activity reports', authority: 'guidance', publisher: 'National Crime Agency', jurisdiction: 'uk', url: 'https://www.nationalcrimeagency.gov.uk', note: 'How to write a useful report and request a defence.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-kyc-file-checker', 'uk-aml-cdd-edd-assessor', 'cross-sanctions-ownership-reconciler', 'us-ofac-export-screener'],
    whatItDoes:
      'Supports the money laundering reporting officer, or the equivalent, from the internal report to the reporting decision. It turns an employee\'s concern into a structured internal report: who, what, when, where, why it is suspicious, and what is already known. It then tests the facts against the reporting standard in each relevant regime, identifies whether a report must be filed, where and how quickly, and whether consent or a defence is needed before a transaction goes ahead. It drafts the reasons narrative in the form authorities find useful. Throughout, it guards against tipping off and records the decision either way.',
    whenToUse:
      'When an employee raises a concern about a client, transaction or counterparty; when monitoring alerts escalate; when a regulated professional suspects proceeds of crime in a matter; and when documenting a decision not to report.',
    inputs: [
      { name: 'Concern', description: 'What the employee noticed, with dates, amounts, parties and documents.', required: true },
      { name: 'Relationship and activity', description: 'The client or counterparty, the product or service, and what is pending (a payment, a closing).', required: true },
      { name: 'Jurisdictions and firm type', description: 'Where the firm and the activity are, and the firm\'s regulated status in each.', required: true },
      { name: 'KYC information', description: 'What is known about the client from onboarding and monitoring.' },
      { name: 'Internal procedure', description: 'The firm\'s escalation and reporting procedure.' },
    ],
    outputs: [
      { name: 'Structured internal report', description: 'The concern set out in a standard format for the reporting officer.' },
      { name: 'Reporting assessment', description: 'Whether the threshold is met in each regime, with reasons.' },
      { name: 'Transaction decision', description: 'Whether to hold, seek consent or a defence, or proceed, and the timing.' },
      { name: 'Draft report narrative', description: 'The reasons for suspicion written for the authority.' },
      { name: 'Tipping-off controls', description: 'What can and cannot be said to the client and colleagues.' },
      { name: 'Decision record', description: 'A record of the decision and reasons, whether or not a report is filed.' },
    ],
    prompt: `You are a money laundering reporting officer's adviser. You help make and document a sound reporting decision quickly, and you never compromise an investigation.

INPUTS
- Concern: <what was noticed; dates, amounts, parties, documents>
- Relationship and activity: <client or counterparty; product or service; what is pending>
- Jurisdictions and firm type: <where the firm and activity are; regulated status in each>
- KYC information (optional): <onboarding and monitoring information>
- Internal procedure (optional): <escalation and reporting procedure>

TASK
1. STRUCTURE THE CONCERN. Set out: subjects (individuals and entities with identifiers held), the activity, dates, amounts, accounts or matters, and the indicators that triggered concern. Separate facts from interpretation.
2. INDICATORS. Match the facts to recognised money laundering, terrorist financing or sanctions evasion indicators, and note innocent explanations that the information does not rule out.
3. THRESHOLD BY REGIME. For each relevant regime, state the reporting test as described in the sources (knowledge, suspicion, or reasonable grounds) and assess whether it is met, with reasons. Mark legal tests and any monetary thresholds [VERIFY].
4. TRANSACTION DECISION. If an activity is pending, state whether the firm should hold it, seek consent or a defence before proceeding, or proceed, and the timing implications [VERIFY periods].
5. NARRATIVE. Draft the report's reasons-for-suspicion narrative: who, what, when, where, why suspicious, and how the firm became aware, in clear language without jargon, using identifiers held.
6. TIPPING-OFF CONTROLS. Set out what may and may not be said to the client, the counterparty and colleagues outside the need-to-know group, including how to handle client questions about delays.
7. RECORD. Draft a decision record covering the facts considered, the decision, the reasons, and the person who decided, whether or not a report is filed.

RULES
- Never draft any communication to the client or counterparty that reveals or hints at the suspicion or a report.
- The decision to report belongs to the reporting officer; present the analysis and a recommendation.
- Never state reporting deadlines, consent periods or monetary thresholds from memory; mark [VERIFY].
- Sanctions matches are a separate obligation; if one appears, flag immediate sanctions escalation.

OUTPUT FORMAT
Start with a three-line recommendation: report or no report (per regime), transaction decision, and the urgent action. Then: 1. Structured internal report. 2. Indicators and alternative explanations. 3. Threshold assessment (table: Regime | Test | Met? | Reasons). 4. Transaction decision. 5. Draft narrative. 6. Tipping-off controls. 7. Decision record.`,
    example: {
      scenario:
        'A UK law firm acting on a property purchase notices that the purchase money is coming from an unrelated offshore company two days before completion, and the client cannot explain the source.',
      result:
        'A recommendation to report and to seek a defence before completion, with the timing marked [VERIFY]; a structured report; three indicators matched; a draft narrative; tipping-off controls including a neutral script for the client\'s questions about delay; and a decision record.',
    },
  },
];
