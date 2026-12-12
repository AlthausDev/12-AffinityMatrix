import { createProfile } from './profile';
import {
  clonePhysicalPreferences,
  normalizePhysicalPreferences,
} from './physical-preferences';
import { physicalPreferencesValidator } from '../validation/physical-preferences.validator';

describe('physical preferences', () => {
  it('keeps independent 0 to 10 scores without inventing a parent rating', () => {
    const preferences = {
      'hair-length': {
        'hair-length-long': 10,
        'shaved-bald-head': 7,
        'hair-length-short': 3,
      },
    } as const;

    expect(physicalPreferencesValidator.validate(preferences)).toEqual([]);
    expect(clonePhysicalPreferences(preferences)).toEqual(preferences);
  });

  it('rejects scores outside the attraction scale', () => {
    expect(physicalPreferencesValidator.validate({ stature: { 'stature-tall': 11 } })).toContainEqual({
      path: 'physicalPreferences.stature.stature-tall',
      message: 'Physical attraction score must be an integer from 0 to 10.',
    });
    expect(physicalPreferencesValidator.validate({ stature: { 'stature-short': 4.5 } })).toContainEqual({
      path: 'physicalPreferences.stature.stature-short',
      message: 'Physical attraction score must be an integer from 0 to 10.',
    });
  });

  it('removes empty groups and keeps the optional field absent when nothing is rated', () => {
    expect(normalizePhysicalPreferences({ stature: {} })).toEqual({});
    const profile = createProfile({ id: 'profile', now: '2026-08-29T00:00:00.000Z' });
    expect(profile.physicalPreferences).toBeUndefined();
  });
});

describe('PhysicalPreferencesValidator contract', () => {
  it('distinguishes an omitted field from malformed and empty groups', () => {
    expect(physicalPreferencesValidator.inspect(undefined)).toEqual({ valid: true, value: undefined });
    expect(physicalPreferencesValidator.validate({ Invalid: null, empty: {}, valid: { Invalid: 11 } }, 'ratings')).toEqual([
      { path: 'ratings.Invalid', message: 'Physical preference group id must be a stable lowercase identifier.' },
      { path: 'ratings.empty', message: 'Empty physical preference groups must be omitted.' },
      { path: 'ratings.valid.Invalid', message: 'Physical preference option id must be a stable lowercase identifier.' },
      { path: 'ratings.valid.Invalid', message: 'Physical attraction score must be an integer from 0 to 10.' },
    ]);
  });
  it('preserves the group and value-count limits', () => {
    const tooMany = Object.fromEntries(Array.from({ length: 33 }, (_, i) => ['group-' + i, { option: 5 }]));
    expect(physicalPreferencesValidator.validate(tooMany)).toEqual([
      { path: 'physicalPreferences', message: 'Physical preferences cannot contain more than 32 groups.' },
    ]);
    const scores = Object.fromEntries(Array.from({ length: 33 }, (_, i) => ['option-' + i, 5]));
    expect(physicalPreferencesValidator.validate({ group: scores })).toEqual([
      { path: 'physicalPreferences.group', message: 'Physical preference groups cannot contain more than 32 values.' },
    ]);
  });
});
