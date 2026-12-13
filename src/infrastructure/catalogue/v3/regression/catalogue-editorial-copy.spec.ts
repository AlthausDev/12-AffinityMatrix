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
        expect(copy.length, category.id).toBeLessThan(260);
      }
    }
    expect(cataloguePresentation.getCategoryText('affection-intimacy')?.description.es).toBe("La calidez de un beso, la ternura de una caricia y el encanto de compartir la intimidad.");
    expect(cataloguePresentation.getCategoryText('sexual-style')?.description.es).toBe("Cada encuentro tiene su propio ritmo y ambiente. Descubre qué estilos y momentos te atraen.");
    expect(CATALOGUE_V3_SUBCATEGORIES.find(entry => entry.id === 'affectionate-contact')?.descriptionEs).toBe("Pequeños gestos de cariño, caricias tiernas y la calidez de sentirse cerca.");
  });
});
