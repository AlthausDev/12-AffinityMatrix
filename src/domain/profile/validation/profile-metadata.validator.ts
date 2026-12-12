import { ValidationIssue } from '../../shared/validation/validation-contract';
import { Validator } from '../../shared/validation/validator';
import { isNonBlankString, isOneOf } from '../../shared/utils/type.utils';
import { ORIENTATION_VALUES, PROFILE_ALIAS_MAX_LENGTH, ProfileMetadata, SEX_VALUES } from '../models/profile-metadata';

const METADATA_KEYS = ['alias', 'sex', 'orientation'] as const;

export class ProfileMetadataValidator extends Validator<ProfileMetadata> {
  override validate(value: unknown): ValidationIssue[] {
    if (!this.isRecord(value)) return [{ path: 'metadata', message: 'Metadata must be an object.' }];
    const issues: ValidationIssue[] = this.validateAllowedKeys(value, METADATA_KEYS, 'metadata');
    const alias = value['alias'];
    const sex = value['sex'];
    const orientation = value['orientation'];
    if (alias !== undefined) {
      if (!isNonBlankString(alias)) issues.push({ path: 'metadata.alias', message: 'Alias must be a non-empty string when provided.' });
      else if (alias.length > PROFILE_ALIAS_MAX_LENGTH) issues.push({ path: 'metadata.alias', message: `Alias cannot exceed ${PROFILE_ALIAS_MAX_LENGTH} characters.` });
    }
    if (sex !== undefined && !isOneOf(sex, SEX_VALUES)) issues.push({ path: 'metadata.sex', message: 'Sex uses an unsupported value.' });
    if (orientation !== undefined && !isOneOf(orientation, ORIENTATION_VALUES)) issues.push({ path: 'metadata.orientation', message: 'Orientation uses an unsupported value.' });
    return issues;
  }
}

export const profileMetadataValidator = new ProfileMetadataValidator();
