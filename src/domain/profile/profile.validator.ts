import { isCatalogueVersion } from '../catalogue/catalogue-version';
import { ValidationIssue } from '../shared/validator';
import { Profile, PROFILE_SCHEMA_VERSION } from './profile';
import { ProfileDataValidator } from './profile-data.validator';

const PROFILE_KEYS = [
  'schemaVersion',
  'id',
  'revision',
  'catalogueVersion',
  'metadata',
  'settings',
  'physicalPreferences',
  'answers',
  'createdAt',
  'updatedAt',
] as const;
const SETTINGS_KEYS = ['filterQuestionnaireByMetadata'] as const;

export class ProfileValidator extends ProfileDataValidator<Profile> {
  protected override readonly allowedKeys: readonly string[] = PROFILE_KEYS;
  protected override readonly invalidObjectMessage: string = 'Profile must be an object.';

  protected override validateRepresentation(value: Record<string, unknown>): readonly ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    if (value['schemaVersion'] !== PROFILE_SCHEMA_VERSION) {
      issues.push({ path: 'schemaVersion', message: 'Profile schema version is unsupported.' });
    }

    if (typeof value['id'] !== 'string' || value['id'].trim().length === 0 || value['id'].length > 200) {
      issues.push({ path: 'id', message: 'Profile id must be a non-empty string.' });
    }

    const revision: unknown = value['revision'];
    if (typeof revision !== 'number' || !Number.isInteger(revision) || revision < 1) {
      issues.push({ path: 'revision', message: 'Profile revision must be a positive integer.' });
    }

    if (!isCatalogueVersion(value['catalogueVersion'])) {
      issues.push({ path: 'catalogueVersion', message: 'Catalogue version must be a positive integer.' });
    }

    const settings = value['settings'];
    if (!this.isRecord(settings)) {
      issues.push({ path: 'settings', message: 'Profile settings must be an object.' });
    } else {
      issues.push(...this.validateAllowedKeys(settings, SETTINGS_KEYS, 'settings'));
      if (typeof settings['filterQuestionnaireByMetadata'] !== 'boolean') {
        issues.push({
          path: 'settings.filterQuestionnaireByMetadata',
          message: 'Questionnaire filter setting must be boolean.',
        });
      }
    }

    if (!this.isIsoTimestamp(value['createdAt'])) {
      issues.push({ path: 'createdAt', message: 'createdAt must be an ISO timestamp.' });
    }

    if (!this.isIsoTimestamp(value['updatedAt'])) {
      issues.push({ path: 'updatedAt', message: 'updatedAt must be an ISO timestamp.' });
    }

    if (
      this.isIsoTimestamp(value['createdAt']) &&
      this.isIsoTimestamp(value['updatedAt']) &&
      value['updatedAt'] < value['createdAt']
    ) {
      issues.push({ path: 'updatedAt', message: 'updatedAt cannot be earlier than createdAt.' });
    }

    return issues;
  }

  private isIsoTimestamp(value: unknown): value is string {
    if (typeof value !== 'string') {
      return false;
    }

    const parsed = new Date(value);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString() === value;
  }
}

export const profileValidator = new ProfileValidator();
