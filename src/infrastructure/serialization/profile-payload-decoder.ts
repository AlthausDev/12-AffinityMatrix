import { PortableProfile } from '../../application/profile/portability/portable-profile';
import { portableProfileValidator } from '../../application/profile/portability/portable-profile.validator';
import { LegacyPortableMetadataError, migrateLegacyMetadata } from '../../application/profile/portability/legacy-portable-metadata';

export const CURRENT_PROFILE_CODE_PREFIX = 'P6';
export const LEGACY_PROFILE_CODE_PREFIX_V5 = 'P5';
export const LEGACY_PROFILE_CODE_PREFIX_V4 = 'P4';
export const LEGACY_PROFILE_CODE_PREFIX_V3 = 'P3';
export const LEGACY_PROFILE_CODE_PREFIX_V2 = 'P2';
export const LEGACY_PROFILE_CODE_PREFIX_V1 = 'P1';

export class ProfilePayloadDecodeError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'ProfilePayloadDecodeError';
  }
}

export abstract class ProfilePayloadDecoder {
  abstract readonly prefix: string;
  abstract decode(value: unknown): PortableProfile;
}

export class CurrentProfilePayloadDecoder extends ProfilePayloadDecoder {
  readonly prefix = CURRENT_PROFILE_CODE_PREFIX;

  override decode(value: unknown): PortableProfile {
    return portableProfileValidator.assert(value, 'Portable profile validation failed.');
  }
}

abstract class DiscardingLegacyProfilePayloadDecoder extends ProfilePayloadDecoder {
  abstract readonly formatVersion: number;
  abstract readonly profileSchemaVersion: number;
  protected readonly includesCatalogueVersion: boolean = true;

  protected migrateMetadata(metadata: unknown): PortableProfile {
    try {
      return migrateLegacyMetadata(metadata, `Legacy ${this.prefix}`);
    } catch (error: unknown) {
      if (error instanceof LegacyPortableMetadataError) {
        throw new ProfilePayloadDecodeError(error.message, { cause: error });
      }
      throw error;
    }
  }

  override decode(value: unknown): PortableProfile {
    if (!isRecord(value)) {
      throw new ProfilePayloadDecodeError(`Legacy ${this.prefix} portable profile must be an object.`);
    }
    assertAllowedKeys(value, [
      'formatVersion', 'profileSchemaVersion',
      ...(this.includesCatalogueVersion ? ['catalogueVersion'] : []), 'metadata', 'answers',
    ]);
    if (
      value['formatVersion'] !== this.formatVersion ||
      value['profileSchemaVersion'] !== this.profileSchemaVersion
    ) {
      throw new ProfilePayloadDecodeError(`The legacy ${this.prefix} profile code uses an unsupported version.`);
    }

    return this.migrateMetadata(value['metadata']);
  }
}

export class LegacyProfilePayloadV5Decoder extends DiscardingLegacyProfilePayloadDecoder {
  readonly prefix = LEGACY_PROFILE_CODE_PREFIX_V5;
  readonly formatVersion = 5;
  readonly profileSchemaVersion = 5;
}

export class LegacyProfilePayloadV4Decoder extends DiscardingLegacyProfilePayloadDecoder {
  readonly prefix = LEGACY_PROFILE_CODE_PREFIX_V4;
  readonly formatVersion = 4;
  readonly profileSchemaVersion = 4;
}

export class LegacyProfilePayloadV3Decoder extends DiscardingLegacyProfilePayloadDecoder {
  readonly prefix = LEGACY_PROFILE_CODE_PREFIX_V3;
  readonly formatVersion = 3;
  readonly profileSchemaVersion = 3;
}

export class LegacyProfilePayloadV2Decoder extends DiscardingLegacyProfilePayloadDecoder {
  readonly prefix = LEGACY_PROFILE_CODE_PREFIX_V2;
  readonly formatVersion = 2;
  readonly profileSchemaVersion = 2;
  protected override readonly includesCatalogueVersion = false;
}

export class LegacyProfilePayloadV1Decoder extends DiscardingLegacyProfilePayloadDecoder {
  readonly prefix = LEGACY_PROFILE_CODE_PREFIX_V1;
  readonly formatVersion = 1;
  readonly profileSchemaVersion = 1;
  protected override readonly includesCatalogueVersion = false;

  protected override migrateMetadata(legacyMetadata: unknown): PortableProfile {
    if (!isRecord(legacyMetadata)) {
      throw new ProfilePayloadDecodeError('The legacy P1 profile code contains invalid metadata.');
    }
    assertAllowedKeys(legacyMetadata, ['alias', 'sex', 'orientation', 'filterByProfileMetadata']);
    if (typeof legacyMetadata['filterByProfileMetadata'] !== 'boolean') {
      throw new ProfilePayloadDecodeError('The legacy P1 profile code contains invalid filter metadata.');
    }

    const metadata: Record<string, unknown> = {};
    for (const key of ['alias', 'sex', 'orientation'] as const) {
      if (legacyMetadata[key] !== undefined) metadata[key] = legacyMetadata[key];
    }
    return super.migrateMetadata(metadata);
  }
}

export class ProfilePayloadDecoderRegistry {
  private readonly decodersByPrefix: ReadonlyMap<string, ProfilePayloadDecoder>;

  constructor(
    decoders: readonly ProfilePayloadDecoder[] = [
      new CurrentProfilePayloadDecoder(),
      new LegacyProfilePayloadV5Decoder(),
      new LegacyProfilePayloadV4Decoder(),
      new LegacyProfilePayloadV3Decoder(),
      new LegacyProfilePayloadV2Decoder(),
      new LegacyProfilePayloadV1Decoder(),
    ],
  ) {
    const entries = new Map<string, ProfilePayloadDecoder>();
    for (const decoder of decoders) {
      if (entries.has(decoder.prefix)) throw new Error(`Duplicate profile payload decoder for prefix ${decoder.prefix}.`);
      entries.set(decoder.prefix, decoder);
    }
    this.decodersByPrefix = entries;
  }

  supports(prefix: string): boolean {
    return this.decodersByPrefix.has(prefix);
  }

  decode(prefix: string, value: unknown): PortableProfile {
    const decoder = this.decodersByPrefix.get(prefix);
    if (!decoder) throw new ProfilePayloadDecodeError('The profile code uses an unsupported format.');
    return decoder.decode(value);
  }
}

function assertAllowedKeys(value: Record<string, unknown>, allowedKeys: readonly string[]): void {
  const allowed = new Set(allowedKeys);
  const unknownKey = Object.keys(value).find((key) => !allowed.has(key));
  if (unknownKey) throw new ProfilePayloadDecodeError(`Legacy profile contains unsupported property ${unknownKey}.`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
