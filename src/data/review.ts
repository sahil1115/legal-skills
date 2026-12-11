import type { ReviewStatus } from '../types/skill';

/** How much a skill has been checked, as named wherever it is shown. */
export const REVIEW_LABEL: Record<ReviewStatus, string> = {
  unverified: 'Unverified',
  'community-reviewed': 'Community reviewed',
  'practitioner-reviewed': 'Practitioner reviewed',
};
