/**
 * Sample answers for the worked examples under the hero, so a visitor can read
 * what a skill gives back before trying one.
 *
 * Each was written by an AI model following the skill's own prompt, standing
 * rules included, on the skill's own example scenario, then shortened. The page
 * says so, and says that no lawyer has reviewed them. When editing one:
 *
 * - Keep it to what the prompt and scenario support. Where the scenario leaves a
 *   fact out, the answer must say so, as the standing rules require.
 * - Every proposition keeps its label. Square brackets around anything else are
 *   blanks for the reader to fill, and are shown that way.
 * - `output` must be the name of one of the skill's outputs. `npm run audit`
 *   checks that, the labels and the table shapes.
 */

export type SampleBlock =
  | { kind: 'text'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'table'; columns: string[]; rows: string[][] }
  /** Wording to send or file: a letter, a notice, a statement of reasons. */
  | { kind: 'draft'; paragraphs: string[] };

export interface SamplePart {
  /** The name of the skill output this part shows. */
  output: string;
  blocks: SampleBlock[];
}

export const SAMPLE_ANSWERS: Record<string, SamplePart[]> = {
  'uk-statutory-demand-winding-up-response': [
    {
      output: 'Deadline table',
      blocks: [
        {
          kind: 'text',
          text: 'The date of service was not supplied. [UNKNOWN] Every date below runs from it, so confirm it first.',
        },
        {
          kind: 'table',
          columns: ['Step', 'Date', 'Basis'],
          rows: [
            ['Dispute the debt in writing', 'Now, not near day 21', 'Leaves time to apply to court if no undertaking is given [INFERRED]'],
            ['Three-week period ends', 'Service date + 21 days', 'Insolvency Act 1986, s. 123(1)(a) [VERIFY]'],
            ['Earliest petition relying on the demand', 'Once that period has ended', 'Could come sooner if the creditor has other evidence of insolvency [VERIFY]'],
            ['Apply to set the demand aside', 'Not available', 'Open to individuals, not companies [CONFIRMED]. The company’s route is an injunction'],
          ],
        },
      ],
    },
    {
      output: 'Dispute assessment',
      blocks: [
        {
          kind: 'text',
          text: 'The debt appears to be disputed on substantial grounds, subject to the evidence. [INFERRED]',
        },
        {
          kind: 'list',
          items: [
            'Defective steel may be a defence to the price, or a cross-claim for the cost of putting it right. [INFERRED]',
            'Nothing supplied shows when the defects were first raised. Complaints made before the demand carry far more weight than ones made after it. [UNKNOWN]',
            'If only some deliveries were defective, the undisputed balance could still support a petition if it is over £750. Work out that figure before writing. [VERIFY]',
            'Collect delivery notes, photographs, test results and every message about quality.',
          ],
        },
      ],
    },
    {
      output: 'Response letter',
      blocks: [
        {
          kind: 'draft',
          paragraphs: [
            'Dear [creditor]',
            'We refer to your statutory demand dated [date] for £85,000.',
            'The debt is disputed in good faith and on substantial grounds. The steel delivered on [dates] was defective: [describe each defect and its delivery note]. We told you so on [date].',
            'A statutory demand is not a proper way to pursue a disputed debt. Please confirm by [time] on [date] that you withdraw the demand, and that you undertake not to present or advertise a winding-up petition based on it.',
            'If you do not, we intend to apply for an injunction to restrain the petition, and to ask for our costs, without further notice.',
          ],
        },
      ],
    },
    {
      output: 'Protective steps',
      blocks: [
        {
          kind: 'list',
          items: [
            'Bank: accounts are often frozen once a bank learns of a petition. Plan now for payroll and key suppliers. [INFERRED]',
            'Payments: transfers of company property after a petition is presented are void unless the court validates them. Insolvency Act 1986, s. 127. [VERIFY]',
            'Directors: the company’s solvency was not supplied. [UNKNOWN] If it is in doubt, directors must weigh creditors’ interests. Take advice and minute decisions. [VERIFY]',
          ],
        },
      ],
    },
  ],

  'cross-breach-notification-orchestrator': [
    {
      output: 'Deadline schedule',
      blocks: [
        {
          kind: 'text',
          text: 'The time the exposure was confirmed was not supplied. [UNKNOWN] Some of these clocks may already be running.',
        },
        {
          kind: 'table',
          columns: ['Recipient', 'Clock starts', 'Deadline'],
          rows: [
            ['Enterprise customers, where you are their processor', 'When you became aware', 'Without undue delay, or sooner if the contract says so [VERIFY]'],
            ['EU lead authority and UK ICO, for your own marketing data', 'When you became aware', '72 hours, unless risk to people is unlikely [VERIFY]'],
            ['Singapore PDPC', 'When you assess the breach as notifiable', '3 calendar days [VERIFY]'],
            ['Australia’s OAIC and the people affected', 'When you have reasonable grounds to believe it is an eligible breach', 'As soon as practicable [VERIFY]'],
            ['California residents', 'When you discover it', 'OPEN: contact details alone may not trigger notice. Support tickets may hold more [VERIFY]'],
            ['Cyber insurer', 'Set by the policy', 'Policy not supplied [UNKNOWN]'],
          ],
        },
      ],
    },
    {
      output: 'Regime map',
      blocks: [
        {
          kind: 'table',
          columns: ['Jurisdiction', 'Your role', 'What decides it'],
          rows: [
            ['European Union', 'Processor for customers, controller for marketing data', 'OPEN: risk to individuals. Whether one lead authority applies depends on your EU establishment [VERIFY]'],
            ['United Kingdom', 'Same split', 'OPEN: assessed separately from the EU, with its own regulator [CONFIRMED]'],
            ['Australia', 'An entity holding the data', 'OPEN: whether serious harm is likely [VERIFY]'],
            ['Singapore', 'Data intermediary for customers', 'OPEN: significant harm, or the number of people affected [VERIFY]'],
            ['California', 'Business or service provider', 'OPEN: which data elements were in the tickets [UNKNOWN]'],
          ],
        },
        { kind: 'text', text: 'Nothing is marked “not triggered” while a fact is missing.' },
      ],
    },
    {
      output: 'Consistency controls',
      blocks: [
        { kind: 'text', text: 'Core wording for every notice. One approver signs off each version.' },
        {
          kind: 'draft',
          paragraphs: [
            'On [date] we confirmed that a cloud database holding customer contact details and support tickets had been exposed between [start] and [end]. We secured it on [date].',
            'We have not yet established whether anyone accessed the data. Our investigation continues and we will update this notice by [date].',
          ],
        },
        {
          kind: 'list',
          items: [
            'Don’t write “no evidence of access” until the logs have been checked. Say what has and hasn’t been reviewed. [INFERRED]',
            'Ask counsel about privilege before any investigation report is shared. [VERIFY]',
          ],
        },
      ],
    },
  ],

  'us-worker-classification': [
    {
      output: 'Test-by-test analysis',
      blocks: [
        {
          kind: 'text',
          text: 'On these facts the worker looks like an employee under every test run. The worker’s state was not supplied [UNKNOWN], so the state result is provisional.',
        },
        {
          kind: 'table',
          columns: ['Test', 'Points to', 'Why'],
          rows: [
            ['State ABC-style test, if the state uses one', 'Likely employee', 'Prong B usually decides it: design work for clients is the agency’s own business [INFERRED]'],
            ['Federal wage-and-hour standard', 'Likely employee', 'Two years, 35 hours a week, under a manager. The federal standard has changed repeatedly [VERIFY]'],
            ['IRS common-law control test', 'Likely employee', 'A manager and an agency email address suggest control. Expenses and other clients were not supplied [UNKNOWN]'],
          ],
        },
      ],
    },
    {
      output: 'Risk factors',
      blocks: [
        { kind: 'text', text: 'Ranked by how much they drive the result. [INFERRED]' },
        {
          kind: 'list',
          items: [
            'The work is the agency’s core service, delivered to its clients.',
            'The worker reports to a named manager.',
            'It has run for two years with no end date, not for one project.',
            'At 35 hours a week, there is little room for other clients.',
            'An agency email address presents the worker to clients as staff.',
          ],
        },
      ],
    },
    {
      output: 'Remediation options',
      blocks: [
        {
          kind: 'table',
          columns: ['Change', 'Does it help?', 'What it costs you'],
          rows: [
            ['Reword the contract to say “contractor”', 'Very little. Paperwork doesn’t change the analysis [INFERRED]', 'Almost nothing'],
            ['Remove the agency email address and the manager', 'Some, if the work really changes', 'Day-to-day control'],
            ['Scope by project, with free choice of hours and clients', 'More, but prong B may still fail [VERIFY]', 'Guaranteed availability'],
            ['Move the worker onto payroll', 'Fixes the position from now on. Past exposure remains [INFERRED]', 'Wages, taxes and benefits'],
          ],
        },
      ],
    },
  ],

  'cross-remote-work-abroad-assessor': [
    {
      output: 'Risk rating',
      blocks: [
        {
          kind: 'table',
          columns: ['Area', 'Risk', 'What drives it'],
          rows: [
            ['Permanent establishment', 'HIGH', 'Negotiating deals from Portugal for eight months could give the company a taxable presence there [VERIFY]'],
            ['Immigration', 'HIGH', 'Nationality and visa status were not supplied [UNKNOWN]. Visitor status is unlikely to cover eight months of work [VERIFY]'],
            ['Payroll and social security', 'MEDIUM', 'Local withholding or registration may be needed. Check the US–Portugal social security agreement [VERIFY]'],
            ['Employment law', 'MEDIUM', 'Portuguese mandatory protections may apply whatever law the contract names [VERIFY]'],
            ['Data and security', 'LOW to MEDIUM', 'Depends on which customer data is used in Portugal, and how [UNKNOWN]'],
          ],
        },
      ],
    },
    {
      output: 'Options comparison',
      blocks: [
        {
          kind: 'table',
          columns: ['Option', 'What it solves', 'What it leaves open'],
          rows: [
            ['Refuse', 'All host-country risk', 'Losing the employee'],
            ['Shorter stay, with conditions', 'Lowers tax and payroll risk', 'Right to work is still needed [VERIFY]'],
            ['Employer of record, no signing authority', 'Local payroll and employment terms. Strongest fit on these facts [INFERRED]', 'Permanent establishment, if deals are still negotiated there [VERIFY]'],
            ['Set up a Portuguese entity', 'A proper local employer', 'Cost and time, for one person'],
            ['Convert to a contractor', 'Little', 'Adds misclassification risk, and the manager may still create a taxable presence [INFERRED]'],
          ],
        },
      ],
    },
    {
      output: 'Conditions and policy terms',
      blocks: [
        {
          kind: 'draft',
          paragraphs: [
            'You may work from Portugal from [date] to [date]. This approval ends on that date unless we extend it in writing.',
            'While in Portugal you must not sign, conclude or agree the final terms of any contract for the company. Send these to [name] in the United States.',
            'You must hold the right to work in Portugal for the whole period, tell us in advance of any change of location, and give us the information we need for tax and social security.',
            'We may end this arrangement on [notice period] notice if the legal or tax position changes.',
          ],
        },
        {
          kind: 'text',
          text: 'A ban on signing does not remove the risk if the manager still settles the terms in practice. [VERIFY]',
        },
      ],
    },
  ],

  'ca-cra-notice-of-objection-planner': [
    {
      output: 'Deadline calculation',
      blocks: [
        {
          kind: 'text',
          text: 'Urgent: about 20 days are left. File the objection first and add evidence later. [INFERRED]',
        },
        {
          kind: 'table',
          columns: ['Step', 'Date', 'Basis'],
          rows: [
            ['File the notice of objection', 'Day 90 from the date of the notice, 20 days from now', 'Income Tax Act, s. 165(1) [VERIFY]'],
            ['If missed, ask the Minister for more time', 'Within one year after that deadline', 'Income Tax Act, s. 166.1 [VERIFY]'],
            ['Appeal if the CRA confirms or reassesses', 'Within 90 days of that notice', 'Income Tax Act, s. 169 [VERIFY]'],
            ['Appeal if the CRA hasn’t decided', 'Once 90 days have passed since filing', 'Income Tax Act, s. 169 [VERIFY]'],
          ],
        },
      ],
    },
    {
      output: 'Issue framing',
      blocks: [
        {
          kind: 'draft',
          paragraphs: [
            'The corporation objects to the notice of reassessment dated [date] for its [year] taxation year.',
            'The Minister denied C$400,000 of expenditure on scientific research and experimental development. The corporation says the work qualified. For each project: the technological uncertainty was [describe]; the work done to resolve it was [describe]; the advance sought was [describe].',
            'The corporation asks that the reassessment be vacated, or varied to allow the expenditure.',
          ],
        },
        {
          kind: 'list',
          items: [
            'The special rules for large corporations appear not to apply. Confirm from the corporation’s taxable capital. [VERIFY]',
            'The CRA’s reasons for denying the claim were not supplied. [UNKNOWN] Ask for the audit file and answer each reason.',
          ],
        },
      ],
    },
    {
      output: 'Evidence list',
      blocks: [
        {
          kind: 'table',
          columns: ['To show', 'Gather', 'Check for gaps'],
          rows: [
            ['There was a technological uncertainty', 'Project plans, and notes of what was already known', 'Written at the time, not afterwards'],
            ['The work was systematic', 'Test logs, prototypes, version history', 'Failed tests count. Keep them'],
            ['The costs were spent on that work', 'Timesheets, payroll, invoices', 'Each cost tied to a project'],
            ['Who did what', 'Statements from the technical leads', 'Anyone who has since left'],
          ],
        },
      ],
    },
    {
      output: 'Collection position',
      blocks: [
        {
          kind: 'list',
          items: [
            'Collection of the disputed income tax is generally held back while the objection is pending. Income Tax Act, s. 225.1. [VERIFY]',
            'Interest keeps running. Paying now would limit it, and can be weighed against cash flow. [VERIFY]',
            'Relief from penalties or interest is a separate request, with its own time limit. [VERIFY]',
          ],
        },
      ],
    },
  ],
};
