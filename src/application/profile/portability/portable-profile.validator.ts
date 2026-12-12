import { isCatalogueVersion } from '../../../domain/catalogue/models/catalogue-version';
import { ProfileDataValidator } from '../../../domain/profile/validation/profile-data.validator';
import { ValidationIssue } from '../../../domain/shared/validation/validation-contract';
import {
  PORTABLE_PROFILE_V6_FORMAT_VERSION,
  PORTABLE_PROFILE_V6_PROFILE_SCHEMA_VERSION,
  PortableProfile,
} from './portable-profile';

const PORTABLE_PROFILE_KEYS = [
  'formatVersion',
  'profileSchemaVersion',
  'catalogueVersion',
  'metadata',
  'physicalPreferences',
  'answers',
] as const;

export class PortableProfileValidator extends ProfileDataValidator<PortableProfile> {
  protected override readonly allowedKeys: readonly string[] = PORTABLE_PROFILE_KEYS;
  protected override readonly invalidObjectMessage: string = 'Portable profile must be an object.';

  protected override validateRepresentation(value: Record<string, unknown>): readonly ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    if (value['formatVersion'] !== PORTABLE_PROFILE_V6_FORMAT_VERSION) {
      issues.push({ path: 'formatVersion', message: 'Portable profile format version is unsupported.' });
    }

    if (value['profileSchemaVersion'] !== PORTABLE_PROFILE_V6_PROFILE_SCHEMA_VERSION) {
      issues.push({ path: 'profileSchemaVersion', message: 'Profile schema version is unsupported.' });
    }

    if (!isCatalogueVersion(value['catalogueVersion'])) {
      issues.push({ path: 'catalogueVersion', message: 'Catalogue version must be a positive integer.' });
    }

    return issues;
  }
}

export const portableProfileValidator = new PortableProfileValidator();
