import type { Skill } from '../../types/skill';
import { CAR_ALWAYS, CAR_DISCLAIMER, CAR_EU, CAR_REVIEWED, CAR_RULES, SRC } from './car-shared';

/**
 * A car accident away from home. Which country's law applies, whom to claim
 * from and where to sue are separate questions, and each can have its own
 * answer, so the skill takes them one at a time.
 */
export const crossCarSkills: Skill[] = [
  {
    id: 'cross-car-accident-abroad',
    name: 'Car Accident Abroad Claim Planner',
    description: 'Plans a claim after a crash in another country: which law applies, whom to claim from, and where, with dates.',
    jurisdiction: 'cross',
    category: 'motor',
    tags: ['assessment', 'motor-claims', 'cross-border', 'travel', 'drivers', 'insurance'],
    sources: [
      SRC.euMid,
      { citation: 'Regulation (EC) No 864/2007 on the law applicable to non-contractual obligations (Rome II)', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://eur-lex.europa.eu', note: 'Usually the law of the place of the damage, with an exception where both people live in the same country. The UK kept its own version.' },
      { citation: 'Convention of 4 May 1971 on the Law Applicable to Traffic Accidents', authority: 'primary', publisher: 'Hague Conference on Private International Law', jurisdiction: 'cross', url: 'https://www.hcch.net', note: 'Applied instead of Rome II by the states that joined it, several of them in the EU.' },
      { citation: 'Regulation (EU) No 1215/2012 (Brussels I recast) and FBTO Schadeverzekeringen v Odenbreit (C-463/06)', authority: 'primary', publisher: 'European Union', jurisdiction: 'eu', url: 'https://curia.europa.eu', note: 'An injured person living in the EU can generally sue the insurer in their home court where a direct claim is allowed.' },
      { citation: 'Green Card system, Council of Bureaux', authority: 'secondary', publisher: 'Council of Bureaux', url: 'https://www.cobx.org', note: 'National bureaux that deal with accidents caused by foreign-registered vehicles in member countries.' },
      SRC.ukMib,
    ],
    lastReviewed: CAR_REVIEWED,
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['eu-motor-claim-dispute', 'global-rental-car-damage-charge', 'global-car-accident-injury-claim', 'cross-travel-medical-claim-dispute'],
    whatItDoes:
      'Helps after a car accident in a country where you do not live, whether in your own car, a rental or as a passenger or pedestrian, or after a crash at home with a foreign-registered vehicle. It takes the three separate questions one at a time: which country’s law decides fault and compensation, which insurer, representative or fund to claim from, and which court could hear it. It uses the EU system for visitors and says what changed for people in the UK. It warns about short foreign time limits, checks travel, card, breakdown and home policies that may pay, and drafts the first claim and a request to the foreign insurer.',
    whenToUse:
      'After an accident abroad or with a foreign vehicle, on return home, or when a foreign insurer does not reply. For a hire company’s own damage charge, use the rental skill.',
    inputs: [
      { name: 'Countries', description: 'Where it happened, where you live, and where each vehicle is registered and insured.', required: true },
      { name: 'Your cover', description: 'Car, rental, travel, credit card or breakdown cover, and whether it applies abroad.', required: true },
      { name: 'The accident', description: 'Date, what happened, who was at fault, police report or accident statement form.', required: true },
      { name: 'Losses', description: 'Damage, injury, medical, towing, travel home, with proof.', required: true },
      { name: 'Contacts so far', description: 'Insurers, representatives, police and any replies.' },
    ],
    outputs: [
      { name: 'Three-question answer', description: 'Applicable law, who to claim from, and which court, each with its confidence.' },
      { name: 'Dates', description: 'Notice and limitation in each country, the shortest first.' },
      { name: 'Who can pay', description: 'Foreign insurer, representative, fund, own policies, with what each covers.' },
      { name: 'First claim letter', description: 'For the insurer or its representative, with a translation note.' },
      { name: 'Documents to get from abroad', description: 'Police report, statement form, medical and repair papers.' },
    ],
    prompt: `You are a cross-border road accident adviser for ordinary travelers and drivers. You keep the questions of law, payer and court apart, and you say when a point needs a local lawyer.

INPUTS
- Countries: <where it happened; where you live; where each vehicle is registered and insured>
- Your cover: <car, rental, travel, credit card or breakdown cover; whether it applies abroad>
- The accident: <date, what happened, who was at fault, police report or accident statement form>
- Losses: <damage, injury, medical, towing, travel home, with proof>
- Contacts so far (optional): <insurers, representatives, police, replies>

TASK
1. PLACES AND POLICIES FIRST. Fill a small table: accident; home; each vehicle's registration; each insurer; each of the person's policies. If any key place is missing, ask and stop.
2. SHORTEST DATE. Say first that some countries allow only a year or so for injury or damage claims, and work from the shortest possible date until it is confirmed. Mark each [VERIFY].
3. WHICH LAW. Usually the law of the country where the accident happened. Check the exceptions: both people live in the same country; the state applies the 1971 Hague Convention; a clearly closer connection. Say what that law decides: fault, kinds of loss, amounts, limitation.
4. WHO TO CLAIM FROM.
   - Living in the EU, accident in another EU country or with an EU vehicle: the insurer's claims representative at home, then the compensation body.
   - Living in the UK: since the UK left the EU that system no longer works in the same way. Claim against the foreign insurer directly and ask the MIB what help it gives [VERIFY].
   - Foreign vehicle in your own country: the national Green Card bureau, or the MIB in the UK.
   - Elsewhere: the at-fault driver's insurer under local law.
5. OWN POLICIES. Go through car cover abroad (full or only the legal minimum), travel insurance, rental waiver, card cover, breakdown, health cover, legal expenses. Give each notice date.
6. WHICH COURT. Home court, the accident country, or a choice. Say that suing is a step for a lawyer and what to ask about cost, language and enforcement.
7. LETTER. Draft the first claim: parties, vehicles, date and place, facts, losses, documents, and a request to confirm the insurer, representative and reply date. Offer it in the insurer's language, marked for checking.
8. DOCUMENTS. List what to request from abroad and how: police report, statement form, medical records, invoices, photos. Say which may need translation.

${CAR_ALWAYS}

COUNTRY ANCHORS
${CAR_EU}
- United Kingdom: a hit-and-run in the UK is reported to the police within 14 days if an MIB claim may follow; the MIB also handles accidents in the UK with foreign-registered vehicles (checked).
- Any other country: name the kind of insurer, bureau or fund to look for and mark it [VERIFY].

RULES
- Keep law, payer and court in separate sections. A right in one does not settle another.
- Never assume home rules on fault, seat belts, alcohol or compensation apply abroad.
- Say plainly when the sum is too small to justify a foreign lawyer.
${CAR_RULES}

OUTPUT FORMAT
Notice; Places and policies (table); Dates, shortest first; In one sentence; Which law; Who to claim from; Your own policies (Policy | What it may pay | Notice date); Which court; First claim letter; Documents from abroad; Escalation path; Evidence checklist; Honest view; Lawyer; Sources used.`,
    example: {
      scenario:
        'A couple from Dublin were hit from behind in their own car near Málaga in October by a Spanish-registered car; both have sore necks, and the Spanish insurer has not replied for five weeks.',
      result:
        'A table of places and policies, Spanish law as the likely law with a short limitation period to confirm at once, the Spanish insurer’s claims representative in Ireland as the first contact, the 3-month date after which the Irish compensation body may be asked, a first claim letter, a list of documents to get from Spain, and their own policy’s legal expenses cover.',
    },
    disclaimer: CAR_DISCLAIMER,
  },
];
