import { cataloguePresentation } from '../catalogue-presentation';
import { CATALOGUE_V3_CONTENT } from '../content/catalogue-content';
import { describeCataloguePractice } from '../content/text/practice-description';
import { CATALOGUE_V3_SUBCATEGORIES } from '../taxonomy/taxonomy';
import { CURRENT_CATALOGUE_SNAPSHOT } from '../catalogue';

describe('catalogue presentation boundary', () => {
  it('preserves every bilingual category, practice and explicit role wording', () => {
    const snapshot = new Map(CURRENT_CATALOGUE_SNAPSHOT.catalogue.practices.map(entry => [entry.id, entry]));
    for (const category of CATALOGUE_V3_CONTENT) {
      expect(cataloguePresentation.getCategoryText(category.id)).toEqual({
        label: { es: category.es, en: category.en },
        description: { es: category.descriptionEs, en: category.descriptionEn },
      });
      for (const practice of category.practices) {
        const projected = cataloguePresentation.getPracticeText(practice.id);
        expect(projected?.label).toEqual({ es: practice.es, en: practice.en });
        expect(projected?.description).toEqual({
          es: describeCataloguePractice(practice, 'es'), en: describeCataloguePractice(practice, 'en'),
        });
        expect(projected?.groupComposition).toEqual(practice.groupComposition);
        for (const role of snapshot.get(practice.id)?.roles ?? []) {
          const expected = practice.roleLabels?.[role.id] ?? practice.pairedRoles?.find(candidate => candidate.id === role.id);
          expect(projected?.roleLabels[role.id]).toEqual(expected ? { es: expected.es, en: expected.en } : undefined);
        }
      }
    }
    expect(cataloguePresentation.getCategoryText('missing')).toBeUndefined();
    expect(cataloguePresentation.getPracticeText('missing')).toBeUndefined();
  });

  it('preserves subcategory order, localized copy and practice membership', () => {
    for (const category of CATALOGUE_V3_CONTENT) {
      const expected = CATALOGUE_V3_SUBCATEGORIES.filter(entry => entry.categoryId === category.id)
        .sort((a, b) => a.order - b.order).map(entry => ({
          id: entry.id, order: entry.order, practiceIds: entry.practiceIds,
          label: { es: entry.es, en: entry.en },
          description: { es: entry.descriptionEs, en: entry.descriptionEn },
        }));
      expect(cataloguePresentation.getSubcategories(category.id)).toEqual(expected);
    }
    expect(cataloguePresentation.getSubcategories('missing')).toEqual([]);
  });
});
