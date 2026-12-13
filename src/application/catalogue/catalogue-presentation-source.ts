import { Sex } from '../../domain/profile/models/profile-metadata';

export interface BilingualCatalogueText {
  readonly es: string;
  readonly en: string;
}

export interface CatalogueCategoryText {
  readonly label: BilingualCatalogueText;
  readonly description: BilingualCatalogueText;
}

export interface CataloguePracticeText extends CatalogueCategoryText {
  readonly groupComposition?: readonly Sex[];
  readonly roleLabels: Readonly<Record<string, BilingualCatalogueText | undefined>>;
}

export interface CatalogueSubcategoryText extends CatalogueCategoryText {
  readonly id: string;
  readonly order: number;
  readonly practiceIds: readonly string[];
}

/** Read-only publication for display. Editorial seeds and transformation steps are private to the adapter. */
export interface CataloguePresentationSource {
  getCategoryText(id: string): CatalogueCategoryText | undefined;
  getPracticeText(id: string): CataloguePracticeText | undefined;
  getSubcategories(categoryId: string): readonly CatalogueSubcategoryText[];
}
