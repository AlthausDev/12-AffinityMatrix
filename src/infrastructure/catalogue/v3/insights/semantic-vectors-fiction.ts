import { SemanticRoleDefinition } from '../../../../application/catalogue/semantic-vector-source';

type Weights = SemanticRoleDefinition['weights'];
type MutableWeights = Partial<Record<keyof Weights, number>>;
type Perspective = 'active' | 'receptive' | 'neutral';

const scenario = (weights: Weights = {}): Weights => ({ fantasy: 0.75, immersion: 0.75, ...weights });
const fictional = (weights: Weights = {}): Weights => ({ fantasy: 1, immersion: 0.75, ...weights });
const surreal = (weights: Weights = {}): Weights => fictional({ unreality: 1, ...weights });
const symbolicTaboo = (weights: Weights = {}): Weights => fictional({ transgression: 0.75, ...weights });

export const ROLEPLAY_WEIGHTS: Readonly<Record<string, Weights>> = {
  'roleplay-general': scenario({ immersion: 1 }),
  'strangers-roleplay': scenario({ familiarity: -0.75 }),
  'first-date-roleplay': scenario({ seduction: 0.75 }),
  'massage-roleplay': scenario({ sensuality: 0.75 }),
  'delivery-person-roleplay': scenario({ setting: 0.5 }),
  'hotel-roleplay': scenario({ setting: 0.75 }),
  'office-roleplay': scenario({ setting: 0.75 }),
  'boss-employee-roleplay': scenario({ hierarchy: 0.75 }),
  'teacher-student-adult-roleplay': scenario({ hierarchy: 0.75 }),
  'medical-professional-patient-roleplay': scenario({ hierarchy: 0.5 }),
  'doctor-nurse-roleplay': scenario({ hierarchy: 0.5 }),
  'police-roleplay': scenario({ hierarchy: 0.75 }),
  'royalty-servant-roleplay': scenario({ hierarchy: 1, symbolism: 0.75 }),
  'celebrity-fan-roleplay': scenario({ valuation: 0.75, aesthetics: 0.5 }),
  'prisoner-guard-roleplay': scenario({ hierarchy: 0.75, 'psychological-tension': 0.75 }),
  'captor-captive-roleplay': scenario({ hierarchy: 0.75, 'psychological-tension': 0.75 }),
  'interrogation-roleplay': scenario({ hierarchy: 0.75, 'psychological-tension': 0.75 }),
  'superhero-roleplay': fictional({ unreality: 0.75, aesthetics: 0.75 }),
  'vampire-roleplay': fictional({ unreality: 0.75, aesthetics: 0.75 }),
  'ritual-roleplay': fictional({ rituality: 1, symbolism: 0.75, structure: 0.75 }),
  'pet-play-soft': scenario({ affectivity: 0.75, play: 0.75, transformation: 0.5 }),
  'pet-play-intense': scenario({ hierarchy: 0.75, transformation: 0.75, immersion: 1 }),
  'primal-play': scenario({ intensity: 0.75, play: 0.5, structure: -0.5 }),
};

/** These entries classify fiction only. Never infer real conduct or permission. */
export const TABOO_WEIGHTS: Readonly<Record<string, Weights>> = {
  'adult-taboo-fantasy': symbolicTaboo(),
  'cheating-fantasy': symbolicTaboo(),
  'adult-ageplay-roleplay': symbolicTaboo(),
  'caregiver-little-adult-roleplay': symbolicTaboo(),
  'family-role-taboo-fantasy': symbolicTaboo(),
  'religious-taboo-fantasy': symbolicTaboo({ symbolism: 0.75 }),
  'extremist-war-symbolism-fantasy': symbolicTaboo({ symbolism: 0.75 }),
  'consensual-non-consent-roleplay': symbolicTaboo(),
  'free-use-unaware-roleplay': symbolicTaboo(),
  'sleep-roleplay': symbolicTaboo(),
  'public-use-fantasy': symbolicTaboo(),
  'death-corpse-roleplay': symbolicTaboo(),
};

export const SURREAL_WEIGHTS: Readonly<Record<string, Weights>> = {
  'surreal-fantasy-roleplay': surreal(),
  'futanari-fantasy': surreal({ transformation: 0.75 }),
  'transformation-fantasy': surreal({ transformation: 1 }),
  'size-change-fantasy': surreal({ transformation: 1 }),
  'extra-anatomy-fantasy': surreal({ transformation: 1 }),
  'tentacle-fantasy': surreal(),
  'furry-anthro-fantasy': surreal({ transformation: 0.75 }),
  'monster-roleplay': surreal({ immersion: 1 }),
  'alien-fantasy': surreal(),
  'vore-fantasy': surreal(),
  'clone-duplication-fantasy': surreal({ transformation: 0.75 }),
  'possession-fantasy': surreal({ transformation: 0.75 }),
  'slime-creature-fantasy': surreal(),
  'oviposition-fantasy': surreal(),
  'object-transformation-fantasy': surreal({ transformation: 1 }),
  'living-symbiote-fantasy': surreal({ transformation: 0.75 }),
};

export function refineFictionRole(category: string, perspective: Perspective, weights: MutableWeights): void {
  if (category !== 'roleplay') return;
  if (weights.hierarchy && perspective !== 'neutral') {
    weights.control = (perspective === 'active' ? 1 : -1) * weights.hierarchy;
  }
}
