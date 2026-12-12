/**
 * Situations people bring to the finder, recognised from plain words.
 *
 * Keyword ranking alone misreads the most common, most urgent situations:
 * "we got sued" shares no words with "Complaint Answer Builder", and "fired
 * while pregnant" says nothing about discrimination. An intent names the
 * situation, puts the skills that handle it first (the place a person
 * mentions still decides which jurisdiction's version leads), and points to
 * the agent that runs the whole workflow, where there is one.
 *
 * Order matters: the first intent that matches names the situation, so put
 * specific situations before general ones. `npm run eval:finder` checks the
 * finder against real phrasings; add a case there when adding an intent.
 */
export interface Intent {
  id: string;
  /** Shown in the finder: "Reading this as: {label}". */
  label: string;
  /** Tested against the lowercased query. */
  patterns: RegExp[];
  /** Skills that handle it, best first. Ids must exist (the audit checks). */
  skills: string[];
  /** The agent that runs the whole workflow, if one does. */
  agentId?: string;
}

/** Someone's relative, so that "an employee died" is not read as an estate. */
const RELATIVE =
  '(?:father|mother|dad|mum|mom|parents?|husband|wife|spouse|partner|brother|sister|son|daughter|uncle|aunt|grand(?:father|mother|parents?)|widow(?:er)?|client)';

export const INTENTS: Intent[] = [
  {
    // "will" is also a verb, so a will is only recognised next to a word that makes it a document.
    id: 'estate-contest',
    label: 'A dispute over a will or trust',
    patterns: [
      /\b(?:contest|challeng|disput|overturn|invalidat)\w* (?:a |an |the |his |her |my |their |this )?(?:\w+'s )?(?:\w+ )?(?:will|trust|inheritance)\b/,
      /\b(?:cut|left|written) out of (?:a |the |his |her |my |their )?(?:\w+'s )?(?:will|estate|inheritance)\b/,
      /\b(?:disinherit\w*|undue influence|family provision|inheritance act)\b/,
    ],
    skills: [
      'us-will-trust-contest-assessor',
      'uk-inheritance-act-claim-assessor',
      'global-capacity-undue-influence-file',
      'uk-will-validity-checker',
      'au-estate-plan-testamentary-trust',
    ],
  },
  {
    id: 'special-needs-planning',
    label: 'Providing for someone with a disability',
    patterns: [/\b(?:special|supplemental) needs (?:trust|plan\w*)\b/, /\bable account\b/],
    skills: ['us-special-needs-trust-planner', 'us-retirement-beneficiary-planner', 'us-trust-administration-roadmap'],
  },
  {
    id: 'digital-estate',
    label: 'Crypto and online accounts after a death',
    patterns: [
      /\b(?:crypto\w*|bitcoin|digital assets?|online accounts?|passwords?)\b.*\b(?:die|dies|died|death|executor|inherit\w*|estate plan\w*|(?:my|his|her|a) will)\b/,
    ],
    skills: ['global-digital-assets-estate-planner', 'global-executor-checklist', 'global-estate-planning-intake'],
  },
  {
    id: 'incapacity-planning',
    label: 'Planning for illness or incapacity',
    patterns: [
      /\b(?:lasting |enduring |durable )?powers? of attorney\b/,
      /\b(?:living will|advance (?:health ?care |medical )?directive|health ?care (?:proxy|agent|directive))\b/,
    ],
    skills: [
      'us-durable-power-of-attorney-drafter',
      'us-advance-health-care-directive-builder',
      'global-capacity-undue-influence-file',
      'global-estate-planning-intake',
      'sg-estate-succession-planner',
      'au-estate-plan-testamentary-trust',
    ],
  },
  {
    id: 'estate-cross-border',
    label: 'An estate in more than one country',
    patterns: [
      /\b(?:estate (?:plan\w*|tax)|inherit\w*|succession|wills?|heirs?|forced heirship)\b.*\b(?:abroad|overseas|foreign|cross-border|(?:two|several|multiple|different|other|another) countr(?:y|ies)|non-?resident)\b/,
      /\b(?:abroad|overseas|foreign|cross-border|(?:two|several|multiple|different|another) countr(?:y|ies)|non-?resident)\b.*\b(?:estate (?:plan\w*|tax)|inherit\w*|succession|heirs?|(?:a|his|her|their|my) will)\b/,
      /\bforced heirship\b/,
    ],
    skills: [
      'cross-succession-planner',
      'eu-succession-regulation-planner',
      'us-nonresident-estate-tax-planner',
      'cross-foreign-trust-classifier',
      'sg-estate-succession-planner',
    ],
  },
  {
    id: 'estate-tax',
    label: 'Tax on an estate or gift',
    patterns: [
      /\b(?:estate|inheritance|gift|death|generation-skipping|gst transfer) (?:tax(?:es)?|dut(?:y|ies))\b/,
      /\b(?:form 706|portability election|deceased spousal)\b/,
    ],
    skills: [
      'us-estate-gift-tax-exposure',
      'uk-inheritance-tax-planner',
      'us-portability-form-706-planner',
      'us-irrevocable-trust-selector',
      'us-nonresident-estate-tax-planner',
      'ca-estate-probate-trust-planner',
    ],
  },
  {
    id: 'estate-administration',
    label: 'Dealing with an estate after a death',
    patterns: [
      /\b(?:executors?|executrix|probate|letters of administration|intestate|intestacy)\b/,
      new RegExp(`\\b${RELATIVE} (?:has |have |had |just |recently )*(?:died|passed away)\\b`),
      /\bdied without (?:a |leaving a )?will\b/,
      /\b(?:deceased|decedent)(?:'s)? (?:estate|person)\b/,
    ],
    skills: [
      'global-executor-checklist',
      'us-probate-administration-planner',
      'us-portability-form-706-planner',
      'us-fiduciary-accounting-builder',
      'uk-inheritance-tax-planner',
      'ca-estate-probate-trust-planner',
      'sg-estate-succession-planner',
    ],
  },
  {
    id: 'family-business-succession',
    label: 'Passing on a family business',
    patterns: [
      /\bfamily (?:business|company|farm)\b.*\b(?:succession|retir\w*|next generation|children|kids|son|daughter|pass\w*|hand\w*)\b/,
      /\b(?:succession|pass\w*|hand\w*|leav\w*)\b.*\bfamily (?:business|company|farm)\b/,
      /\bbusiness succession\b/,
    ],
    skills: [
      'global-family-business-succession-planner',
      'uk-inheritance-tax-planner',
      'us-irrevocable-trust-selector',
      'ca-estate-probate-trust-planner',
      'global-shareholders-agreement-reviewer',
    ],
  },
  {
    id: 'trusts',
    label: 'Setting up or running a trust',
    patterns: [
      /\b(?:living|revocable|irrevocable|family|testamentary|discretionary|unit|offshore|foreign|grantor|charitable|children'?s) trusts?\b/,
      /\b(?:(?<!(?:bankruptcy|security|indenture|note|pension) )trustees?|decant\w*)\b/,
      /\b(?:set up|setting up|create|creating|draft|drafting|amend|amending|modify|modifying|change|changing|fund|funding) (?:a |an |the |my |our |his |her )?trusts?\b/,
    ],
    skills: [
      'us-revocable-living-trust-drafter',
      'us-trust-administration-roadmap',
      'us-irrevocable-trust-selector',
      'us-trust-modification-decanting',
      'cross-foreign-trust-classifier',
      'au-estate-plan-testamentary-trust',
      'ca-estate-probate-trust-planner',
    ],
  },
  {
    id: 'estate-planning',
    label: 'Making a will or estate plan',
    patterns: [
      /\bestate[- ]plan(?:s|ning|ner)?\b/,
      /\b(?:last will|will and testament|wills and trusts|will or (?:a )?trust|pour-?over will|codicils?)\b/,
      /\b(?:write|writing|make|making|draft|drafting|update|updating|review|reviewing|check|checking|need|needs|needing|want|wants|prepare|preparing|sign|signing|change|changing|rewrite) (?:an? |the |my |our |his |her |their )?(?:\w+'s )?(?:new |old |existing |simple |english )?wills?\b(?! (?:be|have|need|not|it|we|they|i|you)\b)/,
      /\b(?:beneficiary designations?|testator|testamentary)\b/,
    ],
    skills: [
      'global-estate-planning-intake',
      'us-will-drafter',
      'uk-will-validity-checker',
      'us-estate-plan-reviewer',
      'us-revocable-living-trust-drafter',
      'au-estate-plan-testamentary-trust',
      'ca-estate-probate-trust-planner',
      'sg-estate-succession-planner',
      'eu-succession-regulation-planner',
    ],
  },
  {
    id: 'demand-received',
    label: 'Responding to a demand or cease-and-desist',
    patterns: [
      /\b(?:got|received|been sent|sent us|served with|have) (?:a |an )?(?:cease[- ]and[- ]desist|demand letter|letter before (?:action|claim)|legal threat)/,
      /\bcease[- ]and[- ]desist (?:letter )?(?:from|against us|to us)\b/,
      /\bthreaten(?:s|ing|ed)? (?:to sue|legal action|litigation|proceedings)\b/,
    ],
    skills: [
      'us-demand-letter-responder',
      'global-early-case-assessment',
      'us-litigation-hold-builder',
      'global-settlement-position-analyser',
    ],
  },
  {
    id: 'being-sued',
    label: 'Being sued',
    patterns: [
      /\b(?:we|i|they|company|business|client) (?:got|was|were|are being|have been|has been|is being) sued\b/,
      /\bsued (?:us|me|our)\b/,
      /\bsuing (?:us|me|our)\b/,
      /\b(?:served|received|got) (?:with )?(?:a |the )?(?:lawsuit|complaint|summons|claim form|writ|statement of claim)\b/,
      /\blawsuit (?:against|filed against) (?:us|me|our)\b/,
      /\b(?:defend|defending|respond to|answer) (?:a |the |this )?(?:lawsuit|claim|complaint)\b/,
    ],
    skills: [
      'us-complaint-answer-builder',
      'global-early-case-assessment',
      'us-litigation-hold-builder',
      'global-chronology-builder',
      'us-claim-deadline-calculator',
      'global-settlement-position-analyser',
    ],
    agentId: 'agent-dispute-strategy',
  },
  {
    // A step inside litigation, not the dispute as a whole, so no agent.
    id: 'court-motion',
    label: 'A court motion',
    patterns: [
      /\bmo(?:tion|ve|ving)s? (?:to|for) (?:dismiss|strike|compel|stay|transfer|remand|amend|summary)\b/,
      /\bsummary judg\w*/,
      /\b(?:oppos\w*|respond\w* to|reply to|draft\w*|fil\w*|brief\w*) (?:a |an |the |their |our )?(?:\w+ ){0,2}motions?\b/,
    ],
    skills: [
      'us-complaint-answer-builder',
      'global-submission-stress-test',
      'us-local-rules-formatter',
      'us-discovery-response-builder',
      'global-early-case-assessment',
    ],
  },
  {
    id: 'unpaid',
    label: 'Getting paid what you are owed',
    patterns: [
      /\b(?:won'?t|will not|refuses? to|refusing to|didn'?t|did not|hasn'?t|has not|haven'?t|have not|never) (?:pay|paid)\b/,
      /\b(?:unpaid|overdue|outstanding) (?:invoice|invoices|bill|bills|fees|debt|payment|payments)\b/,
      /\bowes? (?:us|me|our)\b/,
      /\b(?:chase|chasing|recover|recovering|collect|collecting) (?:a |an |the |our )?(?:debt|payment|money|invoice)/,
    ],
    skills: [
      'global-demand-letter-drafter',
      'global-early-case-assessment',
      'us-collection-alternatives-planner',
      'global-settlement-position-analyser',
      'global-chronology-builder',
    ],
    agentId: 'agent-dispute-strategy',
  },
  {
    id: 'contract-breach',
    label: 'A breach of contract',
    patterns: [
      /\b(?:in |is in |are in )?breach(?:ed|ing)? (?:of )?(?:the |our |a |an |its |their |this )?(?:\w+ )?(?:contract|agreement|terms|warranty|sla|service levels?)\b/,
      /\b(?:failed|fails|failing|refuses?|refusing) to (?:deliver|perform|supply)\b/,
    ],
    skills: [
      'global-early-case-assessment',
      'global-demand-letter-drafter',
      'global-liability-indemnity-analyser',
      'global-termination-notice-planner',
      'global-force-majeure-hardship-assessor',
      'global-settlement-position-analyser',
    ],
    agentId: 'agent-dispute-strategy',
  },
  {
    id: 'contract-exit',
    label: 'Ending a contract',
    patterns: [
      /\b(?:terminat\w*|exit|exiting|end|ending|get out of|cancel\w*|walk away from) (?:a |an |the |our |this |that |their )?(?:\w+ )?(?:contract|agreement|deal|relationship with)\b/,
    ],
    skills: [
      'global-termination-notice-planner',
      'global-force-majeure-hardship-assessor',
      'global-contract-key-terms-summary',
      'global-obligation-extraction',
      'global-contract-amendment-drafter',
    ],
  },
  {
    id: 'ip-misuse',
    label: 'Someone is using your IP',
    patterns: [
      /\b(?:using|copied|copying|stole|stolen|ripped off|ripping off|infring\w*|imitat\w*) (?:our|my) (?:trade ?mark|brand|logo|name|copyright|content|design|patent|product|website|photos?)\b/,
      /\b(?:trade ?mark|copyright|patent) infring/,
      /\b(?:counterfeit|knock-?off)s?\b/,
    ],
    skills: [
      'global-demand-letter-drafter',
      'us-trademark-clearance-triage',
      'us-dmca-takedown-triage',
      'us-patent-claim-chart-builder',
      'global-ip-chain-of-title-audit',
    ],
    agentId: 'agent-dispute-strategy',
  },
  {
    id: 'data-breach',
    label: 'A data breach or cyber incident',
    patterns: [
      /\b(?:data|security|privacy|personal data|cyber) (?:breach|incident)\b/,
      /\bbreach (?:of|affecting|exposing|involving) (?:personal |customer |employee |patient )?(?:data|records|information|customers|employees)/,
      /\b(?:ransomware|malware|phishing|cyber ?-?attack|hacked|hackers?|data leak|leaked (?:data|records|emails)|exposed (?:customer |personal )?(?:data|records))\b/,
    ],
    skills: [
      'cross-breach-notification-orchestrator',
      'eu-gdpr-breach-notification',
      'uk-gdpr-breach-assessor',
      'us-state-breach-notification-matrix',
      'au-privacy-ndb-assessor',
      'ca-privacy-breach-assessor',
      'sg-pdpc-breach-notifier',
      'eu-nis2-incident-reporting',
      'us-sec-cyber-8k-materiality-triage',
      'au-ransomware-payment-notification-triage',
    ],
    agentId: 'agent-breach-response',
  },
  {
    id: 'data-request',
    label: "A request for someone's personal data",
    patterns: [
      /\b(?:subject access|dsar|access request|erasure request|deletion request|rights request)\b/,
      /\b(?:all|copy of|what) (?:the )?(?:data|information|personal data) (?:we|you) (?:hold|have|keep|store)\b/,
      /\b(?:delete|erase) (?:my|their|his|her|all) (?:data|information|account)\b/,
      /\bright to (?:be forgotten|erasure|deletion|access|know)\b/,
    ],
    skills: ['global-data-rights-request-handler', 'uk-sar-exemption-triage', 'us-privacy-request-router'],
  },
  {
    id: 'workplace-complaint',
    label: 'A workplace complaint to investigate',
    patterns: [
      /\b(?:complain\w*|grievance|allegations?|accus\w*|report\w*) (?:\w+ ){0,4}(?:harass\w*|bully\w*|misconduct|discriminat\w*|assault\w*)/,
      /\b(?:harassment|bullying|misconduct) (?:complaint|allegation|claim|investigation)s?\b/,
      /\binvestigat\w* (?:an? |the )?(?:employee|manager|complaint|allegation)/,
      /\b(?:employees?|staff|workers?|colleagues?|co-?workers?|team members?) (?:\w+ ){0,4}(?:harass\w*|bull(?:y|ied|ying)|assault\w*)/,
    ],
    skills: [
      'global-workplace-investigation-planner',
      'uk-worker-protection-harassment-audit',
      'ca-workplace-harassment-program-checker',
      'au-positive-duty-sexual-harassment-assessment',
      'sg-workplace-fairness-reviewer',
      'uk-acas-disciplinary-checker',
    ],
  },
  {
    id: 'discrimination',
    label: 'Dismissal with a discrimination risk',
    patterns: [
      /\b(?:pregnan\w*|maternity|paternity|parental leave|disabilit\w*|discriminat\w*|retaliat\w*|religio\w*|racis\w*|racial|age discrimination|sexual orientation|gender identity|medical leave|fmla)\b/,
      /\bdisabled (?:employee|worker|staff|person|people|applicant|candidate|colleague)s?\b/,
    ],
    skills: [
      'us-eeoc-charge-response-builder',
      'us-ada-fmla-interactive-process',
      'uk-employment-tribunal-risk',
      'au-unfair-dismissal-assessor',
      'ca-termination-entitlements',
      'sg-workplace-fairness-reviewer',
      'us-separation-agreement-reviewer',
    ],
  },
  {
    id: 'dismissal',
    label: 'Dismissing an employee',
    patterns: [
      // A person must be in view: a fire at the factory or a motion to dismiss is not this.
      /\b(?:fire|fired|firing|sack|sacked|dismiss|dismissed|dismissing|let go|letting go) (?:an? |the |our |my |this |that )?(?:\w+ )?(?:employee|staff|worker|manager|director|performer|someone|him|her|them)\b/,
      /\b(?:employee|staff|worker|manager|director|he|she|they) (?:was |were |is |are |has been |have been |got |being )?(?:fired|sacked|dismissed|let go)\b/,
      /\bterminat\w* (?:an? |the |our |my |his |her |their )?(?:employee|employment|staff|worker|contract of employment)/,
    ],
    skills: [
      'uk-employment-tribunal-risk',
      'au-unfair-dismissal-assessor',
      'ca-termination-entitlements',
      'us-separation-agreement-reviewer',
      'uk-acas-disciplinary-checker',
      'uk-employment-settlement-agreement-checker',
      'us-eeoc-charge-response-builder',
    ],
  },
  {
    id: 'acquisition',
    label: 'Buying a company',
    patterns: [
      /\b(?:buy|buying|acquire|acquiring|purchase|purchasing|take over|taking over) (?:a |an |the |another |this |that )?(?:\w+ )?(?:company|business|startup|competitor|target|subsidiary|shares)\b/,
      /\b(?:acquisition|takeover|m&a|due diligence|data room|share purchase|asset purchase)\b/,
    ],
    skills: [
      'global-due-diligence-review',
      'global-spa-warranty-disclosure-reviewer',
      'global-closing-checklist-builder',
      'global-acquisition-tax-risk-review',
      'cross-merger-filing-matrix',
      'us-hsr-threshold-tester',
      'uk-nsi-transaction-screener',
    ],
    agentId: 'agent-acquisition-review',
  },
  {
    id: 'regulatory-change',
    label: 'A new law or regulation',
    patterns: [
      /\b(?:new|upcoming|proposed|incoming|changing|recent) (?:law|laws|regulation|regulations|rules?|legislation|requirements?|guidance|directive|act)\b/,
      /\b(?:law|regulation|rules?|legislation) (?:is |are )?(?:changing|coming into force|takes? effect)\b/,
      /\b(?:regulatory (?:change|update|horizon)|horizon scan\w*|keep up with (?:the )?(?:law|regulation))\b/,
    ],
    skills: [
      'global-horizon-scanner',
      'global-regulation-obligation-mapper',
      'global-policy-drafter',
      'global-consultation-response-drafter',
    ],
    agentId: 'agent-regulatory-change',
  },
  {
    id: 'research',
    label: 'A legal research question',
    patterns: [
      /\b(?:research|legal memo|memo on|case law on)\b/,
      /\b(?:is|are|would|will) (?:it|this|that|a|an|the|our|my) (?:\w+ ){0,4}(?:enforceable|lawful|legal|valid|binding)\b/,
      /\bwhether (?:\w+ ){0,6}(?:enforceable|lawful|legal|valid|binding|liable)\b/,
    ],
    skills: ['global-legal-research', 'global-legal-memo-builder', 'global-citation-verifier', 'global-case-brief-builder'],
    agentId: 'agent-research-memo',
  },
  {
    id: 'contract-review',
    label: 'Reviewing a contract',
    patterns: [
      /\b(?:review|reviewing|check|checking|look over|looking over|redline|redlining|mark up|marking up|negotiate|negotiating|sign|signing) (?:an? |the |this |their |our |a vendor'?s? |a supplier'?s? |a customer'?s? )?(?:\w+ )?(?:contract|agreement|nda|msa|terms|dpa|sow|order form)\b/,
      /\b(?:nda|msa|master services agreement|non-disclosure agreement)\b/,
    ],
    skills: [
      'global-contract-triage',
      'global-smart-redline',
      'us-nda-reviewer',
      'global-contract-key-terms-summary',
      'global-liability-indemnity-analyser',
      'global-obligation-extraction',
    ],
    agentId: 'agent-contract-review',
  },
];

export const intentsById = new Map(INTENTS.map((i) => [i.id, i]));

/** What the finder understood from a description. */
export interface SituationReading {
  /** Every intent that matched, in priority order. The first names the situation. */
  intents: Intent[];
  /** The agent of the first matching intent that has one. */
  agentId?: string;
}

const EMPTY: SituationReading = { intents: [] };

export function readSituation(query: string): SituationReading {
  const text = query.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
  if (text.length < 3) return EMPTY;
  const intents = INTENTS.filter((intent) => intent.patterns.some((p) => p.test(text)));
  if (intents.length === 0) return EMPTY;
  return { intents, agentId: intents.find((i) => i.agentId)?.agentId };
}
