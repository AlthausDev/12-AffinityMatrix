import { CATALOGUE_V3_CONTENT } from '../content/catalogue-content';
import { cataloguePresentation } from '../catalogue-presentation';
import { CATALOGUE_V3_SUBCATEGORIES } from '../taxonomy/taxonomy';

describe('0.4.6 catalogue editorial copy', () => {
  it('keeps complete concise bilingual category descriptions and unique identities', () => {
    expect(new Set(CATALOGUE_V3_CONTENT.map(category => category.id)).size).toBe(CATALOGUE_V3_CONTENT.length);
    expect(CATALOGUE_V3_CONTENT.flatMap(category => category.practices)).toHaveLength(510);
    for (const category of CATALOGUE_V3_CONTENT) {
      for (const copy of [category.descriptionEs, category.descriptionEn]) {
        expect(copy.trim().length, category.id).toBeGreaterThan(15);
        expect(copy.length, category.id).toBeLessThanOrEqual(95);
      }
    }
    expect(cataloguePresentation.getCategoryText('affection-intimacy')?.description.es).toBe("Una caricia, una sonrisa compartida, un beso: la calidez de sentirse cerca.");
    expect(cataloguePresentation.getCategoryText('sexual-style')?.description.es).toBe("Cada encuentro tiene su pulso: ritmo, ambiente, estilo y contexto de la relación.");
    expect(CATALOGUE_V3_SUBCATEGORIES.find(entry => entry.id === 'affectionate-contact')?.descriptionEs).toBe("Pequeños gestos de cariño, caricias tiernas y la calidez de sentirse cerca.");
  });
});
