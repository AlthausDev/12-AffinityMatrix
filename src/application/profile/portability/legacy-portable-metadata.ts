import { CATALOGUE_VERSION_V3 } from '../../../domain/catalogue/models/catalogue-version';
import { ORIENTATION_VALUES, SEX_VALUES } from '../../../domain/profile/models/profile-metadata';
import { isRecord } from '../../../domain/shared/utils/type.utils';
import { PORTABLE_PROFILE_V6_FORMAT_VERSION, PORTABLE_PROFILE_V6_PROFILE_SCHEMA_VERSION, PortableProfile } from './portable-profile';
import { portableProfileValidator } from './portable-profile.validator';

export class LegacyPortableMetadataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LegacyPortableMetadataError';
  }
}

/**
 * Pre-V6 codes belong to the development catalogue. Their metadata remains useful but their
 * answers are intentionally discarded instead of guessing mappings into Catalogue V3.
 */
export function migrateLegacyMetadata(metadata: unknown, sourceName: string): PortableProfile {
  if (!isRecord(metadata)) {
    throw new LegacyPortableMetadataError(`${sourceName} profile code contains invalid metadata.`);
  }

  const alias = metadata['alias'];
  const sex = metadata['sex'];
  const orientation = metadata['orientation'];
  if (alias !== undefined && typeof alias !== 'string') {
    throw new LegacyPortableMetadataError(`${sourceName} profile code contains an invalid alias.`);
  }
  if (sex !== undefined && !SEX_VALUES.some(value => value === sex)) {
    throw new LegacyPortableMetadataError(`${sourceName} profile code contains an unsupported sex value.`);
  }
  if (orientation !== undefined && !ORIENTATION_VALUES.some(value => value === orientation)) {
    throw new LegacyPortableMetadataError(`${sourceName} profile code contains an unsupported orientation value.`);
  }

  const cleanMetadata = {
    ...(typeof alias === 'string' ? { alias } : {}),
    ...(typeof sex === 'string' ? { sex } : {}),
    ...(typeof orientation === 'string' ? { orientation } : {}),
  };

  return portableProfileValidator.assert(
    {
      formatVersion: PORTABLE_PROFILE_V6_FORMAT_VERSION,
      profileSchemaVersion: PORTABLE_PROFILE_V6_PROFILE_SCHEMA_VERSION,
      catalogueVersion: CATALOGUE_VERSION_V3,
      metadata: cleanMetadata,
      answers: {},
    },
    `${sourceName} portable profile migration failed.`,
  );
}

