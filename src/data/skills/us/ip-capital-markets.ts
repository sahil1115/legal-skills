import type { Skill } from '../../../types/skill';

/**
 * US intellectual property litigation and capital markets skills.
 */
export const usIpCapitalMarketsSkills: Skill[] = [
  {
    id: 'us-patent-claim-chart-builder',
    name: 'Patent Infringement Claim Chart',
    description: 'Builds an element-by-element infringement claim chart for a US patent against an accused product, with gaps flagged.',
    jurisdiction: 'us',
    category: 'litigation',
    tags: ['assessment', 'disputes', 'intellectual-property', 'patents', 'claim-charts'],
    industries: ['technology', 'healthcare'],
    sources: [
      { citation: 'Patent Act (Title 35, United States Code)', authority: 'primary', publisher: 'United States Congress', jurisdiction: 'us', url: 'https://www.uspto.gov', note: 'Direct, induced and contributory infringement, and remedies.' },
      { citation: 'Phillips v. AWH Corp. (Federal Circuit, en banc)', authority: 'primary', publisher: 'United States Court of Appeals for the Federal Circuit', jurisdiction: 'us', url: 'https://www.cafc.uscourts.gov', note: 'The framework for claim construction: claims read in light of the specification and prosecution history.' },
      { citation: 'Warner-Jenkinson Co. v. Hilton Davis Chemical Co. (US Supreme Court)', authority: 'primary', publisher: 'Supreme Court of the United States', jurisdiction: 'us', url: 'https://www.supremecourt.gov', note: 'The doctrine of equivalents applied element by element, and prosecution history estoppel.' },
      { citation: 'Local patent rules of the district courts', authority: 'regulator', publisher: 'United States District Courts', jurisdiction: 'us', url: 'https://www.uscourts.gov', note: 'Several districts require infringement contentions in a prescribed chart form. Check the local rules of the forum.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['global-freedom-to-operate-triage', 'us-claim-deadline-calculator', 'us-local-rules-formatter', 'global-ip-chain-of-title-audit'],
    whatItDoes:
      'Breaks each asserted claim of a US patent into its limitations and maps each limitation to evidence about the accused product — product documentation, source code descriptions, images, test results, marketing materials — quoting the evidence and citing where it came from. It marks each limitation as literally met, met under the doctrine of equivalents (with the function-way-result analysis), not met, or needing more evidence, and it flags terms where the outcome depends on claim construction, showing how each likely construction changes the result. It also considers indirect infringement and who performs each step of a method claim. The chart is written to be used either as a pre-suit analysis or as a draft of infringement contentions.',
    whenToUse:
      'Before sending a notice letter or filing a patent infringement complaint, when preparing infringement contentions under a district\'s local patent rules, when assessing an infringement allegation received, and when evaluating patents for licensing or acquisition.',
    inputs: [
      { name: 'Patent', description: 'The patent with claims, specification and, if available, the prosecution history.', required: true },
      { name: 'Asserted claims', description: 'The claims to chart, independent and dependent.', required: true },
      { name: 'Accused product evidence', description: 'Documentation, images, code descriptions, test results and marketing material, each with a reference.', required: true },
      { name: 'Side represented', description: 'Patent owner or accused infringer.' },
      { name: 'Forum', description: 'The court and its local patent rules, if contentions are being prepared.' },
    ],
    outputs: [
      { name: 'Claim chart', description: 'Each limitation mapped to quoted evidence, with a status.' },
      { name: 'Construction issues', description: 'Terms whose construction affects the result, with likely constructions and the effect of each.' },
      { name: 'Equivalents analysis', description: 'For limitations not literally met, function-way-result and estoppel risk.' },
      { name: 'Indirect and divided infringement', description: 'Who performs each step, and inducement or contributory infringement theories.' },
      { name: 'Evidence gaps', description: 'Limitations needing more evidence, with how to obtain it.' },
    ],
    prompt: `You are a US patent litigator building an infringement claim chart. Every mapping must be traceable to evidence and honest about claim construction.

INPUTS
- Patent: <claims, specification, prosecution history if available>
- Asserted claims: <independent and dependent claims to chart>
- Accused product evidence: <documentation, images, code descriptions, test results, marketing, each with a reference>
- Side represented (optional): <patent owner / accused infringer>
- Forum (optional): <court and local patent rules>

TASK
1. PARSE CLAIMS. Break each asserted claim into numbered limitations exactly as written, including the preamble. Note whether the preamble is likely limiting [VERIFY].
2. TERMS. Identify terms that may need construction: coined terms, terms defined in the specification, means-plus-function language, and terms narrowed or argued during prosecution. For each, give likely constructions with support from the intrinsic record.
3. MAP. For each limitation, quote the evidence that meets it with the reference. Mark: LITERALLY MET, MET UNDER EQUIVALENTS, NOT MET, or EVIDENCE NEEDED.
4. EQUIVALENTS. For limitations not literally met, analyse whether the accused element performs substantially the same function in substantially the same way to achieve substantially the same result, and flag prosecution history estoppel, claim vitiation and dedication-disclosure risks.
5. CONSTRUCTION SENSITIVITY. For each construction issue, show how the result changes under each construction.
6. METHOD CLAIMS AND INDIRECT INFRINGEMENT. Identify who performs each step. If steps are performed by different actors, flag divided infringement issues. Consider inducement and contributory infringement theories and the knowledge required.
7. DEPENDENT CLAIMS. Chart the additional limitations in each dependent claim.
8. GAPS. List limitations needing evidence and how to obtain it (purchase and testing, teardown, discovery).

RULES
- Never claim that a limitation is met without quoted evidence and a reference.
- Do not rely on marketing material alone for technical limitations if better evidence is available; flag weak evidence.
- Do not state conclusions on validity; note invalidity risks only as context for construction.
- If preparing contentions, follow the local rule's required format and mark format requirements [VERIFY local rules].
- Ethical constraint: a complaint requires a reasonable pre-filing inquiry; flag where the chart would not support one.

OUTPUT FORMAT
Start with a summary: claims charted, claims with every limitation met or arguably met, and the decisive construction issues. Then: 1. Claim chart per claim (table: Limitation | Evidence quoted | Source | Status | Notes). 2. Construction issues. 3. Equivalents analysis. 4. Method steps and indirect infringement. 5. Evidence gaps and how to fill them.`,
    example: {
      scenario:
        'A patent owner is evaluating whether a competitor\'s smart thermostat infringes three claims of its patent on adaptive scheduling, using product manuals, an app teardown report and marketing videos.',
      result:
        'Charts for three claims with claim 1 fully mapped, a construction issue on "occupancy pattern" that changes one limitation from met to not met under the narrower reading, an equivalents argument for a server-side step, a divided infringement flag because users perform one step, and an evidence plan for a hardware teardown.',
    },
  },
  {
    id: 'us-ipo-terms-benchmarker',
    name: 'IPO Terms Benchmarker',
    description: 'Benchmarks proposed US IPO terms and governance against comparable deals you supply, flagging outliers.',
    jurisdiction: 'us',
    category: 'corporate',
    tags: ['research', 'corporate-transactions', 'capital-markets', 'ipo', 'benchmarking'],
    industries: ['financial-services', 'technology'],
    sources: [
      { citation: 'Securities Act of 1933', authority: 'primary', publisher: 'United States Congress', jurisdiction: 'us', url: 'https://www.sec.gov', note: 'Registration and prospectus liability for public offerings.' },
      { citation: 'SEC EDGAR filings (registration statements and prospectuses)', authority: 'regulator', publisher: 'U.S. Securities and Exchange Commission', jurisdiction: 'us', url: 'https://www.sec.gov', note: 'The source for comparable deal terms. The skill benchmarks only against comparables the user supplies from filings.' },
      { citation: 'FINRA Corporate Financing Rule', authority: 'regulator', publisher: 'Financial Industry Regulatory Authority', jurisdiction: 'us', url: 'https://www.finra.org', note: 'Review of underwriting terms and arrangements in public offerings.' },
      { citation: 'NYSE and Nasdaq listing standards', authority: 'regulator', publisher: 'New York Stock Exchange and Nasdaq', jurisdiction: 'us', url: 'https://www.nasdaq.com', note: 'Governance requirements and controlled company exemptions.' },
    ],
    lastReviewed: '2026-12-09',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['us-sec-disclosure-trigger', 'us-delaware-corporate-approval-planner', 'us-private-offering-exemption'],
    whatItDoes:
      'Compares the proposed terms of a US initial public offering with a set of comparable deals that the user supplies from public filings. It covers offering structure (primary and secondary split, greenshoe, directed share programme), underwriting economics, lock-up length and early release triggers, and governance at listing: dual-class structure and sunset, classified board, controlled company exemptions, exclusive forum, written consent and special meeting rights, and anti-takeover provisions. For each term it shows the comparable range and where the proposal sits, flags outliers that investors or proxy advisers are likely to resist, and suggests how to justify or adjust each one. It never invents market data.',
    whenToUse:
      'When an issuer and its counsel are settling governance documents and offering terms before filing, when negotiating lock-ups and underwriting terms with the banks, and when preparing for investor and proxy adviser scrutiny of governance at listing.',
    inputs: [
      { name: 'Proposed terms', description: 'The issuer\'s proposed offering terms and governance provisions.', required: true },
      { name: 'Comparable deals', description: 'Terms from comparable IPOs taken from filings, with the source for each (company, filing, date).', required: true },
      { name: 'Issuer profile', description: 'Sector, size, ownership (founder, sponsor, controlled), and exchange.', required: true },
      { name: 'Investor feedback', description: 'Any feedback from testing-the-waters meetings or banks.' },
    ],
    outputs: [
      { name: 'Benchmark table', description: 'Each term with the proposal, the comparable range and the position.' },
      { name: 'Outlier flags', description: 'Terms outside the comparable range or likely to attract investor or proxy adviser opposition.' },
      { name: 'Justification notes', description: 'How to support or adjust each outlier.' },
      { name: 'Data quality notes', description: 'Gaps and limits in the comparable set.' },
    ],
    prompt: `You are a US capital markets lawyer benchmarking proposed IPO terms against comparable deals. You use only the comparable data supplied and are explicit about its limits.

INPUTS
- Proposed terms: <offering terms and governance provisions>
- Comparable deals: <terms from comparable IPOs, each with company, filing and date>
- Issuer profile: <sector, size, ownership, exchange>
- Investor feedback (optional): <testing-the-waters or bank feedback>

TASK
1. NORMALISE. Organise the comparable data by term. Note which comparables lack data for a term, and which differ materially from the issuer (size, ownership, sector, date).
2. OFFERING TERMS. Benchmark primary and secondary split, greenshoe, directed share programme, underwriting discount, and other underwriter arrangements.
3. LOCK-UP. Benchmark lock-up length, staggered or performance-based early releases, carve-outs, and who is bound.
4. GOVERNANCE. Benchmark dual-class or multi-class shares and any sunset, classified board, controlled company status and exemptions used, director removal, written consent, special meetings, supermajority requirements, exclusive forum and federal forum provisions, and other anti-takeover provisions.
5. POSITION. For each term, show the comparable range (minimum, typical, maximum, with counts) and where the proposal sits: WITHIN, AT EDGE, or OUTLIER.
6. INVESTOR VIEW. Flag outliers likely to attract institutional investor or proxy adviser opposition, and why, describing policies in general terms and marking specific policy positions [VERIFY current policy].
7. JUSTIFY OR ADJUST. For each outlier, suggest a justification tied to the issuer's profile, or a modification (for example a sunset), and the disclosure that would accompany it.
8. DATA QUALITY. Note limits: sample size, age of deals, and comparability.

RULES
- Use only the comparable data supplied. Never add deals, figures or market statistics from memory. If a term has fewer than three data points, say the benchmark is weak.
- Cite the comparable source for every range.
- Distinguish legal requirements (listing standards, securities law) from market practice, and mark legal requirements [VERIFY].
- Do not give a valuation or pricing view.

OUTPUT FORMAT
Start with a summary: outliers by priority and the main data limitations. Then: 1. Benchmark table (Term | Proposal | Comparable range | Count | Position | Sources). 2. Outlier flags with investor view. 3. Justification and adjustment notes. 4. Data quality notes.`,
    example: {
      scenario:
        'A founder-controlled software company plans a Nasdaq IPO with a 10-vote high-vote class with no sunset, a classified board and a 180-day lock-up; counsel supplies terms from 14 comparable technology IPOs.',
      result:
        'A benchmark table showing that 9 of 14 comparables with dual-class shares include a sunset, flagging the no-sunset structure and the classified board as outliers likely to draw opposition, a lock-up within range but without the performance-based early release used in 8 comparables, and suggested time-based sunset options.',
    },
  },
];
