import {
  ProfileConcurrencyError,
  ProfileRepository,
} from '../../application/profile/ports/profile-repository';
import { Profile, ProfileId } from '../../domain/profile/models/profile';
import { DEFAULT_PROFILE_STORAGE_KEY, LEGACY_PROFILE_STORAGE_KEYS } from './profile-storage-keys';
import { ProfileStore, ProfileStorage } from './profile-store';
import { ProfileStoreMigrator } from './stored-profiles-migration';
import { PROFILE_STORE_VERSION } from './stored-profiles';
import { StoredProfilesValidator, storedProfilesValidator } from './stored-profiles.validator';

// Preserve existing adapter exports for callers of this repository.
export { DEFAULT_PROFILE_STORAGE_KEY, LEGACY_PROFILE_STORAGE_KEYS } from './profile-storage-keys';
export { ProfileStorageError } from './profile-storage-error';

export class LocalStorageProfileRepository implements ProfileRepository {
  private readonly store: ProfileStore;

  constructor(
    storage: ProfileStorage,
    storageKey = DEFAULT_PROFILE_STORAGE_KEY,
    validator: StoredProfilesValidator = storedProfilesValidator,
    migrator = new ProfileStoreMigrator(),
    legacyStorageKeys: readonly string[] = LEGACY_PROFILE_STORAGE_KEYS,
  ) {
    this.store = new ProfileStore(storage, storageKey, validator, migrator, legacyStorageKeys);
  }

  async findAll(): Promise<readonly Profile[]> {
    return this.store.read().profiles;
  }

  async findById(id: ProfileId): Promise<Profile | undefined> {
    return this.store.read().profiles.find((profile) => profile.id === id);
  }

  async save(profile: Profile, expectedRevision?: number): Promise<void> {
    const store = this.store.read();
    const existingIndex = store.profiles.findIndex((candidate) => candidate.id === profile.id);
    const profiles = [...store.profiles];

    if (existingIndex >= 0) {
      const existing = profiles[existingIndex];
      if (
        !existing || expectedRevision === undefined ||
        existing.revision !== expectedRevision ||
        profile.revision !== expectedRevision + 1
      ) {
        throw new ProfileConcurrencyError();
      }
      profiles[existingIndex] = profile;
    } else {
      if (expectedRevision !== undefined || profile.revision !== 1) {
        throw new ProfileConcurrencyError('A stale operation attempted to create or replace a profile.');
      }
      profiles.push(profile);
    }

    this.store.write({ version: PROFILE_STORE_VERSION, profiles });
  }

  async delete(id: ProfileId, expectedRevision?: number): Promise<void> {
    const store = this.store.read();
    const existing = store.profiles.find((profile) => profile.id === id);
    if (!existing) return;

    if (expectedRevision === undefined || existing.revision !== expectedRevision) {
      throw new ProfileConcurrencyError();
    }

    this.store.write({
      version: PROFILE_STORE_VERSION,
      profiles: store.profiles.filter((profile) => profile.id !== id),
    });
  }

}
