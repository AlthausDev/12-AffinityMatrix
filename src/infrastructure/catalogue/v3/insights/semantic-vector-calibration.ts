import { SemanticRoleDefinition } from '../../../../application/catalogue/semantic-vector-source';

type Dimension = keyof SemanticRoleDefinition['weights'];
type Weights = Partial<Record<Dimension, number>>;
interface PracticeIdentity { readonly id: string; readonly categoryId: string; }
interface RoleIdentity { readonly id: string; readonly perspective: 'active' | 'receptive' | 'neutral'; }

/** Explicit adjustments to provisional catalogue vectors. A physical actor is not
 * automatically the authority, and enjoying a partner's pleasure is not voyeurism. */
const PRACTICE_WEIGHTS: Readonly<Record<string, Weights>> = {
  'spontaneous-sex': { structure: -1 },
  'planned-sex': { structure: 1 },
  'quiet-sex': { expressivity: -1 },
  'vocal-expressive-sex': { expressivity: 1 },
  'immersive-focused-sex': { immersion: 1, focus: 0.5 },
  'novelty-focused-sex': { exploration: 1 },
  'quickies': { pace: 1 },
  'slow-sex': { pace: -1, sensuality: 0.75 },
  'extended-foreplay': { pace: -0.75, seduction: 1, purpose: -0.5 },
  'romantic-sex': { affectivity: 1, intimacy: 1 },
  'anonymous-group-scene': { familiarity: -1, plurality: 1, exclusivity: -1 },
  'strangers-roleplay': { familiarity: -0.75, fantasy: 0.75, immersion: 0.75 },
  'solo-masturbation': { 'self-exploration': 1, reciprocity: 0 },
  'erotic-compersion': { compersion: 0, exposure: 0, 'psychological-tension': 0, valuation: 0, exclusivity: -0.75 },
  'verbal-affection': { affectivity: 1, expressivity: 1 },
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
