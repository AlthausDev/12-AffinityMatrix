import { isStableId } from '../../shared/stable-id';
import { isOneOf } from '../../shared/utils/type.utils';
import { ValidationIssue } from '../../shared/validation/validation-contract';
import { Validator } from '../../shared/validation/validator';
import { PracticeRole, ROLE_PERSPECTIVES } from '../models/practice';
import { validateCatalogueLabel } from './catalogue-text.validation';
import { RoleApplicabilityValidator, roleApplicabilityValidator } from './role-applicability.validator';
import { RoleContextValidator, roleContextValidator } from './role-context.validator';

const ROLE_KEYS = [
  'id', 'label', 'perspective', 'applicability', 'contextAxes', 'contextValues', 'targetOwner',
] as const;

/** Validates a role independently, optionally checking uniqueness in its owning practice. */
export class PracticeRoleValidator extends Validator<PracticeRole> {
  constructor(
    private readonly applicabilityValidator: RoleApplicabilityValidator = roleApplicabilityValidator,
    private readonly contextValidator: RoleContextValidator = roleContextValidator,
  ) { super(); }

  override validate(value: unknown, path: string = 'role', roleIds?: ReadonlySet<string>): ValidationIssue[] {
    if (!this.isRecord(value)) return [{ path, message: 'Role must be an object.' }];
    const issues = this.validateAllowedKeys(value, ROLE_KEYS, path);
    const id = value['id'];
    if (!isStableId(id)) issues.push({ path: `${path}.id`, message: 'Role id must be a stable lowercase identifier.' });
    else if (roleIds?.has(id)) issues.push({ path: `${path}.id`, message: 'Role ids must be unique within a practice.' });

    issues.push(...validateCatalogueLabel(value['label'], `${path}.label`));
    if (!isOneOf(value['perspective'], ROLE_PERSPECTIVES)) {
      issues.push({ path: `${path}.perspective`, message: 'Role perspective uses an unsupported value.' });
    }

    if (value['applicability'] !== undefined) {
      issues.push(...this.applicabilityValidator.validate(value['applicability'], `${path}.applicability`));
    }
    issues.push(...this.contextValidator.validate(value, path));
    return issues;
  }
}

export const practiceRoleValidator = new PracticeRoleValidator();
