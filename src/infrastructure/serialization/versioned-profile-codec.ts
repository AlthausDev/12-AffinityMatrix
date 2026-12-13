import { ProfileCodeCodec } from '../../application/profile/ports/profile-codec';
import {
  PortableProfile,
  ProfileExportOptions,
} from '../../application/profile/portability/portable-profile';
import { Profile } from '../../domain/profile/models/profile';
import { preparePortableExport, portableValidationDetail } from '../../application/profile/portability/portable-profile-boundary';
import { ProfileCodeError } from './profile-code-error';
import { decodeProfileEnvelope, encodeProfileEnvelope } from './profile-code-envelope';
import {
  CURRENT_PROFILE_CODE_PREFIX,
  ProfilePayloadDecodeError,
  ProfilePayloadDecoderRegistry,
} from './profile-payload-decoder';

export const DEFAULT_MAX_PROFILE_CODE_LENGTH = 500_000;

export { ProfileCodeError } from './profile-code-error';

export class VersionedProfileCodeCodec implements ProfileCodeCodec {
  constructor(
    private readonly decoders = new ProfilePayloadDecoderRegistry(),
    private readonly maxCodeLength = DEFAULT_MAX_PROFILE_CODE_LENGTH,
  ) {
    if (!Number.isInteger(maxCodeLength) || maxCodeLength < 1) {
      throw new Error('Maximum profile code length must be a positive integer.');
    }
  }

  encode(profile: Profile, options: ProfileExportOptions = {}): string {
    let portable: PortableProfile;
    try {
      portable = preparePortableExport(profile, options);
    } catch (error: unknown) {
      throw this.wrapError(error, 'The local profile cannot be exported.');
    }
    return encodeProfileEnvelope(CURRENT_PROFILE_CODE_PREFIX, portable, this.maxCodeLength);
  }

  decode(code: string): PortableProfile {
    const { prefix, value } = decodeProfileEnvelope(code, this.maxCodeLength, candidate => this.decoders.supports(candidate));
    try {
      return this.decoders.decode(prefix, value);
    } catch (error: unknown) {
      throw this.wrapError(error, 'The profile code contains invalid or unsupported profile data.');
    }
  }

  private wrapError(error: unknown, fallback: string): ProfileCodeError {
    const detail = portableValidationDetail(error);
    if (detail !== undefined) return new ProfileCodeError(`${fallback} ${detail}`, { cause: error });

    if (error instanceof ProfilePayloadDecodeError) {
      return new ProfileCodeError(`${fallback} ${error.message}`, { cause: error });
    }

    if (error instanceof ProfileCodeError) {
      return error;
    }

    return new ProfileCodeError(fallback, { cause: error });
  }
}

export const profileCodeCodec = new VersionedProfileCodeCodec();

