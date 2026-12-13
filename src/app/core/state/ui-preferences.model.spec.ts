import { decodeUiPreferences, DEFAULT_UI_PREFERENCES } from './ui-preferences.model';

describe('UI preference decoding', () => {
  it('defaults malformed data and normalizes order and hidden category lists independently', () => {
    expect(decodeUiPreferences(null)).toEqual(DEFAULT_UI_PREFERENCES);
    expect(decodeUiPreferences([])).toEqual(DEFAULT_UI_PREFERENCES);
    expect(decodeUiPreferences({
      fontScale: 'invalid', highContrast: true, profileSortMode: 'alias',
      profileOrder: ['b', '', 3, 'a', 'b'],
      hiddenCategoriesByProfile: { p: ['z', 'a', 'z', null], empty: [], invalid: false },
    })).toEqual({
      ...DEFAULT_UI_PREFERENCES, highContrast: true, profileSortMode: 'alias',
      profileOrder: ['b', 'a'], hiddenCategoriesByProfile: { p: ['a', 'z'] },
    });
  });
});
