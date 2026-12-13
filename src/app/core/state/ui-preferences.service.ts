import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';

import { DEFAULT_UI_PREFERENCES, FontScale, ProfileSortMode, UI_PREFERENCES_STORAGE_KEY, UiPreferences, decodeUiPreferences } from './ui-preferences.model';
export { DEFAULT_UI_PREFERENCES, FONT_SCALE_VALUES, PROFILE_SORT_MODES, UI_PREFERENCES_STORAGE_KEY } from './ui-preferences.model';
export type { FontScale, ProfileSortMode, UiPreferences } from './ui-preferences.model';

@Injectable({ providedIn: 'root' })
export class UiPreferencesService {
  private readonly document = inject(DOCUMENT);
  private readonly state = signal<UiPreferences>(this.read());

  readonly preferences = this.state.asReadonly();

  initialize(): void {
    this.applyFontScale(this.state().fontScale);
    this.applyVisualEffects(this.state().reduceVisualEffects);
    this.applyContrast(this.state().highContrast);
  }

  confirmQuestionnaireExit(): boolean {
    return this.state().confirmQuestionnaireExit;
  }

  fontScale(): FontScale {
    return this.state().fontScale;
  }

  reduceVisualEffects(): boolean {
    return this.state().reduceVisualEffects;
  }

  highContrast(): boolean {
    return this.state().highContrast;
  }

  showGlossaryHints(): boolean {
    return this.state().showGlossaryHints;
  }

  hiddenCategoryIds(profileId: string): readonly string[] {
    return this.state().hiddenCategoriesByProfile[profileId] ?? [];
  }

  profileOrder(): readonly string[] {
    return this.state().profileOrder;
  }

  profileSortMode(): ProfileSortMode {
    return this.state().profileSortMode;
  }

  isCategoryHidden(profileId: string, categoryId: string): boolean {
    return this.hiddenCategoryIds(profileId).includes(categoryId);
  }

  setConfirmQuestionnaireExit(value: boolean): void {
    this.update({ confirmQuestionnaireExit: value });
  }

  setFontScale(value: FontScale): void {
    this.update({ fontScale: value });
    this.applyFontScale(value);
  }

  setReduceVisualEffects(value: boolean): void {
    this.update({ reduceVisualEffects: value });
    this.applyVisualEffects(value);
  }

  setHighContrast(value: boolean): void {
    this.update({ highContrast: value });
    this.applyContrast(value);
  }

  setShowGlossaryHints(value: boolean): void {
    this.update({ showGlossaryHints: value });
  }

  setProfileOrder(profileIds: readonly string[]): void {
    const profileOrder = [...new Set(profileIds.filter((profileId) => profileId.length > 0))];
    this.update({ profileOrder });
  }

  setProfileSortMode(value: ProfileSortMode): void {
    this.update({ profileSortMode: value });
  }

  removeProfile(profileId: string): void {
    if (!profileId) return;
    const current = this.state();
    const profileOrder = current.profileOrder.filter((id) => id !== profileId);
    const hiddenCategoriesByProfile = { ...current.hiddenCategoriesByProfile };
    delete hiddenCategoriesByProfile[profileId];

    if (
      profileOrder.length === current.profileOrder.length &&
      !(profileId in current.hiddenCategoriesByProfile)
    ) return;

    this.update({ profileOrder, hiddenCategoriesByProfile });
  }

  setCategoryHidden(profileId: string, categoryId: string, hidden: boolean): void {
    if (!profileId || !categoryId) return;
    const current = new Set(this.hiddenCategoryIds(profileId));
    if (hidden) current.add(categoryId);
    else current.delete(categoryId);

    const hiddenCategoriesByProfile = { ...this.state().hiddenCategoriesByProfile };
    if (current.size === 0) delete hiddenCategoriesByProfile[profileId];
    else hiddenCategoriesByProfile[profileId] = [...current].sort();
    this.update({ hiddenCategoriesByProfile });
  }

  showAllCategories(profileId: string): void {
    const hiddenCategoriesByProfile = { ...this.state().hiddenCategoriesByProfile };
    if (!(profileId in hiddenCategoriesByProfile)) return;
    delete hiddenCategoriesByProfile[profileId];
    this.update({ hiddenCategoriesByProfile });
  }

  private update(patch: Partial<UiPreferences>): void {
    const next = { ...this.state(), ...patch };
    this.state.set(next);
    this.persist(next);
  }

  private read(): UiPreferences {
    try {
      const raw = this.document.defaultView?.localStorage.getItem(UI_PREFERENCES_STORAGE_KEY);
      return raw ? decodeUiPreferences(JSON.parse(raw)) : DEFAULT_UI_PREFERENCES;
    } catch {
      return DEFAULT_UI_PREFERENCES;
    }
  }

  private persist(value: UiPreferences): void {
    try {
      this.document.defaultView?.localStorage.setItem(UI_PREFERENCES_STORAGE_KEY, JSON.stringify(value));
    } catch {
      // UI preferences remain valid for this session when browser storage is unavailable.
    }
  }

  private applyFontScale(value: FontScale): void {
    this.document.documentElement.dataset['fontScale'] = value;
  }

  private applyVisualEffects(value: boolean): void {
    this.document.documentElement.dataset['visualEffects'] = value ? 'reduced' : 'full';
  }

  private applyContrast(value: boolean): void {
    this.document.documentElement.dataset['contrast'] = value ? 'high' : 'standard';
  }

}
