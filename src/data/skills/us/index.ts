import type { Skill } from '../../../types/skill';
import { usLitigationSkills } from './litigation';
import { usEmploymentSkills } from './employment';
import { usPrivacyComplianceSkills } from './privacy-compliance';
import { usCorporateSkills } from './corporate';
import { usCommercialSkills } from './commercial';
import { usLegalOpsSkills } from './legal-ops';
import { usTaxSkills } from './tax';
import { usIpCapitalMarketsSkills } from './ip-capital-markets';
import { usEstatePlanningSkills } from './estate-planning';
import { usEstateAdministrationSkills } from './estate-administration';
import { usBusinessSkills } from './business';
import { usDisputesSkills } from './disputes';
import { usRegulatedActivitiesSkills } from './regulated-activities';
import { usHealthInsuranceSkills } from './health-insurance';
import { usCarInsuranceSkills } from './car-insurance';

/**
 * United States skills — federal law and the 50-state patchwork.
 *
 * Split by practice area rather than held in one file: the US pack is the
 * largest in the catalogue, and a single file would be several times the size
 * of any other jurisdiction's. The registry imports `usSkills` from this
 * directory exactly as it previously imported it from `us.ts`, so nothing
 * outside this folder depends on the split.
 *
 * To add a US skill: append it to the practice-area file it belongs in. No
 * change is needed here.
 */
export const usSkills: Skill[] = [
  ...usLitigationSkills,
  ...usEmploymentSkills,
  ...usPrivacyComplianceSkills,
  ...usCorporateSkills,
  ...usCommercialSkills,
  ...usLegalOpsSkills,
  ...usTaxSkills,
  ...usIpCapitalMarketsSkills,
  ...usEstatePlanningSkills,
  ...usEstateAdministrationSkills,
  ...usBusinessSkills,
  ...usDisputesSkills,
  ...usRegulatedActivitiesSkills,
  ...usHealthInsuranceSkills,
  ...usCarInsuranceSkills,
];
