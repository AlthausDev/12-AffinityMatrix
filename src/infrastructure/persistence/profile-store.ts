import { ProfileStorageError } from './profile-storage-error';
import { DEFAULT_PROFILE_STORAGE_KEY, LEGACY_PROFILE_STORAGE_KEYS } from './profile-storage-keys';
import { ProfileStoreMigrator } from './stored-profiles-migration';
import { PROFILE_STORE_VERSION, StoredProfilesV6 } from './stored-profiles';
import { assertStoredProfiles, StoredProfilesValidator, storedProfilesValidator } from './stored-profiles.validator';

export type ProfileStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** Owns the serialized store lifecycle, not individual profile operations. */
export class ProfileStore {
  constructor(
    private readonly storage: ProfileStorage,
    private readonly storageKey = DEFAULT_PROFILE_STORAGE_KEY,
    private readonly validator: StoredProfilesValidator = storedProfilesValidator,
    private readonly migrator = new ProfileStoreMigrator(),
    private readonly legacyStorageKeys: readonly string[] = LEGACY_PROFILE_STORAGE_KEYS,
  ) {}

  read(): StoredProfilesV6 {
    let source: { readonly key: string; readonly raw: string } | undefined;
    try {
      source = this.findStoredValue();
    } catch (error: unknown) {
      throw new ProfileStorageError('Unable to read profile data from browser storage.', { cause: error });
    }

    if (!source) return { version: PROFILE_STORE_VERSION, profiles: [] };

    let parsed: unknown;
    try {
      parsed = JSON.parse(source.raw);
    } catch (error: unknown) {
      throw new ProfileStorageError('Stored profile data is not valid JSON.', { cause: error });
    }

    const migrated = this.migrator.migrate(parsed, PROFILE_STORE_VERSION);
    const store = assertStoredProfiles(this.validator, migrated);

    if (source.key !== this.storageKey || migrated !== parsed) {
      this.write(store);
      if (source.key !== this.storageKey) {
        try {
          this.storage.removeItem(source.key);
        } catch (error: unknown) {
          throw new ProfileStorageError('Migrated profile data was saved but the legacy entry could not be removed.', {
            cause: error,
          });
        }
      }
    }

    return store;
  }

  private findStoredValue(): { readonly key: string; readonly raw: string } | undefined {
    const current = this.storage.getItem(this.storageKey);
    if (current !== null) return { key: this.storageKey, raw: current };

    for (const key of this.legacyStorageKeys) {
      const raw = this.storage.getItem(key);
      if (raw !== null) return { key, raw };
    }

    return undefined;
  }

  write(store: StoredProfilesV6): void {
    assertStoredProfiles(this.validator, store);
    try {
      this.storage.setItem(this.storageKey, JSON.stringify(store));
    } catch (error: unknown) {
      throw new ProfileStorageError('Unable to persist profile data in browser storage.', { cause: error });
    }
  }
}
