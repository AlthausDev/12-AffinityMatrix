import { createAnswerKey } from '../../domain/profile/models/profile-answer';
import { createProfile } from '../../domain/profile/models/profile';
import { ProfileCodeError, VersionedProfileCodeCodec } from './versioned-profile-codec';
import { ProfilePayloadDecoderRegistry } from './profile-payload-decoder';

const codec = new VersionedProfileCodeCodec();

function sampleProfile() {
  const profile = createProfile({
    id: 'local-only-id',
    now: '2026-08-17T12:00:00.000Z',
    metadata: { alias: 'Ána ✓', sex: 'female', orientation: 'bisexual' },
    settings: { filterQuestionnaireByMetadata: false },
  });

  const scope = { counterpartSex: 'male' as const, targetSite: 'anal' as const };
  const key = createAnswerKey('dildo', 'partner-uses-on-me', scope);
  return {
    ...profile,
    answers: {
      [key]: {
        practiceId: 'dildo',
        roleId: 'partner-uses-on-me',
        scope,
        preference: 'depends' as const,
        details: {
          context: 'want-to-try' as const,
          desiredFrequency: 'occasionally' as const,
          initiative: 'prefer-partner' as const,
          dependsOn: 'Context matters',
        },
      },
    },
  };
}

describe('VersionedProfileCodeCodec', () => {
  it('round-trips P6 scoped portable profile data including target site, unicode, and optional details', () => {
    const decoded = codec.decode(codec.encode(sampleProfile()));
    const answer = Object.values(decoded.answers)[0];

    expect(decoded.formatVersion).toBe(6);
    expect(decoded.profileSchemaVersion).toBe(6);
    expect(decoded.metadata.alias).toBe('Ána ✓');
    expect(decoded.catalogueVersion).toBe(3);
    expect(answer?.scope).toEqual({ counterpartSex: 'male', targetSite: 'anal' });
    expect(answer?.preference).toBe('depends');
    expect(answer?.details?.desiredFrequency).toBe('occasionally');
  });

  it('minimizes sensitive metadata by default and includes it only when explicitly requested', () => {
    const minimized = codec.decode(codec.encode(sampleProfile()));
    const explicit = codec.decode(codec.encode(sampleProfile(), { includeSensitiveMetadata: true }));
    expect(minimized.metadata.sex).toBeUndefined();
    expect(minimized.metadata.orientation).toBeUndefined();
    expect(explicit.metadata.sex).toBe('female');
    expect(explicit.metadata.orientation).toBe('bisexual');
  });

  it('does not expose local identity, revision, timestamps, or presentation settings', () => {
    const decoded = codec.decode(codec.encode(sampleProfile()));
    expect('id' in decoded).toBe(false);
    expect('revision' in decoded).toBe(false);
    expect('createdAt' in decoded).toBe(false);
    expect('updatedAt' in decoded).toBe(false);
    expect('settings' in decoded).toBe(false);
  });

  it('keeps the byte-for-byte P6 format and exact length boundary', () => {
    const profile = sampleProfile();
    const expected = legacyCode('P6', {
      formatVersion: 6, profileSchemaVersion: 6, catalogueVersion: 3,
      metadata: { alias: 'Ána ✓' }, answers: profile.answers,
    });
    expect(codec.encode(profile)).toBe(expected);
    const exact = new VersionedProfileCodeCodec(new ProfilePayloadDecoderRegistry(), expected.length);
    expect(exact.encode(profile)).toBe(expected);
    expect(exact.decode('  ' + expected + '  ')).toEqual(codec.decode(expected));
    const short = new VersionedProfileCodeCodec(new ProfilePayloadDecoderRegistry(), expected.length - 1);
    expect(() => short.decode(expected)).toThrow(ProfileCodeError);
    expect(() => short.encode(profile)).toThrow(ProfileCodeError);
  });

  it('keeps error precedence and accepts uppercase checksum text', () => {
    const code = codec.encode(sampleProfile());
    const parts = code.split('.');
    expect(codec.decode(parts.slice(0, 2).join('.') + '.' + parts[2]?.toUpperCase())).toEqual(codec.decode(code));
    expect(() => codec.decode('P99.invalid.bad')).toThrow('unsupported format');
    expect(() => codec.decode('P6.invalid.bad')).toThrow('corrupted');
    expect(() => codec.decode('P6.!.')).toThrow('corrupted');
    expect(() => codec.decode('P6.!.' + checksum('!'))).toThrow('payload cannot be decoded');
    expect(() => codec.encode({ ...sampleProfile(), revision: -1 })).toThrow('local profile cannot be exported');
  });

  it('preserves legacy format-specific allowed keys and required P1 filter metadata', () => {
    const old = { formatVersion: 2, profileSchemaVersion: 2, metadata: { alias: 'Legacy' }, answers: {} };
    expect(() => codec.decode(legacyCode('P2', { ...old, catalogueVersion: 1 }))).toThrow('unsupported property catalogueVersion');
    expect(() => codec.decode(legacyCode('P1', { ...old, formatVersion: 1, profileSchemaVersion: 1 }))).toThrow('invalid filter metadata');
    expect(() => codec.decode(legacyCode('P2', { ...old, metadata: { sex: 'invalid' } }))).toThrow('unsupported sex value');
  });

  it('rejects corrupted codes using the checksum', () => {
    const code = codec.encode(sampleProfile());
    const corrupted = `${code.slice(0, -1)}${code.endsWith('0') ? '1' : '0'}`;
    expect(() => codec.decode(corrupted)).toThrow(ProfileCodeError);
  });

  it('never emits a code that its configured decoder would reject for size', () => {
    const tinyCodec = new VersionedProfileCodeCodec(new ProfilePayloadDecoderRegistry(), 64);
    expect(() => tinyCodec.encode(sampleProfile())).toThrow(ProfileCodeError);
  });

  it('migrates P5 metadata into P6 and intentionally discards development-catalogue answers', () => {
    const v5 = {
      formatVersion: 5,
      profileSchemaVersion: 5,
      catalogueVersion: 2,
      metadata: { alias: 'Legacy V5', sex: 'female', orientation: 'bisexual' },
      answers: {
        'kissing::give': { practiceId: 'kissing', roleId: 'give', preference: 'like' },
      },
    };

    const decoded = codec.decode(legacyCode('P5', v5));

    expect(decoded.formatVersion).toBe(6);
    expect(decoded.profileSchemaVersion).toBe(6);
    expect(decoded.catalogueVersion).toBe(3);
    expect(decoded.metadata).toEqual({ alias: 'Legacy V5', sex: 'female', orientation: 'bisexual' });
    expect(decoded.answers).toEqual({});
  });

  it('migrates P4 and P3 metadata without guessing answer mappings', () => {
    const v4 = {
      formatVersion: 4,
      profileSchemaVersion: 4,
      catalogueVersion: 2,
      metadata: { alias: 'Legacy V4' },
      answers: {
        'cuddling::mutual': { practiceId: 'cuddling', roleId: 'mutual', preference: 'neutral' },
        'kissing::give': { practiceId: 'kissing', roleId: 'give', preference: 'like' },
      },
    };
    const v3 = {
      formatVersion: 3,
      profileSchemaVersion: 3,
      catalogueVersion: 1,
      metadata: { alias: 'Legacy V3' },
      answers: {
        'kissing::mutual': { practiceId: 'kissing', roleId: 'mutual', preference: 'like' },
      },
    };

    const decodedV4 = codec.decode(legacyCode('P4', v4));
    const decodedV3 = codec.decode(legacyCode('P3', v3));

    expect(decodedV4.formatVersion).toBe(6);
    expect(decodedV4.catalogueVersion).toBe(3);
    expect(decodedV4.metadata.alias).toBe('Legacy V4');
    expect(decodedV4.answers).toEqual({});
    expect(decodedV3.formatVersion).toBe(6);
    expect(decodedV3.catalogueVersion).toBe(3);
    expect(decodedV3.metadata.alias).toBe('Legacy V3');
    expect(decodedV3.answers).toEqual({});
  });

  it('migrates valid P2 and P1 codes to the current portable model', () => {
    const v2 = {
      formatVersion: 2,
      profileSchemaVersion: 2,
      metadata: { alias: 'Legacy V2', sex: 'female', orientation: 'bisexual' },
      answers: {},
    };
    const v1 = {
      formatVersion: 1,
      profileSchemaVersion: 1,
      metadata: {
        alias: 'Legacy V1', sex: 'female', orientation: 'heterosexual', filterByProfileMetadata: true,
      },
      answers: {},
    };

    const decodedV2 = codec.decode(legacyCode('P2', v2));
    const decodedV1 = codec.decode(legacyCode('P1', v1));

    expect(decodedV2.formatVersion).toBe(6);
    expect(decodedV2.profileSchemaVersion).toBe(6);
    expect(decodedV2.catalogueVersion).toBe(3);
    expect(decodedV2.metadata.alias).toBe('Legacy V2');
    expect(decodedV1.formatVersion).toBe(6);
    expect(decodedV1.catalogueVersion).toBe(3);
    expect(decodedV1.metadata.alias).toBe('Legacy V1');
    expect('filterByProfileMetadata' in decodedV1.metadata).toBe(false);
  });
});

function legacyCode(prefix: 'P1' | 'P2' | 'P3' | 'P4' | 'P5' | 'P6', value: unknown): string {
  const json = JSON.stringify(value);
  const bytes = new TextEncoder().encode(json);
  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join('');
  const payload = btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/u, '');
  return `${prefix}.${payload}.${checksum(payload)}`;
}

function checksum(value: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}
