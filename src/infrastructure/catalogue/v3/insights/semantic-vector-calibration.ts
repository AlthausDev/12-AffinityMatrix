import { SemanticRoleDefinition } from '../../../../application/catalogue/semantic-vector-source';

type Dimension = keyof SemanticRoleDefinition['weights'];
type Weights = Partial<Record<Dimension, number>>;
interface PracticeIdentity { readonly id: string; readonly categoryId: string; }
interface RoleIdentity { readonly id: string; readonly perspective: 'active' | 'receptive' | 'neutral'; }

/** Explicit adjustments to provisional catalogue vectors. A physical actor is not
 * automatically the authority, and enjoying a partner's pleasure is not voyeurism. */
const PRACTICE_WEIGHTS: Readonly<Record<string, Weights>> = {
  'strangers-roleplay': { familiarity: -0.75, fantasy: 0.75, immersion: 0.75 },
  'solo-masturbation': { 'self-exploration': 1, reciprocity: 0 },
  'praise-kink': { valuation: 1 },
  'food-body-play': { food: 1, consumption: 0 },
  'food-from-body': { food: 1, consumption: 1 },
  'erotic-feeding': { food: 1, consumption: 1 },
  'sexual-fluids-in-food-drink': { food: 1, consumption: 1, 'bodily-fluids': 1 },
};

export function refineSemanticWeights(practice: PracticeIdentity, role: RoleIdentity, weights: Weights): void {
  Object.assign(weights, PRACTICE_WEIGHTS[practice.id] ?? {});
  if (role.id === 'provide-service') {
    weights.service = 1;
    // The servant provides the activity, but receives the authority.
    weights.control = -0.75;
    weights.hierarchy = Math.max(weights.hierarchy ?? 0, 0.75);
  } else if (role.id === 'receive-service') {
    weights.service = -1;
    weights.control = 0.75;
    weights.hierarchy = Math.max(weights.hierarchy ?? 0, 0.75);
  } else if (role.id === 'lead') {
    weights.control = 1;
    weights.hierarchy = 1;
    weights.initiative = 0.75;
  } else if (role.id === 'follow') {
    weights.control = -1;
    weights.hierarchy = 1;
    weights.initiative = -0.75;
  }
  if (practice.id === 'erotic-compersion' && role.id === 'experience-compersion') weights.compersion = 1;
  if (practice.categoryId === 'affection-intimacy') {
    // Giving a caress by itself says nothing about authority.
    weights.control = 0;
    weights.hierarchy = 0;
  }
}

/** Contrast requires affirmative evidence of absence, not merely category membership. */
export function explicitContrasts(practiceId: string): readonly Dimension[] {
  switch (practiceId) {
    case 'anonymous-group-scene': return ['intimacy', 'familiarity', 'exclusivity'];
    case 'solo-masturbation': return ['reciprocity'];
    default: return [];
  }
}
