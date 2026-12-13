import { Profile } from '../../../domain/profile/models/profile';
import { profileValidator } from '../../../domain/profile/validation/profile.validator';
import { DomainValidationError } from '../../../domain/shared/validator';
import { PortableProfile, ProfileExportOptions, toPortableProfile } from './portable-profile';

/** Validate a local profile before producing its portable representation. */
export function preparePortableExport(profile: Profile, options: ProfileExportOptions): PortableProfile {
  profileValidator.assert(profile, 'Cannot export an invalid profile.');
  return toPortableProfile(profile, options);
}

/** Preserve the public error detail without coupling wire adapters to domain errors. */
export function portableValidationDetail(error: unknown): string | undefined {
  if (!(error instanceof DomainValidationError)) return undefined;
  const issue = error.issues[0];
  return issue ? `${issue.path || 'profile'}: ${issue.message}` : error.message;
}
