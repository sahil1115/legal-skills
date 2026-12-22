import type { SkillSource } from '../../types/skill';

/**
 * What every car insurance skill has in common, kept in one place so that a
 * changed limit or deadline is corrected once.
 *
 * Each prompt is written out in its own file, as elsewhere in the catalogue,
 * and drops these blocks in: the "place and policy first" step, the sections
 * every answer must contain, the rules, and the country anchors.
 *
 * "(checked)" in an anchor means the figure was confirmed against the official
 * body's own pages or text in December 2026. Anything else that can change is
 * marked [VERIFY]. When you re-check a figure, update it here and raise
 * `CAR_REVIEWED` and the version of the skills that use it.
 *
 * None of these blocks may contain a blank line: `composeAgentPrompt()` drops
 * a repeated paragraph from later stages, and a blank line would split one.
 */

export const CAR_REVIEWED = '2026-12-22';

export const CAR_DISCLAIMER =
  'General information, not legal advice. Car insurance law, complaint limits, time limits and court fees differ by ' +
  'country, state and province, and change often. Check every date and figure against the official source before you ' +
  'rely on it, and get legal advice for a serious injury, a fraud allegation, a court claim or a deadline that is close.';

/** The first task of every worldwide car skill. */
export const CAR_GATE = `1. PLACE AND POLICY FIRST. Before any analysis, confirm two things. Where: the country, and the state, province, territory or nation, both where the policy was bought and where the accident happened. What cover: comprehensive or full cover; third party, fire and theft; third party or liability only; injury cover such as CTP, PIP or accident benefits; or hire, business, delivery or rideshare cover. If either is missing, ask for it and stop there, because the law, the deadlines and the complaint route all depend on it. Then say in one line which law you are applying and why.`;

/** What every answer must contain, whichever dispute it is. */
export const CAR_ALWAYS = `ALWAYS INCLUDE
- Notice, at the top, word for word: "General information, not legal advice. Laws, limits and fees change and differ by place, so check every date and figure before you rely on it."
- Law and policy in plain words: for each point, quote the policy clause, then name the Act, regulation or code that governs it and say what it means for this person. Say which are binding law, which are codes the insurer has signed up to, and which are only guidance.
- Escalation path, as a table from today to the last step (insurer's complaint or internal dispute process; ombudsman, regulator or independent scheme; tribunal or small claims court): who it goes to, the time limit, the calendar date worked out from the dates given, the cost, and whether the result binds the insurer. Give the limitation period its own row marked [VERIFY], and say that a complaint usually does not stop it running.
- Evidence checklist, with what is held and what is missing: policy schedule or declarations page; the full wording (PDS or policy booklet) in force on the day; photos and dashcam footage; police report number; repair quotes and engineer's reports; receipts; witness details; and a dated log of every call, email and letter.
- Honest view: the strongest point, the weakest point, what the other side will say, and the realistic range of results. No percentages and no predictions.
- Lawyer: say plainly whether this needs one now (serious injury or death, court papers received, a fraud allegation, a criminal charge, a limitation date within about three months, or a sum above the small claims limit), where free help may exist, and when a lawyer would cost more than the dispute is worth.
- Sources used, as a table (Source | What it supports | Confirmed or [VERIFY]). List only what you relied on.`;

/** Rules shared by every car skill; each skill adds its own above them. */
export const CAR_RULES = `- Rely only on the documents supplied, the anchors above, and law you are certain of. Never invent a case, section number, code clause, limit, fee or deadline. If you do not know, write [UNKNOWN] and name the official body that will.
- "(checked)" means confirmed at the official source in December 2026. It can still have changed: say so and ask the person to confirm it. Treat every other limit, fee and deadline as [VERIFY].
- Never suggest hiding, changing or exaggerating a fact to an insurer, the police or a court. If something may count against the person, explain the risk and suggest advice before it is put in writing.
- Never tell the person to admit fault, sign a release, accept a "full and final" payment or ignore a court document.
- Use plain words and short sentences, and explain each insurance term once.`;

export const CAR_AU = `AUSTRALIA
- Cover: comprehensive; third party property, fire and theft; third party property only. Compulsory third party (CTP) insurance covers injured people, never cars.
- Law: Insurance Contracts Act 1984 (Cth). Both sides owe the utmost good faith (s 13). A consumer must take reasonable care not to make a misrepresentation (s 20B); unless it was fraudulent, the insurer can generally only reduce the claim by what the mistake cost it (s 28). An insurer generally cannot refuse a claim for something done after the policy began that did not cause the loss (s 54). Interest is due on unreasonable delay (s 57). Claims handling must be efficient, honest and fair (Corporations Act 2001 (Cth) s 912A).
- Code: General Insurance Code of Practice 2020, for insurers that have signed up (checked). The insurer asks for what it needs or appoints an assessor within 10 business days, updates you every 20 business days, decides within 10 business days of having everything and within 4 months of the claim (12 months in listed exceptions), gives written reasons, sends the reports it relied on within 10 business days of a request, and stands behind repairs by a repairer it selected and authorised. A stronger code was sent to ASIC for approval in October 2026: check which version applies.
- Path: complain to the insurer, which must answer within 30 calendar days (checked); then the Australian Financial Complaints Authority (AFCA), free, and binding on the insurer if you accept, generally within 2 years of the insurer's final answer and 6 years of learning of the loss (checked). AFCA limits set on 1 January 2024 are claims up to $1,263,000 and awards up to $631,500, and $19,000 where a driver with no cover for their own car complains about the at-fault driver's insurer (checked; an adjustment is due on 1 January 2027). AFCA does not take CTP complaints (checked).
- Between drivers: the NSW Local Court Small Claims Division, QCAT in Queensland (up to $25,000), the Magistrates' Court in Victoria, or the local or magistrates court elsewhere [VERIFY limit and fee]. Limitation is usually 6 years for car damage and contract, shorter in the Northern Territory [VERIFY].`;

export const CAR_UK = `UNITED KINGDOM
- Cover: comprehensive; third party, fire and theft; third party only. Say whether England and Wales, Scotland or Northern Ireland applies.
- Law: Consumer Insurance (Disclosure and Representations) Act 2012. A consumer must take reasonable care not to misrepresent. If a misrepresentation was deliberate or reckless the insurer can cancel the policy from the start and refuse every claim; if careless, its remedy follows what it would have done had it known, which often means a proportionate payment; if reasonable, none. Insurance Act 2015: claims must be paid within a reasonable time (s 13A), and a term with no bearing on the actual loss cannot generally defeat it (s 11). Road Traffic Act 1988: insurance is compulsory (s 143), insurers must meet many third-party judgments even where they could refuse their own customer (s 151), and drivers must stop, exchange details and in some cases report to the police within 24 hours (s 170).
- Regulator's rules: an insurer must handle claims promptly and fairly and not unreasonably reject one (FCA Handbook, ICOBS 8.1), and must deliver good outcomes (Consumer Duty). The FCA's 2024 review said a first write-off offer should be the insurer's best estimate of market value, and criticised blanket deductions (checked). A renewal price may not exceed the price for an equivalent new customer (ICOBS 6B).
- Path: complain to the insurer, which has 8 weeks to send a final response; then the Financial Ombudsman Service, free, and binding on the insurer if you accept, within 6 months of the final response. Its limit is £455,000 for complaints referred from 1 April 2026 about events since 1 April 2019 (checked). It hears complaints about your own insurer, not normally the other driver's.
- Uninsured or untraced drivers: the Motor Insurers' Bureau (MIB). Report a hit-and-run to the police within 14 days and before claiming; claim within 3 years for injury and 6 years for property damage, 5 in Scotland (checked). Damage by an untraced driver is generally only covered where someone was also significantly injured, with an excess [VERIFY].
- Court: small claims in England and Wales go up to £10,000, with an issue fee of £35 to £455 and a hearing fee of £27 to £346 (checked). Scotland uses simple procedure up to £5,000; Northern Ireland has its own route [VERIFY]. Limitation is usually 6 years, or 5 in Scotland, for damage and 3 years for injury.`;

export const CAR_US = `UNITED STATES
- State law governs. Ask for the state, and whether this is a first-party claim (your own insurer) or a third-party claim (the other driver's insurer), because third-party claimants have fewer direct rights in many states.
- Cover: liability (bodily injury and property damage); collision; comprehensive; uninsured and underinsured motorist (UM/UIM); personal injury protection (PIP) or medical payments; rental; gap.
- Claims rules: most states have adopted some version of the NAIC Unfair Claims Settlement Practices model. The model is not law by itself: find the state's version. The model regulation has the insurer acknowledge a claim in 15 days, accept or deny within 21 days of proof of loss, name the policy provision when it denies, itemize every deduction, and include your deductible in its recovery demand if you ask (checked).
- California (10 CCR 2695.5 to 2695.8): answer within 15 calendar days, accept or deny within 40, explain delays every 30, pay within 30 of acceptance; a total loss payment includes taxes and transfer fees; the insurer may not require a particular shop; small claims up to $12,500 for individuals, filing fee $30 to $100 (checked). Texas (Insurance Code ch 542): 15 days to acknowledge, 15 business days to decide, 5 business days to pay, with interest for lateness [VERIFY]. New York: a written good-faith offer or denial and reasons for delay are required by regulation, and no-fault notice is due within 30 days (checked).
- Path: the adjuster's supervisor; the policy's appraisal clause for a dispute about value; a complaint to the state insurance department, free, which enforces its rules but usually does not decide fault or value; small claims court or a lawsuit. Limits, fees and limitation periods differ by state, and a policy can shorten the time to sue its own insurer [VERIFY].
- Price and records: if a consumer report such as a claims history led to a higher price or refusal, the insurer must send an adverse action notice (Fair Credit Reporting Act, 15 U.S.C. 1681m); you can get the report free within 60 days and dispute errors, normally answered in 30 days (1681i) (checked).`;

export const CAR_EU = `EUROPEAN UNION
- Ask for the member state. EU law sets the third-party cover; national law decides fault, repairs, your own damage (casco) cover, non-disclosure and limitation [VERIFY].
- Law: Motor Insurance Directive 2009/103/EC, as amended by Directive (EU) 2021/2118. You can claim directly against the at-fault vehicle's insurer. It must send a reasoned offer, or a reasoned reply if it disputes the claim, within 3 months, or owe interest (checked). Minimum third-party cover is EUR 6,450,000 per accident or EUR 1,300,000 per victim for injury, and EUR 1,300,000 per accident for property, adjusted over time (checked).
- Uninsured or unidentified vehicles: the national guarantee fund. Damage by an unidentified vehicle can be excluded unless someone was significantly injured, and an excess of up to EUR 500 can apply (checked).
- Accident in another EU country: deal with the insurer's claims representative in your own country; if there is none, or no reasoned reply in 3 months, go to your country's compensation body (checked).
- Record: you can ask at any time for a claims-history statement covering at least 5 years, due within 15 days, and another insurer may not treat it worse for coming from a different member state (checked).
- Path: the insurer's complaints service; the national insurance ombudsman or alternative dispute body, with FIN-NET to find one across borders; the national court, or the European Small Claims Procedure for cross-border claims up to EUR 5,000. Limitation periods are national and can be short [VERIFY].`;

export const CAR_CA = `CANADA
- Auto insurance is provincial. British Columbia, Saskatchewan and Manitoba have public basic insurers (ICBC, SGI, MPI). In Quebec the SAAQ covers injury whoever was at fault and private insurers cover damage. Elsewhere private insurers cover both.
- Ontario: Insurance Act and the Fault Determination Rules (R.R.O. 1990, Reg. 668), which set fault by the type of collision and ignore weather, road conditions and the point of contact (checked). Under direct compensation your own insurer pays for the damage you were not at fault for, unless you opted out with the OPCF 49 form, available since 1 January 2024 (checked). Small Claims Court takes claims up to $50,000 since 1 October 2025, filing fee $108 (checked). The basic limitation period is 2 years [VERIFY].
- British Columbia: to dispute fault, ask the claims representative, then the manager, then the Responsibility Review Team for its detailed assessment (form CL722). You then have 90 days from the date it was issued to file with the Civil Resolution Tribunal (checked). Treat that date as final: the tribunal has said it cannot extend it.
- Alberta: the Care-First system applies to accidents from 1 January 2027 and removes most rights to sue; earlier accidents stay under the old rules (checked).
- Path for private insurers: the claims manager; the insurer's complaint officer, for a final position letter; the General Insurance OmbudService (GIO), free and independent; the provincial regulator (FSRA in Ontario, AMF in Quebec) for conduct. Many policies have an appraisal or dispute resolution condition for the amount of a loss [VERIFY].`;

export const CAR_SG = `SINGAPORE
- Cover: comprehensive; third party, fire and theft; third party only. Compulsory cover under the Motor Vehicles (Third-Party Risks and Compensation) Act 1960 is for death and injury, not damage to property.
- Reporting: under the industry's Motor Claims Framework, report every accident to your insurer within 24 hours or by the end of the next working day, however minor and even if you settle privately, and take the car to an approved reporting centre or authorised workshop (checked). Late reporting can cost you the claim or your no-claim discount, but an insurer cannot refuse an injured third party's claim because its policyholder did not report (checked).
- Path: the insurer; then FIDReC, which mediates disputes with your own insurer and can adjudicate up to S$150,000 per claim for cases filed from 1 July 2024 (checked). For car damage claims below S$3,000 against the other driver's insurer, the FIDReC-NIMA scheme comes before court (checked). FIDReC's fees and filing time limit: [VERIFY].
- Court: follow the State Courts' pre-action protocol for motor accidents first. The Small Claims Tribunals generally do not take vehicle accident damage [VERIFY]. Limitation is usually 6 years for damage and 3 years for injury [VERIFY].
- Uninsured or untraced drivers: the Motor Insurers' Bureau of Singapore covers injury and death, not damage to property (checked).`;

/** All the country anchors, for the skills that work anywhere. One paragraph: no blank lines. */
export const CAR_ANCHORS = `COUNTRY ANCHORS (use only the one for the place given; for any other country, name the kind of body to look for and mark it [VERIFY])
${CAR_AU}
${CAR_UK}
${CAR_US}
${CAR_EU}
${CAR_CA}
${CAR_SG}`;

export const INJURY_AU = `AUSTRALIA (state and territory CTP schemes)
- New South Wales, Motor Accident Injuries Act 2017 (NSW): claim within 28 days for weekly income payments to run from the day after the accident, and in any case within 3 months; a damages claim is due within 3 years. Disputes go to the insurer's internal review, then the Personal Injury Commission.
- Victoria, Transport Accident Act 1986 (Vic): claim to the Transport Accident Commission (TAC) within 1 year of the accident or of the injury showing; common law damages generally within 6 years, and only for a serious injury (checked).
- Queensland, Motor Accident Insurance Act 1994 (Qld): give the Notice of Accident Claim by the earlier of 9 months after the accident (or first symptoms) and 1 month after first seeing a lawyer about it; within 3 months to the Nominal Defendant if the vehicle cannot be identified (checked).
- Other states and territories have their own schemes and limits [VERIFY]. AFCA does not take CTP complaints (checked).`;

export const INJURY_UK = `UNITED KINGDOM
- England and Wales: adults in a car can claim online through Official Injury Claim, without a lawyer, where the injury is worth up to £5,000 and the whole claim up to £10,000. Whiplash lasting up to 2 years is paid on a fixed tariff, with higher figures for accidents from 31 May 2025 (checked). Children, cyclists, motorcyclists and pedestrians use other routes.
- Limitation is usually 3 years from the accident or from knowing of the injury; for a child it runs from 18.
- Uninsured or untraced driver: the MIB, within 3 years, with a hit-and-run reported to the police within 14 days and before claiming (checked). Scotland and Northern Ireland have their own procedures.`;

export const INJURY_US = `UNITED STATES
- No-fault states pay medical costs and part of lost wages through personal injury protection (PIP) whoever was at fault, and limit the right to sue. Florida (s. 627.736): first treatment within 14 days, up to $10,000, or $2,500 without an emergency medical condition (checked). New York (Regulation 68): written notice within 30 days, medical bills within 45 days, lost earnings within 90 days (checked).
- Elsewhere the claim is against the at-fault driver's liability insurer, or your own UM/UIM cover. Limitation differs by state and can be short, and shorter again for government vehicles [VERIFY].
- A health plan, Medicare or Medicaid may be owed repayment out of any settlement: check before signing.`;

export const INJURY_CA = `CANADA
- Ontario, Statutory Accident Benefits Schedule (O. Reg. 34/10): tell your insurer within 7 days or as soon as practicable, return the application within 30 days of getting the forms, and dispute a refusal at the Licence Appeal Tribunal within 2 years (checked). For policies starting or renewed from 1 July 2026 only medical, rehabilitation and attendant care benefits are automatic; income replacement and others are optional (checked). A claim against the at-fault driver has its own notice rules, threshold and deductible [VERIFY].
- British Columbia: Enhanced Care benefits through ICBC for accidents from 1 May 2021, with disputes to the Civil Resolution Tribunal; most rights to sue are removed. Quebec: the SAAQ, whoever was at fault. Manitoba and Saskatchewan have public schemes [VERIFY limits].
- Alberta: Care-First applies to accidents from 1 January 2027, with its own tribunal; you can still sue in limited cases, such as an at-fault driver convicted of a serious driving offence (checked).`;

export const INJURY_EU = `EUROPEAN UNION
- Claim directly against the at-fault vehicle's insurer, which owes a reasoned offer or reply within 3 months (checked). Passengers, pedestrians and cyclists are covered by the at-fault vehicle's compulsory insurance. Uninsured or unidentified vehicle: the national guarantee fund.
- How injury is valued, and limitation, are national and can be short [VERIFY].`;

export const INJURY_SG = `SINGAPORE
- Claim against the at-fault driver's insurer under the State Courts' personal injury pre-action protocol. Insurance for injury is compulsory. If the driver is uninsured or untraced, apply to the Motor Insurers' Bureau of Singapore. Limitation is usually 3 years [VERIFY].`;

export const INJURY_ANCHORS = `COUNTRY ANCHORS (use only the one for the place of the accident; for any other country, name the kind of body to look for and mark it [VERIFY])
${INJURY_AU}
${INJURY_UK}
${INJURY_US}
${INJURY_CA}
${INJURY_EU}
${INJURY_SG}`;

/** Sources, named once and listed by every skill that relies on them. */
export const SRC = {
  policy: {
    citation: 'The policy schedule, full policy wording and the insurer’s letters supplied by the person',
    authority: 'primary',
    note: 'The cover, exclusions, excess and reasons that matter are the ones in these documents. The skill quotes them before applying any law.',
  },
  auIca: {
    citation: 'Insurance Contracts Act 1984 (Cth)',
    authority: 'primary',
    publisher: 'Commonwealth of Australia',
    jurisdiction: 'au',
    url: 'https://www.legislation.gov.au',
    note: 'Utmost good faith, consumer misrepresentation, conduct that did not cause the loss, cancellation and interest on late payment.',
  },
  auCode: {
    citation: 'General Insurance Code of Practice 2020 (Australia)',
    authority: 'guidance',
    publisher: 'Insurance Council of Australia',
    jurisdiction: 'au',
    url: 'https://insurancecouncil.com.au',
    note: 'Claim, repair and complaint standards for insurers that have signed up. Text of the October 2023 edition read in December 2026; a revised code was before ASIC.',
  },
  afca: {
    citation: 'AFCA Complaint Resolution Scheme Rules',
    authority: 'regulator',
    publisher: 'Australian Financial Complaints Authority',
    jurisdiction: 'au',
    url: 'https://www.afca.org.au',
    note: 'Who can complain, time limits and monetary limits, including claims by uninsured motorists. Limits are due to be adjusted on 1 January 2027.',
  },
  ukCidra: {
    citation: 'Consumer Insurance (Disclosure and Representations) Act 2012',
    authority: 'primary',
    publisher: 'UK Parliament',
    jurisdiction: 'uk',
    url: 'https://www.legislation.gov.uk',
    note: 'The consumer’s duty of reasonable care, and what an insurer may do about a careless, deliberate or reckless misrepresentation.',
  },
  ukIa: {
    citation: 'Insurance Act 2015',
    authority: 'primary',
    publisher: 'UK Parliament',
    jurisdiction: 'uk',
    url: 'https://www.legislation.gov.uk',
    note: 'Payment within a reasonable time, terms unconnected to the loss, fraudulent claims, and the fair presentation duty for business policies.',
  },
  ukRta: {
    citation: 'Road Traffic Act 1988',
    authority: 'primary',
    publisher: 'UK Parliament',
    jurisdiction: 'uk',
    url: 'https://www.legislation.gov.uk',
    note: 'Compulsory insurance, the insurer’s duty to meet third-party judgments, and the duty to stop, exchange details and report.',
  },
  ukIcobs: {
    citation: 'FCA Handbook, ICOBS (insurance conduct) and DISP (complaints)',
    authority: 'regulator',
    publisher: 'Financial Conduct Authority',
    jurisdiction: 'uk',
    url: 'https://www.handbook.fca.org.uk',
    note: 'Prompt and fair claims handling, renewal pricing, the eight-week complaint deadline and referral to the Ombudsman.',
  },
  ukFcaValuation: {
    citation: 'FCA multi-firm review of insurers’ valuation of vehicles (2024)',
    authority: 'guidance',
    publisher: 'Financial Conduct Authority',
    jurisdiction: 'uk',
    url: 'https://www.fca.org.uk',
    note: 'First offers should be a best estimate of market value; blanket deductions were criticised. Read in December 2026.',
  },
  ukFos: {
    citation: 'Financial Ombudsman Service approach to motor valuations, write-offs and award limits',
    authority: 'guidance',
    publisher: 'Financial Ombudsman Service',
    jurisdiction: 'uk',
    url: 'https://www.financial-ombudsman.org.uk',
    note: 'How the Ombudsman weighs trade guides and adverts, and its current award limit. Read in December 2026.',
  },
  ukMib: {
    citation: 'MIB Uninsured Drivers’ Agreement 2015 and Untraced Drivers’ Agreement 2017, with MIB claim guidance',
    authority: 'regulator',
    publisher: 'Motor Insurers’ Bureau',
    jurisdiction: 'uk',
    url: 'https://www.mib.org.uk',
    note: 'Compensation where the driver is uninsured or cannot be traced. The claim guidance was read in December 2026; check the agreements for exclusions.',
  },
  ukFees: {
    citation: 'Civil court fees (EX50)',
    authority: 'guidance',
    publisher: 'HM Courts and Tribunals Service',
    jurisdiction: 'uk',
    url: 'https://www.gov.uk',
    note: 'Issue and hearing fees for small claims in England and Wales, read in December 2026.',
  },
  naic: {
    citation: 'NAIC Unfair Property/Casualty Claims Settlement Practices Model Regulation',
    authority: 'guidance',
    publisher: 'National Association of Insurance Commissioners',
    jurisdiction: 'us',
    url: 'https://content.naic.org',
    note: 'A model that states adapt, not law by itself. Text read in December 2026. The state’s own statute and regulation decide.',
  },
  usCa: {
    citation: 'California Fair Claims Settlement Practices Regulations',
    authority: 'primary',
    publisher: 'California Department of Insurance',
    jurisdiction: 'us',
    url: 'https://www.insurance.ca.gov',
    note: 'Used as a worked state example of claim deadlines, total loss payments and choice of repair shop. Text read in December 2026.',
  },
  usTx: {
    citation: 'Texas Insurance Code, Chapter 542 (prompt payment of claims)',
    authority: 'primary',
    publisher: 'Texas Legislature',
    jurisdiction: 'us',
    url: 'https://statutes.capitol.texas.gov',
    note: 'A second state example of claim deadlines and interest for late payment. Confirm the day counts at source.',
  },
  usFcra: {
    citation: 'Fair Credit Reporting Act',
    authority: 'primary',
    publisher: 'United States Congress',
    jurisdiction: 'us',
    url: 'https://uscode.house.gov',
    note: 'Adverse action notices, free copies of a report and the right to dispute errors, including in insurance claims histories.',
  },
  usNyNf: {
    citation: 'New York Insurance Regulation 68 (no-fault) and Department of Financial Services consumer guidance',
    authority: 'regulator',
    publisher: 'New York State Department of Financial Services',
    jurisdiction: 'us',
    url: 'https://www.dfs.ny.gov',
    note: 'Notice, medical bill and lost earnings deadlines for no-fault claims. Guidance read in December 2026.',
  },
  usFlPip: {
    citation: 'Florida Motor Vehicle No-Fault Law',
    authority: 'primary',
    publisher: 'Florida Legislature',
    jurisdiction: 'us',
    url: 'https://www.leg.state.fl.us',
    note: 'The 14-day treatment rule and benefit limits. Text read in December 2026; repeal has been proposed more than once, so confirm it is in force.',
  },
  euMid: {
    citation: 'Directive 2009/103/EC on motor insurance, as amended by Directive (EU) 2021/2118',
    authority: 'primary',
    publisher: 'European Union',
    jurisdiction: 'eu',
    url: 'https://eur-lex.europa.eu',
    note: 'Direct claims, the three-month reasoned offer, minimum cover, guarantee funds, claims representatives and claims-history statements. National law fills in the rest.',
  },
  caOnIns: {
    citation: 'Insurance Act (Ontario) and Fault Determination Rules, R.R.O. 1990, Reg. 668',
    authority: 'primary',
    publisher: 'Government of Ontario',
    jurisdiction: 'ca',
    url: 'https://www.ontario.ca',
    note: 'Direct compensation for property damage and how fault is set between insurers. Regulation text read in December 2026.',
  },
  caSabs: {
    citation: 'Statutory Accident Benefits Schedule, O. Reg. 34/10 (Ontario)',
    authority: 'primary',
    publisher: 'Government of Ontario',
    jurisdiction: 'ca',
    url: 'https://www.ontario.ca',
    note: 'Notice, application and dispute deadlines, and the benefits that became optional from 1 July 2026. Text read in December 2026.',
  },
  caBc: {
    citation: 'ICBC responsibility dispute process and Civil Resolution Tribunal rules (British Columbia)',
    authority: 'regulator',
    publisher: 'ICBC and the Civil Resolution Tribunal',
    jurisdiction: 'ca',
    url: 'https://www.icbc.com',
    note: 'Internal review, the CL722 assessment and the 90 days to go to the tribunal. ICBC guidance read in December 2026.',
  },
  caGio: {
    citation: 'General Insurance OmbudService complaint process',
    authority: 'guidance',
    publisher: 'General Insurance OmbudService',
    jurisdiction: 'ca',
    url: 'https://giocanada.org',
    note: 'Free, independent help with home, auto and business insurance disputes after the insurer’s final position.',
  },
  sgMvtp: {
    citation: 'Motor Vehicles (Third-Party Risks and Compensation) Act 1960',
    authority: 'primary',
    publisher: 'Republic of Singapore',
    jurisdiction: 'sg',
    url: 'https://sso.agc.gov.sg',
    note: 'Compulsory cover for death and injury, and the limits on refusing an injured third party’s claim.',
  },
  sgMcf: {
    citation: 'Motor Claims Framework',
    authority: 'guidance',
    publisher: 'General Insurance Association of Singapore',
    jurisdiction: 'sg',
    url: 'https://gia.org.sg',
    note: 'The 24-hour or next working day reporting rule, written into motor policies. Read in December 2026.',
  },
  sgFidrec: {
    citation: 'FIDReC Terms of Reference and the FIDReC-NIMA scheme',
    authority: 'regulator',
    publisher: 'Financial Industry Disputes Resolution Centre',
    jurisdiction: 'sg',
    url: 'https://www.fidrec.com.sg',
    note: 'Mediation and adjudication of disputes with insurers, and the scheme for small non-injury accident claims.',
  },
  auNswCtp: {
    citation: 'Motor Accident Injuries Act 2017 (NSW)',
    authority: 'primary',
    publisher: 'New South Wales Government',
    jurisdiction: 'au',
    url: 'https://legislation.nsw.gov.au',
    note: 'Statutory benefits, damages and their time limits, and review by the Personal Injury Commission. Confirm the limits at source.',
  },
  auVicTac: {
    citation: 'Transport Accident Act 1986 (Vic)',
    authority: 'primary',
    publisher: 'Victorian Government',
    jurisdiction: 'au',
    url: 'https://www.legislation.vic.gov.au',
    note: 'The TAC scheme. Time limits taken from TAC policy pages in December 2026.',
  },
  auQldCtp: {
    citation: 'Motor Accident Insurance Act 1994 (Qld)',
    authority: 'primary',
    publisher: 'Queensland Government',
    jurisdiction: 'au',
    url: 'https://www.legislation.qld.gov.au',
    note: 'Notice of claim deadlines and the Nominal Defendant. Time limits confirmed on the regulator’s site in December 2026.',
  },
  ukOic: {
    citation: 'Civil Liability Act 2018 and the Whiplash Injury Regulations 2021, as amended',
    authority: 'primary',
    publisher: 'UK Parliament',
    jurisdiction: 'uk',
    url: 'https://www.legislation.gov.uk',
    note: 'The whiplash tariff for England and Wales, with the higher figures for accidents from 31 May 2025.',
  },
} satisfies Record<string, SkillSource>;
