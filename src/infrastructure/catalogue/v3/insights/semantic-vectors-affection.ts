import { SemanticRoleDefinition, SemanticVectorSource } from '../../../../application/catalogue/semantic-vector-source';

/** First editorial batch. The remaining V3 practices intentionally have no reviewed vector yet. */
export const AFFECTION_SEMANTIC_DEFINITIONS: readonly SemanticRoleDefinition[] = [
  { practiceId: 'kissing', weights: { affectivity: 0.75, intimacy: 0.75, sensuality: 0.75, seduction: 0.5 }, tags: ['kiss', 'mouth'] },
  { practiceId: 'making-out', weights: { affectivity: 0.5, intimacy: 0.75, sensuality: 1, seduction: 0.75, intensity: 0.5 }, tags: ['kiss', 'mouth'] },
  { practiceId: 'verbal-affection', weights: { affectivity: 1, intimacy: 0.75, expressivity: 0.75, valuation: 0.5 }, tags: ['affection', 'verbal'] },
  { practiceId: 'holding-hands', weights: { affectivity: 0.75, intimacy: 0.5, reciprocity: 0.5, sensuality: 0.25 }, tags: ['affection', 'touch'] },
  { practiceId: 'hair-stroking', weights: { affectivity: 0.75, intimacy: 0.75, sensuality: 0.75 }, tags: ['affection', 'touch', 'hair'] },
  { practiceId: 'face-caressing', weights: { affectivity: 0.75, intimacy: 1, sensuality: 0.75 }, tags: ['affection', 'touch', 'face'] },
  { practiceId: 'back-rubs', weights: { affectivity: 0.75, intimacy: 0.5, sensuality: 0.75 }, tags: ['affection', 'touch', 'massage'] },
  { practiceId: 'skin-to-skin-contact', weights: { affectivity: 0.75, intimacy: 1, sensuality: 1, reciprocity: 0.5 }, tags: ['affection', 'touch'] },
  { practiceId: 'cuddling', weights: { affectivity: 1, intimacy: 1, sensuality: 0.75, reciprocity: 0.5 }, tags: ['affection', 'touch'] },
  { practiceId: 'spooning', weights: { affectivity: 0.75, intimacy: 1, sensuality: 0.75, privacy: 0.5 }, tags: ['affection', 'touch'] },
  { practiceId: 'sleeping-naked-together', weights: { affectivity: 0.75, intimacy: 1, sensuality: 0.5, privacy: 0.75 }, tags: ['affection', 'nudity', 'sleep'] },
  { practiceId: 'showering-together', weights: { affectivity: 0.5, intimacy: 0.75, sensuality: 0.75, privacy: 0.5, setting: 0.75 }, tags: ['water', 'nudity'] },
  { practiceId: 'bathing-together', weights: { affectivity: 0.75, intimacy: 0.75, sensuality: 0.75, privacy: 0.75, setting: 0.75, pace: -0.5 }, tags: ['water', 'nudity'] },
  { practiceId: 'sensual-massage', weights: { affectivity: 0.5, intimacy: 0.75, sensuality: 1, seduction: 0.75, pace: -0.75 }, tags: ['touch', 'massage'] },
];

export const AFFECTION_VECTOR_SOURCE: SemanticVectorSource = {
  getDefinitions: () => AFFECTION_SEMANTIC_DEFINITIONS,
};
