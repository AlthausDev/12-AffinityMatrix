/** Stable coordinate order for the versioned semantic model. Never reorder existing ids. */
export const SEMANTIC_DIMENSIONS = [
  'control', 'hierarchy', 'initiative', 'service', 'reciprocity', 'belonging', 'valuation', 'compersion',
  'affectivity', 'intimacy', 'sensuality', 'seduction', 'play',
  'exploration', 'self-exploration', 'transgression', 'singularity',
  'exposure', 'privacy', 'familiarity', 'plurality', 'exclusivity', 'publicity', 'audiovisual', 'setting',
  'pace', 'structure', 'intensity', 'pain', 'restriction', 'focus', 'purpose', 'physicality', 'instrumentality',
  'fantasy', 'aesthetics', 'symbolism', 'immersion', 'transformation', 'expressivity', 'rituality', 'unreality', 'objectification',
  'consumption', 'food', 'bodily-fluids', 'sensory-inversion', 'vulnerability', 'psychological-tension',
] as const;

export type SemanticDimension = (typeof SEMANTIC_DIMENSIONS)[number];
export type SemanticVector = readonly number[];
export type SemanticWeights = Readonly<Partial<Record<SemanticDimension, number>>>;

export const BIPOLAR_DIMENSIONS: ReadonlySet<SemanticDimension> = new Set([
  'control', 'initiative', 'service', 'valuation', 'exposure', 'familiarity',
  'exclusivity', 'pace', 'structure', 'purpose', 'expressivity',
]);

export const SEMANTIC_MODEL_VERSION = 1;

const DIMENSION_INDEX: ReadonlyMap<SemanticDimension, number> = new Map(
  SEMANTIC_DIMENSIONS.map((dimension, index) => [dimension, index]),
);

/** A sparse editorial definition must be reviewed before its omitted coordinates mean zero. */
export function createSemanticVector(weights: SemanticWeights): SemanticVector {
  for (const id of Object.keys(weights)) {
    if (!DIMENSION_INDEX.has(id as SemanticDimension)) {
      throw new Error('Unknown semantic dimension: ' + id);
    }
  }
  const vector = SEMANTIC_DIMENSIONS.map(dimension => weights[dimension] ?? 0);
  validateSemanticVector(vector);
  return Object.freeze(vector);
}

export function semanticWeight(vector: SemanticVector, dimension: SemanticDimension): number {
  const index = DIMENSION_INDEX.get(dimension);
  const value = index === undefined ? undefined : vector[index];
  if (value === undefined) throw new Error('Missing semantic coordinate: ' + dimension);
  return value;
}

export function validateSemanticVector(vector: SemanticVector): void {
  if (vector.length !== SEMANTIC_DIMENSIONS.length) throw new Error('Invalid semantic vector length');
  for (const [index, dimension] of SEMANTIC_DIMENSIONS.entries()) {
    const value = vector[index];
    const minimum = BIPOLAR_DIMENSIONS.has(dimension) ? -1 : 0;
    if (value === undefined || !Number.isFinite(value) || value < minimum || value > 1 || !Number.isInteger(value * 4)) {
      throw new Error('Invalid semantic weight: ' + dimension);
    }
  }
  if (semanticWeight(vector, 'control') !== 0 && semanticWeight(vector, 'hierarchy') === 0) {
    throw new Error('Control requires a hierarchical component');
  }
}
