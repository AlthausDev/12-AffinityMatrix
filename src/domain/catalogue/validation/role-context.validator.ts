import { TARGET_SITE_VALUES } from '../../profile/models/profile-answer';
import { isDenseArray, isOneOf, isRecord } from '../../shared/utils/type.utils';
import { ValidationIssue } from '../../shared/validation/validation-contract';
import { validateAllowedKeys } from '../../shared/validation/validation.utils';
import { ROLE_CONTEXT_AXES, TARGET_OWNERS } from '../models/practice';

const CONTEXT_VALUE_KEYS = ['targetSite'] as const;

/** Cross-field invariants of the role's declared contextual axes. */
export class RoleContextValidator {
  validate(value: Record<string, unknown>, path: string): ValidationIssue[] {
    const issues: ValidationIssue[] = [];
    if (value['contextAxes'] !== undefined) issues.push(...this.validateContextAxes(value['contextAxes'], `${path}.contextAxes`));
    if (value['contextValues'] !== undefined) issues.push(...this.validateContextValues(value['contextValues'], `${path}.contextValues`));

    const axes = isDenseArray(value['contextAxes']) ? value['contextAxes'] : [];
    const contextValues = isRecord(value['contextValues']) ? value['contextValues'] : undefined;
    if (axes.includes('targetSite')) {
      if (!isDenseArray(contextValues?.['targetSite']) || contextValues['targetSite'].length === 0) {
        issues.push({ path: `${path}.contextValues.targetSite`, message: 'Target-site context requires explicit allowed values.' });
      }
    } else if (contextValues?.['targetSite'] !== undefined) {
      issues.push({ path: `${path}.contextValues.targetSite`, message: 'Target-site values require the targetSite context axis.' });
    }

    const targetOwner = value['targetOwner'];
    if (targetOwner !== undefined) {
      if (!isOneOf(targetOwner, TARGET_OWNERS)) {
        issues.push({ path: `${path}.targetOwner`, message: 'Target owner uses an unsupported value.' });
      }
      if (!axes.includes('targetSite')) {
        issues.push({ path: `${path}.targetOwner`, message: 'Target owner only applies to target-site scoped roles.' });
      }
    }
    return issues;
  }

  private validateContextAxes(value: unknown, path: string): ValidationIssue[] {
    if (!isDenseArray(value) || value.length === 0) return [{ path, message: 'Role context axes must be a non-empty array when provided.' }];
    const issues: ValidationIssue[] = [];
    if (new Set(value).size !== value.length) issues.push({ path, message: 'Role context axes cannot contain duplicates.' });
    if (!value.every((axis) => isOneOf(axis, ROLE_CONTEXT_AXES))) {
      issues.push({ path, message: 'Role context axes contain an unsupported value.' });
    }
    return issues;
  }

  private validateContextValues(value: unknown, path: string): ValidationIssue[] {
    if (!isRecord(value)) return [{ path, message: 'Role context values must be an object.' }];
    const issues = validateAllowedKeys(value, CONTEXT_VALUE_KEYS, path);
    const targetSites = value['targetSite'];
    if (targetSites !== undefined) {
      if (!isDenseArray(targetSites) || targetSites.length === 0) {
        issues.push({ path: `${path}.targetSite`, message: 'Target-site values must be a non-empty array.' });
      } else {
        if (new Set(targetSites).size !== targetSites.length) issues.push({ path: `${path}.targetSite`, message: 'Target-site values cannot contain duplicates.' });
        if (!targetSites.every((site) => isOneOf(site, TARGET_SITE_VALUES))) {
          issues.push({ path: `${path}.targetSite`, message: 'Target-site values contain an unsupported value.' });
        }
      }
    }
    return issues;
  }
}

export const roleContextValidator = new RoleContextValidator();
