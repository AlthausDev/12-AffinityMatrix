import { CatalogueSnapshot } from '../../../domain/catalogue/models/catalogue-snapshot';
import { CATALOGUE_VERSION_V3 } from '../../../domain/catalogue/models/catalogue-version';
import { CATALOGUE_V3_CONTENT } from './content/catalogue-content';
import { buildPractice } from './practice-builders';

export const CURRENT_CATALOGUE_SNAPSHOT: CatalogueSnapshot = {
  version: CATALOGUE_VERSION_V3,
  catalogue: {
    categories: CATALOGUE_V3_CONTENT.map((category) => ({
      id: category.id,
      label: category.en,
      description: category.descriptionEn,
      order: category.order,
    })),
    practices: CATALOGUE_V3_CONTENT.flatMap((category) =>
      category.practices.map((practice) => buildPractice(practice, category.id)),
    ),
  },
};