import { isOneOf, isRecord, isUnknownArray } from '../shared/utils/type.utils';
import { isStableId } from '../shared/stable-id';
import { ValidationIssue, ValidationResult } from '../shared/validation/validation-contract';
import { prefixValidationIssues, validateAllowedKeys } from '../shared/validation/validation.utils';
import { Validator } from '../shared/validation/validator';
import {
  AnswerScope,
  createAnswerKey,
  DEPENDS_ON_MAX_LENGTH,
  DESIRED_FREQUENCY_VALUES,
  EXPERIENCE_CONTEXT_VALUES,
  INITIATIVE_PREFERENCE_VALUES,
  MAX_ANSWER_REFINEMENTS,
  PracticeAnswer,
  TARGET_SITE_VALUES,
} from './profile-answer';
import { SEX_VALUES } from './profile-metadata';
import { DETAIL_CAPABLE_PREFERENCES, isPreference } from './preference';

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

const SCOPE_KEYS = ['counterpartSex', 'targetSite'] as const;

class AnswerScopeValidator extends Validator<AnswerScope> {
  override validate(value: unknown, scopePath: string = 'scope'): ValidationIssue[] {
    if (!this.isRecord(value)) return [{ path: scopePath, message: 'Answer scope must be an object.' }];
    const issues = this.validateAllowedKeys(value, SCOPE_KEYS, scopePath);
    const counterpartSex = value['counterpartSex'];
    const targetSite = value['targetSite'];
    if (counterpartSex === undefined && targetSite === undefined) issues.push({ path: scopePath, message: 'Answer scope cannot be empty.' });
    if (counterpartSex !== undefined && !isOneOf(counterpartSex, SEX_VALUES)) {
      issues.push({ path: `${scopePath}.counterpartSex`, message: 'Counterpart sex uses an unsupported value.' });
    }
    if (targetSite !== undefined && !isOneOf(targetSite, TARGET_SITE_VALUES)) {
      issues.push({ path: `${scopePath}.targetSite`, message: 'Target site uses an unsupported value.' });
    }
    return issues;
  }
}

const answerScopeValidator = new AnswerScopeValidator();

const DETAIL_KEYS = ['context', 'desiredFrequency', 'initiative', 'dependsOn', 'refinements'] as const;

/** Details are valid only in the context of their answer's preference. */
class AnswerDetailsValidator {
  validate(value: unknown, preference: unknown, detailsPath: string): ValidationIssue[] {
    if (!isRecord(value)) return [{ path: detailsPath, message: 'Answer details must be an object.' }];
    const issues: ValidationIssue[] = validateAllowedKeys(value, DETAIL_KEYS, detailsPath);
    const context = value['context'];
    const desiredFrequency = value['desiredFrequency'];
    const initiative = value['initiative'];
    const dependsOn = value['dependsOn'];
    const refinements = value['refinements'];
    if (isPreference(preference) && !DETAIL_CAPABLE_PREFERENCES.includes(preference) && Object.keys(value).length > 0) {
      issues.push({ path: detailsPath, message: 'Optional experience details only apply to favorite, like, depends, or curious answers.' });
    }
    if (context !== undefined && !isOneOf(context, EXPERIENCE_CONTEXT_VALUES)) issues.push({ path: `${detailsPath}.context`, message: 'Experience context uses an unsupported value.' });
    if (desiredFrequency !== undefined && !isOneOf(desiredFrequency, DESIRED_FREQUENCY_VALUES)) issues.push({ path: `${detailsPath}.desiredFrequency`, message: 'Desired frequency uses an unsupported value.' });
    if (initiative !== undefined && !isOneOf(initiative, INITIATIVE_PREFERENCE_VALUES)) issues.push({ path: `${detailsPath}.initiative`, message: 'Initiative preference uses an unsupported value.' });
    if (dependsOn !== undefined) {
      if (preference !== 'depends') issues.push({ path: `${detailsPath}.dependsOn`, message: 'A dependency note only applies to a depends answer.' });
      if (typeof dependsOn !== 'string' || dependsOn.trim().length === 0) issues.push({ path: `${detailsPath}.dependsOn`, message: 'Dependency note must be non-empty when provided.' });
      else if (dependsOn.length > DEPENDS_ON_MAX_LENGTH) issues.push({ path: `${detailsPath}.dependsOn`, message: `Dependency note cannot exceed ${DEPENDS_ON_MAX_LENGTH} characters.` });
    }
    if (refinements !== undefined) issues.push(...this.validateRefinements(detailsPath, refinements));
    return issues;
  }

  private validateRefinements(detailsPath: string, value: unknown): ValidationIssue[] {
    const path = `${detailsPath}.refinements`;
    if (!isUnknownArray(value)) return [{ path, message: 'Answer refinements must be an array.' }];
    if (value.length === 0) return [{ path, message: 'Answer refinements must be omitted instead of stored as an empty array.' }];
    if (value.length > MAX_ANSWER_REFINEMENTS) {
      return [{ path, message: `An answer cannot contain more than ${MAX_ANSWER_REFINEMENTS} refinements.` }];
    }
    const issues: ValidationIssue[] = [];
    const seen = new Set<string>();
    for (let index = 0; index < value.length; index += 1) {
      const refinement = value[index];
      if (!isStableId(refinement)) {
        issues.push({ path: `${path}.${index}`, message: 'Refinement id must be a stable lowercase identifier.' });
        continue;
      }
      if (seen.has(refinement)) issues.push({ path: `${path}.${index}`, message: 'Refinement ids must be unique.' });
      seen.add(refinement);
    }
    return issues;
  }
}

const answerDetailsValidator = new AnswerDetailsValidator();

export const profileAnswersValidator = new ProfileAnswersValidator();
