/**
 * The worked examples under the hero, in order. The scenario comes from each
 * skill's own registry entry and the answer shown from `sampleAnswers.ts`,
 * which the audit checks against the skill. An example missing either drops out.
 *
 * These skills ship in full with the page (see `vite.skills.ts`), because the
 * examples are part of the first screen.
 */
export const WORKED_EXAMPLES: { id: string; label: string }[] = [
  { id: 'uk-statutory-demand-winding-up-response', label: 'A statutory demand' },
  { id: 'cross-breach-notification-orchestrator', label: 'A breach across five regimes' },
  { id: 'us-worker-classification', label: 'Contractor or employee?' },
  { id: 'cross-remote-work-abroad-assessor', label: 'Working from abroad' },
  { id: 'ca-cra-notice-of-objection-planner', label: 'A tax reassessment' },
];
