/**
 * Scores the hero finder against real situations — `npm run eval:finder`.
 *
 * Each case is a situation phrased the way a person types it, and the skills
 * that would be a right answer. A case passes when one of them is in the top
 * three results the finder shows. Agent cases pass when the finder recommends
 * that agent. The run fails below MIN_PASS, so a change to search, synonyms or
 * intents cannot quietly make the finder worse.
 *
 * Every case that names a place is also held to it: while any skill that
 * applies there matches (the place's own, global or cross-border), the top
 * three must not include another country's skill.
 *
 * The Situation Brief may lead the results only for situations no skill is
 * built for: never for a case here, always for the OFF_CATALOGUE ones.
 *
 *   node scripts/eval-finder.mjs --verbose   prints every case's top three
 */
import { createServer } from 'vite';

const MIN_PASS = 0.9;
const TOP = 3;
const verbose = process.argv.includes('--verbose');

/** [situation, acceptable skill ids, expected agent id; null means no agent; omitted is not checked] */
const CASES = [
  ['A supplier sent us a statutory demand', ['uk-statutory-demand-winding-up-response']],
  ['Data breach affecting customers in the EU and UK', ['cross-breach-notification-orchestrator', 'eu-gdpr-breach-notification', 'uk-gdpr-breach-assessor'], 'agent-breach-response'],
  ['An employee wants to work from Spain', ['cross-remote-work-abroad-assessor']],
  ['Our contractor might really be an employee in California', ['us-worker-classification']],
  ['We need to lay off staff in Ireland and France', ['eu-collective-redundancy-ewc-planner']],
  ['Dispute a tax reassessment in Canada', ['ca-cra-notice-of-objection-planner']],
  ['we got sued', ['us-complaint-answer-builder', 'global-early-case-assessment', 'us-litigation-hold-builder'], 'agent-dispute-strategy'],
  ['my employee was fired while pregnant in New York', ['us-eeoc-charge-response-builder', 'us-ada-fmla-interactive-process', 'us-separation-agreement-reviewer']],
  ['customer asked for all the data we hold on them', ['global-data-rights-request-handler', 'us-privacy-request-router', 'uk-sar-exemption-triage']],
  ['reviewing an NDA from a vendor', ['us-nda-reviewer', 'global-contract-triage', 'global-smart-redline'], 'agent-contract-review'],
  ['we are launching an AI chatbot in Europe', ['eu-ai-act-classifier'], 'agent-ai-act'],
  ['raising a seed round on a SAFE', ['us-safe-convertible-note-reviewer', 'us-private-offering-exemption']],
  ['landlord wants to end our office lease early', ['uk-lease-break-notice-checker', 'us-commercial-lease-reviewer', 'uk-business-lease-reviewer', 'au-retail-lease-reviewer']],
  ['someone is using our trademark', ['global-demand-letter-drafter', 'us-trademark-clearance-triage']],
  ['ransomware attack', ['cross-breach-notification-orchestrator', 'au-ransomware-payment-notification-triage', 'eu-nis2-incident-reporting', 'us-sec-cyber-8k-materiality-triage'], 'agent-breach-response'],
  ['we got a cease and desist letter', ['us-demand-letter-responder']],
  ['we are buying a company', ['global-due-diligence-review', 'global-spa-warranty-disclosure-reviewer'], 'agent-acquisition-review'],
  ['the IRS sent us a letter', ['us-irs-notice-triage'], 'agent-irs-dispute'],
  ['we received a subpoena', ['us-subpoena-triage']],
  ["customer won't pay our invoice", ['global-demand-letter-drafter', 'us-collection-alternatives-planner', 'global-early-case-assessment'], 'agent-dispute-strategy'],
  ['check our privacy policy', ['global-privacy-notice-reviewer']],
  ['employee complained about harassment by their manager', ['global-workplace-investigation-planner', 'uk-worker-protection-harassment-audit', 'ca-workplace-harassment-program-checker'], 'agent-workplace-investigation'],
  ['file a motion to dismiss', ['us-complaint-answer-builder', 'global-submission-stress-test'], null],
  ['opposing a motion to compel discovery', ['us-discovery-response-builder'], null],
  ['motion for summary judgment', ['us-summary-judgment-builder', 'global-submission-stress-test', 'us-local-rules-formatter', 'us-complaint-answer-builder'], null],
  ['dismiss an employee for misconduct', ['uk-acas-disciplinary-checker', 'au-unfair-dismissal-assessor', 'uk-employment-tribunal-risk', 'ca-termination-entitlements'], null],
  ['hiring in Germany and France', ['global-employment-contract-reviewer', 'eu-pay-transparency-gap-analysis']],
  ['hiring staff in Canada', ['global-employment-contract-reviewer', 'ca-termination-clause-enforceability-reviewer']],
  ['recruiting a developer in Singapore', ['sg-workplace-fairness-reviewer', 'global-employment-contract-reviewer']],
  ['my employee says she was harassed', ['global-workplace-investigation-planner', 'uk-worker-protection-harassment-audit', 'ca-workplace-harassment-program-checker', 'au-positive-duty-sexual-harassment-assessment']],
  ['a whistleblower reported fraud', ['eu-whistleblower-intake-triage', 'uk-failure-to-prevent-fraud', 'global-workplace-investigation-planner']],
  ['regulators raided our office', ['cross-dawn-raid-response']],
  ['is our distributor owned by a sanctioned person', ['cross-sanctions-ownership-reconciler', 'us-ofac-export-screener']],
  ['we want to use open source code in our product', ['global-open-source-licence-auditor']],
  ['email marketing to customers in Canada', ['ca-casl-compliance-checker']],
  ['board minutes approving a loan', ['global-board-minutes-drafter']],
  ['check the citations in my brief', ['global-citation-verifier']],
  ['our product injured a customer', ['us-cpsc-product-reporting-triage', 'eu-product-liability-directive-readiness', 'eu-gpsr-product-safety-checker']],
  ['deposition next week', ['us-deposition-outline-builder']],
  ['we received a settlement offer', ['global-settlement-position-analyser', 'global-settlement-agreement-reviewer']],
  ['hiring someone in Singapore', ['sg-work-pass-planner', 'sg-employment-act-compliance-checker']],
  ['a new regulation affects our business', ['global-horizon-scanner', 'global-regulation-obligation-mapper'], 'agent-regulatory-change'],
  ['research whether a penalty clause is enforceable', ['global-legal-research', 'global-legal-memo-builder'], 'agent-research-memo'],
  // Held out while the intents were written, and traps an intent must not fall into.
  ['supplier is in breach of contract', ['global-early-case-assessment', 'global-demand-letter-drafter', 'global-termination-notice-planner'], 'agent-dispute-strategy'],
  ['our former employee is suing us in Texas', ['us-complaint-answer-builder', 'us-litigation-hold-builder', 'global-early-case-assessment'], 'agent-dispute-strategy'],
  ['we were hacked last night and customer emails leaked', ['cross-breach-notification-orchestrator', 'uk-gdpr-breach-assessor', 'us-state-breach-notification-matrix'], 'agent-breach-response'],
  ['a fire at our factory delayed deliveries', ['global-force-majeure-hardship-assessor'], null],
  ['how do I disable cookies on our site', ['eu-cookie-consent-auditor', 'uk-pecr-cookies-marketing-checker'], null],
  // Estates. "will" is a verb in most of what people type, so the traps matter as much as the hits.
  ['I need to make a will in Texas', ['us-will-drafter', 'global-estate-planning-intake']],
  ['my client wants to update her will after a divorce', ['us-will-drafter', 'uk-will-validity-checker', 'us-estate-plan-reviewer', 'global-estate-planning-intake']],
  ['set up a living trust to avoid probate', ['us-revocable-living-trust-drafter']],
  ['my father died and I am the executor', ['global-executor-checklist', 'us-probate-administration-planner'], 'agent-executor'],
  ['challenge a will because of undue influence in Florida', ['us-will-trust-contest-assessor'], null],
  ['I was left out of my partner\'s will in England', ['uk-inheritance-act-claim-assessor'], null],
  ['inheritance tax on a farm in the UK', ['uk-inheritance-tax-planner']],
  ['how much estate tax will we pay on $20 million', ['us-estate-gift-tax-exposure']],
  ['power of attorney for my mother', ['us-durable-power-of-attorney-drafter', 'global-capacity-undue-influence-file']],
  ['special needs trust for a disabled child', ['us-special-needs-trust-planner']],
  ['I own property in several countries and need an estate plan', ['cross-succession-planner']],
  ['British client living in France wants a will', ['eu-succession-regulation-planner', 'cross-succession-planner', 'uk-will-validity-checker']],
  ['who should be the beneficiary of my IRA', ['us-retirement-beneficiary-planner']],
  ['pass the family business to my daughter', ['global-family-business-succession-planner'], null],
  ['estate planning in Australia with superannuation', ['au-estate-plan-testamentary-trust']],
  ['write a will in Singapore', ['sg-estate-succession-planner', 'global-estate-planning-intake']],
  ['estate plan for a client in Ontario', ['ca-estate-probate-trust-planner', 'global-estate-planning-intake']],
  ['what happens to my crypto when I die', ['global-digital-assets-estate-planner']],
  ['the supplier will sign the contract once we review the contract', ['global-contract-triage', 'global-smart-redline', 'global-contract-key-terms-summary'], 'agent-contract-review'],
  ['we will need to check the contract with our vendor', ['global-contract-triage', 'global-smart-redline', 'us-nda-reviewer'], 'agent-contract-review'],
  ['a disabled employee asked for adjustments', ['us-ada-fmla-interactive-process', 'uk-employment-tribunal-risk']],
  // Corporate, disputes, regulatory and property skills added after the estates pack.
  ['should we form an LLC or a C corp in Delaware', ['us-entity-formation-selector']],
  ['we got a Series A term sheet from a VC', ['us-priced-equity-round-reviewer']],
  ['drafting heads of terms to buy a competitor', ['global-loi-heads-of-terms-drafter']],
  ['review our joint venture agreement with a Japanese partner', ['global-joint-venture-agreement-reviewer']],
  ['set up a stock option plan for UK and US employees', ['global-equity-incentive-plan-reviewer']],
  ['licensing our patents to a manufacturer', ['global-ip-technology-licence-reviewer']],
  ['a departing engineer downloaded our source code', ['us-trade-secret-protection-audit', 'us-preliminary-injunction-planner']],
  ['someone filed a trademark application for our brand name and it was just published', ['us-trademark-opposition-planner']],
  ['our biggest customer filed for chapter 11', ['us-bankruptcy-creditor-response-planner'], null],
  ['we need a TRO to stop a former employee', ['us-preliminary-injunction-planner', 'us-trade-secret-protection-audit'], null],
  ['we were hit with a class action in California', ['us-class-action-defense-planner'], null],
  ['should we appeal the jury verdict', ['us-appeal-preservation-planner'], null],
  ['challenge the plaintiff\'s damages expert under Daubert', ['us-expert-daubert-challenge'], null],
  ['our CFO received a Wells notice from the SEC', ['us-sec-wells-response-planner'], null],
  ['prepare our mediation statement', ['global-mediation-statement-builder'], null],
  ['start an ICC arbitration against a supplier', ['global-arbitration-commencement-planner'], null],
  ['how do we serve a lawsuit on a company in China', ['cross-service-of-process-planner'], null],
  ['is in-house counsel advice privileged in Germany', ['cross-privilege-assessor'], null],
  ['run a conflict check on a new client', ['global-conflict-check'], null],
  ['client wants a prenup before the wedding', ['us-prenuptial-agreement-reviewer']],
  ['can I evict my tenant in England', ['uk-residential-possession-notice-checker'], null],
  ['lasting power of attorney for my father in England', ['uk-lasting-power-of-attorney-builder']],
  ['review a JCT construction contract', ['global-construction-contract-reviewer']],
  ['do we need to collect sales tax in other states', ['us-sales-tax-nexus-tester'], null],
  ['OSHA inspector showed up at our plant', ['us-osha-inspection-citation-response'], null],
  ['does our health app need FDA clearance', ['us-fda-device-pathway-planner'], null],
  ['fingerprint time clocks for employees in Illinois', ['us-bipa-biometric-privacy-screener'], null],
  ['our cookie banner for Europe', ['eu-cookie-consent-auditor']],
  ['how long should we keep employee records', ['global-records-retention-schedule-builder'], null],
  ['can this deed be signed with DocuSign', ['cross-electronic-signature-checker'], null],
  // Tax, regulatory and research situations, and the agents added with them.
  ['the IRS is threatening to levy our bank account', ['us-collection-alternatives-planner']],
  ['I owe the IRS $40,000 and cannot pay', ['us-collection-alternatives-planner']],
  ['IRS says I am personally liable for the company\'s unpaid payroll taxes', ['us-trust-fund-recovery-penalty']],
  ['can we get the late filing penalty removed', ['us-penalty-abatement-request', 'uk-hmrc-penalty-challenge'], null],
  ['HMRC charged us a penalty for an inaccurate return', ['uk-hmrc-penalty-challenge']],
  ['I never declared rental income to HMRC', ['uk-hmrc-disclosure-route-selector']],
  ['I have a foreign bank account I never reported to the IRS', ['us-international-information-penalties']],
  ['the tax authority wants to adjust our intercompany pricing', ['global-transfer-pricing-audit-defense'], 'agent-transfer-pricing'],
  ['our sales staff in Germany might create a permanent establishment', ['global-permanent-establishment-risk']],
  ['the same income is being taxed in two countries', ['global-map-apa-planner', 'global-treaty-residence-tiebreaker']],
  ['am I resident for tax in the UK or Spain', ['global-treaty-residence-tiebreaker']],
  ['New York is auditing my residency after I moved to Florida', ['us-state-residency-audit-defense']],
  ['the IRS opened a BBA partnership audit', ['us-bba-partnership-audit-navigator']],
  ['we overpaid tax and want a refund from the IRS', ['us-refund-claim-builder']],
  ['we received a notice of deficiency', ['us-tax-court-petition-planner', 'us-irs-notice-triage'], 'agent-irs-dispute'],
  ['HMRC opened an enquiry into our tax return', ['uk-hmrc-enquiry-response'], null],
  ['the ATO issued an amended assessment and we want to object', ['au-ato-objection-review-planner']],
  ['we are in a tax dispute with the authorities in Canada', ['ca-cra-notice-of-objection-planner']],
  ['tax audit strategy for our company', ['global-tax-dispute-strategy']],
  ['is our recruiting AI tool high-risk under the AI Act', ['eu-ai-act-classifier'], 'agent-ai-act'],
  ['are we in scope of NIS2', ['eu-nis2-scope-tester'], null],
  ['our cloud provider contract under DORA', ['eu-dora-third-party-reviewer']],
  ['critical infrastructure obligations for our port in Australia', ['au-soci-obligations-mapper']],
  ['we may need to recall a product in the US', ['us-cpsc-product-reporting-triage']],
  ['selling toys online in the EU', ['eu-gpsr-product-safety-checker']],
  ['do we need a licence to run a crypto exchange in Europe', ['eu-mica-casp-authorisation-triage']],
  ['payments app needs a licence in Singapore', ['sg-payment-services-licensing-triage']],
  ['our Instagram ad for an investment app in the UK', ['uk-financial-promotions-checker']],
  ['Consumer Duty review of our savings product', ['uk-fca-consumer-duty-outcome-assessment']],
  ['we got a civil investigative demand from the FTC', ['us-regulatory-investigation-response'], null],
  ['a customer filed a CFPB complaint', ['us-cfpb-complaint-response-drafter']],
  ['we received a DMCA takedown notice', ['us-dmca-takedown-triage']],
  ['notice and action under the Digital Services Act', ['eu-dsa-notice-action-triage']],
  ['Online Safety Act risk assessment for our forum', ['uk-online-safety-risk-assessment']],
  ['demand letter saying our website violates the ADA', ['us-ada-website-accessibility-triage']],
  ['is our licensing deal really a franchise', ['us-franchise-disclosure-registration-checker']],
  ['paying doctors for patient referrals', ['us-health-kickback-stark-screener']],
  ['bidding for an NHS contract', ['uk-procurement-act-bid-checker']],
  ['does buying a Canadian company need an Investment Canada filing', ['ca-investment-canada-act-planner']],
  ['respond to the regulator\'s consultation paper', ['global-consultation-response-drafter']],
  ['a competitor accused us of abuse of dominance', ['cross-competition-theory-of-harm']],
  ['competition authority dawn raid at our office', ['cross-dawn-raid-response'], null],
  ['did the AI make up the cases in this brief', ['global-citation-verifier']],
  ['brief this Supreme Court judgment', ['global-case-brief-builder']],
  ['give me a summary of this regulation', ['global-legal-document-summary']],
  ['one breach notification process across all the countries we operate in', ['cross-four-regime-gap-analyzer', 'cross-strictest-rule-resolver'], 'agent-global-standard'],
  ['50-state survey of non-compete laws', ['us-fifty-state-survey'], null],
  ['compare the whistleblowing rules across EU member states', ['eu-member-state-delta', 'cross-four-regime-gap-analyzer']],
  ['can we use the name Lumio for our new app', ['us-trademark-clearance-triage']],
  ['freedom to operate before we launch our device', ['global-freedom-to-operate-triage']],
  ['quiz me on contract law for my bar exam', ['global-socratic-learning-coach']],
  ['what does the partner mean by this one-line email', ['global-instruction-decoder']],
  ['explain this advice in plain English for our CEO', ['global-plain-language-advice-drafter']],
  // Traps for the new situations.
  ['Delaware franchise tax is due', ['us-entity-formation-selector', 'us-franchise-disclosure-registration-checker', 'us-irs-notice-triage', 'us-sales-tax-nexus-tester'], null],
  ['explain our case to the mediator', ['global-mediation-statement-builder'], null],
  // Traps: everyday words the new intents must not grab.
  ['the expert in our team will review the contract', ['global-contract-triage', 'global-smart-redline', 'global-contract-key-terms-summary'], 'agent-contract-review'],
  // Health insurance: patients and families, in their own words.
  ['my health insurance denied my claim', ['global-health-claim-denial-decoder', 'global-health-claim-appeal-letter', 'us-health-insurance-appeal-planner'], 'agent-health-claim-appeal'],
  ['insurer refused to pay for my surgery saying not medically necessary', ['global-health-claim-denial-decoder', 'global-medical-necessity-evidence-pack', 'global-health-claim-appeal-letter'], 'agent-health-claim-appeal'],
  ['my health plan in Texas denied my MRI', ['us-health-insurance-appeal-planner', 'us-prior-authorization-denial'], 'agent-health-claim-appeal'],
  ['Medicare denied my claim for a wheelchair', ['us-medicare-appeal-planner'], 'agent-health-claim-appeal'],
  ['the hospital says mum is ready for discharge and Medicare will stop paying', ['us-medicare-appeal-planner'], 'agent-health-claim-appeal'],
  ['Medicaid cut my home care hours', ['us-medicaid-fair-hearing'], 'agent-health-claim-appeal'],
  ['surprise bill from an out-of-network anesthesiologist', ['us-surprise-medical-bill-checker'], 'agent-health-claim-appeal'],
  ["I can't afford my hospital bill", ['us-medical-bill-financial-assistance'], null],
  ['prior authorization denied for my medication', ['us-prior-authorization-denial'], 'agent-health-claim-appeal'],
  ['private medical insurance refused my claim in the UK as pre-existing', ['uk-private-medical-insurance-complaint'], 'agent-health-claim-appeal'],
  ['NHS continuing healthcare refused for my dad', ['uk-nhs-continuing-healthcare-appeal'], 'agent-health-claim-appeal'],
  ["the NHS won't fund the drug my consultant recommends", ['uk-nhs-individual-funding-request'], 'agent-health-claim-appeal'],
  ['refused an S2 for surgery in Germany', ['eu-cross-border-healthcare-reimbursement'], 'agent-health-claim-appeal'],
  ['OHIP refused to pay for my treatment in the US', ['ca-provincial-health-coverage-appeal'], 'agent-health-claim-appeal'],
  ['my extended health benefits claim was declined in Canada', ['ca-group-benefits-claim-dispute'], 'agent-health-claim-appeal'],
  ['private health insurer in Australia says my knee is a pre-existing condition', ['au-private-health-insurance-dispute'], 'agent-health-claim-appeal'],
  ['my integrated shield plan claim was rejected in Singapore', ['sg-integrated-shield-claim-dispute'], 'agent-health-claim-appeal'],
  ["travel insurance won't pay my hospital bill from Bali", ['cross-travel-medical-claim-dispute'], 'agent-health-claim-appeal'],
  // Car insurance: drivers, in their own words.
  ['car accident whose fault', ['global-car-accident-fault-dispute'], 'agent-car-insurance-dispute'],
  ['my car insurance claim was denied', ['global-car-claim-denied-delayed'], 'agent-car-insurance-dispute'],
  ['GEICO denied my claim', ['us-auto-insurance-claim-dispute', 'global-car-claim-denied-delayed'], 'agent-car-insurance-dispute'],
  ['insurer taking months to decide my car claim in England', ['uk-car-insurance-complaint', 'global-car-claim-denied-delayed'], 'agent-car-insurance-dispute'],
  ['insurance only offered me $8,000 for my totaled car', ['global-car-total-loss-valuation', 'us-auto-insurance-claim-dispute'], 'agent-car-insurance-dispute'],
  ['insurer wrote off my car and the value is too low in Sydney', ['global-car-total-loss-valuation'], 'agent-car-insurance-dispute'],
  ['other driver changed his story about the crash', ['global-car-accident-fault-dispute'], 'agent-car-insurance-dispute'],
  ['my insurer says I am 50% at fault for a rear-end collision in Ontario', ['ca-auto-insurance-dispute', 'global-car-accident-fault-dispute'], 'agent-car-insurance-dispute'],
  ['ICBC found me responsible for the accident', ['ca-auto-insurance-dispute', 'global-car-accident-fault-dispute'], 'agent-car-insurance-dispute'],
  ['can I choose my own repairer after an accident', ['global-car-repair-dispute']],
  ["the insurer's repairer did a bad job on my car", ['global-car-repair-dispute']],
  ['how do I get my excess back from the other driver', ['global-car-excess-loss-recovery'], null],
  ['I want to sue the driver who hit my parked car', ['global-car-excess-loss-recovery'], null],
  ['hit and run damaged my car', ['global-car-uninsured-hit-run'], null],
  ['hit by an uninsured driver in Manchester UK', ['uk-mib-uninsured-untraced-claim', 'global-car-uninsured-hit-run'], null],
  ['someone hit my car and drove off', ['global-car-uninsured-hit-run'], null],
  ['underinsured motorist claim in Texas', ['us-pip-um-uim-claim', 'global-car-uninsured-hit-run'], null],
  ['my car was stolen and the insurer is investigating me', ['global-car-theft-claim']],
  ["insurer cancelled my car policy because I didn't tell them about a speeding ticket", ['global-car-nondisclosure-exclusion']],
  ['claim refused because my car was modified', ['global-car-nondisclosure-exclusion', 'global-car-claim-denied-delayed'], 'agent-car-insurance-dispute'],
  ['my car insurance premium doubled', ['global-car-premium-cancellation'], null],
  ['auto insurance non-renewed in Florida', ['us-auto-nonrenewal-rate-check', 'global-car-premium-cancellation'], null],
  ['nobody will insure me after my car insurance was cancelled', ['global-car-premium-cancellation'], null],
  ["other driver's insurer sent me a demand letter for car damage", ['global-car-demand-letter-response'], null],
  ['letter of demand for hitting someone\'s car in Australia', ['global-car-demand-letter-response']],
  ['whiplash after a car crash in England', ['uk-road-injury-claim', 'global-car-accident-injury-claim'], null],
  ['CTP claim in Queensland', ['au-ctp-injury-claim', 'global-car-accident-injury-claim'], null],
  ['PIP claim denied in Florida', ['us-pip-um-uim-claim'], null],
  ['accident benefits denied in Ontario', ['ca-accident-benefits-dispute'], null],
  ['I was knocked off my bike by a car', ['global-car-accident-injury-claim'], null],
  ['motor accident claim in Singapore reported late', ['sg-motor-claim-dispute']],
  ['the other insurer has not replied to my car damage claim in Germany', ['eu-motor-claim-dispute', 'global-car-claim-denied-delayed']],
  ['car crash on holiday in Spain', ['cross-car-accident-abroad'], null],
  ['rental company charged me for a scratch on the hire car', ['global-rental-car-damage-charge'], null],
  ['I just had a car accident, what do I do', ['global-car-accident-first-steps'], null],
  ['write a complaint to my car insurer', ['global-car-insurance-complaint-letter', 'global-car-claim-denied-delayed'], 'agent-car-insurance-dispute'],
  // Traps for the car intents: a vehicle, a crash or a claim that is not a driver's.
  ['our software crashed and the customer says we are liable', ['global-liability-indemnity-analyser', 'global-early-case-assessment', 'us-complaint-answer-builder']],
  ['we want to hire a delivery driver as a contractor', ['us-worker-classification', 'uk-ir35-status-assessor', 'ca-worker-status-assessor', 'global-employment-contract-reviewer'], null],
  ['auto-renewal clause in our software contract', ['global-contract-key-terms-summary', 'global-contract-triage', 'global-obligation-extraction', 'us-auto-renewal-auditor', 'uk-dmcca-subscription-readiness', 'global-termination-notice-planner'], null],
  ['my employee crashed the company van, can we fire him', ['au-unfair-dismissal-assessor', 'uk-employment-tribunal-risk', 'ca-termination-entitlements'], null],
  ['neighbour scraped my car and refuses to pay', ['global-car-excess-loss-recovery'], null],
  ['the insurer wants to use non-genuine parts', ['global-car-repair-dispute']],
  ['do I need to report a small accident to my insurer', ['global-car-accident-first-steps', 'global-car-insurance-dispute-navigator'], null],
  // Traps for the health intents.
  ['employee asked for medical leave and we refused', ['us-ada-fmla-interactive-process', 'uk-acas-disciplinary-checker', 'global-workplace-investigation-planner'], null],
];

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { skills } = await server.ssrLoadModule('/src/data/catalog.ts');
const { default: details } = await server.ssrLoadModule('virtual:skills/details');
const search = await server.ssrLoadModule('/src/lib/search.ts');
// The intent layer may not exist yet; the eval still scores the ranking.
const intents = await server.ssrLoadModule('/src/data/intents.ts').catch(() => null);
await server.close();

// The finder ranks every skill but the Situation Brief, which has its own row.
const index = search.buildIndex(skills.filter((s) => s.id !== search.BRIEF_ID), details);
const known = new Set(skills.map((s) => s.id));
let pass = 0;
let agentCases = 0;
let agentPass = 0;
let placeCases = 0;
let placePass = 0;
const applies = (j, places) => places.includes(j) || j === 'global' || j === 'cross';
const failures = [];

for (const [query, expected, agent] of CASES) {
  for (const id of expected) if (!known.has(id)) throw new Error(`Unknown skill "${id}" in case "${query}"`);
  const top = search.closestMatches(index, query).slice(0, TOP).map((r) => r.skill.id);
  const ok = top.some((id) => expected.includes(id));
  if (ok) pass++;
  else failures.push(`  ✗ "${query}"\n      got: ${top.join(', ') || '(nothing)'}\n      want one of: ${expected.join(', ')}`);

  const places = search.parseSituation(query).jurisdictions;
  if (places.length > 0) {
    placeCases++;
    const all = search.findSkills(index, query);
    const anyFit = all.some((r) => applies(r.skill.jurisdiction, places));
    const strays = search
      .closestMatches(index, query)
      .slice(0, TOP)
      .filter((r) => !applies(r.skill.jurisdiction, places))
      .map((r) => r.skill.id);
    if (!anyFit || strays.length === 0) placePass++;
    else failures.push(`  ✗ place ignored in "${query}" (${places.join(', ')}): ${strays.join(', ')}`);
  }

  if (agent !== undefined) {
    agentCases++;
    const got = intents?.readSituation?.(query)?.agentId ?? null;
    if (got === agent) agentPass++;
    else failures.push(`  ✗ agent for "${query}": got ${got ?? 'none'}, want ${agent ?? 'none'}`);
  }
  if (verbose) console.log(`${ok ? '✓' : '✗'} ${query}\n    ${top.join(', ')}`);
}

// The finder leads with the Situation Brief only when its best match is weak.
// It must never do so for a situation the catalogue answers, and must for
// these, which no skill is built for.
const OFF_CATALOGUE = [
  'I got a parking ticket',
  'divorce in Ontario',
  'my dog bit someone',
  'speeding fine',
  'custody of my kids',
];
const weakFit = (q) => search.isWeakFit(search.closestMatches(index, q), q);
const preempted = CASES.filter(([q]) => weakFit(q)).map(([q]) => q);
const missed = OFF_CATALOGUE.filter((q) => !weakFit(q));
for (const q of preempted) failures.push(`  ✗ brief would lead for "${q}", which a skill answers`);
for (const q of missed) failures.push(`  ✗ brief would not lead for "${q}", which no skill answers`);

const top1 = CASES.filter(([q, expected]) => expected.includes(search.closestMatches(index, q)[0]?.skill.id)).length;
const rate = pass / CASES.length;
console.log(`\nFinder eval: ${pass}/${CASES.length} situations have a right answer in the top ${TOP} (${Math.round(rate * 100)}%)`);
console.log(`Right answer ranked first: ${top1}/${CASES.length}`);
console.log(`Agent recommendations: ${agentPass}/${agentCases}`);
console.log(`Place named and respected: ${placePass}/${placeCases}`);
console.log(
  `Situation Brief leads: ${OFF_CATALOGUE.length - missed.length}/${OFF_CATALOGUE.length} off-catalogue, ${preempted.length}/${CASES.length} answered cases`,
);
if (failures.length) console.log(`\n${failures.join('\n')}`);
if (rate < MIN_PASS || agentPass < agentCases || placePass < placeCases || preempted.length || missed.length) {
  console.error(`\nBelow the bar: need ${Math.round(MIN_PASS * 100)}% of situations, every agent case, every place case and every Situation Brief case.`);
  process.exit(1);
}
