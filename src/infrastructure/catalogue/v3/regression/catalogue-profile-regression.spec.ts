import { restorePortableProfile, toPortableProfile } from '../../../../application/profile/portability/portable-profile';
import { portableProfileValidator } from '../../../../application/profile/portability/portable-profile.validator';
import { defaultQuestionScopePolicy } from '../../../../domain/catalogue/policies/question-scope-policy';
import { ProfileComparator } from '../../../../domain/comparison/profile-comparator';
import { PREFERENCE_VALUES } from '../../../../domain/profile/models/preference';
import { AnswerKey, createAnswerKey, PracticeAnswer } from '../../../../domain/profile/models/profile-answer';
import { Sex } from '../../../../domain/profile/models/profile-metadata';
import { createProfile, Profile } from '../../../../domain/profile/models/profile';
import { profileValidator } from '../../../../domain/profile/validation/profile.validator';
import { VersionedProfileCodeCodec } from '../../../serialization/versioned-profile-codec';
import { CURRENT_CATALOGUE_SNAPSHOT } from '../catalogue';

const timestamp = '2026-12-12T00:00:00.000Z';
const codec = new VersionedProfileCodeCodec();
const comparator = new ProfileComparator();

/** Synthetic schema coverage, not a real person's answers or applicability claims. */
function completeProfile(id: string, sex: Sex, offset: number): Profile {
  const answers: Record<AnswerKey, PracticeAnswer> = {};
  let index = 0;
  for (const practice of CURRENT_CATALOGUE_SNAPSHOT.catalogue.practices) {
    for (const role of practice.roles) {
      for (const scope of defaultQuestionScopePolicy.getScopes(role)) {
        const preference = PREFERENCE_VALUES[(index + offset) % PREFERENCE_VALUES.length];
        if (preference === undefined) throw new Error('Empty preference vocabulary.');
        const key = createAnswerKey(practice.id, role.id, scope);
        answers[key] = {
          practiceId: practice.id,
          roleId: role.id,
          preference,
          ...(Object.keys(scope).length > 0 ? { scope } : {}),
        };
        index++;
      }
    }
  }
  return createProfile({
    id, now: timestamp, metadata: { alias: 'Synthetic ' + id, sex, orientation: 'bisexual' },
    physicalPreferences: { synthetic: { option: 5 } },
    answers,
  });
}

describe('Full catalogue profile regression', () => {
  it('validates and round-trips every canonical question through the unchanged P6 contract', () => {
    const source = completeProfile('left', 'female', 0);
    expect(Object.keys(source.answers)).toHaveLength(1435);
    expect(profileValidator.validate(source)).toEqual([]);
    const portable = codec.decode(codec.encode(source, { includeSensitiveMetadata: true }));
    expect(portableProfileValidator.validate(portable)).toEqual([]);
    expect(portable).toEqual(toPortableProfile(source, { includeSensitiveMetadata: true }));
    const restored = restorePortableProfile(portable, 'restored', timestamp);
    expect(profileValidator.validate(restored)).toEqual([]);
    expect(restored.answers).toEqual(source.answers);
    expect(restored.physicalPreferences).toEqual(source.physicalPreferences);

    const minimized = codec.decode(codec.encode(source));
    expect(minimized.metadata.sex).toBeUndefined();
    expect(minimized.metadata.orientation).toBeUndefined();
    expect(minimized.answers).toEqual(source.answers);
  });

  it('preserves deterministic comparison and symmetric counts across a full export and restore', () => {
    const left = completeProfile('left', 'female', 0);
    const right = completeProfile('right', 'male', 1);
    const before = comparator.compare(CURRENT_CATALOGUE_SNAPSHOT, left, right);
    expect(before.answeredInteractionCount).toBeGreaterThan(0);
    expect(before.boundaryCount).toBeGreaterThan(0);
    expect(new Set(before.interactions.map(interaction => interaction.id)).size).toBe(before.interactions.length);
    expect(comparator.compare(CURRENT_CATALOGUE_SNAPSHOT, left, right)).toEqual(before);

    const restoredLeft = restorePortableProfile(codec.decode(codec.encode(left, { includeSensitiveMetadata: true })), 'copy-left', timestamp);
    const restoredRight = restorePortableProfile(codec.decode(codec.encode(right, { includeSensitiveMetadata: true })), 'copy-right', timestamp);
    expect(comparator.compare(CURRENT_CATALOGUE_SNAPSHOT, restoredLeft, restoredRight)).toEqual(before);

    const reversed = comparator.compare(CURRENT_CATALOGUE_SNAPSHOT, right, left);
    expect(reversed.classifications).toEqual(before.classifications);
    expect(reversed.answeredInteractionCount).toBe(before.answeredInteractionCount);
    expect(reversed.commonGroundCount).toBe(before.commonGroundCount);
    expect(reversed.boundaryCount).toBe(before.boundaryCount);
    expect(before.categories.reduce((total, category) => total + category.answeredInteractionCount, 0)).toBe(before.answeredInteractionCount);
    for (const category of before.categories) {
      expect(category.affinityBasisCount + category.boundaryCount).toBe(category.answeredInteractionCount);
      expect(Object.values(category.classifications).reduce((total, count) => total + count, 0)).toBe(category.answeredInteractionCount);
      if (category.affinityPercentage !== null) {
        expect(category.affinityPercentage).toBeGreaterThanOrEqual(0);
        expect(category.affinityPercentage).toBeLessThanOrEqual(100);
      } else {
        expect(category.affinityBasisCount).toBe(0);
      }
    }
  });
});
