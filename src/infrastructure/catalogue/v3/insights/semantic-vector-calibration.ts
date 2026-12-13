import { SemanticRoleDefinition } from '../../../../application/catalogue/semantic-vector-source';

type SemanticDimension = keyof SemanticRoleDefinition['weights'];

/** Contrast requires affirmative evidence of absence, not merely category membership. */
export function explicitContrasts(practiceId: string): readonly SemanticDimension[] {
  switch (practiceId) {
    case 'anonymous-group-scene': return ['intimacy', 'familiarity', 'exclusivity'];
    case 'solo-masturbation': return ['reciprocity'];
    default: return [];
  }
}
