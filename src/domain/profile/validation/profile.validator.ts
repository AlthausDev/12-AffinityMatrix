import { isCatalogueVersion } from '../../catalogue/models/catalogue-version';
import { isIntegerInRange, isNonBlankString } from '../../shared/utils/type.utils';
import { ValidationIssue } from '../../shared/validation/validation-contract';
import { Profile, PROFILE_SCHEMA_VERSION } from '../models/profile';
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
const PROFILE_ID_MAX_LENGTH = 200;
const SETTINGS_KEYS = ['filterQuestionnaireByMetadata'] as const;

export class ProfileValidator extends ProfileDataValidator<Profile> {
  protected override readonly allowedKeys: readonly string[] = PROFILE_KEYS;
  protected override readonly invalidObjectMessage: string = 'Profile must be an object.';

  protected override validateRepresentation(value: Record<string, unknown>): readonly ValidationIssue[] {
    return [
      ...this.validateIdentity(value),
      ...this.validateSettings(value['settings']),
      ...this.validateTimestamps(value['createdAt'], value['updatedAt']),
    ];
  }

  private validateIdentity(value: Record<string, unknown>): readonly ValidationIssue[] {
    const issues: ValidationIssue[] = [];
    if (value['schemaVersion'] !== PROFILE_SCHEMA_VERSION) {
      issues.push({ path: 'schemaVersion', message: 'Profile schema version is unsupported.' });
    }

    if (!isNonBlankString(value['id']) || value['id'].length > PROFILE_ID_MAX_LENGTH) {
      issues.push({ path: 'id', message: 'Profile id must be a non-empty string.' });
    }

    const revision: unknown = value['revision'];
    if (!isIntegerInRange(revision, 1)) {
      issues.push({ path: 'revision', message: 'Profile revision must be a positive integer.' });
    }

    if (!isCatalogueVersion(value['catalogueVersion'])) {
      issues.push({ path: 'catalogueVersion', message: 'Catalogue version must be a positive integer.' });
    }
    return issues;
  }

  private validateSettings(settings: unknown): readonly ValidationIssue[] {
    const issues: ValidationIssue[] = [];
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
    return issues;
  }

  private validateTimestamps(createdAt: unknown, updatedAt: unknown): readonly ValidationIssue[] {
    const issues: ValidationIssue[] = [];
    const createdTimestamp: number | undefined = this.parseIsoTimestamp(createdAt);
    const updatedTimestamp: number | undefined = this.parseIsoTimestamp(updatedAt);
    if (createdTimestamp === undefined) {
      issues.push({ path: 'createdAt', message: 'createdAt must be an ISO timestamp.' });
    }
    if (updatedTimestamp === undefined) {
      issues.push({ path: 'updatedAt', message: 'updatedAt must be an ISO timestamp.' });
    }
    if (createdTimestamp !== undefined && updatedTimestamp !== undefined && updatedTimestamp < createdTimestamp) {
      issues.push({ path: 'updatedAt', message: 'updatedAt cannot be earlier than createdAt.' });
    }
    return issues;
  }

  private parseIsoTimestamp(value: unknown): number | undefined {
    if (typeof value !== 'string') return undefined;
    const parsed = new Date(value);
    const timestamp: number = parsed.getTime();
    return !Number.isNaN(timestamp) && parsed.toISOString() === value ? timestamp : undefined;
  }
}

export const profileValidator = new ProfileValidator();
