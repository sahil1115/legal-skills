/**
 * The worked examples under the hero, in order. The scenario, fields, outputs
 * and result all come from each skill's own registry entry, so they cannot
 * drift from what the skill actually does. A skill that is renamed or removed
 * simply drops out.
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
