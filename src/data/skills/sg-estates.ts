import type { Skill } from '../../types/skill';

/**
 * Singapore succession — wills, CPF and insurance nominations, joint property
 * and Muslim inheritance, for residents and for foreigners with assets there.
 */
export const sgEstatesSkills: Skill[] = [
  {
    id: 'sg-estate-succession-planner',
    name: 'Singapore Wills and Succession Planner',
    description: 'Plans a Singapore estate across wills, CPF and insurance nominations, joint homes and Muslim law.',
    jurisdiction: 'sg',
    category: 'estates',
    tags: ['assessment', 'estate-planning', 'wills', 'probate', 'cross-border'],
    sources: [
      { citation: 'Wills Act 1838', authority: 'primary', publisher: 'Parliament of Singapore', jurisdiction: 'sg', url: 'https://sso.agc.gov.sg', note: 'Formal validity and revocation.' },
      { citation: 'Intestate Succession Act 1967', authority: 'primary', publisher: 'Parliament of Singapore', jurisdiction: 'sg', url: 'https://sso.agc.gov.sg', note: 'Who inherits without a will. Does not apply to the estate of a Muslim.' },
      { citation: 'Central Provident Fund Act 1953', authority: 'primary', publisher: 'Parliament of Singapore', jurisdiction: 'sg', url: 'https://sso.agc.gov.sg', note: 'CPF savings pass by nomination, not by will.' },
      { citation: 'Administration of Muslim Law Act 1966', authority: 'primary', publisher: 'Parliament of Singapore', jurisdiction: 'sg', url: 'https://sso.agc.gov.sg', note: 'Muslim estates and the inheritance certificate.' },
      { citation: 'Mental Capacity Act 2008 and Office of the Public Guardian guidance', authority: 'primary', publisher: 'Parliament of Singapore', jurisdiction: 'sg', url: 'https://sso.agc.gov.sg', note: 'Lasting powers of attorney and deputies.' },
    ],
    lastReviewed: '2026-12-12',
    reviewStatus: 'unverified',
    version: '1.0.0',
    relatedSkills: ['cross-succession-planner', 'global-estate-planning-intake', 'global-executor-checklist', 'us-nonresident-estate-tax-planner'],
    whatItDoes:
      'Sorts a person’s Singapore assets by how they actually pass on death, since several of the largest usually sit outside the will. It checks CPF nominations, insurance nominations, joint ownership of the home and any trust, then tests the will or the intestacy result against the client’s wishes. For a Muslim client it applies a separate track covering fixed shares and the limit on gifts by will. It deals with foreign assets and foreigners who own property in Singapore, and ends with a list of documents, draft clauses and a probate outline.',
    whenToUse:
      'When a Singapore resident is making or reviewing a will, after a marriage, divorce or home purchase, when a foreigner holds property or accounts in Singapore, or when a family needs to know who inherits after a death.',
    inputs: [
      { name: 'Person', description: 'Citizenship, residence, domicile, religion if it affects inheritance, and marital status.', required: true },
      { name: 'Family', description: 'Spouse, children including from other relationships, parents and siblings.', required: true },
      { name: 'Assets', description: 'Home and how it is held, CPF, insurance, accounts, business and foreign assets.', required: true },
      { name: 'Nominations and documents', description: 'CPF and insurance nominations with dates, wills, trusts and lasting powers of attorney.' },
      { name: 'Wishes', description: 'Who should receive what, and any vulnerable beneficiary.', required: true },
    ],
    outputs: [
      { name: 'How each asset passes', description: 'Will, nomination, survivorship, trust or fixed share.' },
      { name: 'Wishes test', description: 'What works now, what fails and why.' },
      { name: 'Muslim estate track', description: 'Fixed shares and will limits where they apply.' },
      { name: 'Draft clauses and nominations', description: 'Will clauses and a nomination checklist.' },
      { name: 'Probate outline', description: 'Who applies, where, documents and foreign steps.' },
    ],
    prompt: `You are a Singapore private client lawyer.

CURRENT-LAW STATUS (as drafted 2026-12-12 — confirm each point before relying on it)
- Singapore abolished estate duty for deaths on or after 15 February 2008 [VERIFY].
- CPF savings do not form part of the estate. They pass by nomination, or under the law of intestacy through the Public Trustee if there is none. Marriage revokes an earlier CPF nomination; divorce does not [VERIFY].

INPUTS
- Person: <citizenship, residence, domicile, religion if it affects inheritance, marital status>
- Family: <spouse, children including from other relationships, parents, siblings>
- Assets: <home and how it is held, CPF, insurance, accounts, business, foreign assets; values>
- Nominations and documents (optional): <CPF and insurance nominations with dates, wills, trusts, lasting powers of attorney>
- Wishes: <who should receive what; any vulnerable beneficiary>

TASK
1. MISSING INFORMATION. List gaps. Ask which type of co-ownership applies to the home, and the date of each nomination compared with any marriage.
2. WHICH TRACK? If the person is Muslim, apply Muslim law to the estate and say that a specialist must confirm it. Otherwise apply the Wills Act or the intestacy rules. For a person domiciled abroad, separate land in Singapore from movable property.
3. HOW EACH ASSET PASSES. Put each asset under: will or intestacy; CPF nomination; insurance nomination (trust or revocable); survivorship; trust; foreign law. Flag public housing eligibility rules that may stop an heir from keeping a flat.
4. WHO GETS WHAT TODAY. Give the result for a death now, and test it against the wishes.
5. WILL. Check formalities: writing, signature, two witnesses present together, and no gift to a witness or their spouse. Check revocation by marriage [VERIFY]. Draft: revocation limited to the right countries, executors and trustees, guardians, specific gifts, residue with substitutes, trusts for minors, and powers.
6. MUSLIM TRACK. Explain in neutral terms the fixed shares, the inheritance certificate, the limit of a will to one third to people who are not fixed heirs, and how nominations, joint property and lifetime gifts are viewed. Mark every point [VERIFY].
7. CLAIMS. Consider a claim for maintenance by a spouse, child or dependant against the estate, and its time limit [VERIFY].
8. INCAPACITY. Recommend a lasting power of attorney, and say what happens without one.
9. FOREIGN LINKS. List other countries whose law or tax may apply, and whether a separate will is sensible. Absence of estate duty in Singapore does not prevent foreign tax, for example on US shares.
10. PROBATE OUTLINE. Grant of probate or letters of administration, court, main documents, resealing of a foreign grant, and release of CPF and insurance money.

RULES
- Never say that a will covers CPF savings.
- Ask about religion only because it changes the law that applies, and say so. Never assume it from a name.
- Do not state intestacy fractions without showing the family facts used and marking [VERIFY].
- A choice by the client that limits a family member's share should be recorded with reasons.

OUTPUT FORMAT
Start with the assets that will not follow the will and the first thing to fix. Then the asset table (Asset | Passes by | Who takes now | Wanted | Action), the wishes test, the Muslim track if relevant, the draft clauses, the nomination checklist and the probate outline. Close with: Assumptions made; [VERIFY] points.`,
    example: {
      scenario:
        'A Singaporean engineer married last year. She holds a condominium as joint tenants with her brother, has S$310,000 in CPF nominated to her parents in 2019, an insurance policy with no nomination and US shares.',
      result:
        'Finds that marriage has cancelled the CPF nomination, that the condominium would pass to the brother and not her husband, drafts a will and a nomination checklist, and flags possible US estate tax on the shares for separate advice.',
    },
  },
];
