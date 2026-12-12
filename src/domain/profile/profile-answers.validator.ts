import { prefixValidationIssues, ValidationIssue, ValidationResult, Validator } from '../shared/validator';
import { isStableId } from '../shared/stable-id';
import { AnswerScope, createAnswerKey, PracticeAnswer } from './profile-answer';
import { isPreference } from './preference';
import { answerScopeValidator } from './answer-scope.validator';
import { answerDetailsValidator } from './answer-details.validator';

const MAX_ANSWER_COUNT = 10_000;
const ANSWER_KEYS = ['practiceId', 'roleId', 'scope', 'preference', 'details'] as const;

export type ProfileAnswers = Readonly<Record<string, PracticeAnswer>>;

export class ProfileAnswersValidator extends Validator<ProfileAnswers> {
  override validate(value: unknown): ValidationIssue[] {
    if (!this.isRecord(value)) return [{ path: 'answers', message: 'Answers must be an object.' }];
    const entries = Object.entries(value);
    if (entries.length > MAX_ANSWER_COUNT) return [{ path: 'answers', message: `A profile cannot contain more than ${MAX_ANSWER_COUNT} answers.` }];
    const issues: ValidationIssue[] = [];
    for (const [key, answer] of entries) issues.push(...this.validateAnswer(key, answer));
    return issues;
  }

  private validateAnswer(key: string, value: unknown): ValidationIssue[] {
    const path = `answers.${key}`;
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
      const result: ValidationResult<AnswerScope> = answerScopeValidator.inspect(scope);
      if (result.valid) validatedScope = result.value;
      else issues.push(...prefixValidationIssues(path, result.issues));
    }
    if (typeof practiceId === 'string' && typeof roleId === 'string' && key !== createAnswerKey(practiceId, roleId, validatedScope)) {
      issues.push({ path, message: 'Answer key must match practiceId, roleId, and answer scope.' });
    }
    if (details !== undefined) issues.push(...answerDetailsValidator.validate(details, preference, `${path}.details`));
    return issues;
  }
}

export const profileAnswersValidator = new ProfileAnswersValidator();
