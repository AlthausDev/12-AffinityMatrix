import {
  CatalogueCategoryText,
  CataloguePracticeText,
  CatalogueSubcategoryText,
  CataloguePresentationSource,
} from '../../../application/catalogue/catalogue-presentation-source';
import { CATALOGUE_V3_CONTENT } from './content/catalogue-content';
import { describeCataloguePractice } from './content/text/practice-description';
import { CATALOGUE_V3_SUBCATEGORIES } from './taxonomy/taxonomy';

const categories = new Map<string, CatalogueCategoryText>();
const practices = new Map<string, CataloguePracticeText>();
const subcategories = new Map<string, CatalogueSubcategoryText[]>();

for (const category of CATALOGUE_V3_CONTENT) {
  categories.set(category.id, {
    label: { es: category.es, en: category.en },
    description: { es: category.descriptionEs, en: category.descriptionEn },
  });
  for (const practice of category.practices) {
    practices.set(practice.id, {
      label: { es: practice.es, en: practice.en },
      description: {
        es: describeCataloguePractice(practice, 'es'),
        en: describeCataloguePractice(practice, 'en'),
      },
      ...(practice.groupComposition ? { groupComposition: practice.groupComposition } : {}),
      // Explicit role wording takes precedence over paired-role text, as in the former UI lookup.
      roleLabels: {
        ...Object.fromEntries((practice.pairedRoles ?? []).map(role => [role.id, { es: role.es, en: role.en }])),
        ...Object.fromEntries(Object.entries(practice.roleLabels ?? {}).filter(([, label]) => label !== undefined)),
      },
    });
  }
}

for (const entry of CATALOGUE_V3_SUBCATEGORIES) {
  const group = subcategories.get(entry.categoryId) ?? [];
  group.push({
    id: entry.id, order: entry.order, practiceIds: entry.practiceIds,
    label: { es: entry.es, en: entry.en },
    description: { es: entry.descriptionEs, en: entry.descriptionEn },
  });
  subcategories.set(entry.categoryId, group);
}
for (const group of subcategories.values()) group.sort((a, b) => a.order - b.order);

export const cataloguePresentation: CataloguePresentationSource = {
  getCategoryText: id => categories.get(id),
  getPracticeText: id => practices.get(id),
  getSubcategories: id => subcategories.get(id) ?? [],
};
