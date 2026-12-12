import { isStableId } from '../../shared/stable-id';
import { isDenseArray } from '../../shared/utils/type.utils';
import { ValidationIssue } from '../../shared/validation/validation-contract';
import { Validator } from '../../shared/validation/validator';
import { Practice } from '../models/practice';
import { validateCatalogueDescription, validateCatalogueLabel } from './catalogue-text.validation';
import { PracticeRoleValidator, practiceRoleValidator } from './practice-role.validator';

const PRACTICE_KEYS = ['id', 'categoryId', 'subcategoryId', 'label', 'description', 'roles', 'compatibleRolePairs'] as const;
const COMPATIBILITY_PAIR_KEYS = ['leftRoleId', 'rightRoleId'] as const;
const MAX_ROLES_PER_PRACTICE = 32;

export class PracticeValidator extends Validator<Practice> {
  constructor(private readonly roleValidator: PracticeRoleValidator = practiceRoleValidator) { super(); }

  override validate(value: unknown): readonly ValidationIssue[] {
    if (!this.isRecord(value)) return [{ path: '', message: 'Practice must be an object.' }];
    const issues = this.validateAllowedKeys(value, PRACTICE_KEYS);
    if (!isStableId(value['id'])) issues.push({ path: 'id', message: 'Practice id must be a stable lowercase identifier.' });
    if (!isStableId(value['categoryId'])) issues.push({ path: 'categoryId', message: 'Category id must be a stable lowercase identifier.' });
    if (value['subcategoryId'] !== undefined && !isStableId(value['subcategoryId'])) {
      issues.push({ path: 'subcategoryId', message: 'Subcategory id must be a stable lowercase identifier.' });
    }
    issues.push(...validateCatalogueLabel(value['label'], 'label'));
    issues.push(...validateCatalogueDescription(value['description'], 'description'));

    const roles = value['roles'];
    if (!isDenseArray(roles) || roles.length === 0 || roles.length > MAX_ROLES_PER_PRACTICE) {
      issues.push({ path: 'roles', message: `Practice must contain between 1 and ${MAX_ROLES_PER_PRACTICE} roles.` });
      return issues;
    }

    const roleIds = new Set<string>();
    roles.forEach((role, index) => {
      issues.push(...this.roleValidator.validate(role, `roles.${index}`, roleIds));
      if (this.isRecord(role) && isStableId(role['id'])) roleIds.add(role['id']);
    });

    const pairs = value['compatibleRolePairs'];
    if (!isDenseArray(pairs)) {
      issues.push({ path: 'compatibleRolePairs', message: 'Compatible role pairs must be an array.' });
      return issues;
    }
    const seenPairs = new Set<string>();
    pairs.forEach((pair, index) => issues.push(...this.validateCompatibilityPair(pair, index, roleIds, seenPairs)));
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
