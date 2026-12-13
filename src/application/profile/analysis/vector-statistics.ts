import { SemanticDimension, semanticWeight } from '../../../domain/catalogue/models/semantic-vector';
import { SemanticEvidence, SemanticQuestion } from './semantic-evidence';

export interface WeightedResult {
  /** Signed percentage. Null means no evidence, not zero affinity. */
  readonly score: number | null;
  readonly points: number;
  readonly maximum: number;
  readonly evidenceCount: number;
  readonly practiceCount: number;
  readonly boundaryCount: number;
  readonly amplitude: number | null;
  /** Weighted population standard deviation of response multipliers, on the 0..1 scale. */
  readonly dispersion: number | null;
}

type EvidenceWeight = (evidence: SemanticEvidence) => number;

export function aggregateSemantic(
  evidence: readonly SemanticEvidence[],
  weightOf: EvidenceWeight,
): WeightedResult {
  let points = 0;
  let maximum = 0;
  let interested = 0;
  let mean = 0;
  let centralMoment = 0;
  let evidenceCount = 0;
  let boundaryCount = 0;
  const practices = new Set<string>();
  for (const entry of evidence) {
    const weight = weightOf(entry);
    if (!Number.isFinite(weight) || Math.abs(weight) > 1) throw new Error('Invalid analysis weight');
    if (weight === 0) continue;
    const magnitude = Math.abs(weight);
    const response = entry.weight;
    points += weight * response;
    maximum += magnitude;
    // Weighted online central moment (Welford): avoids cancellation in E[x²] - E[x]².
    const delta = response - mean;
    mean += magnitude / maximum * delta;
    centralMoment += magnitude * delta * (response - mean);
    if (response > 0) interested += magnitude;
    if (entry.answer.preference === 'boundary') boundaryCount++;
    evidenceCount++;
    practices.add(entry.answer.practiceId);
  }
  return {
    score: maximum > 0 ? 100 * points / maximum : null,
    points, maximum, evidenceCount, practiceCount: practices.size, boundaryCount,
    amplitude: maximum > 0 ? 100 * interested / maximum : null,
    dispersion: maximum > 0 ? Math.sqrt(Math.max(0, centralMoment / maximum)) : null,
  };
}

export interface DimensionResult extends WeightedResult {
  readonly dimension: SemanticDimension;
  readonly coverage: number | null;
  readonly necessity: number | null;
  readonly contrastEvidenceCount: number;
  readonly necessityProvisional: boolean;
  /** Dispersion-derived selectivity (0..100); not a measure of consent. */
  readonly selectivity: number | null;
}

/** Keep the global signed score; a particular pole can be inspected internally without rebalancing it. */
export interface Coordinate {
  readonly dimension: SemanticDimension;
  readonly direction?: 1 | -1;
}

export function coordinateWeight(question: SemanticQuestion, coordinate: Coordinate): number {
  const weight = semanticWeight(question.vector, coordinate.dimension);
  if (coordinate.direction === undefined) return weight;
  return Math.max(0, weight * coordinate.direction);
}

export function analyzeDimension(
  questions: readonly SemanticQuestion[],
  evidence: readonly SemanticEvidence[],
  coordinate: Coordinate,
): DimensionResult {
  const result = aggregateSemantic(evidence, entry => coordinateWeight(entry.question, coordinate));
  const eligible = questions.reduce((sum, question) => sum + Math.abs(coordinateWeight(question, coordinate)), 0);
  // A zero coordinate is not automatically contrary evidence.
  const contrast = aggregateSemantic(evidence, entry =>
    entry.question.contrasts?.includes(coordinate.dimension) ? 1 : 0);
  const desired = result.score;
  const necessity = desired === null ? null : Math.abs(desired) * (1 - (contrast.score ?? 0) / 100);
  return {
    ...result,
    dimension: coordinate.dimension,
    coverage: eligible > 0 ? 100 * result.maximum / eligible : null,
    necessity,
    contrastEvidenceCount: contrast.evidenceCount,
    necessityProvisional: contrast.evidenceCount === 0,
    selectivity: result.dispersion === null ? null : 200 * result.dispersion,
  };
}

/** Contextual filtering is performed on original evidence, after resolving dependencies once. */
export function analyzeInteraction(
  evidence: readonly SemanticEvidence[],
  left: Coordinate,
  right: Coordinate,
): WeightedResult {
  return aggregateSemantic(evidence, entry =>
    coordinateWeight(entry.question, left) * coordinateWeight(entry.question, right));
}

export function analyzeWithout(
  evidence: readonly SemanticEvidence[],
  present: Coordinate,
  absent: SemanticDimension,
): WeightedResult {
  return aggregateSemantic(evidence, entry =>
    semanticWeight(entry.question.vector, absent) === 0 ? coordinateWeight(entry.question, present) : 0);
}

export function analyzeSpecial(
  evidence: readonly SemanticEvidence[],
  property: 'risk' | 'extremity',
): WeightedResult {
  return aggregateSemantic(evidence, entry => entry.question[property] ?? 0);
}
