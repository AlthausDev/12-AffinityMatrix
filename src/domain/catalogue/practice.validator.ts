import { isOneOf } from '../shared/utils/type.utils';
import { isStableId } from '../shared/stable-id';
import { isUnknownArray, ValidationIssue, Validator } from '../shared/validator';
import { Practice } from './practice';
import { validateCatalogueDescription, validateCatalogueLabel } from './catalogue-text.validation';
import { roleApplicabilityValidator } from './role-applicability.validator';
import { roleContextValidator } from './role-context.validator';

const PRACTICE_KEYS = ['id', 'categoryId', 'label', 'description', 'roles', 'compatibleRolePairs'] as const;
const ROLE_KEYS = [
  'id', 'label', 'perspective', 'applicability', 'contextAxes', 'contextValues', 'targetOwner',
] as const;
const COMPATIBILITY_PAIR_KEYS = ['leftRoleId', 'rightRoleId'] as const;
const ROLE_PERSPECTIVES = ['active', 'receptive', 'neutral'] as const;
const MAX_ROLES_PER_PRACTICE = 32;

export class PracticeValidator extends Validator<Practice> {
  override validate(value: unknown): readonly ValidationIssue[] {
    if (!this.isRecord(value)) return [{ path: '', message: 'Practice must be an object.' }];
    const issues = this.validateAllowedKeys(value, PRACTICE_KEYS);
    if (!isStableId(value['id'])) issues.push({ path: 'id', message: 'Practice id must be a stable lowercase identifier.' });
    if (!isStableId(value['categoryId'])) issues.push({ path: 'categoryId', message: 'Category id must be a stable lowercase identifier.' });
    issues.push(...validateCatalogueLabel(value['label'], 'label'));
    issues.push(...validateCatalogueDescription(value['description'], 'description'));

    const roles = value['roles'];
    if (!isUnknownArray(roles) || roles.length === 0 || roles.length > MAX_ROLES_PER_PRACTICE) {
      issues.push({ path: 'roles', message: `Practice must contain between 1 and ${MAX_ROLES_PER_PRACTICE} roles.` });
      return issues;
    }

    const roleIds = new Set<string>();
    roles.forEach((role, index) => issues.push(...this.validateRole(role, index, roleIds)));

    const pairs = value['compatibleRolePairs'];
    if (!isUnknownArray(pairs)) {
      issues.push({ path: 'compatibleRolePairs', message: 'Compatible role pairs must be an array.' });
      return issues;
    }
    const seenPairs = new Set<string>();
    pairs.forEach((pair, index) => issues.push(...this.validateCompatibilityPair(pair, index, roleIds, seenPairs)));
    return issues;
  }

  private validateRole(value: unknown, index: number, roleIds: Set<string>): ValidationIssue[] {
    const path = `roles.${index}`;
    if (!this.isRecord(value)) return [{ path, message: 'Role must be an object.' }];
    const issues = this.validateAllowedKeys(value, ROLE_KEYS, path);
    const id = value['id'];
    if (!isStableId(id)) issues.push({ path: `${path}.id`, message: 'Role id must be a stable lowercase identifier.' });
    else if (roleIds.has(id)) issues.push({ path: `${path}.id`, message: 'Role ids must be unique within a practice.' });
    else roleIds.add(id);

    issues.push(...validateCatalogueLabel(value['label'], `${path}.label`));
    if (!isOneOf(value['perspective'], ROLE_PERSPECTIVES)) {
      issues.push({ path: `${path}.perspective`, message: 'Role perspective uses an unsupported value.' });
    }

    if (value['applicability'] !== undefined) {
      issues.push(...roleApplicabilityValidator.validate(value['applicability'], `${path}.applicability`));
    }
    issues.push(...roleContextValidator.validate(value, path));
    return issues;
  }

  private validateCompatibilityPair(value: unknown, index: number, roleIds: ReadonlySet<string>, seenPairs: Set<string>): ValidationIssue[] {
    const path = `compatibleRolePairs.${index}`;
    if (!this.isRecord(value)) return [{ path, message: 'Compatibility pair must be an object.' }];
    const issues = this.validateAllowedKeys(value, COMPATIBILITY_PAIR_KEYS, path);
    const left = value['leftRoleId'];
    const right = value['rightRoleId'];
    if (!isStableId(left) || !roleIds.has(left)) issues.push({ path: `${path}.leftRoleId`, message: 'Compatibility pair must reference an existing role.' });
    if (!isStableId(right) || !roleIds.has(right)) issues.push({ path: `${path}.rightRoleId`, message: 'Compatibility pair must reference an existing role.' });
    if (typeof left === 'string' && typeof right === 'string') {
      const canonicalPair = [left, right].sort().join('::');
      if (seenPairs.has(canonicalPair)) issues.push({ path, message: 'Compatibility pairs cannot be duplicated in either direction.' });
      else seenPairs.add(canonicalPair);
    }
    return issues;
  }
}

export const practiceValidator = new PracticeValidator();
