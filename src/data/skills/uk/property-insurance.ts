import type { Skill } from '../../../types/skill';

/**
 * UK property and insurance skills — lease break notices, reports on title
 * and coverage analysis under English law.
 */
export const ukPropertyInsuranceSkills: Skill[] = [
  {
    id: 'uk-lease-break-notice-checker',
    name: 'Lease Break Notice Checker',
    description: 'Checks that a lease break option can be exercised and the notice is valid: conditions, timing, service and content.',
    jurisdiction: 'uk',
    category: 'contracts',
    tags: ['assessment', 'contract-lifecycle', 'real-estate', 'leases', 'break-clauses', 'notices'],
    sources: [
      { citation: 'Mannai Investment Co Ltd v Eagle Star Life Assurance Co Ltd (House of Lords)', authority: 'primary', publisher: 'House of Lords', jurisdiction: 'uk', url: 'https://www.bailii.org', note: 'The reasonable recipient test for interpreting notices. It cannot cure a failure to comply with a mandatory requirement on form or service.' },
      { citation: 'Law of Property Act 1925 and Landlord and Tenant Act 1927', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'Statutory service provisions, which apply only where the lease incorporates them or where the lease is silent [verify the lease].' },
      { citation: 'Landlord and Tenant Act 1954 (Part II)', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'Security of tenure can affect what a landlord\'s break achieves.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['uk-business-lease-reviewer', 'global-termination-notice-planner', 'uk-report-on-title-builder'],
    whatItDoes:
      'Works through a lease break in the order that decides whether it succeeds. It establishes who holds the option and whether that party is still the right one after any assignment or change of name, the break date and the notice period counted precisely, and every condition attached to the break — vacant possession, payment of rent and other sums, compliance with covenants — with the risk that each will not be met by the break date. It then checks the notice itself: from and to the correct parties, the right premises and lease, the correct date, served by a method and to an address the lease allows, and provable. It drafts the notice and a compliance plan, or, for a notice already received, assesses whether it is valid.',
    whenToUse:
      'When a tenant is considering exercising a break, at least several months before the last date for service; when a landlord receives a break notice; and when planning the vacant possession and payment steps that must be complete on the break date.',
    inputs: [
      { name: 'Lease and documents', description: 'The lease, any deeds of variation, licences, assignments and rent deposit deeds.', required: true },
      { name: 'Side represented', description: 'Landlord or tenant, and whether you are serving or assessing a notice.', required: true },
      { name: 'Party details', description: 'Current landlord and tenant names and addresses, and any changes since the lease was granted.', required: true },
      { name: 'Notice', description: 'A notice already served or received, with how and when it was served.' },
      { name: 'Occupation and payments', description: 'Who is in occupation, subtenants, works, and the status of rent and other sums.' },
    ],
    outputs: [
      { name: 'Break analysis', description: 'Who may break, the break date, the latest service date, and each condition.' },
      { name: 'Condition risk table', description: 'Each condition with what is needed to comply and the risk.' },
      { name: 'Notice validity check', description: 'Each validity requirement marked met, not met or uncertain.' },
      { name: 'Draft notice', description: 'A break notice for the tenant or landlord, with service instructions.' },
      { name: 'Compliance plan', description: 'Dated steps to meet every condition by the break date.' },
    ],
    prompt: `You are an English property litigator advising on a lease break. Break clauses are construed strictly; small errors lose breaks. Work step by step and quote the lease.

INPUTS
- Lease and documents: <lease, variations, licences, assignments, rent deposit deeds>
- Side represented: <landlord / tenant; serving or assessing>
- Party details: <current landlord and tenant names and addresses; changes since grant>
- Notice (optional): <notice served or received; method and date>
- Occupation and payments (optional): <occupiers, subtenants, works, sums due and paid>

TASK
1. THE OPTION. Quote the break clause. Identify who may exercise it, whether it is personal to the original tenant, and whether the current party holds it after any assignment.
2. DATES. Identify the break date, the notice period and the latest date for service, counting precisely and explaining how the lease's wording ("not less than", "at least", "expiring on") affects the count. Give the latest safe date with a margin.
3. CONDITIONS. List every condition: vacant possession, payment of rent and other sums (including whether sums that fall due on a quarter day after the break date must be paid), compliance with covenants, return of the premises, and anything else. For each, explain what compliance requires, the evidence that would prove it, and the risk. Where the case law matters (for example on vacant possession or apportionment of rent), explain it in general terms and mark [VERIFY case law].
4. SERVICE. Identify the lease's service provisions and whether statutory service provisions are incorporated. Identify the correct recipient and address, permitted methods, and when service is deemed to occur.
5. NOTICE VALIDITY. If a notice exists, check it: right parties, right premises and lease, right break date, required form and content, and service. Apply the reasonable recipient approach to errors of description, but note that it does not cure a failure to comply with mandatory requirements.
6. DRAFT. For a notice not yet served, draft it with the correct parties, premises, lease and break date, plus a statement of the method of service. Recommend serving by more than one permitted method.
7. PLAN. A dated compliance plan for every condition, working back from the break date.

RULES
- Quote the clause for every conclusion.
- Never rely on a date calculation without showing it.
- Never state that a notice is valid without listing every requirement checked.
- Do not advise a tenant to withhold sums or to rely on later refunds without flagging the risk.

OUTPUT FORMAT
Start with a verdict: the break is exercisable / at risk / not exercisable, and the latest safe service date. Then: 1. Option analysis. 2. Dates with working. 3. Condition risk table (Condition | Clause | What compliance needs | Evidence | Risk). 4. Service requirements. 5. Notice validity check (if applicable). 6. Draft notice. 7. Compliance plan.`,
    example: {
      scenario:
        'A tenant of an office lease wants to break on the fifth anniversary; the lease has been assigned once, requires six months\' notice, and the break is conditional on vacant possession and payment of all sums due.',
      result:
        'Confirmation that the option is not personal and passed on assignment, a latest safe service date with the counting shown, a condition table flagging partitioning and a subtenant as vacant-possession risks and a quarter\'s rent falling due before the break date, a draft notice, and a 26-week compliance plan.',
    },
  },
  {
    id: 'uk-report-on-title-builder',
    name: 'Report on Title Builder',
    description: 'Reviews registered title, leases and searches for a commercial property and builds a report on title for a buyer or lender.',
    jurisdiction: 'uk',
    category: 'contracts',
    tags: ['review', 'corporate-transactions', 'real-estate', 'title', 'due-diligence'],
    sources: [
      { citation: 'Land Registration Act 2002', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'Registered title, overriding interests and the register.' },
      { citation: 'HM Land Registry practice guides', authority: 'guidance', publisher: 'HM Land Registry', jurisdiction: 'uk', url: 'https://www.gov.uk', note: 'How entries on the register are made and what they mean.' },
      { citation: 'City of London Law Society Certificate of Title', authority: 'secondary', publisher: 'City of London Law Society', jurisdiction: 'uk', note: 'A widely used structure for reporting on commercial property title. Not reproduced.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['uk-business-lease-reviewer', 'uk-lease-break-notice-checker', 'global-due-diligence-review', 'global-conditions-precedent-tracker'],
    whatItDoes:
      'Takes the title documents for a commercial property in England and Wales — official copies of the register and the title plan, the documents referred to on the register, occupational leases, replies to enquiries and searches — and builds a report on title for a buyer or a lender. It sets out the title and its class, rights benefiting and burdening the property, restrictive covenants and their practical effect on the intended use, charges and restrictions to be removed at completion, leases and their key terms, and what the searches show. It rates each issue and proposes a remedy: a requisition, title indemnity insurance, a price adjustment, a condition, or acceptance.',
    whenToUse:
      'When buying, financing or refinancing commercial property, when a lender requires a report or certificate on title, and when a corporate deal includes material property that needs a title review.',
    inputs: [
      { name: 'Title documents', description: 'Official copies of the register and title plan for each title, and documents referred to.', required: true },
      { name: 'Transaction', description: 'Purchase or financing, the client (buyer or lender), and the intended use or development.', required: true },
      { name: 'Leases', description: 'Occupational leases and related documents, or a tenancy schedule.', required: true },
      { name: 'Searches and enquiries', description: 'Local authority, environmental, drainage and other searches, and replies to enquiries.' },
      { name: 'Lender requirements', description: 'For a financing, the lender\'s reporting requirements.' },
    ],
    outputs: [
      { name: 'Title summary', description: 'Each title, its class, the proprietor and the property covered.' },
      { name: 'Rights and covenants analysis', description: 'Rights benefiting and burdening the property, and covenants with their practical effect.' },
      { name: 'Encumbrance schedule', description: 'Charges, restrictions and notices with action needed at completion.' },
      { name: 'Tenancy schedule', description: 'Key terms of each lease and issues identified.' },
      { name: 'Search results summary', description: 'Findings from searches and enquiries, with risks.' },
      { name: 'Issues and remedies', description: 'Each issue rated, with a proposed remedy.' },
    ],
    prompt: `You are a commercial property lawyer in England and Wales preparing a report on title. Your report must allow the client to decide whether to proceed, and on what terms.

INPUTS
- Title documents: <official copies of register and title plan; documents referred to>
- Transaction: <purchase or financing; client; intended use or development>
- Leases: <occupational leases or a tenancy schedule>
- Searches and enquiries (optional): <search results and replies>
- Lender requirements (optional): <reporting requirements>

TASK
1. TITLE SUMMARY. For each title: title number, class of title, proprietor, the extent shown on the title plan, and whether it matches the property the client expects. Flag gaps between titles and access issues.
2. PROPERTY REGISTER. Rights benefiting the property (access, services, support, light). Check whether rights needed for the intended use exist and reach the public highway and services.
3. CHARGES REGISTER. Restrictive covenants, easements over the property, notices, and other entries. For each covenant, explain what it restricts and whether the intended use or development would breach it. Note whether a document referred to is missing ("no copy available").
4. PROPRIETORSHIP REGISTER. Restrictions and their consent requirements, and what must happen at completion.
5. ENCUMBRANCES. Charges to be discharged and any notices or restrictions to be removed at completion.
6. LEASES. For each lease: parties, term, rent and review, break options, repair, alienation, service charge, and any issues.
7. SEARCHES. Summarise material findings: planning, highways, environmental, drainage, and anything unexpected.
8. ISSUES AND REMEDIES. Rate each issue RED (material: affects value, use or financing), AMBER (needs a remedy) or GREEN (note). Propose a remedy: requisition, title indemnity insurance, condition, price adjustment, or acceptance.

RULES
- Quote register entries exactly when relying on them.
- Never conclude that a covenant is unenforceable or obsolete without marking it [VERIFY — specialist view]; enforceability depends on facts and law.
- Do not assume a right exists because a road or pipe exists on the ground; say what the documents show.
- Flag overriding interests and matters the register does not reveal, such as occupiers' rights, as points for enquiry.

OUTPUT FORMAT
Start with an executive summary: the five most important issues and a recommendation (proceed / proceed with remedies / do not proceed until resolved). Then: 1. Title summary (table). 2. Rights and covenants analysis. 3. Encumbrance schedule. 4. Tenancy schedule (table). 5. Search results summary. 6. Issues and remedies (table: Issue | Source | Rating | Remedy).`,
    example: {
      scenario:
        'A buyer is purchasing a multi-let industrial estate on three registered titles for redevelopment, with 12 occupational leases and a full set of searches.',
      result:
        'A report showing a strip of land between two titles not owned by the seller, a restrictive covenant against anything other than light industrial use rated RED for the redevelopment with title indemnity insurance proposed, two leases with security of tenure that may delay vacant possession, a charge to be discharged at completion, and a recommendation to proceed only with remedies.',
    },
  },
  {
    id: 'uk-insurance-coverage-mapper',
    name: 'Insurance Coverage Mapper',
    description: 'Maps a loss or claim against each insurance policy under English law: insuring clauses, exclusions, conditions and limits.',
    jurisdiction: 'uk',
    category: 'litigation',
    tags: ['assessment', 'disputes', 'insurance', 'coverage', 'claims'],
    sources: [
      { citation: 'Insurance Act 2015', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'Duty of fair presentation, warranties, terms not relevant to the actual loss, and damages for late payment.' },
      { citation: 'Third Parties (Rights against Insurers) Act 2010', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'Direct claims against an insolvent insured\'s liability insurer.' },
      { citation: 'Financial Conduct Authority v Arch Insurance (UK) Ltd (UK Supreme Court)', authority: 'primary', publisher: 'UK Supreme Court', jurisdiction: 'uk', url: 'https://www.supremecourt.uk', note: 'An important authority on construction and causation in business interruption cover.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-coverage-position-responder', 'us-insurance-tender-tracker', 'global-chronology-builder'],
    whatItDoes:
      'Takes a loss or a third-party claim and every policy that might respond, and builds a coverage map under English law. For each policy it identifies the insuring clause that could respond, the trigger (occurrence, claims made, or discovery), the period, the limits, sub-limits and deductibles, the exclusions in play, and the conditions to comply with — notification, cooperation and claims control. It also looks at the Insurance Act 2015 provisions that affect an insurer\'s remedies for non-disclosure and breach of terms, the order in which policies respond (primary, excess, other-insurance clauses), and aggregation. The output is a coverage map, a notification plan and the questions to put to brokers and insurers.',
    whenToUse:
      'As soon as a loss or claim emerges, before notifying insurers, when deciding which policies to notify and in what order, and when the claim changes in a way that may engage different covers.',
    inputs: [
      { name: 'Loss or claim', description: 'What happened, when it was discovered, the amounts involved, and any third-party claim.', required: true },
      { name: 'Policies', description: 'All potentially relevant policies with wording, schedule, endorsements and periods.', required: true },
      { name: 'Insured details', description: 'Named insureds, group structure, and any contractual insurance obligations to others.', required: true },
      { name: 'Notification history', description: 'What has been notified, when, and to whom.' },
      { name: 'Presentation materials', description: 'Proposal forms and information given at placement or renewal.' },
    ],
    outputs: [
      { name: 'Coverage map', description: 'Each policy and insuring clause, with trigger, period, limits and likely response.' },
      { name: 'Exclusions and conditions', description: 'Exclusions that may apply and conditions to comply with, with risk ratings.' },
      { name: 'Presentation risk check', description: 'Fair presentation exposure and the proportionate remedies that may apply.' },
      { name: 'Tower and allocation', description: 'Order of response, aggregation, deductibles and other-insurance interaction.' },
      { name: 'Notification plan', description: 'What to notify, to whom, by when, and how.' },
      { name: 'Questions', description: 'For brokers, insurers and the insured.' },
    ],
    prompt: `You are an English-law coverage lawyer acting for a policyholder. You map every route to cover and every threat to it.

INPUTS
- Loss or claim: <what happened, discovery date, amounts, any third-party claim>
- Policies: <wording, schedule, endorsements, periods for every potentially relevant policy>
- Insured details: <named insureds, group structure, contractual insurance obligations>
- Notification history (optional): <what was notified, when, to whom>
- Presentation materials (optional): <proposal forms, information given at placement or renewal>

TASK
1. INVENTORY. List every policy, its period and trigger type (occurrence, claims made, discovery, losses occurring), and named insureds. Confirm the loss or claim falls in a period under each trigger, and flag any gap.
2. INSURING CLAUSES. For each policy, quote the insuring clause that may respond and explain whether the facts meet it, including the definition of key terms (loss, damage, claim, occurrence).
3. EXCLUSIONS. Quote exclusions that may apply and assess the risk for each; note that the insurer generally bears the burden of proving an exclusion [VERIFY].
4. CONDITIONS. Identify notification, cooperation, consent and claims control conditions. Assess whether each is a condition precedent and the consequences of breach. Note how the Insurance Act 2015 limits reliance on terms not relevant to the actual loss [VERIFY application].
5. FAIR PRESENTATION. If presentation materials are supplied, identify any risk of non-disclosure or misrepresentation and the proportionate remedies that may apply under the Insurance Act 2015 [VERIFY].
6. LIMITS AND TOWER. Set out limits, sub-limits, deductibles, aggregation provisions, and the order in which policies respond, including other-insurance clauses.
7. NOTIFICATION PLAN. For each policy, what to notify (claim or circumstances), to whom, by when, and the method required.
8. QUESTIONS. List questions for the broker, insurers and the insured.

RULES
- Quote policy wording exactly. Do not paraphrase coverage-determining terms.
- Never state a limitation period or notification deadline that is not in the policy or supplied; mark [VERIFY].
- Do not concede facts in any draft wording for insurers.
- If a policy is governed by a law other than English law, flag it and do not apply this analysis to it.

OUTPUT FORMAT
Start with a coverage summary: policies likely to respond, the main threats, and the urgent notifications. Then: 1. Policy inventory (table: Policy | Insurer | Period | Trigger | Limits). 2. Coverage map (table: Policy | Insuring clause | Meets? | Reasoning). 3. Exclusions and conditions (table with risk). 4. Fair presentation check. 5. Tower and allocation. 6. Notification plan (table). 7. Questions.`,
    example: {
      scenario:
        'A manufacturer\'s factory fire halts production for four months and a customer threatens a claim for late delivery; the manufacturer holds property damage and business interruption, public and products liability, and a contract works policy.',
      result:
        'A coverage map showing property damage and business interruption as the main response with an indemnity period question, the customer\'s claim falling largely within a contractual liability exclusion under the liability policy, a notification condition drafted as a condition precedent requiring notice within 30 days, a fair presentation question about an undisclosed earlier fire, and a notification plan.',
    },
  },
  {
    id: 'uk-residential-possession-notice-checker',
    name: 'Residential Possession Notice Checker',
    description: 'Checks a landlord’s possession notice in England under the Renters’ Rights Act regime from 1 May 2026.',
    jurisdiction: 'uk',
    category: 'contracts',
    tags: ['assessment', 'disputes', 'real-estate', 'residential-tenancies', 'notice'],
    sources: [
      { citation: 'Renters’ Rights Act 2025', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'Ended section 21 notices for new notices from 1 May 2026, turned most private tenancies into periodic assured tenancies, and changed the possession grounds and notice periods. Later phases commence separately.' },
      { citation: 'Housing Act 1988 as amended, including the grounds for possession and the prescribed notice form', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'The grounds, their notice periods and conditions, and the court’s powers.' },
      { citation: 'GOV.UK guidance for landlords and tenants on the Renters’ Rights Act and grounds for possession', authority: 'guidance', publisher: 'Ministry of Housing, Communities and Local Government', jurisdiction: 'uk', url: 'https://www.gov.uk', note: 'Notice periods by ground and commencement dates. Check the current version.' },
      { citation: 'Housing Act 2004 (tenancy deposit protection and licensing) and related regulations', authority: 'primary', publisher: 'UK Parliament', jurisdiction: 'uk', url: 'https://www.legislation.gov.uk', note: 'Deposit protection, licensing and other compliance points that can affect possession and penalties.' },
    ],
    lastReviewed: '2026-12-15',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['uk-business-lease-reviewer', 'uk-lease-break-notice-checker', 'uk-civil-disclosure-planner', 'global-demand-letter-drafter'],
    whatItDoes:
      'Checks whether a possession notice for a private rented home in England is valid under the regime in force since 1 May 2026, when section 21 no-fault notices ended for new notices. It identifies the tenancy type and the ground relied on, then tests the notice period, timing restrictions (such as the bar on using the moving-in and sale grounds early in a tenancy), the prescribed form, service and the evidence the ground needs. It also covers the landlord compliance points that can defeat or delay a claim, the deadline to issue proceedings, and the tenant’s defences, for either side.',
    whenToUse:
      'Before a landlord serves notice, when a tenant or adviser receives a notice, when a pre-May 2026 notice is being relied on, or before issuing possession proceedings.',
    inputs: [
      { name: 'Tenancy', description: 'Start date, type, any written agreement, rent and payment dates, and whether it is a social, private or other tenancy.', required: true },
      { name: 'Notice', description: 'The notice served (or planned), its date, ground or grounds, and how it was served.', required: true },
      { name: 'Facts behind the ground', description: 'Arrears schedule, sale or occupation plans, conduct complaints, or other facts relied on.', required: true },
      { name: 'Landlord compliance', description: 'Deposit protection, licensing, safety certificates, registrations and prior notices served.' },
    ],
    outputs: [
      { name: 'Validity assessment', description: 'Each requirement for the notice and ground, met or not, with the fix.' },
      { name: 'Date table', description: 'Earliest date to issue proceedings and the latest date before the notice lapses.' },
      { name: 'Compliance and defence check', description: 'Landlord compliance gaps and the tenant’s likely defences.' },
      { name: 'Next steps', description: 'Serve, re-serve, issue, negotiate or defend, with the documents needed.' },
    ],
    prompt: `You are a housing lawyer in England checking a residential possession notice.

INPUTS
- Tenancy: <start date; type; agreement; rent and payment dates; private, social or other>
- Notice: <notice served or planned; date; grounds; method of service>
- Facts behind the ground: <arrears schedule; sale or occupation plans; conduct; other facts>
- Landlord compliance (optional): <deposit protection; licensing; safety certificates; registrations; prior notices>

TASK
1. MISSING INFORMATION. List gaps. The date of service and the tenancy start date come first.
2. WHICH REGIME. Confirm the property is in England (Wales and Scotland have different law) and identify the tenancy type. Explain that from 1 May 2026 most private tenancies became periodic assured tenancies and section 21 notices can no longer be served [VERIFY]. If a notice was served before 1 May 2026, state that the transitional window to issue proceedings ended on 31 July 2026 [VERIFY].
3. GROUND. For each ground relied on, state whether it is mandatory or discretionary and its conditions, and test the facts against them. For the landlord-occupation and sale grounds, check that the tenancy is past the period in which they cannot be used, the evidence of intention, and the restriction on re-letting afterwards [VERIFY]. For the mandatory rent arrears ground, check the arrears threshold at both service and the hearing [VERIFY].
4. NOTICE. Check the prescribed form version, the notice period for each ground (the longest applies where several are combined) [VERIFY], the particulars given, and service in line with the tenancy and the rules.
5. TIMING. Compute the earliest date proceedings can be issued and the date by which they must be issued before the notice lapses (12 months for notices served from 1 May 2026, according to council guidance [VERIFY]).
6. COMPLIANCE. Check deposit protection and prescribed information, licensing, safety certificates, and any registration or ombudsman membership duties once in force [VERIFY commencement], and explain which of these can defeat the claim or create counterclaims or penalties.
7. DEFENCES. For the tenant: invalid notice, ground not made out, reasonableness for discretionary grounds, disrepair counterclaims, discrimination or disability issues, and benefit delays behind arrears.
8. NEXT STEPS. Recommend serving, re-serving, issuing, negotiating or defending, and list the documents for court.

RULES
- Every notice period, threshold, form version and commencement date is [VERIFY] against GOV.UK and the legislation; this regime is new and phased.
- Do not advise unlawful eviction or harassment, such as changing locks or cutting off utilities; both are criminal offences.
- Keep landlord and tenant advice separate. Act for one side.
- Show every date calculation.

OUTPUT FORMAT
Start with whether the notice is valid and the next date that matters. Then the requirement table (Requirement | Facts | Met? | Fix), the date table (Date | Event | Source), the compliance and defence check, and next steps. Close with: Documents needed; [VERIFY] points.`,
    example: {
      scenario:
        'A landlord in Leeds served a notice on 2 June 2026 relying on the sale ground and the rent arrears ground. The tenancy started in January 2026, rent is £1,100 a month, and arrears are £2,400. The deposit was protected late.',
      result:
        'Finds the sale ground probably unavailable because the notice would end within the first year of the tenancy, and the arrears probably below the mandatory threshold of three months’ rent, both subject to verification. Recommends re-serving on the discretionary arrears ground or waiting, computes the dates, flags the late deposit protection as a likely counterclaim, and lists the evidence needed.',
    },
  },
];
