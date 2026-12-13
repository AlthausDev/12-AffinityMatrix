import { SemanticDimension } from '../../../../domain/catalogue/models/semantic-vector';

/** Contrast requires affirmative evidence of absence, not merely category membership. */
export function explicitContrasts(practiceId: string): readonly SemanticDimension[] {
  switch (practiceId) {
    case 'anonymous-group-scene': return ['intimacy', 'familiarity', 'exclusivity'];
    case 'solo-masturbation': return ['reciprocity'];
    default: return [];
  }
}
