import {
  ProfileStoreMigrator,
  ProfilesV1ToV2Migration,
  ProfilesV2ToV3Migration,
  ProfilesV3ToV4Migration,
  ProfilesV4ToV5Migration,
  ProfilesV5ToV6Migration,
} from './stored-profiles-migration';

describe('historical profile store migrations', () => {
  const migrations = [
    new ProfilesV1ToV2Migration(), new ProfilesV2ToV3Migration(),
    new ProfilesV3ToV4Migration(), new ProfilesV4ToV5Migration(), new ProfilesV5ToV6Migration(),
  ];
  const answers = { retained: { preference: 'like' }, retired: { preference: 'neutral' } };

  it('preserves invalid envelopes and non-record profile entries for validation', () => {
    for (const migration of migrations) {
      for (const value of [null, [], { version: migration.fromVersion }, { profiles: null }]) {
        expect(migration.migrate(value)).toBe(value);
      }
      expect(migration.migrate({ version: migration.fromVersion, profiles: [null, 42, 'invalid'] }))
        .toEqual({ version: migration.toVersion, profiles: [null, 42, 'invalid'] });
    }
  });

  it('moves legacy settings out of metadata and initializes revision and catalogue in order', () => {
    const input = {
      version: 1, profiles: [{ id: 'one', schemaVersion: 1, metadata: { alias: 'Example', filterByProfileMetadata: false }, answers }],
    };
    expect(new ProfileStoreMigrator().migrate(input, 3)).toEqual({
      version: 3, profiles: [{
        id: 'one', schemaVersion: 3, metadata: { alias: 'Example' },
        settings: { filterQuestionnaireByMetadata: false }, revision: 1, catalogueVersion: 1, answers,
      }],
    });
    expect(input.profiles[0]?.schemaVersion).toBe(1);
    expect(input.profiles[0]?.metadata.filterByProfileMetadata).toBe(false);
  });

  it('preserves unscoped answers at v4, removes only neutral at v5 and retains the historical v6 reset', () => {
    const input = { version: 3, profiles: [{ id: 'one', schemaVersion: 3, catalogueVersion: 1, answers }] };
    const migrator = new ProfileStoreMigrator();
    expect(migrator.migrate(input, 4)).toEqual({
      version: 4, profiles: [{ id: 'one', schemaVersion: 4, catalogueVersion: 1, answers }],
    });
    expect(migrator.migrate(input, 5)).toEqual({
      version: 5, profiles: [{ id: 'one', schemaVersion: 5, catalogueVersion: 1, answers: { retained: answers.retained } }],
    });
    expect(migrator.migrate(input, 6)).toEqual({
      version: 6, profiles: [{ id: 'one', schemaVersion: 6, catalogueVersion: 3, answers: {} }],
    });
    expect(input.profiles[0]?.answers).toEqual(answers);
  });

  it('does not rewrite a current store or an unsupported future version', () => {
    const migrator = new ProfileStoreMigrator();
    const current = { version: 6, profiles: [] };
    const future = { version: 99, profiles: [] };
    const invalid = { version: 2, profiles: null };
    expect(migrator.migrate(current, 6)).toBe(current);
    expect(migrator.migrate(future, 6)).toBe(future);
    expect(migrator.migrate(invalid, 6)).toBe(invalid);
  });
});
