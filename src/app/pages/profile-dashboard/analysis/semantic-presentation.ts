import { DimensionResult } from '../../../../application/profile/analysis/vector-statistics';
import { SemanticAxisDefinition, SemanticInsightEntry, SemanticThemeEntry } from '../../../../application/profile/analysis/semantic-analysis';
import { affinityBand } from '../../../../application/profile/analysis/semantic-complex';
import { describeDimensionPreference } from './semantic-dimension-readings';
import { unipolarDimensionReading } from './semantic-dimension-labels';

type SemanticDimension = DimensionResult['dimension'];

import { DIMENSION_COPY } from '../../../shared/ui/semantic-dimension-copy';
export { DIMENSION_COPY } from '../../../shared/ui/semantic-dimension-copy';


const BANDS = {
  'very-low': ['Afinidad muy baja', 'Very low affinity'],
  low: ['Afinidad baja', 'Low affinity'],
  moderate: ['Afinidad moderada', 'Moderate affinity'],
  high: ['Afinidad elevada', 'High affinity'],
  'very-high': ['Afinidad muy elevada', 'Very high affinity'],
} as const;

export function affinityLabel(score: number, es: boolean): string {
  if (score === 0) return es ? 'Sin afinidad positiva' : 'No positive affinity';
  const band = affinityBand(score);
  return band === null ? '' : BANDS[band][es ? 0 : 1];
}

export function dimensionLabel(entry: DimensionResult, es: boolean): string {
  return DIMENSION_COPY[entry.dimension].label[es ? 0 : 1];
}

export function dimensionDescription(entry: DimensionResult, es: boolean): string {
  const copy = DIMENSION_COPY[entry.dimension];
  return describeDimensionPreference(entry, es, copy.description, copy.poles);
}

export function dimensionScoreLabel(entry: DimensionResult, es: boolean): string {
  if (entry.score === null) return es ? 'Sin datos' : 'No data';
  const rounded = Math.round(entry.score);
  const bipolar = !!DIMENSION_COPY[entry.dimension].poles;
  if (!bipolar) return entry.score > 0 && rounded === 0 ? '<1%' : rounded + '%';
  if (rounded === 0 && entry.score !== 0) return '≈0%';
  return (rounded > 0 ? '+' : '') + rounded + '%';
}

export function dimensionReading(entry: DimensionResult, es: boolean): string {
  if (entry.score === null) return es ? 'Sin datos' : 'No data';
  const poles = DIMENSION_COPY[entry.dimension].poles;
  if (!poles) return unipolarDimensionReading(entry, es);
  if (entry.amplitude === 0) return es ? 'Sin interés positivo' : 'No positive interest';
  if (Math.abs(entry.score) < 0.5) return es ? 'Sin predominio neto' : 'No net predominance';
  return (es ? 'Predomina: ' : 'Leans toward: ') + poles[entry.score < 0 ? 0 : 1][es ? 0 : 1];
}

/** A single answered practice is valid evidence, but not a broad pattern. */
export function dimensionEvidenceNote(entry: DimensionResult, es: boolean): string | null {
  return entry.score !== null && entry.practiceCount === 1
    ? (es ? 'Lectura inicial: una sola práctica respondida.' : 'Initial reading: only one practice answered.')
    : null;
}

/** Presentation-only similarity families. These do not alter any semantic weights. */
const HIGHLIGHT_FAMILIES: readonly (readonly SemanticDimension[])[] = [
  ['affectivity', 'intimacy', 'seduction'],
  ['sensuality', 'pace', 'intensity', 'pain', 'physicality', 'sensory-inversion'],
  ['control', 'hierarchy', 'service', 'belonging', 'initiative'],
  ['reciprocity', 'compersion'],
  ['valuation', 'objectification', 'vulnerability', 'psychological-tension'],
  ['play', 'structure', 'rituality'],
  ['exploration', 'self-exploration', 'singularity', 'transgression'],
  ['fantasy', 'immersion', 'unreality', 'transformation'],
  ['exposure', 'publicity', 'audiovisual', 'privacy', 'expressivity'],
  ['familiarity', 'plurality', 'exclusivity'],
  ['aesthetics', 'symbolism', 'setting'],
  ['focus', 'purpose', 'instrumentality', 'restriction'],
  ['consumption', 'food', 'bodily-fluids'],
];

/** Group cards by conceptual proximity without changing which cards are selected. */
export function orderDimensionsBySimilarity(dimensions: readonly DimensionResult[]): readonly DimensionResult[] {
  const order = new Map(HIGHLIGHT_FAMILIES.flat().map((id, index) => [id, index]));
  return [...dimensions].sort((a, b) => (order.get(a.dimension) ?? Infinity) - (order.get(b.dimension) ?? Infinity)
    || a.dimension.localeCompare(b.dimension));
}

/** The expanded list complements the highlights rather than repeating them. */
export function remainingDimensions(dimensions: readonly DimensionResult[], highlights: readonly DimensionResult[]): readonly DimensionResult[] {
  const highlightedIds = new Set(highlights.map(entry => entry.dimension));
  return orderDimensionsBySimilarity(dimensions.filter(entry => !highlightedIds.has(entry.dimension)));
}

function highlightRelevance(entry: DimensionResult): number {
  const support = Math.min(1, entry.practiceCount / 4);
  // Favor strong tendencies; supported selectivity adds interest without changing the displayed score.
  return (Math.abs(entry.score ?? 0) + 0.15 * (entry.selectivity ?? 0)) * support;
}

export function selectDimensionHighlights(dimensions: readonly DimensionResult[], limit = 10): readonly DimensionResult[] {
  const ranked = dimensions.filter(d => d.score !== null && Math.abs(d.score) >= 0.5)
    .sort((a, b) => highlightRelevance(b) - highlightRelevance(a) || a.dimension.localeCompare(b.dimension));
  const selected: DimensionResult[] = [];
  const deferred: DimensionResult[] = [];
  const used = new Set<number>();
  for (const entry of ranked) {
    const family = HIGHLIGHT_FAMILIES.findIndex(ids => ids.includes(entry.dimension));
    if (family >= 0 && used.has(family)) deferred.push(entry);
    else {
      selected.push(entry);
      if (family >= 0) used.add(family);
    }
  }
  // With sparse profiles, fill the remaining slots rather than hiding actual results.
  return [...selected, ...deferred].slice(0, limit);
}

/** A relative comparison is meaningful only if both families have answered evidence. */
export function hasComparableEvidence(axis: SemanticAxisDefinition, insights: readonly SemanticInsightEntry[]): boolean {
  const answered = new Set(insights.filter(entry => entry.evidenceCount > 0).map(entry => entry.tag.id));
  return axis.lowTags.some(tag => answered.has(tag)) && axis.highTags.some(tag => answered.has(tag));
}

/** A vector-only result (for example familiarity) must not disappear behind the legacy summaries. */
export function hasSemanticEvidence(dimensions: readonly DimensionResult[], themes: readonly SemanticThemeEntry[]): boolean {
  return dimensions.some(entry => entry.score !== null) || themes.some(entry => entry.evidenceCount > 0);
}

/** Explain why a relative marker is absent without merging unknown and measured zero. */
export function relativeEvidenceNote(axis: SemanticAxisDefinition, insights: readonly SemanticInsightEntry[], hasAffinity: boolean, es: boolean): string | null {
  if (!hasComparableEvidence(axis, insights)) return es ? 'Faltan respuestas comparables' : 'Comparable answers missing';
  if (!hasAffinity) return es ? 'Sin afinidad positiva en ambos extremos' : 'No positive affinity on either side';
  return null;
}

export interface MetricMapPoint {
  readonly dimension: SemanticDimension;
  readonly affinity: number;
  readonly amplitude: number;
  readonly selectivity: number;
}

/** Absolute metrics are comparable for unipolar dimensions. Signed net direction
 * is not a measure of affinity intensity and must not enter this chart. */
export function selectMetricMapPoints(dimensions: readonly DimensionResult[]): readonly MetricMapPoint[] {
  const eligible = dimensions.filter(d => !DIMENSION_COPY[d.dimension].poles
    && d.score !== null && d.amplitude !== null && d.selectivity !== null
    && [d.score, d.amplitude, d.selectivity].every(v => v !== null && Number.isFinite(v) && v >= 0 && v <= 100 + 1e-8));
  const limit = 12;
  const ranked = selectDimensionHighlights(eligible, limit);
  const selected = new Set(ranked.map(d => d.dimension));
  const remaining = eligible.filter(d => !selected.has(d.dimension))
    .sort((a, b) => b.practiceCount - a.practiceCount || a.dimension.localeCompare(b.dimension));
  return [...ranked, ...remaining].slice(0, limit).map(d => ({
    dimension: d.dimension,
    affinity: d.score ?? 0, amplitude: d.amplitude ?? 0, selectivity: d.selectivity ?? 0,
  }));
}

/** A selection can become empty or stale when the profile changes. */
export function resolveMetricPoint(points: readonly MetricMapPoint[], selected: SemanticDimension | null): MetricMapPoint | null {
  return points.find(point => point.dimension === selected) ?? points[0] ?? null;
}
