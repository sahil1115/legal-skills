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
import type { JurisdictionId } from '../types/skill';

export interface Intent {
  id: string;
  /** Shown in the finder: "Reading this as: {label}". */
  label: string;
  /**
   * The one place it arises in, where the wording names a body or law of that
   * place. Its practice area page hides it once another place is chosen, even
   * though a skill that works anywhere is in its list.
   */
  only?: JurisdictionId;
  /** Tested against the lowercased query. */
  patterns: RegExp[];
  /** Skills that handle it, best first. Ids must exist (the audit checks). */
  skills: string[];
  /** The agent that runs the whole workflow, if one does. */
  agentId?: string;
  /**
   * Set when no agent fits, so that a more general intent matching lower down
   * does not bring its own: a driver's £500 excess needs no litigation agent.
   */
  noAgent?: true;
}

/** Someone's relative, so that "an employee died" is not read as an estate. */
const RELATIVE =
  '(?:father|mother|dad|mum|mom|parents?|husband|wife|spouse|partner|brother|sister|son|daughter|uncle|aunt|grand(?:father|mother|parents?)|widow(?:er)?|client)';

/**
 * Health insurance situations. They come early because "won't pay" and
 * "refused" also belong to general intents further down, and a person whose
 * surgery claim was refused needs the health route, not debt recovery.
 */
const HEALTH_AGENT = 'agent-health-claim-appeal';

/** Care, treatment or medical cost — never "health and safety". */
const CARE =
  "(?:health(?! (?:and|&) safety)|medical(?! devices?)|dental|hospital|surgery|operation|mri|ct scan|x-?rays?|scans?|chemo\\w*|medications?|medicines?|prescriptions?|physio\\w*|therapy|treatments?|specialist|insulin|biologics?|rehab\\w*)";
/** A refusal, cut, delay or dispute. */
const REFUSED =
  "(?:den(?:y|ies|ied|ial)|reject\\w*|refus\\w*|declin\\w*|won't (?:pay|cover)|will not (?:pay|cover)|didn't (?:pay|cover)|did not (?:pay|cover)|not covered|underpaid|only paid part|appeal\\w*|disput\\w*|delay\\w*|stuck|no (?:answer|response|decision)|taking (?:weeks|months|too long))";
/** Someone who pays for care. */
const PAYER = '(?:insur\\w*|health plan|plan|claims?|cover(?:age)?|benefits?|policy)';
/** Situations that share those words but belong elsewhere. */
const NOT_HEALTH_CLAIM = "(?!.*\\b(?:malpractice|negligence|medical leave|sick leave|fmla|drug test\\w*|clinical trials?|workers'? comp\\w*))";

/**
 * Car insurance situations. They come before everything else, but each needs a
 * word for a car or a driver, so nothing is taken from the health or dispute
 * intents unless a vehicle is in the picture: "the insurer refused my claim"
 * alone still goes where it went before.
 */
const CAR_AGENT = 'agent-car-insurance-dispute';

/** A vehicle, or a phrase that only drivers use. */
const CAR =
  "(?:cars?|auto(?![- ]?renew\\w*)|automobiles?|motor|vehicles?|vans?|trucks?|utes?|suvs?|motor(?:bike|cycle)s?|mopeds?|windscreens?|windshields?|geico|icbc|(?:other |uninsured |at-fault )?(?:drivers?|motorists?)|driving|rear[- ]?end(?:ed)?|fender bender|roundabout|red light|(?:road|traffic) (?:traffic )?accidents?|dash ?cam)";
/** An accident. Means nothing here without a CAR word: software crashes too. */
const CRASH =
  "(?:crash\\w*|collisions?|collided|accidents?|rear[- ]?end(?:ed)?|fender bender|t-?boned|pile-?up|prang\\w*|(?:hit|scraped|bumped|scratched|reversed into|backed into|ran into|drove into) (?:my|me|our|his|her|by|a|the|someone|another))";
/** Vehicles and accidents that are someone else's problem: an employer's, a dealer's, a maker's. */
const NOT_CAR_CLAIM =
  "(?!.*\\b(?:employees?|fired|(?:fire|sack|dismiss) (?:him|her|them)|dealer\\w*|warrant(?:y|ies)|lemon|(?:product|vehicle|safety) recalls?|acqui(?:re|ring|sition)|startup)\\b)";
/** All of these, in any order. */
const car = (...parts: string[]) =>
  new RegExp(`^${NOT_CAR_CLAIM}${[CAR, ...parts].map((p) => `(?=.*(?<![\\w-])${p}(?!\\w))`).join('')}`);
const INSURER = '(?:insur\\w*|adjusters?|assessors?|claims?|polic(?:y|ies)|geico|icbc)';

export const INTENTS: Intent[] = [
  {
    id: 'car-rental-charge',
    label: 'A damage charge on a hire or rental car',
    patterns: [
      /\b(?:hire|hired|rental|rented|rent-a) (?:car|vehicle|van)s?\b.*\b(?:damag\w*|charg\w*|scratch\w*|dent\w*|excess|deductible|bill\w*|deposit|loss of use|waiver|accident|crash\w*)\b/,
      /\b(?:damag\w*|charg\w*|scratch\w*|dent\w*|bill\w*)\b.*\b(?:hire|hired|rental|rented) (?:car|vehicle|van)s?\b/,
      /\b(?:car|van) (?:hire|rental) (?:company|firm|desk|agency)\b.*\b(?:damag\w*|charg\w*|scratch\w*|dent\w*|excess|bill\w*)\b/,
    ],
    skills: ['global-rental-car-damage-charge', 'global-car-excess-loss-recovery', 'cross-car-accident-abroad'],
    noAgent: true,
  },
  {
    // Which country's law applies comes before anything else about the claim.
    id: 'car-abroad',
    label: 'A car accident abroad',
    patterns: [
      car(CRASH, '(?:abroad|overseas|(?:on|while on) (?:holiday|vacation)|(?:another|a foreign|different) country|foreign[- ](?:registered|plated?|car|driver|insurer|vehicle))'),
      /\bgreen card\b.*\b(?:car|accident|crash|motor|insur\w*)\b/,
    ],
    skills: ['cross-car-accident-abroad', 'eu-motor-claim-dispute', 'global-car-accident-injury-claim', 'global-rental-car-damage-charge'],
  },
  {
    id: 'car-uninsured',
    label: 'An uninsured or hit-and-run driver',
    patterns: [
      /\bhit[- ]and[- ]run\b/,
      /\b(?:uninsured|underinsured|untraced|unidentified|unlicen[sc]ed) (?:driver|motorist|vehicle|car|van|truck)s?\b/,
      /\b(?:driver|motorist|car|van|truck|someone|somebody|they|he|she|who)\b.*\b(?:hit|crash\w*|into|scraped)\b.*\b(?:drove (?:off|away)|fled|sped off|no insurance|not insured|uninsured|wasn't insured|isn't insured)\b/,
      /\b(?:driver|motorist)\b.*\b(?:has|had|have) no insurance\b/,
      /\b(?:motor insurers'? bureau|mib|nominal defendant)\b/,
    ],
    skills: [
      'global-car-uninsured-hit-run',
      'uk-mib-uninsured-untraced-claim',
      'us-pip-um-uim-claim',
      'au-ctp-injury-claim',
      'eu-motor-claim-dispute',
      'sg-motor-claim-dispute',
      'ca-auto-insurance-dispute',
    ],
    noAgent: true,
  },
  {
    id: 'car-theft',
    label: 'A stolen car claim',
    patterns: [car('(?:stolen|stole|theft|thie(?:f|ves)|car-?jack\\w*|broken into|keyless)')],
    skills: ['global-car-theft-claim', 'global-car-claim-denied-delayed', 'global-car-nondisclosure-exclusion', 'global-car-total-loss-valuation'],
  },
  {
    id: 'car-total-loss',
    label: 'A car written off or totaled',
    patterns: [car("(?:(?:writ\\w+|wrote) (?:it |my car |the car )?off|write-?offs?|written-off|total(?:l)?ed|total loss|salvage|actual cash value|market value|agreed value)")],
    skills: [
      'global-car-total-loss-valuation',
      'uk-car-insurance-complaint',
      'us-auto-insurance-claim-dispute',
      'au-car-insurance-dispute',
      'ca-auto-insurance-dispute',
      'global-car-claim-denied-delayed',
    ],
    agentId: CAR_AGENT,
  },
  {
    // Before fault and money: injury claims have the shortest notice periods.
    id: 'car-injury',
    label: 'An injury from a car accident',
    patterns: [
      /\bwhiplash\b/,
      /\b(?:ctp|green slip)\b/,
      /\b(?:accident benefits|statutory accident benefits|sabs|enhanced care|personal injury protection|no-fault (?:benefits?|insurance|claim))\b/,
      /\bpip\b.*\b(?:insur\w*|claim|accident|crash|benefits?|coverage)\b/,
      /\b(?:hit|knocked (?:down|over|off)|run over|struck) (?:\w+ ){0,3}by (?:a|an|the) (?:\w+ )?(?:car|van|truck|bus|motorbike|motorcycle|driver|lorry)\b/,
      car(CRASH, "(?:injur\\w*|hurt\\w*|broken|broke|fractur\\w*|concussion|neck|back pain|hospital|medical|treatment|physio\\w*|surgery|died|killed|pain|lost wages|off work|can't work|cannot work)"),
    ],
    skills: [
      'global-car-accident-injury-claim',
      'uk-road-injury-claim',
      'au-ctp-injury-claim',
      'us-pip-um-uim-claim',
      'ca-accident-benefits-dispute',
      'sg-motor-claim-dispute',
      'eu-motor-claim-dispute',
      'global-car-accident-first-steps',
    ],
    noAgent: true,
  },
  {
    id: 'car-demand',
    label: 'A demand to pay for car damage',
    patterns: [
      car("(?<!(?:send|sending|write|writing|draft|drafting) (?:a |an |the |my )?)(?:letters? of demand|demand letters?|demand(?:s|ed|ing)?|letter before (?:action|claim)|debt collectors?|court papers|(?:wants?|asking|telling|asked|told|tells) (?:me|us) (?:to pay|for)|says? (?:that )?(?:i|we) owe|claiming (?:against|from) (?:me|us)|(?:sue|sued|sues|suing) (?:me|us)|(?:being|got|was|been) sued|threaten\\w* (?:me|us|to sue|court|legal)|bill(?:ed|ing) (?:me|us))"),
    ],
    skills: ['global-car-demand-letter-response', 'global-car-accident-fault-dispute', 'us-demand-letter-responder', 'global-car-excess-loss-recovery'],
  },
  {
    id: 'car-fault',
    label: 'Who was at fault in a car accident',
    patterns: [
      car(CRASH, "(?:(?<!no[- ])fault|blam(?:e|es|ed|ing)|liab(?:le|ility)(?! (?:insurance|cover|policy|only))|50[/-]50|split (?:the )?(?:blame|liability|fault)|responsib\\w+|den(?:y|ies|ied|ying) (?:it|fault|liability|causing|hitting)|(?:changed|changing) (?:his|her|their) story|(?:lying|lied|lies) about)"),
      car("(?:at|my|whose|partly at|half at) fault"),
      car("(?:changed|changing) (?:his|her|their) (?:story|version)"),
      /\binsur\w* (?:\w+ ){0,6}(?:at fault|to blame)\b/,
    ],
    skills: [
      'global-car-accident-fault-dispute',
      'ca-auto-insurance-dispute',
      'uk-car-insurance-complaint',
      'au-car-insurance-dispute',
      'us-auto-insurance-claim-dispute',
      'sg-motor-claim-dispute',
      'eu-motor-claim-dispute',
      'global-car-demand-letter-response',
    ],
    agentId: CAR_AGENT,
  },
  {
    id: 'car-excess',
    label: 'Getting back your excess or deductible',
    patterns: [
      car("(?:excess|deductibles?)"),
      car("(?:sue|suing|claim (?:from|against)|recover\\w*|get (?:my )?money (?:back )?from|make) (?:\\w+ ){0,4}(?:drivers?|motorists?)"),
      car("(?:send|sending|write|writing|draft|drafting) (?:a |an |the |my )?(?:letters? of demand|demand letters?|demand|letter before (?:action|claim))"),
      // The other person will not pay. If an insurer is the one refusing, that is a claim dispute.
      new RegExp(`^(?!.*\\binsur)${car(CRASH, "(?:won't|will not|refus\\w* to|never|hasn't|didn't) (?:pay|paid)").source.slice(1)}`),
      /\b(?:diminished value|loss of use|uninsured loss(?:es)?)\b.*\b(?:car|vehicle|accident|driver|van)\b/,
    ],
    skills: ['global-car-excess-loss-recovery', 'global-car-accident-fault-dispute', 'global-demand-letter-drafter', 'global-car-insurance-complaint-letter'],
    noAgent: true,
  },
  {
    // An insurer has to be in view: a bad repair the person paid for is a consumer matter.
    id: 'car-repair',
    label: 'Repairs after a car insurance claim',
    patterns: [
      car(INSURER, "(?:repair\\w*|body ?shops?|panel ?beaters?|smash repair\\w*|garages?|mechanics?|aftermarket|non-(?:oem|genuine)|parts)"),
      /^(?=.*\binsur\w*)(?=.*\b(?:aftermarket|non-?(?:oem|genuine)|genuine|oem) parts\b)/,
      /\b(?:choose|pick|use) (?:my|our) own (?:repairer|body ?shop|garage|panel ?beater|mechanic)\b/,
    ],
    skills: [
      'global-car-repair-dispute',
      'uk-car-insurance-complaint',
      'au-car-insurance-dispute',
      'us-auto-insurance-claim-dispute',
      'ca-auto-insurance-dispute',
      'sg-motor-claim-dispute',
      'global-car-claim-denied-delayed',
    ],
  },
  {
    id: 'car-exclusion',
    label: 'A car insurance exclusion or disclosure dispute',
    patterns: [
      car(INSURER, "(?:non-?disclos\\w*|undisclosed|misrepresent\\w*|(?:didn't|did not|forgot to|failed to|never) (?:tell|told|disclose|declare|mention|say)|void(?:ed|ing)?|rescind\\w*|rescission|exclu(?:ded|sions?)|modif(?:ied|ications?)|named driver|unlisted driver|drink[- ]driv\\w*|drunk|over the limit|unroadworthy|ride-?share|uber|deliver(?:y|ies|ing|oo)|fraud\\w*|(?:lied|lying) (?:to|about))"),
    ],
    skills: [
      'global-car-nondisclosure-exclusion',
      'uk-car-insurance-complaint',
      'au-car-insurance-dispute',
      'us-auto-insurance-claim-dispute',
      'global-car-claim-denied-delayed',
      'global-car-insurance-complaint-letter',
    ],
  },
  {
    id: 'car-price',
    label: 'A car insurance price rise or cancellation',
    patterns: [
      car('insur\\w*', "(?:premiums?|price\\w*|quotes?|expensive|gone up|went up|goes up|going up|increas\\w*|doubled|tripled|hikes?|renew\\w*|non-?renew\\w*|cancel(?:l?ed|s|l?ing|l?ation)?|dropped (?:me|us)|black-?list\\w*|refus\\w* to (?:insure|cover|renew)|(?:won't|will not|no one will|nobody will) (?:insure|cover|renew) (?:me|us)|can't (?:get|find|afford)|no[- ]claims?|claims history)"),
      /\b(?:no[- ]claims? (?:bonus|discount)|ncb|clue report)\b/,
    ],
    skills: [
      'global-car-premium-cancellation',
      'us-auto-nonrenewal-rate-check',
      'uk-car-insurance-complaint',
      'au-car-insurance-dispute',
      'ca-auto-insurance-dispute',
      'eu-motor-claim-dispute',
      'sg-motor-claim-dispute',
    ],
    noAgent: true,
  },
  {
    id: 'car-claim-denied',
    label: 'A refused, slow or low car insurance claim',
    patterns: [
      car(INSURER, `(?:${REFUSED}|low(?:ball\\w*)?|too little|not enough|underpa\\w*|part(?:ial)? pay\\w*|ignor\\w*|stall\\w*|complain\\w*|(?:hasn't|has not|not) (?:paid|replied|responded|decided))`),
    ],
    skills: [
      'global-car-claim-denied-delayed',
      'uk-car-insurance-complaint',
      'au-car-insurance-dispute',
      'us-auto-insurance-claim-dispute',
      'ca-auto-insurance-dispute',
      'sg-motor-claim-dispute',
      'eu-motor-claim-dispute',
      'global-car-insurance-complaint-letter',
    ],
    agentId: CAR_AGENT,
  },
  {
    id: 'car-accident',
    label: 'What to do after a car accident',
    patterns: [
      car(CRASH),
      // "The accident" and "my insurer" together, unless it happened at work or on a wet floor.
      new RegExp(`^${NOT_CAR_CLAIM}(?!.*\\b(?:work\\w*|job|employer|slip\\w*|fell|travel|holiday)\\b)(?=.*\\baccidents?\\b)(?=.*\\binsur\\w*)`),
    ],
    skills: ['global-car-accident-first-steps', 'global-car-insurance-dispute-navigator', 'global-car-accident-fault-dispute', 'global-car-accident-injury-claim'],
  },
  {
    id: 'car-insurance',
    label: 'A car insurance problem',
    patterns: [/\b(?:car|auto|motor|vehicle|van|motorbike|motorcycle|truck) (?:insur\w*|claims?|cover|policy)\b/],
    skills: [
      'global-car-insurance-dispute-navigator',
      'uk-car-insurance-complaint',
      'au-car-insurance-dispute',
      'us-auto-insurance-claim-dispute',
      'ca-auto-insurance-dispute',
      'sg-motor-claim-dispute',
      'eu-motor-claim-dispute',
      'global-car-insurance-complaint-letter',
    ],
    agentId: CAR_AGENT,
  },
  {
    // "Medicare" is also Australia's public scheme: there, the place named keeps the US skill out.
    id: 'medicare-appeal',
    label: 'A Medicare denial or appeal',
    only: 'us',
    patterns: [/\bmedicare\b(?! levy)/, /\bpart d\b.*\b(?:drug|plan|denied|appeal)/, /\b(?:notice of medicare non-coverage|important message from medicare|qio)\b/],
    skills: ['us-medicare-appeal-planner', 'global-health-claim-denial-decoder', 'global-medical-necessity-evidence-pack'],
    agentId: HEALTH_AGENT,
  },
  {
    id: 'medicaid-appeal',
    label: 'A Medicaid denial or fair hearing',
    only: 'us',
    patterns: [/\b(?:medicaid|medi-cal|masshealth|tenncare)\b/, /\bfair hearing\b.*\b(?:benefits?|health|care|hours)\b/],
    skills: ['us-medicaid-fair-hearing', 'global-health-claim-denial-decoder', 'us-prior-authorization-denial'],
    agentId: HEALTH_AGENT,
  },
  {
    id: 'surprise-bill',
    label: 'A surprise medical bill',
    patterns: [
      /\bsurprise (?:medical |hospital )?bills?\b/,
      /\bbalance[- ]bill\w*/,
      /\bno surprises act\b/,
      /\bout[- ]of[- ]network\b/,
      /\bair ambulance\b/,
      /\bgood faith estimate\b/,
    ],
    skills: ['us-surprise-medical-bill-checker', 'us-medical-bill-financial-assistance', 'us-health-insurance-appeal-planner'],
    agentId: HEALTH_AGENT,
  },
  {
    // Before the general refusal intent: where the policy was sold decides the route, not where care happened.
    id: 'travel-medical',
    label: 'A travel insurance medical claim',
    patterns: [
      /\btravel (?:medical |health )?insur\w*\b.*\b(?:medical|hospital|doctor|ill|illness|sick|injur\w*|evacuat\w*|repatriat\w*|treatment|surgery|bills?|claims?)\b/,
      /\b(?:medical|hospital|doctor|treatment) (?:bills?|costs?|expenses?|treatment)? ?(?:abroad|overseas|on holiday|on vacation)\b/,
      /\b(?:medical evacuation|medevac|medical repatriation)\b/,
    ],
    skills: ['cross-travel-medical-claim-dispute', 'global-health-claim-appeal-letter', 'eu-cross-border-healthcare-reimbursement'],
    agentId: HEALTH_AGENT,
  },
  {
    id: 'cross-border-care',
    label: 'Treatment in another EU country',
    only: 'eu',
    patterns: [
      /\b(?:ehic|ghic|european health insurance card)\b/,
      /\bs2 (?:form|route|authori[sz]ation|funding)\b/,
      /\bs2\b.*\b(?:surgery|treatment|operation|care|hospital|refus\w*|denied|reject\w*)\b/,
      /\bcross[- ]border (?:health ?care|treatment|care)\b/,
      /\b(?:treatment|surgery|operation|care) in another (?:eu |eea )?(?:country|member state)\b/,
    ],
    skills: ['eu-cross-border-healthcare-reimbursement', 'cross-travel-medical-claim-dispute', 'global-health-claim-appeal-letter'],
    agentId: HEALTH_AGENT,
  },
  {
    id: 'continuing-healthcare',
    label: 'NHS Continuing Healthcare funding',
    only: 'uk',
    patterns: [
      /\bcontinuing (?:health ?care|care)\b/,
      /\bchc (?:funding|assessment|checklist|appeal)\b/,
      /\bdecision support tool\b/,
      /\b(?:nhs|council) (?:won't|will not|refuses? to|refused to) (?:\w+ ){0,2}(?:fund|pay)\b.*\bcare\b/,
      /\bcare home (?:fees|funding)\b/,
    ],
    skills: ['uk-nhs-continuing-healthcare-appeal', 'global-health-claim-denial-decoder', 'global-medical-necessity-evidence-pack'],
    agentId: HEALTH_AGENT,
  },
  {
    id: 'nhs-funding',
    label: 'The NHS refusing to fund a treatment',
    only: 'uk',
    patterns: [
      /\bindividual (?:patient )?funding requests?\b/,
      /\bifr\b/,
      /\bnhs\b.*\b(?:won't|will not|refus\w*|declin\w*|not) (?:\w+ ){0,2}(?:fund\w*|pay|commission\w*|available)\b/,
      /\bnice[- ](?:approved|recommended)\b/,
    ],
    skills: ['uk-nhs-individual-funding-request', 'global-medical-necessity-evidence-pack', 'uk-private-medical-insurance-complaint'],
    agentId: HEALTH_AGENT,
  },
  {
    id: 'provincial-health',
    label: 'A provincial health plan refusal',
    only: 'ca',
    patterns: [/\b(?:ohip|ramq|ahcip|health services appeal and review board)\b/, /\bout[- ]of[- ]country (?:prior approval|treatment|coverage)\b/],
    skills: ['ca-provincial-health-coverage-appeal', 'ca-group-benefits-claim-dispute', 'global-health-claim-denial-decoder'],
    agentId: HEALTH_AGENT,
  },
  {
    id: 'shield-plan',
    label: 'A Singapore Shield plan claim',
    only: 'sg',
    patterns: [/\b(?:integrated shield|shield plan|medishield|medisave)\b/],
    skills: ['sg-integrated-shield-claim-dispute', 'global-health-claim-appeal-letter', 'global-health-claim-denial-decoder'],
    agentId: HEALTH_AGENT,
  },
  {
    id: 'prior-authorization',
    label: 'Treatment refused approval in advance',
    patterns: [
      /\bprior (?:authori[sz]ations?|auths?|approvals?)\b/,
      /\bpre-?authori[sz]ations?\b/,
      /\bpre-?certifications?\b/,
      /\bstep therapy\b/,
      /\bpeer[- ]to[- ]peer\b/,
      /\b(?:needs?|requires?) (?:a )?pa\b/,
    ],
    skills: ['us-prior-authorization-denial', 'global-medical-necessity-evidence-pack', 'sg-integrated-shield-claim-dispute', 'uk-private-medical-insurance-complaint', 'us-health-insurance-appeal-planner'],
    agentId: HEALTH_AGENT,
  },
  {
    id: 'private-health-cover',
    label: 'A private health insurance dispute',
    patterns: [
      /\bprivate (?:health|medical) (?:insurance|insurer|fund|cover|policy)\b/,
      /\b(?:health|hospital|extras) (?:insurance |cover )?waiting periods?\b/,
      /\bpre-?existing (?:medical )?conditions?\b/,
      /\b(?:bupa|axa health|vitality health|aviva health|wpa|medibank|hcf|nib|great-west life|canada life|sun life|manulife)\b.*\b(?:claim|refus\w*|denied|declin\w*|reject\w*|cover\w*|pay)\b/,
      /\b(?:extended health|group benefits|special authori[sz]ation|paramedical)\b.*\b(?:claim|refus\w*|denied|declin\w*|reject\w*|cover\w*)\b/,
    ],
    skills: ['uk-private-medical-insurance-complaint', 'au-private-health-insurance-dispute', 'ca-group-benefits-claim-dispute', 'sg-integrated-shield-claim-dispute', 'us-health-insurance-appeal-planner', 'global-health-claim-denial-decoder'],
    agentId: HEALTH_AGENT,
  },
  {
    // A bill the person cannot pay, with no refusal in it. No agent: the bill review skill is the whole job.
    id: 'medical-bill',
    label: 'A medical bill you cannot pay',
    only: 'us',
    patterns: [
      /^(?!.*\btravel\b)(?=.*\b(?:my|our|a|the|huge|large|big|this) (?:medical|hospital|er|emergency room|ambulance|surgery) (?:bills?|debt|invoice)\b)/,
      /\bmedical (?:debt|collections?)\b/,
      /\bcharity care\b/,
      /\bhospital (?:financial assistance|charity|payment plan)\b/,
      /\bitemi[sz]ed (?:hospital |medical )?bill\b/,
      /\bcan't (?:afford|pay) (?:my |the |a |our )?(?:medical|hospital)\b/,
    ],
    skills: ['us-medical-bill-financial-assistance', 'us-surprise-medical-bill-checker', 'global-health-claim-denial-decoder'],
  },
  {
    id: 'health-claim-denied',
    label: 'A denied or disputed health insurance claim',
    patterns: [
      new RegExp(`^${NOT_HEALTH_CLAIM}(?=.*\\b${CARE})(?=.*\\b${REFUSED})(?=.*\\b${PAYER}\\b)`),
      /\b(?:not medically necessary|medical necessity|explanation of benefits|letter of medical necessity)\b/,
      /\b(?:health|medical|dental) (?:insurance|insurer|plan|claim)s? (?:appeal|dispute|complaint)\b/,
    ],
    skills: [
      'global-health-claim-denial-decoder',
      'global-health-claim-appeal-letter',
      'us-health-insurance-appeal-planner',
      'uk-private-medical-insurance-complaint',
      'au-private-health-insurance-dispute',
      'ca-group-benefits-claim-dispute',
      'sg-integrated-shield-claim-dispute',
      'global-medical-necessity-evidence-pack',
    ],
    agentId: HEALTH_AGENT,
  },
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
      /\blpas?\b/,
      /\b(?:living will|advance (?:health ?care |medical )?directive|health ?care (?:proxy|agent|directive))\b/,
    ],
    skills: [
      'us-durable-power-of-attorney-drafter',
      'uk-lasting-power-of-attorney-builder',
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
    agentId: 'agent-executor',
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
    id: 'prenup',
    label: 'A prenuptial or marital agreement',
    patterns: [/\b(?:pre-?nups?|prenuptial|post-?nuptial|marital agreement|premarital agreement)\b/],
    skills: ['us-prenuptial-agreement-reviewer', 'us-will-drafter', 'us-retirement-beneficiary-planner'],
  },
  {
    id: 'class-action',
    label: 'A class action',
    patterns: [/\bclass[- ]actions?\b/, /\b(?:putative|proposed) class\b/, /\bclass certification\b/, /\bmass arbitrations?\b/],
    skills: ['us-class-action-defense-planner', 'eu-representative-actions-readiness', 'us-complaint-answer-builder', 'us-litigation-hold-builder'],
  },
  {
    id: 'counterparty-bankruptcy',
    label: 'A customer or supplier in bankruptcy',
    patterns: [
      /\b(?:filed|filing|files|file) (?:for )?(?:chapter (?:7|11|13)|bankruptcy)\b/,
      /\b(?:chapter (?:7|11|13)|automatic stay|proof of claim|bar date|preference (?:claim|demand|action|payment)s?)\b/,
      /\b(?:went|gone|going) bankrupt\b/,
    ],
    skills: ['us-bankruptcy-creditor-response-planner', 'uk-statutory-demand-winding-up-response', 'global-termination-notice-planner', 'global-guarantee-reviewer'],
  },
  {
    id: 'injunction',
    label: 'Urgent court order to stop something',
    patterns: [/\b(?:tro|temporary restraining order|preliminary injunction|interim injunction|injunctive relief|emergency injunction|restraining order against (?:a |our |the )?(?:former|competitor|company))\b/, /\b(?:get|seek|obtain|apply for) an injunction\b/],
    skills: ['us-preliminary-injunction-planner', 'us-trade-secret-protection-audit', 'us-litigation-hold-builder'],
  },
  {
    id: 'trade-secret',
    label: 'Protecting trade secrets',
    patterns: [
      /\btrade secrets?\b/,
      /\b(?:took|taken|stole|stolen|downloaded|copied|emailed himself|emailed herself) (?:\w+ ){0,3}(?:customer list|client list|confidential (?:files|information|data)|source code|pricing (?:file|data))\b/,
    ],
    skills: ['us-trade-secret-protection-audit', 'us-preliminary-injunction-planner', 'us-non-compete-mapper'],
  },
  {
    id: 'appeal',
    label: 'Appealing a court decision',
    patterns: [
      /\bnotice of appeal\b/,
      /\binterlocutory appeal\b/,
      /\b(?:appeal|appealing) (?:the |a |an |this |that |our )?(?:judgment|verdict|jury verdict|ruling|court'?s? (?:order|decision|ruling)|order|dismissal)\b/,
    ],
    skills: ['us-appeal-preservation-planner', 'us-claim-deadline-calculator', 'global-submission-stress-test'],
  },
  {
    id: 'summary-judgment',
    label: 'A summary judgment motion',
    patterns: [/\bsummary judg\w*/, /\brule 56\b/],
    skills: ['us-summary-judgment-builder', 'global-submission-stress-test', 'us-local-rules-formatter', 'us-expert-daubert-challenge'],
  },
  {
    id: 'expert-challenge',
    label: 'Challenging or preparing an expert',
    patterns: [/\b(?:daubert|frye|rule 702)\b/, /\b(?:expert (?:report|witness|testimony|opinion))s?\b/],
    skills: ['us-expert-daubert-challenge', 'us-deposition-outline-builder', 'global-submission-stress-test'],
  },
  {
    id: 'sec-wells',
    label: 'An SEC Wells notice',
    patterns: [/\bwells (?:notice|submission|process|letter|call)\b/, /\bsec enforcement\b/],
    skills: ['us-sec-wells-response-planner', 'us-regulatory-investigation-response', 'us-sec-disclosure-trigger'],
  },
  {
    id: 'trademark-opposition',
    label: 'Opposing or defending a trademark application',
    patterns: [
      /\bttab\b/,
      /\b(?:oppos\w*|cancel\w*|block\w*|challeng\w*) (?:\w+ ){0,4}trade ?mark (?:application|registration|filing)s?\b/,
      /\btrade ?mark (?:\w+ ){0,3}(?:opposition|cancellation|application (?:was )?published)\b/,
    ],
    skills: ['us-trademark-opposition-planner', 'us-trademark-clearance-triage', 'global-demand-letter-drafter'],
  },
  {
    id: 'arbitration-start',
    label: 'Starting or answering an arbitration',
    patterns: [
      /\b(?:start|starting|commence|commencing|begin|bring|bringing|file|filing|initiate|initiating) (?:an |the |a )?arbitration\b/,
      /\b(?:request|notice) (?:for|of) arbitration\b/,
      /\bemergency arbitrator\b/,
      /\b(?:icc|lcia|siac|hkiac|icdr|uncitral) (?:arbitration|rules|case|claim)\b/,
    ],
    skills: ['global-arbitration-commencement-planner', 'global-arbitration-issues-matrix', 'global-arbitrator-conflict-check', 'sg-siac-clause-builder'],
  },
  {
    id: 'mediation',
    label: 'Preparing for a mediation',
    patterns: [/\bmediat(?:ion|or|ing)\b/, /\bmediation statement\b/],
    skills: ['global-mediation-statement-builder', 'global-settlement-position-analyser', 'global-settlement-agreement-reviewer'],
  },
  {
    id: 'service-abroad',
    label: 'Serving court papers abroad',
    patterns: [
      /\bhague (?:service )?convention\b/,
      /\bservice of process\b/,
      /\bserv(?:e|ing) (?:\w+ ){0,4}(?:abroad|overseas|in another country|outside the (?:us|uk|country))\b/,
      /\bserv(?:e|ing) (?:a |the |our |this )?(?:lawsuit|complaint|claim form|claim|summons|proceedings|court papers|papers) on (?:\w+ ){0,4}(?:in|based in|located in) (?!the same)\w+/,
    ],
    skills: ['cross-service-of-process-planner', 'cross-judgment-award-enforcement-planner', 'us-complaint-answer-builder'],
  },
  {
    id: 'privilege-cross-border',
    label: 'Privilege across countries',
    patterns: [
      /\bin-?house (?:counsel|lawyers?|legal)\b.*\bprivilege\w*/,
      /\bprivilege\w* (?:\w+ ){0,4}(?:in|across) (?:\w+ ){0,3}(?:countries|jurisdictions|europe|the eu|germany|france|the uk|england)\b/,
      /\b(?:akzo|legal professional privilege)\b/,
    ],
    skills: ['cross-privilege-assessor', 'us-privilege-log-builder', 'cross-dawn-raid-response'],
  },
  {
    id: 'conflict-check',
    label: 'A conflict of interest check',
    patterns: [
      /\bconflicts? (?:check|checks|search|clearance|waiver)\b/,
      /\b(?:new client|new matter|lateral (?:hire|partner|lawyer))\b.*\bconflict/,
      /\bcan (?:we|our firm|the firm) act (?:for|against)\b/,
    ],
    skills: ['global-conflict-check', 'global-engagement-letter-builder', 'global-legal-intake-triage'],
  },
  {
    id: 'company-formation',
    label: 'Starting a company',
    patterns: [
      /\b(?:form|forming|set up|setting up|start|starting|incorporat\w*|register|registering|open|opening) (?:a |an |my |our |the )?(?:new )?(?:company|startup|start-up|business|llc|corporation|c corp|s corp)\b/,
      /\b(?:llc|s corp|c corp|s corporation|c corporation) (?:or|vs\.?|versus)\b/,
      /\b(?:which|what) (?:entity|business structure|type of company)\b/,
    ],
    skills: ['us-entity-formation-selector', 'us-safe-convertible-note-reviewer', 'global-shareholders-agreement-reviewer'],
  },
  {
    id: 'venture-round',
    label: 'Raising a priced equity round',
    patterns: [/\bseries [a-d]\b/, /\bpriced (?:equity )?round\b/, /\b(?:vc|venture capital|venture) (?:term sheet|round|financing|investment)\b/, /\bliquidation preference\b/, /\bnvca\b/],
    skills: ['us-priced-equity-round-reviewer', 'us-safe-convertible-note-reviewer', 'us-private-offering-exemption', 'global-equity-incentive-plan-reviewer'],
  },
  {
    id: 'equity-incentives',
    label: 'Stock options and equity incentives',
    patterns: [/\b(?:stock|share) options?\b/, /\b(?:option|equity|incentive|share|stock) (?:plan|pool|grant|scheme|award)s?\b/, /\b(?:rsus?|emi options?|409a|esop)\b/],
    skills: ['global-equity-incentive-plan-reviewer', 'us-priced-equity-round-reviewer', 'global-employment-contract-reviewer'],
  },
  {
    id: 'letter-of-intent',
    label: 'A letter of intent or heads of terms',
    patterns: [/\b(?:letter of intent|lois?|heads of terms|heads of agreement|memorandum of understanding|mou)\b/],
    skills: ['global-loi-heads-of-terms-drafter', 'global-due-diligence-review', 'cross-merger-filing-matrix'],
  },
  {
    id: 'joint-venture',
    label: 'A joint venture',
    patterns: [/\bjoint ventures?\b/, /\bjv (?:agreement|partner|company)s?\b/],
    skills: ['global-joint-venture-agreement-reviewer', 'global-shareholders-agreement-reviewer', 'cross-merger-filing-matrix'],
  },
  {
    id: 'ip-licence',
    label: 'Licensing IP or technology',
    patterns: [
      /\b(?:patent|technology|software|ip|know-how|trade ?mark|brand) licen[cs](?:e|es|ing)\b/,
      /\blicen[cs](?:e|ing) (?:in |out )?(?:our |a |the |their |its )?(?:patents?|technology|ip|know-how|trade ?marks?|brand)\b/,
    ],
    skills: ['global-ip-technology-licence-reviewer', 'global-ip-chain-of-title-audit', 'global-freedom-to-operate-triage'],
  },
  {
    id: 'construction',
    label: 'A construction contract or project',
    patterns: [/\b(?:construction|building|engineering|epc) (?:contract|project|dispute|claim|subcontract)s?\b/, /\b(?:jct|nec4|fidic|aia a201)\b/, /\bextension of time\b/],
    skills: ['global-construction-contract-reviewer', 'au-security-of-payment-claim-planner', 'global-liability-indemnity-analyser'],
  },
  {
    id: 'residential-eviction',
    label: 'Ending a residential tenancy',
    patterns: [
      /\bevict\w*\b/,
      /\b(?:section (?:21|8)|possession) notices?\b/,
      /\btenants? (?:won'?t|will not|refuses? to|refusing to) (?:leave|move out|pay)\b/,
      /\brenters'? rights act\b/,
    ],
    skills: ['uk-residential-possession-notice-checker', 'global-demand-letter-drafter'],
  },
  {
    id: 'sales-tax',
    label: 'Sales tax registration and nexus',
    patterns: [/\bsales tax\b/, /\b(?:economic )?nexus\b/, /\bwayfair\b/, /\bmarketplace facilitator\b/],
    skills: ['us-sales-tax-nexus-tester', 'us-fifty-state-survey', 'us-state-residency-audit-defense'],
  },
  {
    id: 'safety-inspection',
    label: 'A workplace safety inspection',
    patterns: [/\bosha\b/, /\b(?:safety|workplace) inspect\w*/, /\bsafety (?:citation|violation)s?\b/],
    skills: ['us-osha-inspection-citation-response', 'au-whs-incident-assessor', 'us-litigation-hold-builder'],
  },
  {
    id: 'medical-device',
    label: 'Bringing a medical device to market',
    patterns: [/\bmedical devices?\b/, /\b(?:510\(k\)|510k|de novo|fda (?:clearance|approval|device))\b/, /\b(?:health|medical) (?:app|software) (?:\w+ ){0,3}(?:fda|regulat\w*)\b/],
    skills: ['us-fda-device-pathway-planner', 'eu-mdr-device-classification-planner', 'us-hipaa-baa-breach-assessor'],
  },
  {
    id: 'biometrics',
    label: 'Collecting biometric data',
    patterns: [/\b(?:biometric\w*|bipa|fingerprint\w*|face scans?|facial recognition|face recognition|voiceprints?)\b/],
    skills: ['us-bipa-biometric-privacy-screener', 'us-cppa-risk-admt-cyber-compliance', 'global-privacy-notice-reviewer'],
  },
  {
    id: 'cookies',
    label: 'Cookies and tracking consent',
    patterns: [/\bcookies?\b/, /\b(?:cookie|consent) banners?\b/, /\btracking (?:pixels?|scripts?|tags?)\b/],
    skills: ['eu-cookie-consent-auditor', 'uk-pecr-cookies-marketing-checker', 'global-privacy-notice-reviewer'],
  },
  {
    id: 'records-retention',
    label: 'How long to keep records',
    patterns: [/\b(?:records? retention|document retention|data retention|retention (?:schedule|policy|period)s?)\b/, /\bhow long (?:do|should|must|can) (?:we|i|you|companies) (?:keep|retain|store)\b/],
    skills: ['global-records-retention-schedule-builder', 'us-litigation-hold-builder', 'eu-dpia-ropa-builder'],
  },
  {
    id: 'e-signature',
    label: 'Signing documents electronically',
    patterns: [/\b(?:e-?signatures?|e-?sign(?:ed|ing)?|electronic(?:ally)? sign\w*|electronic signatures?|docusign|wet ink|sign (?:\w+ ){0,3}electronically)\b/],
    skills: ['cross-electronic-signature-checker', 'global-closing-checklist-builder', 'global-board-minutes-drafter'],
  },
  // ---- Tax. The specific US situations come before the general IRS one, so they name the situation.
  {
    id: 'payroll-tax-liability',
    label: 'Personal liability for unpaid payroll taxes',
    patterns: [
      /\btrust fund (?:recovery )?penalt(?:y|ies)\b/,
      /\b(?:unpaid|unremitted|missed|late) (?:payroll|employment|withholding) tax(?:es)?\b/,
      /\bresponsible (?:person|officer)\b.*\btax/,
      /\bletter 1153\b/,
    ],
    skills: ['us-trust-fund-recovery-penalty', 'us-collection-alternatives-planner', 'us-penalty-abatement-request'],
  },
  {
    id: 'tax-debt',
    label: 'Tax debt you cannot pay',
    patterns: [
      /\b(?:irs|tax) (?:levy|levies|liens?|garnish\w*|seiz\w*|collection notices?|debt)\b/,
      /\b(?:offer in compromise|installment agreement|instalment agreement|currently not collectible|collection due process|cdp hearing)\b/,
      /\b(?:owe|owes|owed|owing) (?:the )?(?:irs|back taxes)\b/,
      /\b(?:levy|levies|levied|garnish\w*)\b.*\b(?:bank|wages?|accounts?|property|salary)\b/,
      /\b(?:can'?t|cannot|unable to) (?:afford to )?pay (?:my |our |the )?(?:tax|taxes|irs|tax bill)\b/,
    ],
    skills: ['us-collection-alternatives-planner', 'us-penalty-abatement-request', 'us-trust-fund-recovery-penalty'],
  },
  {
    id: 'tax-penalty',
    label: 'Challenging a tax penalty',
    patterns: [
      /\b(?:tax|irs|hmrc|late[- ]filing|late[- ]payment|failure[- ]to[- ](?:file|pay)|accuracy[- ]related|inaccuracy) penalt(?:y|ies)\b/,
      /\bpenalt(?:y|ies) (?:abatement|appeal|waiver|relief)\b/,
      /\bpenalt(?:y|ies) for (?:a |an |the |our |my )?(?:late|inaccurate|incorrect|careless|deliberate|missed|unfiled)\b/,
      /\bfirst[- ]time abate\w*/,
      /\breasonable (?:cause|excuse)\b.*\b(?:penalt\w*|irs|hmrc|tax)\b/,
    ],
    skills: ['us-penalty-abatement-request', 'uk-hmrc-penalty-challenge', 'us-international-information-penalties'],
  },
  {
    id: 'undeclared-income',
    label: 'Undeclared income or offshore accounts',
    patterns: [
      /\b(?:undeclared|unreported|undisclosed) (?:\w+ )?(?:income|gains?|tax|offshore|foreign|bank accounts?)\b/,
      /\b(?:fbar|fatca|form (?:5471|8938|3520))\b/,
      /\b(?:voluntary|tax) disclosure\b/,
      /\b(?:never|not|didn'?t|did not|haven'?t|have not|failed to) (?:declare|declared|report|reported|disclose|disclosed) (?:\w+ ){0,3}(?:income|gains?|profits?|earnings|accounts?)\b/,
      /\b(?:worldwide disclosure facility|let property campaign|contractual disclosure facility|streamlined (?:filing|procedures?))\b/,
      /\bforeign (?:bank )?accounts? (?:\w+ ){0,4}(?:irs|tax|report\w*|declar\w*)\b/,
    ],
    skills: ['us-international-information-penalties', 'uk-hmrc-disclosure-route-selector', 'uk-hmrc-penalty-challenge'],
  },
  {
    id: 'transfer-pricing',
    label: 'Transfer pricing and double tax',
    patterns: [
      /\btransfer pricing\b/,
      /\b(?:intercompany|intra-?group|related[- ]party) (?:pricing|charges?|transactions?|loans?|royalt\w*)\b/,
      /\b(?:advance pricing (?:agreement|arrangement)|mutual agreement procedure)\b/,
      /\bpermanent establishment\b/,
    ],
    skills: ['global-transfer-pricing-audit-defense', 'global-map-apa-planner', 'global-permanent-establishment-risk', 'global-acquisition-tax-risk-review'],
    agentId: 'agent-transfer-pricing',
  },
  {
    id: 'double-tax',
    label: 'The same income taxed in two countries',
    patterns: [
      /\bdouble(?:[- ]tax\w*| taxed)\b/,
      /\btaxed twice\b/,
      /\btax(?:ed|es)? (?:\w+ ){0,3}(?:in|by) (?:two|both|multiple|several|different) countries\b/,
      /\btax treat(?:y|ies)\b/,
    ],
    skills: ['global-map-apa-planner', 'global-treaty-residence-tiebreaker', 'global-permanent-establishment-risk'],
  },
  {
    id: 'tax-residence',
    label: 'Where you are resident for tax',
    patterns: [
      /\b(?:tax )?residen(?:cy|ce) (?:audit|test|questionnaire|tie-?breaker)\b/,
      /\b(?:dual(?:ly)?|two countries'?) (?:tax )?residen\w*/,
      /\bresident for tax\b/,
      /\bdomicile (?:audit|change)\b/,
      /\b(?:moved|moving|move) (?:out of|from) (?:new york|california|massachusetts|new jersey)\b.*\btax/,
    ],
    skills: ['global-treaty-residence-tiebreaker', 'us-state-residency-audit-defense'],
  },
  {
    id: 'partnership-audit',
    label: 'A partnership audit',
    patterns: [/\bbba\b/, /\bpartnership (?:audit|representative)\b/, /\bimputed underpayment\b/, /\bpush-?out election\b/],
    skills: ['us-bba-partnership-audit-navigator', 'us-irs-notice-triage', 'global-tax-dispute-strategy'],
  },
  {
    id: 'tax-refund',
    label: 'Claiming a tax refund',
    patterns: [
      /\b(?:tax|irs) refunds?\b/,
      /\brefund (?:claim|suit)s?\b.*\b(?:irs|tax)\b/,
      /\bamended (?:tax )?return\b/,
      /\bform 843\b/,
      /\boverpaid (?:\w+ )?tax(?:es)?\b/,
    ],
    skills: ['us-refund-claim-builder', 'us-irs-notice-triage', 'global-tax-dispute-strategy'],
  },
  {
    id: 'irs-dispute',
    label: 'An IRS notice, audit or appeal',
    only: 'us',
    patterns: [
      /\birs\b/,
      /\b(?:cp|lt) ?\d{2,4}[a-z]?\b/,
      /\b(?:notice of deficiency|90-day letter|30-day letter|statutory notice|examination report)\b/,
      /\btax court\b/,
    ],
    skills: ['us-irs-notice-triage', 'us-irs-appeals-protest-builder', 'us-tax-court-petition-planner', 'global-tax-dispute-strategy'],
    agentId: 'agent-irs-dispute',
  },
  {
    id: 'hmrc-enquiry',
    label: 'An HMRC enquiry or tax appeal',
    patterns: [
      /\bhmrc\b/,
      /\b(?:compliance check|closure notice|information notice|discovery assessment)\b/,
      /\btax tribunal\b/,
      /\benquiry into (?:my|our|the|a) (?:\w+ )?(?:tax )?return\b/,
    ],
    skills: ['uk-hmrc-enquiry-response', 'uk-hmrc-tax-appeal-planner', 'uk-hmrc-adr-settlement', 'uk-hmrc-penalty-challenge'],
  },
  {
    // With no authority named, the place typed decides which country's skill leads.
    id: 'tax-assessment',
    label: 'A tax audit, assessment or objection',
    patterns: [
      /\b(?:cra|ato)\b/,
      /\btax (?:audit|assessment|reassessment|objection|appeal|dispute|investigation|enquiry|inquiry|authority)\b/,
      /\b(?:object\w*|appeal\w*|disput\w*|challeng\w*|fight\w*) (?:to |against )?(?:a |an |the |our |my |this )?(?:tax )?(?:re)?assessment\b/,
      /\bnotice of (?:re)?assessment\b/,
    ],
    skills: [
      'global-tax-dispute-strategy',
      'ca-cra-notice-of-objection-planner',
      'au-ato-objection-review-planner',
      'uk-hmrc-tax-appeal-planner',
      'us-irs-notice-triage',
    ],
  },
  // ---- Regulatory.
  {
    id: 'ai-act',
    label: 'An AI system under the EU AI Act',
    only: 'eu',
    patterns: [
      /\bai act\b/,
      /\b(?:high[- ]risk|general[- ]purpose) ai\b/,
      /\b(?:ai|artificial intelligence) (?:system|model|tool|chatbot|product|feature|agent|software)s?\b.*\b(?:eu|europe\w*|regulat\w*|classif\w*|compliant|compliance)\b/,
      /\b(?:eu|europe\w*)\b.*\b(?:ai|artificial intelligence) (?:system|model|tool|chatbot|product|feature|agent|software)s?\b/,
    ],
    skills: ['eu-ai-act-classifier', 'eu-ai-act-annex-iv-technical-documentation', 'global-ai-governance-program-builder'],
    agentId: 'agent-ai-act',
  },
  {
    id: 'cyber-regulation',
    label: 'Cybersecurity laws: NIS2, DORA and critical infrastructure',
    patterns: [
      /\bnis ?2\b/,
      /\bdora\b/,
      /\bcyber resilience act\b/,
      /\b(?:critical infrastructure|soci act|operational resilience)\b/,
    ],
    skills: [
      'eu-nis2-scope-tester',
      'eu-dora-third-party-reviewer',
      'eu-cyber-resilience-act-readiness',
      'au-soci-obligations-mapper',
      'eu-nis2-incident-reporting',
      'eu-nis2-supply-chain-vendor-risk',
    ],
  },
  {
    id: 'product-safety',
    label: 'A product safety problem or recall',
    patterns: [
      /\b(?:product|safety) recalls?\b/,
      /\brecall(?:ing)? (?:a |the |our |this )?(?:\w+ )?products?\b/,
      /\b(?:product safety|cpsc|gpsr|general product safety)\b/,
      /\b(?:defective|unsafe|dangerous) products?\b/,
      /\bproducts? (?:\w+ ){0,2}(?:injur\w*|hurt|caught fire|overheat\w*|exploded)\b/,
      /\bproduct liability\b/,
    ],
    skills: ['us-cpsc-product-reporting-triage', 'eu-gpsr-product-safety-checker', 'eu-product-liability-directive-readiness'],
  },
  {
    id: 'fintech-licensing',
    label: 'A licence for payments or crypto',
    patterns: [
      /\b(?:payment services?|payments? (?:business|company|app|platform)|e-?money|money transmi\w*|remittance|crypto\w*|digital tokens?|stablecoins?|virtual assets?)\b.*\b(?:licen[cs]\w*|authori[sz]\w*|registration|register|regulated|white ?paper)\b/,
      /\b(?:licen[cs]\w*|authori[sz]\w*)\b.*\b(?:payment services?|e-?money|money transmi\w*|crypto\w*|digital tokens?|stablecoins?)\b/,
      /\b(?:mica|casp|vasp|payment services act|major payment institution)\b/,
    ],
    skills: ['eu-mica-casp-authorisation-triage', 'sg-payment-services-licensing-triage', 'uk-financial-promotions-checker'],
  },
  {
    id: 'financial-conduct',
    label: 'Financial products and conduct rules',
    patterns: [
      /\bconsumer duty\b/,
      /\bfinancial promotions?\b/,
      /\b(?:target market determination|design and distribution obligations?|ddo)\b/,
      /\bfca (?:rules?|conduct|handbook|authori[sz]ed|regulated)\b/,
      /\bconduct rules?\b/,
      /\bmas (?:notices?|guidelines?)\b/,
      /\bfinfluencers?\b/,
    ],
    skills: [
      'uk-fca-consumer-duty-outcome-assessment',
      'uk-financial-promotions-checker',
      'au-ddo-tmd-builder',
      'uk-fca-conduct-breach-notification-triage',
      'sg-mas-notice-checker',
    ],
  },
  {
    id: 'regulator-inquiry',
    label: 'A regulator’s inquiry or investigation',
    patterns: [
      /\b(?:regulators?|agency|ftc|cfpb|fca|state attorney general|attorney general|doj|ofac|accc|asic|competition authority|european commission)\b.*\b(?:inquiry|investigation|information request|request for information|civil investigative demand|probe|examination)\b/,
      /\bcivil investigative demand\b/,
    ],
    skills: ['us-regulatory-investigation-response', 'cross-dawn-raid-response', 'cross-privilege-assessor'],
  },
  {
    id: 'cfpb-complaint',
    label: 'A consumer complaint through the CFPB',
    patterns: [/\bcfpb\b.*\bcomplain\w*/, /\bcomplain\w*\b.*\bcfpb\b/, /\bconsumer complaint portal\b/],
    skills: ['us-cfpb-complaint-response-drafter', 'us-regulatory-investigation-response'],
  },
  {
    id: 'copyright-takedown',
    label: 'A copyright takedown notice',
    patterns: [/\bdmca\b/, /\bcopyright (?:takedown|take-down|notice|strike)s?\b/, /\bcounter-?notices?\b/],
    skills: ['us-dmca-takedown-triage', 'eu-dsa-notice-action-triage'],
  },
  {
    id: 'online-content',
    label: 'Online platforms and content rules',
    patterns: [
      /\b(?:digital services act|dsa|online safety act|ofcom)\b/,
      /\b(?:content moderation|illegal content|notice and action|user-generated content|harmful content)\b/,
      /\b(?:take ?down|remove) (?:\w+ ){0,3}(?:posts?|content|listings?|videos?) (?:\w+ ){0,3}(?:platform|site|app|marketplace)\b/,
    ],
    skills: ['eu-dsa-notice-action-triage', 'uk-online-safety-risk-assessment', 'us-dmca-takedown-triage'],
  },
  {
    id: 'web-accessibility',
    label: 'Website and app accessibility',
    patterns: [
      /\b(?:ada|wcag|accessib\w*|screen readers?)\b.*\b(?:website|web ?site|site|app|online|digital)\b/,
      /\b(?:website|web ?site|app)\b.*\b(?:ada|wcag|accessib\w*)\b/,
    ],
    skills: ['us-ada-website-accessibility-triage', 'global-demand-letter-drafter'],
  },
  {
    id: 'franchise',
    label: 'Franchising a business',
    patterns: [/\bfranchis(?:e|es|ee|ees|or|ors|ing|ed)\b(?! tax)/],
    skills: ['us-franchise-disclosure-registration-checker', 'global-contract-triage'],
  },
  {
    id: 'healthcare-referrals',
    label: 'Payments for healthcare referrals',
    patterns: [
      /\banti-?kickback\b/,
      /\bstark (?:law|rule|exception)s?\b/,
      /\b(?:physicians?|doctors?|referral sources?) (?:\w+ ){0,3}(?:payments?|paid|fees?|compensation|kickbacks?|bonus\w*)\b/,
      /\b(?:pay|paying) (?:\w+ ){0,2}(?:physicians?|doctors?) (?:\w+ ){0,3}referr\w*/,
    ],
    skills: ['us-health-kickback-stark-screener', 'us-hipaa-baa-breach-assessor'],
  },
  {
    id: 'public-procurement',
    label: 'Bidding for a public contract',
    patterns: [
      /\b(?:public|government|council|nhs) (?:procurement|tenders?|contracts? bids?|bids?)\b/,
      /\bprocurement act\b/,
      /\b(?:bid|bidding|tender\w*) (?:for|on) (?:a |an |the )?(?:public|government|council|nhs)\b/,
    ],
    skills: ['uk-procurement-act-bid-checker', 'global-contract-triage'],
  },
  {
    id: 'foreign-investment',
    label: 'Foreign investment screening',
    patterns: [
      /\binvestment canada\b/,
      /\bforeign (?:direct )?investment (?:review|screening|approval|regime|filing|rules?)\b/,
      /\bnational security (?:and investment|review|screening)\b/,
    ],
    skills: ['ca-investment-canada-act-planner', 'uk-nsi-transaction-screener', 'cross-merger-filing-matrix'],
  },
  {
    id: 'consultation-response',
    label: 'Responding to a consultation',
    patterns: [
      /\bconsultations? (?:response|paper|document)s?\b/,
      /\brespond\w* to (?:a |the |an )?(?:\w+ ){0,2}consultation\b/,
      /\b(?:comment letter|call for evidence|notice of proposed rulemaking)\b/,
    ],
    skills: ['global-consultation-response-drafter', 'global-regulation-obligation-mapper'],
  },
  {
    id: 'competition',
    label: 'A competition or antitrust problem',
    patterns: [
      /\b(?:antitrust|competition law|competition authorit\w*|abuse of dominance|dominant position|cartels?|price[- ]fixing|monopol\w*)\b/,
      /\banti-?competitive\b/,
    ],
    skills: ['cross-competition-theory-of-harm', 'cross-dawn-raid-response', 'cross-merger-filing-matrix'],
  },
  {
    id: 'dawn-raid',
    label: 'Regulators at the door',
    patterns: [
      /\bdawn raids?\b/,
      /\b(?:regulators?|authorit\w*|investigators?|inspectors?|officials|police) (?:\w+ ){0,3}(?:raid\w*|arrived unannounced|turned up|search\w*)\b/,
      /\braid(?:ed)? (?:our|the) (?:office|offices|premises|headquarters|factory)\b/,
    ],
    skills: ['cross-dawn-raid-response', 'us-regulatory-investigation-response', 'cross-privilege-assessor'],
  },
  // ---- Research.
  {
    id: 'citation-check',
    label: 'Checking citations in a draft',
    patterns: [
      /\b(?:check|checking|verify|verifying|cite-?check\w*) (?:the |my |our |all |these |those |every )?(?:\w+ )?(?:citations?|cites|authorities)\b/,
      /\b(?:fake|made[- ]up|hallucinat\w*|invented|non-?existent) (?:\w+ )?(?:cases|citations|authorities)\b/,
      /\b(?:make|made|making|makes) up (?:\w+ ){0,2}(?:cases|citations|authorities|quotes)\b/,
    ],
    skills: ['global-citation-verifier', 'global-submission-stress-test'],
  },
  {
    id: 'case-brief',
    label: 'Briefing a court decision',
    patterns: [
      /\bcase briefs?\b/,
      /\b(?:brief|summari[sz]e|digest|break down) (?:a |the |this |that )?(?:\w+ )?(?:case|judgment|judgement|court decision|court opinion|ruling)\b/,
    ],
    skills: ['global-case-brief-builder', 'global-legal-document-summary'],
  },
  {
    id: 'document-summary',
    label: 'Summarising a legal document',
    patterns: [
      /\bsummar(?:y|ies|ise|ize|ising|izing) (?:of )?(?:a |the |this |these |our |my )?(?:\w+ ){0,2}(?:document|report|filing|statute|regulation|legislation|bill|pleading|file|act)s?\b/,
    ],
    skills: ['global-legal-document-summary', 'global-case-brief-builder'],
  },
  {
    // One standard across countries comes first: it names a goal the survey alone does not reach.
    id: 'global-standard',
    label: 'One standard across several countries',
    patterns: [
      /\b(?:one|single|global|common|unified|harmoni[sz]ed|consistent) (?:\w+ ){0,3}(?:standard|policy|process|procedure|approach|playbook) (?:\w+ ){0,4}(?:across|for all|in all|in every|for every|worldwide|globally)\b/,
      /\bstrictest (?:rule|standard|requirement|law)s?\b/,
      /\bhighest common denominator\b/,
    ],
    skills: ['cross-four-regime-gap-analyzer', 'cross-strictest-rule-resolver', 'global-policy-drafter'],
    agentId: 'agent-global-standard',
  },
  {
    id: 'law-survey',
    label: 'Comparing the law across states or countries',
    patterns: [
      /\b(?:50|fifty)[- ]states?\b/,
      /\b(?:state[- ]by[- ]state|country[- ]by[- ]country|jurisdiction[- ]by[- ]jurisdiction)\b/,
      /\bmulti-?(?:state|jurisdiction\w*) (?:survey|comparison|chart|research|analysis)\b/,
      /\b(?:compare|comparing|comparison of|differ\w*) (?:the )?(?:\w+ ){0,3}(?:laws?|rules?|requirements?) (?:\w+ ){0,3}(?:across|in (?:all|each|every|different)|between) (?:\w+ ){0,2}(?:states|countries|jurisdictions|member states)\b/,
    ],
    skills: ['us-fifty-state-survey', 'cross-four-regime-gap-analyzer', 'eu-member-state-delta', 'global-legal-research'],
  },
  {
    id: 'trademark-clearance',
    label: 'Checking a brand name is free to use',
    patterns: [
      /\btrade ?mark (?:search|clearance|availability|check)\b/,
      /\b(?:can|could|should) (?:we|i) (?:use|register|trade ?mark) (?:the |this |a |our |my )?(?:\w+ )?(?:name|brand|logo)\b/,
      /\b(?:clear|clearing|check|checking|vet|vetting) (?:a |the |our |this |my )?(?:new )?(?:brand|product|company|business) names?\b/,
      /\bis (?:this|the|our|my) (?:\w+ )?name (?:available|taken|trademarked)\b/,
    ],
    skills: ['us-trademark-clearance-triage', 'us-trademark-opposition-planner'],
  },
  {
    id: 'freedom-to-operate',
    label: 'Whether a product infringes someone’s patent',
    patterns: [
      /\bfreedom[- ]to[- ]operate\b/,
      /\b(?:does|do|would|will|might|could) (?:our|my|the|this|we|it) (?:\w+ ){0,3}infringe (?:\w+ ){0,3}patents?\b/,
      /\bpatents? (?:\w+ ){0,3}(?:block|stop|prevent) (?:\w+ ){0,3}(?:launch\w*|selling|product|us)\b/,
      /\bpatent (?:risk|clearance|landscape)\b/,
    ],
    skills: ['global-freedom-to-operate-triage', 'global-ip-technology-licence-reviewer'],
  },
  {
    id: 'learning',
    label: 'Learning a legal topic',
    patterns: [
      /\b(?:law school|bar exam|exam prep|law student|studying (?:for|law)|revis(?:e|ing) for (?:my|an|the) exam)\b/,
      /\b(?:teach|quiz) me\b/,
      /\bhelp me (?:learn|revise|study)\b/,
    ],
    skills: ['global-socratic-learning-coach', 'global-case-brief-builder'],
  },
  {
    id: 'unclear-instruction',
    label: 'Working out what you have been asked to do',
    patterns: [
      /\bwhat (?:does|did) (?:the |my |our )?(?:partner|client|supervisor|boss|gc|general counsel) (?:mean|want)\b/,
      /\b(?:vague|unclear|terse|cryptic|one-line) (?:\w+ )?(?:instructions?|requests?|emails?|asks?) from\b/,
    ],
    skills: ['global-instruction-decoder', 'global-legal-intake-triage'],
  },
  {
    id: 'plain-language',
    label: 'Explaining legal advice in plain language',
    patterns: [
      /\bplain (?:english|language)\b/,
      /\b(?:explain|translate|rewrite|turn) (?:\w+ ){0,5}(?:for|to) (?:a |the |our |my )?(?:client|board|ceo|founder|non-lawyers?|layperson|lay person|business team|non-legal)\b/,
    ],
    skills: ['global-plain-language-advice-drafter', 'global-legal-memo-builder'],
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
    agentId: 'agent-workplace-investigation',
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
  /** The agent of the first matching intent that has one, unless the first says none fits. */
  agentId?: string;
}

const EMPTY: SituationReading = { intents: [] };

export function readSituation(query: string): SituationReading {
  const text = query.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
  if (text.length < 3) return EMPTY;
  const intents = INTENTS.filter((intent) => intent.patterns.some((p) => p.test(text)));
  if (intents.length === 0) return EMPTY;
  return { intents, agentId: intents[0].noAgent ? undefined : intents.find((i) => i.agentId)?.agentId };
}
