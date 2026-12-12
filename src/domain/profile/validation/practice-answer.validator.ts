import { isStableId } from '../../shared/stable-id';
import { ValidationIssue, ValidationResult } from '../../shared/validation/validation-contract';
import { prefixValidationIssues } from '../../shared/validation/validation.utils';
import { Validator } from '../../shared/validation/validator';
import { AnswerScope, createAnswerKey, PracticeAnswer } from '../models/profile-answer';
import { isPreference } from '../models/preference';
import { AnswerDetailsValidator, answerDetailsValidator } from './answer-details.validator';
import { answerScopeValidator } from './answer-scope.validator';

const ANSWER_KEYS = ['practiceId', 'roleId', 'scope', 'preference', 'details'] as const;

/** Validates answer invariants; collection identity is checked when a key is supplied. */
export class PracticeAnswerValidator extends Validator<PracticeAnswer> {
  constructor(
    private readonly scopeValidator: Validator<AnswerScope> = answerScopeValidator,
    private readonly detailsValidator: AnswerDetailsValidator = answerDetailsValidator,
  ) { super(); }

  override validate(value: unknown, path: string = 'answer', key?: string): ValidationIssue[] {
    if (!this.isRecord(value)) return [{ path, message: 'Answer must be an object.' }];
    const issues: ValidationIssue[] = this.validateAllowedKeys(value, ANSWER_KEYS, path);
    const practiceId = value['practiceId'];
    const roleId = value['roleId'];
    const scope = value['scope'];
    const preference = value['preference'];
    const details = value['details'];
    if (!isStableId(practiceId)) issues.push({ path: `${path}.practiceId`, message: 'Practice id must be a stable lowercase identifier.' });
    if (!isStableId(roleId)) issues.push({ path: `${path}.roleId`, message: 'Role id must be a stable lowercase identifier.' });
    if (!isPreference(preference)) issues.push({ path: `${path}.preference`, message: 'Preference uses an unsupported value.' });

    let validatedScope: AnswerScope | undefined;
    if (scope !== undefined) {
      const result: ValidationResult<AnswerScope> = this.scopeValidator.inspect(scope);
      if (result.valid) validatedScope = result.value;
      else issues.push(...prefixValidationIssues(path, result.issues));
    }
    if (key !== undefined && typeof practiceId === 'string' && typeof roleId === 'string' && key !== createAnswerKey(practiceId, roleId, validatedScope)) {
      issues.push({ path, message: 'Answer key must match practiceId, roleId, and answer scope.' });
    }
    if (details !== undefined) issues.push(...this.detailsValidator.validate(details, preference, `${path}.details`));
    return issues;
  }
}

export const practiceAnswerValidator = new PracticeAnswerValidator();
