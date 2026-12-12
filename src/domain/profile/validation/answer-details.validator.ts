import { isStableId } from '../../shared/stable-id';
import { isNonBlankString, isOneOf, isRecord, isUnknownArray } from '../../shared/utils/type.utils';
import { ValidationIssue } from '../../shared/validation/validation-contract';
import { validateAllowedKeys } from '../../shared/validation/validation.utils';
import {
  DEPENDS_ON_MAX_LENGTH,
  DESIRED_FREQUENCY_VALUES,
  EXPERIENCE_CONTEXT_VALUES,
  INITIATIVE_PREFERENCE_VALUES,
  MAX_ANSWER_REFINEMENTS,
} from '../models/profile-answer';
import { DETAIL_CAPABLE_PREFERENCES, isPreference } from '../models/preference';

const DETAIL_KEYS = ['context', 'desiredFrequency', 'initiative', 'dependsOn', 'refinements'] as const;

/** Details are valid only in the context of their answer's preference. */
export class AnswerDetailsValidator {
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
      if (!isNonBlankString(dependsOn)) issues.push({ path: `${detailsPath}.dependsOn`, message: 'Dependency note must be non-empty when provided.' });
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

export const answerDetailsValidator = new AnswerDetailsValidator();
