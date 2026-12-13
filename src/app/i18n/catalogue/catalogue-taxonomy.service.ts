import { Injectable, inject } from '@angular/core';
import { CATALOGUE_PRESENTATION_SOURCE } from '../../core/di/catalogue-provider.token';
import { TranslationService } from '../translation.service';

export interface LocalizedCatalogueSubcategory {
  readonly id: string;
  readonly categoryId: string;
  readonly label: string;
  readonly description: string;
  readonly order: number;
  readonly practiceIds: readonly string[];
}

@Injectable({ providedIn: 'root' })
export class CatalogueTaxonomyService {
  private readonly i18n = inject(TranslationService);
  private readonly source = inject(CATALOGUE_PRESENTATION_SOURCE);

  subcategoriesFor(categoryId: string): readonly LocalizedCatalogueSubcategory[] {
    const locale = this.i18n.locale();
    return this.source.getSubcategories(categoryId)
      .map((subcategory) => ({
        id: subcategory.id,
        categoryId,
        label: subcategory.label[locale],
        description: subcategory.description[locale],
        order: subcategory.order,
        practiceIds: subcategory.practiceIds,
      }));
  }
}
