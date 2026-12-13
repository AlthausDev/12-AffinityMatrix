import { SemanticRoleDefinition } from '../../../../application/catalogue/semantic-vector-source';

/** Editorial special-property values migrated from the previous catalogue.
 * They are not probabilities, clinical safety classifications or permissions. */
const HIGHER_RISK_IDS = new Set([
  'breath-play', 'choking-fantasy', 'smothering', 'water-bondage-fantasy',
  'cutting-play', 'fire-play', 'suspension-bondage', 'inversion-bondage',
  'vacuum-bed', 'vacuum-cube', 'urethral-torture',
]);

export function specialProperties(practiceId: string, categoryId: string):
  Pick<SemanticRoleDefinition, 'risk' | 'extremity'> {
  if (categoryId !== 'edge') return {};
  return { risk: HIGHER_RISK_IDS.has(practiceId) ? 1 : 0.75, extremity: 0.75 };
}
