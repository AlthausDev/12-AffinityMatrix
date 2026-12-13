import { CatalogueSubcategorySeed } from './taxonomy-core';

const ORAL_POSITION_IDS = [
  'oral-kneeling-standing-position',
  'oral-lying-between-legs-position',
  'oral-side-lying-position',
  'oral-edge-position',
] as const;

/** Last release-review taxonomy adjustments. Practice identity remains stable; only grouping changes. */
export function applyCatalogueTaxonomyNoiseCleanup(
  subcategories: readonly CatalogueSubcategorySeed[],
): readonly CatalogueSubcategorySeed[] {
  const adjusted = subcategories.map((subcategory) => {
    switch (subcategory.id) {
      case 'sexual-style-planning-expression':
        return {
          ...subcategory,
          en: 'Planning, expression & novelty',
          es: 'Planificación, expresión y novedad',
          descriptionEn: "Spontaneous or planned, quiet or vocal, focused or exploratory: different styles of expression.",
          descriptionEs: "Espontaneidad o planificación, silencio o expresión vocal, concentración o novedad.",
          practiceIds: [
            ...subcategory.practiceIds.filter((id) => id !== 'energetic-sex'),
            'novelty-focused-sex',
          ],
        };
      case 'positions-oral':
        return {
          ...subcategory,
          descriptionEn: "Positions for giving, receiving or sharing oral stimulation, including standing and lying down.",
          descriptionEs: "Posturas para dar, recibir o compartir estimulación oral, de pie, tumbados o en otras posiciones.",
          practiceIds: [...subcategory.practiceIds, ...ORAL_POSITION_IDS],
        };
      case 'toys-anal-prostate':
        return {
          ...subcategory,
          en: 'Anal toys',
          es: 'Juguetes anales',
          descriptionEn: "Anal toys, including graduated stimulation and designs focused on the prostate.",
          descriptionEs: "Juguetes anales, incluidos los de estimulación progresiva y los orientados a la próstata.",
        };
      case 'fluids-food-edible':
        return {
          ...subcategory,
          practiceIds: [...subcategory.practiceIds, 'sexual-fluids-in-food-drink'],
        };
      case 'edge-intense-genital-breast-pain':
        return {
          ...subcategory,
          practiceIds: [
            'pussy-torture',
            'vaginal-torture',
            'cock-and-ball-torture',
            'urethral-torture',
            'breast-torture',
            'nipple-torture',
          ],
        };
      default:
        return subcategory;
    }
  });

  return [
    ...adjusted.filter((subcategory) => subcategory.categoryId === 'body-fetishes'),
    ...adjusted.filter((subcategory) => subcategory.categoryId !== 'body-fetishes'),
  ];
}
