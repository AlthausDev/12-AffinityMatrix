import { Preference } from '../profile/models/preference';
import { PreferenceCompatibility } from './comparison-model';
import { DefaultPreferenceCompatibilityPolicy } from './preference-compatibility-policy';

const policy = new DefaultPreferenceCompatibilityPolicy();

describe('DefaultPreferenceCompatibilityPolicy', () => {
  it('keeps strong enthusiasm close to the top of the scale', () => {
    expect(policy.compare('favorite', 'like')).toMatchObject({
      classification: 'strong-match',
      score: 90,
      commonGround: true,
      requiresConversation: false,
    });
  });

  it('treats curiosity as explorable rather than as a full-strength match', () => {
    expect(policy.compare('favorite', 'curious')).toMatchObject({
      classification: 'explorable',
      score: 55,
      commonGround: true,
      requiresConversation: true,
    });
  });

  it('treats Depends as conditioned common ground', () => {
    expect(policy.compare('depends', 'like')).toMatchObject({
      classification: 'conditioned',
      score: 70,
      commonGround: true,
      requiresConversation: true,
    });
  });

  it('distinguishes lack of interest from a hard boundary', () => {
    expect(policy.compare('not-interested', 'favorite').classification).toBe('not-shared');
    expect(policy.compare('boundary', 'favorite').classification).toBe('boundary');
  });
});

// Ordered vocabulary; every pair is characterized before any structural refactor.
const preferences: readonly Preference[] = ['favorite', 'like', 'depends', 'curious', 'not-interested', 'boundary'];
const strong = (score: number): PreferenceCompatibility => ({ classification: 'strong-match', score, commonGround: true, requiresConversation: false });
const exploration = (score: number): PreferenceCompatibility => ({ classification: 'explorable', score, commonGround: true, requiresConversation: true });
const conditional = (score: number): PreferenceCompatibility => ({ classification: 'conditioned', score, commonGround: true, requiresConversation: true });
const negative: PreferenceCompatibility = { classification: 'not-shared', score: 0, commonGround: false, requiresConversation: false };
const boundary: PreferenceCompatibility = { classification: 'boundary', score: 0, commonGround: false, requiresConversation: true };
const expected: readonly (readonly PreferenceCompatibility[])[] = [
  [strong(100), strong(90), conditional(70), exploration(55), negative, boundary],
  [strong(90), strong(100), conditional(70), exploration(65), negative, boundary],
  [conditional(70), conditional(70), conditional(60), conditional(60), negative, boundary],
  [exploration(55), exploration(65), conditional(60), exploration(75), negative, boundary],
  [negative, negative, negative, negative, negative, boundary],
  [boundary, boundary, boundary, boundary, boundary, boundary],
];

describe('Preference compatibility contract', () => {
  preferences.forEach((left: Preference, row: number) => {
    preferences.forEach((right: Preference, column: number) => {
      it(`preserves ${left} / ${right}`, () => {
        expect(policy.compare(left, right)).toEqual(expected[row]?.[column]);
      });
    });
  });
});
