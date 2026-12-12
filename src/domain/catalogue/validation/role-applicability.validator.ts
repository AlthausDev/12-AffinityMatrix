import { TARGET_SITE_VALUES } from '../../profile/models/profile-answer';
import { ORIENTATION_VALUES, SEX_VALUES } from '../../profile/models/profile-metadata';
import { isDenseArray, isOneOf } from '../../shared/utils/type.utils';
import { ValidationIssue } from '../../shared/validation/validation-contract';
import { Validator } from '../../shared/validation/validator';
import { RoleApplicability } from '../models/practice';

const APPLICABILITY_KEYS = [
  'selfSex', 'partnerSex', 'groupComposition', 'requiresAnyParticipantSex', 'selfProfileExclusions',
] as const;
const SEX_SET_APPLICABILITY_KEYS = ['selfSex', 'partnerSex', 'requiresAnyParticipantSex'] as const;
const SELF_PROFILE_EXCLUSION_KEYS = ['sex', 'orientation', 'targetSites'] as const;
const MAX_GROUP_PARTICIPANTS = 32;
const MAX_PROFILE_EXCLUSIONS = 32;

export class RoleApplicabilityValidator extends Validator<RoleApplicability> {
  override validate(value: unknown, path: string = 'applicability'): ValidationIssue[] {
    if (!this.isRecord(value)) return [{ path, message: 'Role applicability must be an object.' }];
    const issues = this.validateAllowedKeys(value, APPLICABILITY_KEYS, path);

    for (const key of SEX_SET_APPLICABILITY_KEYS) {
      const sexes = value[key];
      if (sexes === undefined) continue;
      if (!isDenseArray(sexes) || sexes.length === 0) {
        issues.push({ path: `${path}.${key}`, message: 'Sex applicability must be a non-empty array.' });
        continue;
      }
      if (new Set(sexes).size !== sexes.length) issues.push({ path: `${path}.${key}`, message: 'Sex applicability cannot contain duplicates.' });
      if (!sexes.every((sex) => isOneOf(sex, SEX_VALUES))) {
        issues.push({ path: `${path}.${key}`, message: 'Sex applicability contains an unsupported value.' });
      }
    }

    const composition = value['groupComposition'];
    if (composition !== undefined) {
      if (!isDenseArray(composition) || composition.length === 0 || composition.length > MAX_GROUP_PARTICIPANTS) {
        issues.push({
          path: `${path}.groupComposition`,
          message: `Group composition must contain between 1 and ${MAX_GROUP_PARTICIPANTS} participants.`,
        });
      } else if (!composition.every((sex) => isOneOf(sex, SEX_VALUES))) {
        issues.push({ path: `${path}.groupComposition`, message: 'Group composition contains an unsupported sex value.' });
      }
    }

    const exclusions = value['selfProfileExclusions'];
    if (exclusions !== undefined) {
      if (!isDenseArray(exclusions) || exclusions.length === 0 || exclusions.length > MAX_PROFILE_EXCLUSIONS) {
        issues.push({
          path: `${path}.selfProfileExclusions`,
          message: `Self-profile exclusions must contain between 1 and ${MAX_PROFILE_EXCLUSIONS} entries.`,
        });
      } else {
        exclusions.forEach((exclusion, index) => {
          issues.push(...this.validateSelfProfileExclusion(
            exclusion,
            `${path}.selfProfileExclusions.${index}`,
          ));
        });
      }
    }

    return issues;
  }

  private validateSelfProfileExclusion(value: unknown, path: string): ValidationIssue[] {
    if (!this.isRecord(value)) return [{ path, message: 'Self-profile exclusion must be an object.' }];
    const issues = this.validateAllowedKeys(value, SELF_PROFILE_EXCLUSION_KEYS, path);
    const sex = value['sex'];
    const orientation = value['orientation'];
    const targetSites = value['targetSites'];

    if (sex !== undefined && !isOneOf(sex, SEX_VALUES)) {
      issues.push({ path: `${path}.sex`, message: 'Self-profile exclusion contains an unsupported sex.' });
    }
    if (orientation !== undefined && !isOneOf(orientation, ORIENTATION_VALUES)) {
      issues.push({ path: `${path}.orientation`, message: 'Self-profile exclusion contains an unsupported orientation.' });
    }
    if (targetSites !== undefined) {
      if (!isDenseArray(targetSites) || targetSites.length === 0) {
        issues.push({ path: `${path}.targetSites`, message: 'Excluded target sites must be a non-empty array.' });
      } else {
        if (new Set(targetSites).size !== targetSites.length) {
          issues.push({ path: `${path}.targetSites`, message: 'Excluded target sites cannot contain duplicates.' });
        }
        if (!targetSites.every((site) => isOneOf(site, TARGET_SITE_VALUES))) {
          issues.push({ path: `${path}.targetSites`, message: 'Excluded target sites contain an unsupported value.' });
        }
      }
    }
    if (sex === undefined && orientation === undefined && targetSites === undefined) {
      issues.push({ path, message: 'Self-profile exclusion must declare at least one criterion.' });
    }
    return issues;
  }
}

export const roleApplicabilityValidator = new RoleApplicabilityValidator();
