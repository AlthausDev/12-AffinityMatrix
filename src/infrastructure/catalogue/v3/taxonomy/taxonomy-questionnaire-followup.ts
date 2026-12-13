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
    descriptionEn: "Familiarity and agreed exclusivity: the relationship context, distinct from the activity itself.",
    descriptionEs: "Familiaridad y exclusividad acordada: el contexto de la relación, distinto de la propia práctica.",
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
      descriptionEn: "Wearable chastity devices and agreed access-control, denial or keyholder dynamics.",
      descriptionEs: "Dispositivos de castidad llevables y dinámicas acordadas de control del acceso, negación o keyholder.",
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
