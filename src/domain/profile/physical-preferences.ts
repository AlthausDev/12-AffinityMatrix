import { isStableId } from '../shared/stable-id';
import { isRecord } from '../shared/utils/type.utils';
import { ValidationIssue } from '../shared/validation/validation-contract';
import { Validator } from '../shared/validation/validator';

export const PHYSICAL_ATTRACTION_MIN_SCORE = 0;
export const PHYSICAL_ATTRACTION_MAX_SCORE = 10;
export const PHYSICAL_ATTRACTION_NEUTRAL_SCORE = 5;
export const MAX_PHYSICAL_PREFERENCE_GROUPS = 32;
export const MAX_PHYSICAL_PREFERENCE_VALUES_PER_GROUP = 32;

export type PhysicalAttractionScore = number;
export type PhysicalPreferenceValues = Readonly<Record<string, PhysicalAttractionScore>>;
export type PhysicalPreferences = Readonly<Record<string, PhysicalPreferenceValues>>;

export const EMPTY_PHYSICAL_PREFERENCES: PhysicalPreferences = {};

export function clonePhysicalPreferences(
  preferences: PhysicalPreferences | undefined,
): PhysicalPreferences {
  if (!preferences) return {};
  return Object.fromEntries(
    Object.entries(preferences).map(([traitId, values]) => [traitId, { ...values }]),
  );
}

export function normalizePhysicalPreferences(
  preferences: PhysicalPreferences | undefined,
): PhysicalPreferences {
  if (!preferences) return {};
  return Object.fromEntries(
    Object.entries(preferences)
      .map(([traitId, values]) => [traitId, { ...values }] as const)
      .filter(([, values]) => Object.keys(values).length > 0),
  );
}

/** Validates the optional physical-preference field, including absence. */
export class PhysicalPreferencesValidator extends Validator<PhysicalPreferences | undefined> {
  override validate(value: unknown, path: string = 'physicalPreferences'): readonly ValidationIssue[] {
    if (value === undefined) return [];
    if (!isRecord(value)) return [{ path, message: 'Physical preferences must be an object.' }];

    const groups: [string, unknown][] = Object.entries(value);
    if (groups.length > MAX_PHYSICAL_PREFERENCE_GROUPS) {
      return [{ path, message: `Physical preferences cannot contain more than ${MAX_PHYSICAL_PREFERENCE_GROUPS} groups.` }];
    }

    return groups.flatMap(([groupId, scores]): readonly ValidationIssue[] =>
      this.validateGroup(groupId, scores, `${path}.${groupId}`),
    );
  }

  private validateGroup(groupId: string, value: unknown, path: string): readonly ValidationIssue[] {
    if (!isStableId(groupId)) {
      return [{ path, message: 'Physical preference group id must be a stable lowercase identifier.' }];
    }
    if (!isRecord(value)) {
      return [{ path, message: 'Physical preference group must be an object.' }];
    }

    const scores: [string, unknown][] = Object.entries(value);
    if (scores.length === 0) {
      return [{ path, message: 'Empty physical preference groups must be omitted.' }];
    }
    if (scores.length > MAX_PHYSICAL_PREFERENCE_VALUES_PER_GROUP) {
      return [{ path, message: `Physical preference groups cannot contain more than ${MAX_PHYSICAL_PREFERENCE_VALUES_PER_GROUP} values.` }];
    }

    return scores.flatMap(([optionId, score]): readonly ValidationIssue[] =>
      this.validateScore(optionId, score, `${path}.${optionId}`),
    );
  }

  private validateScore(optionId: string, score: unknown, path: string): readonly ValidationIssue[] {
    const issues: ValidationIssue[] = [];
    if (!isStableId(optionId)) {
      issues.push({ path, message: 'Physical preference option id must be a stable lowercase identifier.' });
    }
    if (
      typeof score !== 'number'
      || !Number.isInteger(score)
      || score < PHYSICAL_ATTRACTION_MIN_SCORE
      || score > PHYSICAL_ATTRACTION_MAX_SCORE
    ) {
      issues.push({ path, message: `Physical attraction score must be an integer from ${PHYSICAL_ATTRACTION_MIN_SCORE} to ${PHYSICAL_ATTRACTION_MAX_SCORE}.` });
    }
    return issues;
  }
}

export const physicalPreferencesValidator = new PhysicalPreferencesValidator();

export function validatePhysicalPreferences(value: unknown, path: string = 'physicalPreferences'): readonly ValidationIssue[] {
  return physicalPreferencesValidator.validate(value, path);
}
