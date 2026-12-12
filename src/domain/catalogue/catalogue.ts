import { Practice, PracticeCategory, PracticeSubcategory } from './practice';

export interface PracticeCatalogue {
  readonly categories: readonly PracticeCategory[];
  /** Optional taxonomy; legacy and flat catalogues remain valid. */
  readonly subcategories?: readonly PracticeSubcategory[];
  readonly practices: readonly Practice[];
}
