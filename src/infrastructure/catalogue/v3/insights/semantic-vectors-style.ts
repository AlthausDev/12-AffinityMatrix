import { SemanticRoleDefinition } from '../../../../application/catalogue/semantic-vector-source';

type Weights = SemanticRoleDefinition['weights'];

/** Complete style definitions, independent of the legacy insight tags. */
export const STYLE_WEIGHTS: Readonly<Record<string, Weights>> = {
  'familiar-partner-context': { familiarity: 1 },
  'exclusive-partner-context': { exclusivity: 1 },
  'romantic-sex': { affectivity: 1, intimacy: 1, sensuality: 0.75, seduction: 0.5 },
  'passionate-sex': { intensity: 1, sensuality: 0.75, physicality: 0.5 },
  'playful-sex': { play: 1, reciprocity: 0.5, seduction: 0.5 },
  'competitive-sex': { play: 0.75, intensity: 0.75, 'psychological-tension': 0.5 },
  'slow-sex': { pace: -1, sensuality: 0.75, purpose: -0.5 },
  'quickies': { pace: 1, purpose: 0.5 },
  'extended-foreplay': { pace: -0.75, seduction: 1, sensuality: 0.75, purpose: -0.75 },
  'morning-sex': { setting: 0.75 },
  'sleepy-sex': { setting: 0.75, pace: -0.5, intimacy: 0.5 },
  'eye-contact': { intimacy: 0.75, sensuality: 0.5, reciprocity: 0.5, expressivity: 0.25 },
  'spontaneous-sex': { structure: -1 },
  'planned-sex': { structure: 1 },
  'quiet-sex': { expressivity: -1 },
  'vocal-expressive-sex': { expressivity: 1 },
  'immersive-focused-sex': { immersion: 1, focus: 0.75 },
  'novelty-focused-sex': { exploration: 1 },
};

/** Clothing and presentation are not evidence of authority or ownership by themselves. */
export const APPEARANCE_WEIGHTS: Readonly<Record<string, Weights>> = {
  'clothed-sex': { aesthetics: 0.75, sensuality: 0.5, focus: 0.5 },
  'partial-nudity': { aesthetics: 0.75, seduction: 0.5, sensuality: 0.5 },
  'full-nudity': { aesthetics: 0.5, sensuality: 0.75, physicality: 0.25 },
  lingerie: { aesthetics: 1, seduction: 0.75, focus: 0.5 },
  stockings: { aesthetics: 1, seduction: 0.5, focus: 0.75 },
  'thigh-highs': { aesthetics: 1, seduction: 0.5, focus: 0.75 },
  'garter-belts': { aesthetics: 1, seduction: 0.75, focus: 0.75 },
  corsets: { aesthetics: 1, focus: 0.75, transformation: 0.5 },
  bodysuits: { aesthetics: 1, focus: 0.75, seduction: 0.5 },
  'high-heels': { aesthetics: 1, focus: 0.75, seduction: 0.5 },
  boots: { aesthetics: 1, focus: 0.75 },
  'leather-clothing': { aesthetics: 1, focus: 0.75, sensuality: 0.5 },
  'latex-clothing': { aesthetics: 1, focus: 0.75, sensuality: 0.75 },
  'pvc-clothing': { aesthetics: 1, focus: 0.75, sensuality: 0.5 },
  'lace-clothing': { aesthetics: 1, sensuality: 0.5, seduction: 0.5 },
  'silk-satin': { aesthetics: 1, sensuality: 0.75, focus: 0.5 },
  'harnesses-fashion': { aesthetics: 1, focus: 0.75 },
  chokers: { aesthetics: 1, focus: 0.75 },
  'collars-fashion': { aesthetics: 1, focus: 0.75 },
  masks: { aesthetics: 0.75, immersion: 0.5, transformation: 0.5 },
  gloves: { aesthetics: 0.75, focus: 0.75, sensuality: 0.5 },
  suits: { aesthetics: 1, focus: 0.5 },
  uniforms: { aesthetics: 1, immersion: 0.5, symbolism: 0.5 },
  sportswear: { aesthetics: 1, focus: 0.5 },
  cosplay: { aesthetics: 0.75, immersion: 1, transformation: 0.75, fantasy: 0.75 },
  'cross-dressing': { aesthetics: 0.75, transformation: 1, expressivity: 0.5 },
  'body-paint': { aesthetics: 1, transformation: 0.75, play: 0.5 },
};
