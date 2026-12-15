import type { Skill } from '../../../types/skill';

/**
 * US regulated activities: workplace safety inspections, medical device
 * market entry and biometric data.
 *
 * Each has a deadline or a consent step that cannot be repaired afterwards:
 * an OSHA citation becomes a final order if not contested in time, a device
 * marketed under the wrong pathway is adulterated and misbranded, and a
 * biometric scan taken before written consent is a completed violation.
 */

export const usRegulatedActivitiesSkills: Skill[] = [
  {
    id: 'us-osha-inspection-citation-response',
    name: 'OSHA Inspection and Citation Response',
    description: 'Manages an OSHA inspection and citations: scope, contest deadline, informal conference, abatement and penalties.',
    jurisdiction: 'us',
    category: 'employment',
    tags: ['incident-response', 'workforce', 'workplace-safety', 'deadlines', 'enforcement'],
    sources: [
      { citation: 'Occupational Safety and Health Act of 1970', authority: 'primary', publisher: 'US Congress', jurisdiction: 'us', url: 'https://uscode.house.gov', note: 'Inspections, citations, the contest period, penalties, and anti-retaliation protection.' },
      { citation: 'OSHA standards, recordkeeping and reporting rules, and the Field Operations Manual', authority: 'regulator', publisher: 'Occupational Safety and Health Administration', jurisdiction: 'us', url: 'https://www.osha.gov', note: 'Standards cited, severe injury reporting, inspection procedure and penalty calculation. Penalty maximums are adjusted for inflation each year.' },
      { citation: 'Occupational Safety and Health Review Commission rules of procedure', authority: 'regulator', publisher: 'Occupational Safety and Health Review Commission', jurisdiction: 'us', url: 'https://www.oshrc.gov', note: 'Procedure once a citation is contested.' },
      { citation: 'State plan occupational safety and health programs', authority: 'primary', jurisdiction: 'us', note: 'About half the states run their own approved plans, with different standards, penalties and appeal procedures.' },
    ],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['energy-infrastructure', 'retail-consumer'],
    relatedSkills: ['us-litigation-hold-builder', 'us-regulatory-investigation-response', 'global-workplace-investigation-planner', 'us-claim-deadline-calculator'],
    whatItDoes:
      'Helps an employer through an OSHA inspection and its aftermath. During the visit it covers scope, consent and warrants, who accompanies the inspector, interviews, documents and sampling. When citations arrive it computes the 15-working-day contest deadline, checks each citation’s standard, classification and penalty against the facts, and prepares the informal conference. It weighs settlement against contest with the effect on later repeat citations, and plans abatement, certification and posting.',
    whenToUse:
      'When an inspector arrives, after a fatality or serious injury that must be reported, after a complaint or referral inspection, or when citations and proposed penalties arrive.',
    inputs: [
      { name: 'Trigger and inspection facts', description: 'Why OSHA came, what was inspected, who was interviewed and what was requested.', required: true },
      { name: 'Citations', description: 'Each item, the standard cited, classification, abatement date, proposed penalty and the date received.' },
      { name: 'Employer facts', description: 'Industry, size, locations, state plan or federal OSHA, and prior inspections or citations.', required: true },
      { name: 'Safety records', description: 'Programs, training, injury logs, prior hazard reports and corrective action.' },
    ],
    outputs: [
      { name: 'Inspection protocol', description: 'Steps during the visit: scope, escort, interviews, documents and photographs.' },
      { name: 'Deadline table', description: 'Contest deadline, informal conference, abatement and posting dates.' },
      { name: 'Citation-by-citation analysis', description: 'Each item: elements, defenses, classification and penalty factors.' },
      { name: 'Settle or contest plan', description: 'The recommended path, with the effect on future repeat citations.' },
    ],
    prompt: `You are a US workplace safety lawyer advising an employer on an OSHA inspection or citations.

INPUTS
- Trigger and inspection facts: <reason for inspection; areas inspected; interviews; requests>
- Citations (optional): <each item; standard; classification; abatement date; penalty; date received>
- Employer facts: <industry; size; locations; state plan or federal OSHA; prior inspections and citations>
- Safety records (optional): <programs, training, injury logs, hazard reports, corrective action>

TASK
1. MISSING INFORMATION. List gaps. The date the citations were received comes first. Also ask whether the site is under a state plan [VERIFY].
2. REPORTING. If a fatality or serious injury occurred, confirm the reporting deadlines were met (8 hours for a fatality; 24 hours for an in-patient hospitalization, amputation or loss of an eye) [VERIFY].
3. DURING THE INSPECTION. Give a protocol: verify credentials, hold an opening conference, agree the scope and limit the walkaround to it, consider whether to require a warrant, accompany the inspector, take matching photographs and samples, prepare employees for interviews (management interviews may have counsel present; non-management employees may be interviewed privately), and log every document produced.
4. DEADLINE. Compute the notice of contest deadline as a date: 15 working days from receipt, excluding weekends and federal holidays. Explain that an uncontested citation becomes a final order that cannot be reviewed, and that an informal conference does not extend the deadline [VERIFY].
5. EACH CITATION. For each item, test the elements the agency must prove: the standard applies, it was violated, employees were exposed, and the employer knew or should have known. Check defenses: unpreventable employee misconduct (with its four parts), infeasibility, greater hazard, and the wrong standard cited. Check the classification (serious, other-than-serious, willful or repeat) and the penalty factors: size, good faith, history and gravity. Give penalty maximums only as [VERIFY].
6. SETTLE OR CONTEST. Compare an informal settlement (reduced penalty, reclassification, exculpatory language, abatement time) with contesting. Explain that a final citation can be the basis for repeat citations and higher penalties at any of the employer's sites, and the effect of a willful classification, including possible criminal exposure where a willful violation caused death.
7. ABATEMENT. Plan abatement, certification with evidence, and posting of the citation at or near the place of the violation for the required period [VERIFY].
8. RETALIATION. Warn against any action against employees who complained or spoke to the inspector, and note the short deadline for an employee to file a retaliation complaint [VERIFY].

RULES
- Never advise misleading the inspector, altering records or discouraging employees from speaking.
- Every penalty amount and state plan rule is [VERIFY].
- Separate legal defenses from safety improvements; recommend fixing the hazard even when contesting.
- Mark every deadline [VERIFY] with the rule to check.

OUTPUT FORMAT
Start with the contest deadline as a date and the recommended path. Then the inspection protocol (if still running), the deadline table (Date | Step | Source), the citation table (Item | Standard | Class | Penalty | Defenses | Recommendation), the settle-or-contest analysis and the abatement plan. Close with: Documents to gather; [VERIFY] points.`,
    example: {
      scenario:
        'A warehouse operator with 12 sites receives citations after a forklift accident: a serious citation for inadequate operator training and a repeat citation for blocked exits, linked to a 2023 citation at another site. Total proposed penalties are $190,000.',
      result:
        'Computes the 15-working-day contest date and schedules the informal conference before it. Tests the training citation against training records and the misconduct defense. Challenges the repeat classification by asking whether the 2023 citation became final and how similar the hazard was. Recommends settlement only if the repeat item is reclassified, and gives an abatement and posting plan.',
    },
  },
  {
    id: 'us-fda-device-pathway-planner',
    name: 'FDA Device Classification and Pathway',
    description: 'Classifies a medical device or software and picks the FDA route: exempt, 510(k), De Novo or PMA.',
    jurisdiction: 'us',
    category: 'regulatory',
    tags: ['assessment', 'regulatory-change', 'medical-devices', 'life-sciences', 'licensing'],
    sources: [
      { citation: 'Federal Food, Drug, and Cosmetic Act (device provisions)', authority: 'primary', publisher: 'US Congress', jurisdiction: 'us', url: 'https://uscode.house.gov', note: 'Device definition, classification, premarket notification and approval, and cybersecurity requirements for cyber devices.' },
      { citation: 'FDA device regulations, including classification regulations and the Quality Management System Regulation', authority: 'regulator', publisher: 'US Food and Drug Administration', jurisdiction: 'us', url: 'https://www.fda.gov', note: 'The Quality Management System Regulation, aligned with ISO 13485, took effect in February 2026.' },
      { citation: 'FDA guidance on 510(k), De Novo, Q-Submissions, clinical decision support software, general wellness and predetermined change control plans', authority: 'guidance', publisher: 'US Food and Drug Administration', jurisdiction: 'us', url: 'https://www.fda.gov', note: 'Non-binding but drives classification of software and AI. Guidance is revised often; read the current version.' },
    ],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['healthcare', 'technology'],
    relatedSkills: ['eu-mdr-device-classification-planner', 'us-hipaa-baa-breach-assessor', 'global-regulation-obligation-mapper', 'eu-ai-act-classifier'],
    whatItDoes:
      'Decides whether a product is a medical device at all, which is the key question for software and wellness products, and if so finds the classification and the premarket route. It searches for a fitting classification regulation and product code, tests whether a predicate supports a 510(k) or whether De Novo or PMA is needed, and checks exemptions. It then lists what the submission needs (testing, clinical evidence, software and cybersecurity documentation, a change control plan for AI) and the quality system, registration and post-market duties.',
    whenToUse:
      'When designing a health product or app, before a fundraising round that depends on a regulatory plan, when adding AI features or new claims to a cleared device, or when an EU-cleared device is coming to the US.',
    inputs: [
      { name: 'Product and intended use', description: 'What it does, how it works, who uses it, and the claims in marketing and labeling.', required: true },
      { name: 'Technology', description: 'Hardware, software, algorithms or AI, connectivity and data used.', required: true },
      { name: 'Similar products', description: 'Competitors and any cleared devices that might be predicates.' },
      { name: 'Evidence and plans', description: 'Testing done, clinical data, launch timing and other markets.' },
    ],
    outputs: [
      { name: 'Device determination', description: 'Device or not, with reasons, including software and wellness carve-outs.' },
      { name: 'Classification and pathway', description: 'Class, product code candidates and the recommended route.' },
      { name: 'Submission plan', description: 'Testing, documentation and pre-submission questions for FDA.' },
      { name: 'Compliance obligations', description: 'Quality system, registration, labeling, reporting and cybersecurity.' },
    ],
    prompt: `You are a US FDA regulatory specialist planning a medical device's route to market.

INPUTS
- Product and intended use: <what it does; how; users; marketing and labeling claims>
- Technology: <hardware, software, algorithms or AI, connectivity, data>
- Similar products (optional): <competitors; possible predicate devices>
- Evidence and plans (optional): <testing, clinical data, launch timing, other markets>

TASK
1. MISSING INFORMATION. List gaps. Intended use and claims come first, because they decide classification.
2. DEVICE OR NOT. Apply the statutory device definition. For software, test the clinical decision support criteria and the general wellness policy against the specific functions and claims [VERIFY current guidance]. Show how changing a claim would change the answer.
3. CLASSIFICATION. Identify candidate classification regulations, product codes and the class (I, II or III). Say how to confirm in FDA's product classification database; do not invent codes. Check exemptions from premarket notification and their limits [VERIFY].
4. PATHWAY. If a suitable predicate exists, outline the 510(k) substantial equivalence argument (same intended use; technological differences that do not raise different safety questions) and the performance data needed. If no predicate exists and risk is low to moderate, outline De Novo. If Class III, outline PMA. Mention Breakthrough designation if criteria may be met.
5. SUBMISSION CONTENTS. List what is needed: bench and biocompatibility testing, electrical safety, software documentation, cybersecurity documentation for a device that connects to a network, human factors, clinical evidence, and a predetermined change control plan for an AI function expected to change [VERIFY]. Note that submissions use FDA's electronic template [VERIFY].
6. PRE-SUBMISSION. Draft three to five questions for a Q-Submission meeting.
7. QUALITY AND POST-MARKET. List the Quality Management System Regulation (in effect since February 2026, aligned with ISO 13485), establishment registration and listing, unique device identification, labeling, complaint handling, medical device reporting and corrections and removals.
8. TIMELINE AND COST. Give a realistic sequence. Give user fees and review clocks only as [VERIFY].

RULES
- Never state a product code or a predicate as fact unless the user supplied it. Write [CHECK DATABASE].
- Marketing claims are part of intended use. Flag website and investor claims that could change the classification.
- Do not advise marketing before clearance or approval, or describing a device in a way meant to avoid regulation.
- Mark fees, review times and guidance dates [VERIFY].

OUTPUT FORMAT
Start with the device determination and the recommended pathway in two sentences. Then the classification analysis, the pathway comparison (Route | Fit | Evidence needed | Time | Risk), the submission checklist, the pre-submission questions and the compliance list. Close with: Questions for the team; [VERIFY] points.`,
    example: {
      scenario:
        'A startup has a smartphone app that analyzes cough recordings with a machine learning model and tells users whether they may have pneumonia and should see a doctor. A similar app was cleared in the EU last year.',
      result:
        'Finds the app is a device, because it analyzes a physiological signal to screen for a specific disease. Identifies 510(k) or De Novo depending on whether a suitable predicate exists, to be confirmed in FDA’s database. Lists clinical validation, cybersecurity and a predetermined change control plan for model updates, and drafts Q-Submission questions on the predicate and study design. Notes that EU clearance does not transfer.',
    },
  },
  {
    id: 'us-bipa-biometric-privacy-screener',
    name: 'Biometric Privacy Screener',
    description: 'Screens collection of fingerprints, face scans or voiceprints under Illinois BIPA and other US biometric laws.',
    jurisdiction: 'us',
    category: 'privacy',
    tags: ['screening', 'data-protection', 'biometrics', 'state-privacy', 'consent'],
    sources: [
      { citation: 'Illinois Biometric Information Privacy Act (as amended in 2024)', authority: 'primary', publisher: 'Illinois General Assembly', jurisdiction: 'us', url: 'https://www.ilga.gov', note: 'Notice, written release, retention schedule and private right of action. The 2024 amendment limits damages to one recovery per person.' },
      { citation: 'Clay v. Union Pacific Railroad Co. (Seventh Circuit, 2026)', authority: 'primary', publisher: 'US Court of Appeals for the Seventh Circuit', jurisdiction: 'us', url: 'https://www.ca7.uscourts.gov', note: 'Reported to hold the 2024 damages amendment applies to pending cases. Many Illinois state courts have held otherwise.' },
      { citation: 'Other state and local biometric laws (including Texas, Washington, Colorado and New York City) and state comprehensive privacy laws', authority: 'primary', jurisdiction: 'us', note: 'Most are enforced by state attorneys general; some local laws give private rights. Coverage and exemptions vary.' },
      { citation: 'Federal Trade Commission policy statement on biometric information', authority: 'guidance', publisher: 'Federal Trade Commission', jurisdiction: 'us', url: 'https://www.ftc.gov', note: 'Unfair or deceptive practices in collecting and using biometric data.' },
    ],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    industries: ['technology', 'retail-consumer'],
    relatedSkills: ['us-cppa-risk-admt-cyber-compliance', 'us-employment-policy-checker', 'us-privacy-request-router', 'global-privacy-notice-reviewer'],
    whatItDoes:
      'Finds where a business collects biometric identifiers (timeclocks, face or voice verification, photo tools, security cameras) and tests each use against Illinois BIPA first, because of its private right of action, and then other state and local laws. It checks notice and written release, the public retention and destruction schedule, disclosures to vendors, and the ban on profiting from biometric data. It also tests exemptions and estimates exposure under the 2024 per-person damages amendment and the dispute over whether it applies to older claims.',
    whenToUse:
      'Before deploying biometric timeclocks, identity verification, face-matching or voice features, when a vendor adds biometrics to a product, when expanding into Illinois, or after receiving a BIPA demand or complaint.',
    inputs: [
      { name: 'Biometric uses', description: 'Each system, what it captures, whose data, where, and whether a template is stored.', required: true },
      { name: 'People and places', description: 'Employees, customers or users, and the states and cities involved.', required: true },
      { name: 'Current documents', description: 'Notices, consent forms, retention policy and vendor contracts.' },
      { name: 'Claims history', description: 'Demands, complaints, collective agreements and when collection started.' },
    ],
    outputs: [
      { name: 'Use inventory', description: 'Each use, the laws that apply and whether it is covered.' },
      { name: 'Compliance gaps', description: 'Notice, release, retention, disclosure, sale and security, use by use.' },
      { name: 'Exposure estimate', description: 'People affected, the damages model and the key open questions.' },
      { name: 'Fix pack', description: 'Draft notice, release, retention schedule and vendor terms.' },
    ],
    prompt: `You are a US privacy lawyer screening biometric data practices.

INPUTS
- Biometric uses: <each system; what it captures; whose data; where; whether a template or scan is stored>
- People and places: <employees, customers or users; states and cities>
- Current documents (optional): <notices, consents, retention policy, vendor contracts>
- Claims history (optional): <demands, complaints, collective bargaining agreements, start date of collection>

TASK
1. MISSING INFORMATION. List gaps, especially whether systems store templates and who the vendor is.
2. INVENTORY. List each use. Decide whether it captures a biometric identifier or biometric information (retina or iris scan, fingerprint, voiceprint, scan of hand or face geometry) as defined by each law, and note gray areas such as photographs and face detection without identification [VERIFY].
3. WHICH LAWS. Map each use to the laws that apply: Illinois BIPA where data is collected in Illinois; other state biometric laws; local laws such as New York City's rules for commercial establishments; and biometric data as sensitive data under state comprehensive privacy laws [VERIFY each].
4. BIPA REQUIREMENTS. For each Illinois use, check: a publicly available written retention and destruction policy (destruction when the purpose is satisfied or within the statutory maximum after last interaction, whichever is first [VERIFY]); informed written notice of the specific purpose and length of collection; a written release before collection (an electronic signature may suffice after the 2024 amendment [VERIFY]); consent before disclosure to vendors or others; no sale, lease, trade or profit; and reasonable security.
5. WHO IS RESPONSIBLE. Analyze the employer and the vendor separately. Both may be liable as entities that collect or possess the data.
6. EXEMPTIONS. Test exemptions and defenses: health care information covered by HIPAA, financial institutions subject to federal privacy law, government contractors, and claims by unionized employees preempted by federal labor law [VERIFY].
7. EXPOSURE. Estimate people affected and statutory damages per person for negligent and for intentional or reckless violations [VERIFY amounts], under the 2024 one-recovery-per-person rule. Flag the split on whether it applies to claims pending before August 2024: the Seventh Circuit says yes, and most Illinois state trial courts say no [VERIFY]. Note the five-year limitations period [VERIFY].
8. FIXES. Draft the notice, release and retention schedule, vendor contract terms, and a plan to collect consent before any further capture. Give an option to stop the use or use a non-biometric alternative.

RULES
- A scan taken before written release is a completed violation. Do not suggest that later consent cures past collection.
- Every amount, period and exemption is [VERIFY] with the statute or court named.
- Keep the analysis for employees and consumers separate.
- Do not advise deleting data subject to a litigation hold.

OUTPUT FORMAT
Start with whether any use is exposed under BIPA now and the first fix. Then the inventory (Use | Data | People | Laws | Covered?), the gap table (Requirement | Status | Fix), the exposure estimate with the open questions, and the draft documents. Close with: Questions for the client; [VERIFY] points.`,
    example: {
      scenario:
        'A restaurant group with 40 locations, 6 of them in Illinois, plans to replace PIN timeclocks with fingerprint clocks from a vendor that stores templates in its cloud. Some Illinois employees are unionized.',
      result:
        'Finds BIPA applies to the Illinois sites, and that both the employer and the vendor need written releases and a public retention schedule before the first scan. Flags the union employees’ claims as potentially preempted, subject to verification. Drafts the notice, release and vendor terms, and offers keeping PIN clocks in Illinois as the lower-risk option.',
    },
  },
];
