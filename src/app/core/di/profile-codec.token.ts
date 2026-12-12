import { InjectionToken } from '@angular/core';
import { ProfileCodeCodec } from '../../../application/profile/ports/profile-codec';
import { VersionedProfileCodeCodec } from '../../../infrastructure/serialization/versioned-profile-codec';

export const PROFILE_CODE_CODEC = new InjectionToken<ProfileCodeCodec>('PROFILE_CODE_CODEC', {
  providedIn: 'root',
  factory: () => new VersionedProfileCodeCodec(),
});
