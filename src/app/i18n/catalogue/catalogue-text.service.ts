import { Injectable, inject } from '@angular/core';
import { Practice, PracticeCategory, PracticeRole } from '../../../domain/catalogue/models/practice';
import { Sex } from '../../../domain/profile/models/profile-metadata';
import { CATALOGUE_PRESENTATION_SOURCE } from '../../core/di/catalogue-provider.token';
import { EN_CATALOGUE_TRANSLATIONS } from './en-catalogue.translations';
import {
  CatalogueTranslationKey,
  ES_CATALOGUE_TRANSLATIONS,
} from './es-catalogue.translations';
import { relativeGroupCompositionLabel } from './catalogue-context-label';
import { Locale } from '../locale';
import { TranslationService } from '../translation.service';

const CATALOGUE_TRANSLATIONS: Readonly<Record<Locale, Readonly<Record<CatalogueTranslationKey, string>>>> = {
  es: ES_CATALOGUE_TRANSLATIONS,
  en: EN_CATALOGUE_TRANSLATIONS,
};

const V3_ROLE_LABELS: Readonly<Record<Locale, Readonly<Record<string, string>>>> = {
  es: {
    participate: 'Participar',
    give: 'Hacerlo a otra persona',
    receive: 'Que me lo hagan',
    self: 'Hacerlo / vivirlo yo',
    'self-state': 'En mí / yo',
    'partner-state': 'En otra persona',
    wear: 'Llevarlo yo',
    'partner-wears': 'Que lo lleve otra persona',
    watch: 'Observar yo',
    'be-watched': 'Que me observen',
    lead: 'Llevar yo el rol activo / de control',
    follow: 'Llevar yo el rol receptivo / de seguimiento',
    center: 'Ser yo el centro',
    interest: 'Me interesa / atrae',
    'use-on-self': 'Usarlo conmigo',
    'use-on-partner': 'Usarlo en otra persona',
    'partner-uses-on-me': 'Que lo usen conmigo',
  },
  en: {
    participate: 'Participate',
    give: 'Do it to someone else',
    receive: 'Have it done to me',
    self: 'I do / experience it myself',
    'self-state': 'For me / myself',
    'partner-state': 'For someone else',
    wear: 'I wear it',
    'partner-wears': 'Someone else wears it',
    watch: 'I watch',
    'be-watched': 'Be watched',
    lead: 'I take the active / controlling role',
    follow: 'I take the receptive / following role',
    center: 'I am the center',
    interest: 'Interested / attracted',
    'use-on-self': 'I use it on myself',
    'use-on-partner': 'I use it on someone else',
    'partner-uses-on-me': 'Have it used on me',
  },
};

export function categoryLabelKey(categoryId: string): string {
  return `catalogue.category.${categoryId}.label`;
}

export function categoryDescriptionKey(categoryId: string): string {
  return `catalogue.category.${categoryId}.description`;
}

export function practiceLabelKey(practiceId: string): string {
  return `catalogue.practice.${practiceId}.label`;
}

export function practiceDescriptionKey(practiceId: string): string {
  return `catalogue.practice.${practiceId}.description`;
}

export function roleLabelKey(practiceId: string, roleId: string): string {
  return `catalogue.practice.${practiceId}.role.${roleId}`;
}

@Injectable({ providedIn: 'root' })
export class CatalogueTextService {
  private readonly translations = inject(TranslationService);
  private readonly source = inject(CATALOGUE_PRESENTATION_SOURCE);

  categoryLabel(category: PracticeCategory): string {
    const seed = this.source.getCategoryText(category.id);
    if (seed) return seed.label[this.translations.locale()];
    return this.translate(categoryLabelKey(category.id), category.label);
  }

  categoryDescription(category: PracticeCategory): string {
    const seed = this.source.getCategoryText(category.id);
    if (seed) return seed.description[this.translations.locale()];
    return category.description ? this.translate(categoryDescriptionKey(category.id), category.description) : '';
  }

  practiceLabel(practice: Practice, selfSex?: Sex): string {
    const seed = this.source.getPracticeText(practice.id);
    if (seed) {
      const locale = this.translations.locale();
      const relativeGroupLabel = relativeGroupCompositionLabel(seed.groupComposition, selfSex, locale);
      if (relativeGroupLabel) return relativeGroupLabel;
      return seed.label[locale];
    }
    return this.translate(practiceLabelKey(practice.id), practice.label);
  }

  practiceDescription(practice: Practice): string {
    const seed = this.source.getPracticeText(practice.id);
    if (seed) return seed.description[this.translations.locale()];
    return practice.description
      ? this.translate(practiceDescriptionKey(practice.id), practice.description)
      : '';
  }

  roleLabel(practiceId: string, role: PracticeRole): string {
    const seed = this.source.getPracticeText(practiceId);
    if (seed) {
      const locale = this.translations.locale();
      const explicitRole = seed.roleLabels[role.id];
      if (explicitRole) return explicitRole[locale];
      return V3_ROLE_LABELS[locale][role.id] ?? role.label;
    }
    return this.translate(roleLabelKey(practiceId, role.id), role.label);
  }

  private translate(key: string, fallback: string): string {
    const resource = CATALOGUE_TRANSLATIONS[this.translations.locale()] as Readonly<Record<string, string>>;
    return resource[key] ?? fallback;
  }
}
