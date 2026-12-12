import { CURRENT_CATALOGUE_VERSION, CatalogueVersion } from '../../catalogue/models/catalogue-version';
import { cloneAnswers, ProfileAnswers } from './profile-answer';
import { clonePhysicalPreferences, PhysicalPreferences } from './physical-preferences';
import { ProfileMetadata } from './profile-metadata';
import { DEFAULT_PROFILE_SETTINGS, ProfileSettings } from './profile-settings';

export const PROFILE_SCHEMA_VERSION = 6 as const;
export const INITIAL_PROFILE_REVISION = 1 as const;

export type ProfileId = string;

export interface ProfileDataShape {
  readonly metadata: ProfileMetadata;
  readonly physicalPreferences?: PhysicalPreferences;
  readonly answers: ProfileAnswers;
}

export interface Profile extends ProfileDataShape {
  readonly schemaVersion: typeof PROFILE_SCHEMA_VERSION;
  readonly id: ProfileId;
  readonly revision: number;
  readonly catalogueVersion: CatalogueVersion;
  readonly settings: ProfileSettings;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface CreateProfileInput {
  readonly id: ProfileId;
  readonly now: string;
  readonly catalogueVersion?: CatalogueVersion;
  readonly metadata?: ProfileMetadata;
  readonly settings?: Partial<ProfileSettings>;
  readonly physicalPreferences?: PhysicalPreferences;
  readonly answers?: ProfileAnswers;
}

export function createProfile(input: CreateProfileInput): Profile {
  const physicalPreferences = clonePhysicalPreferences(input.physicalPreferences);
  return {
    schemaVersion: PROFILE_SCHEMA_VERSION,
    id: input.id,
    revision: INITIAL_PROFILE_REVISION,
    catalogueVersion: input.catalogueVersion ?? CURRENT_CATALOGUE_VERSION,
    metadata: { ...input.metadata },
    settings: {
      ...DEFAULT_PROFILE_SETTINGS,
      ...input.settings,
    },
    ...(Object.keys(physicalPreferences).length > 0 ? { physicalPreferences } : {}),
    answers: cloneAnswers(input.answers ?? {}),
    createdAt: input.now,
    updatedAt: input.now,
  };
}
