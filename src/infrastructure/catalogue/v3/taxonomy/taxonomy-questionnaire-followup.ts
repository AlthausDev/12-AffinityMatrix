import { CatalogueSubcategorySeed } from './taxonomy-core';
import {
  QUESTIONNAIRE_FOLLOWUP_CHASTITY_ID,
  QUESTIONNAIRE_FOLLOWUP_POSITION_IDS,
  RELATIONAL_CONTEXT_IDS, DEVOTIONAL_SERVICE_ID,
} from '../content/reviews/questionnaire-additions-and-titles';

/** Taxonomy additions for the final questionnaire follow-up without rewriting earlier release passes. */
export function applyCatalogueTaxonomyQuestionnaireFollowup(
  subcategories: readonly CatalogueSubcategorySeed[],
): readonly CatalogueSubcategorySeed[] {
  const reviewed = subcategories.map((subcategory) => {
    switch (subcategory.id) {
      case 'power-service': return { ...subcategory, practiceIds: appendUnique(subcategory.practiceIds, DEVOTIONAL_SERVICE_ID) };
      case 'positions-face-to-face-close':
        return {
          ...subcategory,
          practiceIds: appendUnique(
            subcategory.practiceIds,
            QUESTIONNAIRE_FOLLOWUP_POSITION_IDS[0],
            QUESTIONNAIRE_FOLLOWUP_POSITION_IDS[2],
          ),
        };
      case 'positions-on-top-rear':
        return {
          ...subcategory,
          practiceIds: appendUnique(
            subcategory.practiceIds,
            QUESTIONNAIRE_FOLLOWUP_POSITION_IDS[1],
          ),
        };
      case 'positions-support-angles-physical':
        return {
          ...subcategory,
          practiceIds: appendUnique(
            subcategory.practiceIds,
            QUESTIONNAIRE_FOLLOWUP_POSITION_IDS[3],
          ),
        };
      case 'toys-everyday-objects':
        return { ...subcategory, order: 4 };
      default:
        return subcategory;
    }
  });

  const context = {
    id: 'sexual-style-relational-context', categoryId: 'sexual-style',
    en: 'Relationship context', es: 'Contexto relacional',
    descriptionEn: 'Preferences about familiarity and agreed exclusivity, distinct from affection or activity.',
    descriptionEs: 'Preferencias sobre familiaridad y exclusividad acordada, distintas del afecto o la práctica.',
    order: 3, practiceIds: [...RELATIONAL_CONTEXT_IDS],
  };
  const contextual = reviewed.some(s => s.id === context.id) ? reviewed : [...reviewed, context];
  if (contextual.some((subcategory) => subcategory.id === 'sexual-accessories-chastity')) return contextual;

  return [
    ...contextual,
    {
      id: 'sexual-accessories-chastity',
      categoryId: 'sexual-accessories',
      en: 'Chastity devices',
      es: 'Dispositivos de castidad',
      descriptionEn: 'Wearable belts, cages and related devices used for erotic access control, denial or keyholder dynamics.',
      descriptionEs: 'Cinturones, jaulas y dispositivos llevables usados para control erótico del acceso, negación o dinámicas de keyholder.',
      order: 3,
      practiceIds: [QUESTIONNAIRE_FOLLOWUP_CHASTITY_ID],
    },
  ];
}

function appendUnique(
  ids: readonly string[],
  ...additions: readonly string[]
): readonly string[] {
  const existing = new Set(ids);
  return [...ids, ...additions.filter((id) => !existing.has(id))];
}
