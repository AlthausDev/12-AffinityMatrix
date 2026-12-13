export const UI_PREFERENCES_STORAGE_KEY = 'preference-profile.ui-preferences.v1';

export const FONT_SCALE_VALUES = ['normal', 'large', 'extra-large'] as const;
export type FontScale = (typeof FONT_SCALE_VALUES)[number];

export const PROFILE_SORT_MODES = ['manual', 'recent', 'completion', 'alias'] as const;
export type ProfileSortMode = (typeof PROFILE_SORT_MODES)[number];

export interface UiPreferences {
  readonly confirmQuestionnaireExit: boolean;
  readonly fontScale: FontScale;
  readonly reduceVisualEffects: boolean;
  readonly highContrast: boolean;
  readonly showGlossaryHints: boolean;
  readonly hiddenCategoriesByProfile: Readonly<Record<string, readonly string[]>>;
  readonly profileOrder: readonly string[];
  readonly profileSortMode: ProfileSortMode;
}

export const DEFAULT_UI_PREFERENCES: UiPreferences = {
  confirmQuestionnaireExit: true,
  fontScale: 'normal',
  reduceVisualEffects: false,
  highContrast: false,
  showGlossaryHints: true,
  hiddenCategoriesByProfile: {},
  profileOrder: [],
  profileSortMode: 'manual',
};

/** Normalize untrusted persisted presentation settings without browser or Angular dependencies. */
export function decodeUiPreferences(parsed: unknown): UiPreferences {
  if (!isRecord(parsed)) return DEFAULT_UI_PREFERENCES;

  return {
    confirmQuestionnaireExit:
      typeof parsed['confirmQuestionnaireExit'] === 'boolean'
        ? parsed['confirmQuestionnaireExit']
        : DEFAULT_UI_PREFERENCES.confirmQuestionnaireExit,
    fontScale: isFontScale(parsed['fontScale'])
      ? parsed['fontScale']
      : DEFAULT_UI_PREFERENCES.fontScale,
    reduceVisualEffects:
      typeof parsed['reduceVisualEffects'] === 'boolean'
        ? parsed['reduceVisualEffects']
        : DEFAULT_UI_PREFERENCES.reduceVisualEffects,
    highContrast:
      typeof parsed['highContrast'] === 'boolean'
        ? parsed['highContrast']
        : DEFAULT_UI_PREFERENCES.highContrast,
    showGlossaryHints:
      typeof parsed['showGlossaryHints'] === 'boolean'
        ? parsed['showGlossaryHints']
        : DEFAULT_UI_PREFERENCES.showGlossaryHints,
    hiddenCategoriesByProfile: readHiddenCategories(parsed['hiddenCategoriesByProfile']),
    profileOrder: readProfileOrder(parsed['profileOrder']),
    profileSortMode: isProfileSortMode(parsed['profileSortMode'])
      ? parsed['profileSortMode']
      : DEFAULT_UI_PREFERENCES.profileSortMode,
  };
}

function readHiddenCategories(value: unknown): Readonly<Record<string, readonly string[]>> {
  if (!isRecord(value)) return {};
  const result: Record<string, readonly string[]> = {};
  for (const [profileId, categoryIds] of Object.entries(value)) {
    if (!profileId || !Array.isArray(categoryIds)) continue;
    const clean = [...new Set(categoryIds.filter(
      (categoryId): categoryId is string => typeof categoryId === 'string' && categoryId.length > 0,
    ))].sort();
    if (clean.length > 0) result[profileId] = clean;
}
  return result;
}

function readProfileOrder(value: unknown): readonly string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter(
    (profileId): profileId is string => typeof profileId === 'string' && profileId.length > 0,
  ))];
}


function isFontScale(value: unknown): value is FontScale {
  return typeof value === 'string' && FONT_SCALE_VALUES.some(candidate => candidate === value);
}

function isProfileSortMode(value: unknown): value is ProfileSortMode {
  return typeof value === 'string' && PROFILE_SORT_MODES.some(candidate => candidate === value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
  }
