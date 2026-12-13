import { analyzeComplex, affinityBand, AffinityBand } from './semantic-complex';
import { VectorProjection } from './vector-profile-analysis';
import { Coordinate, analyzeDimension, analyzeInteraction, coordinateWeight } from './vector-statistics';

interface Component {
  readonly coordinate: Coordinate;
  readonly with?: Coordinate;
  readonly measure?: 'necessity' | 'breadth' | 'concentration' | 'selectivity';
  readonly weight: number;
}

interface Definition {
  readonly id: string;
  readonly components: readonly Component[];
}

const c = (dimension: Coordinate['dimension'], weight = 1, direction?: 1 | -1): Component =>
  ({ coordinate: { dimension, ...(direction === undefined ? {} : { direction }) }, weight });

/** Initial editable definitions. These are descriptive preferences, never personality diagnoses. */
const DEFINITIONS: readonly Definition[] = [
  { id: 'introspective', components: [c('self-exploration'), c('fantasy', 0.75), c('privacy', 0.75)] },
  { id: 'devotional', components: [c('service', 1, 1), c('belonging', 0.75), c('affectivity', 0.5),
    c('control', 0.5, -1), { ...c('service', 0.75, 1), with: { dimension: 'belonging' } },
    { ...c('intimacy', 0.5), measure: 'necessity' }] },
  { id: 'experimental', components: [c('exploration'), c('singularity', 0.5), { ...c('exploration', 0.75), measure: 'breadth' }] },
  { id: 'ceremonial', components: [c('rituality'), c('symbolism', 0.75), c('structure', 0.75, 1)] },
  { id: 'romantic', components: [c('affectivity'), c('intimacy'), c('seduction', 0.75)] },
  { id: 'sensual', components: [c('sensuality'), c('pace', 0.5, -1), c('aesthetics', 0.5)] },
  { id: 'specialized', components: [{ ...c('focus'), measure: 'concentration' },
    { ...c('focus', 0.75), measure: 'selectivity' }, c('singularity', 0.25)] },
  { id: 'surrealist', components: [c('unreality'), c('transformation', 0.75), c('immersion', 0.75)] },
  { id: 'dominant', components: [c('control', 1, 1), c('hierarchy', 0.75), c('initiative', 0.5, 1)] },
  { id: 'submissive', components: [c('control', 1, -1), c('hierarchy', 0.75), c('service', 0.5, 1)] },
  { id: 'intimate', components: [c('intimacy'), c('privacy', 0.75), { ...c('intimacy'), measure: 'necessity' }] },
  { id: 'transgressive', components: [c('transgression'), c('singularity', 0.75), c('exploration', 0.5)] },
];

export interface VectorComplex {
  readonly id: string;
  readonly score: number | null;
  readonly coverage: number | null;
  readonly band: AffinityBand | null;
  readonly evidenceCount: number;
  readonly coreEvidenceCount: number;
  /** Answered semantic mass in the core coordinate, separate from component availability. */
  readonly coreCoverage: number | null;
  readonly provisional: boolean;
}

export function buildVectorComplexes(projection: VectorProjection): readonly VectorComplex[] {
  return DEFINITIONS.map(definition => {
    const practices = new Set<string>();
    const core = definition.components[0];
    const corePractices = new Set(projection.evidence.filter(entry => core && coordinateWeight(entry.question, core.coordinate) !== 0)
      .map(entry => entry.answer.practiceId));
    const coreCoverage = core ? analyzeDimension(projection.questions, projection.evidence, core.coordinate).coverage : null;
    let provisionalNecessity = false;
    const components = definition.components.map(component => {
      const result = analyzeDimension(projection.questions, projection.evidence, component.coordinate);
      for (const entry of projection.evidence) {
        if (coordinateWeight(entry.question, component.coordinate) !== 0
          && (!component.with || coordinateWeight(entry.question, component.with) !== 0)) {
          practices.add(entry.answer.practiceId);
        }
      }
      if (component.measure === 'necessity' && result.necessityProvisional) provisionalNecessity = true;
      const value = component.with ? analyzeInteraction(projection.evidence, component.coordinate, component.with).score
        : component.measure === 'necessity' ? result.necessity
        : component.measure === 'breadth' ? affinityBreadth(result.score, result.amplitude)
        : component.measure === 'concentration' ? affinityConcentration(result.score, result.amplitude)
        : component.measure === 'selectivity' ? result.selectivity
        : result.score;
      return { value, weight: component.weight };
    });
    const result = analyzeComplex(components);
    // Keep the agreed weighted score. Shared components must not establish a
    // directional or specialized interpretation in the absence of core evidence.
    const provisional = corePractices.size < 2 || result.coverage !== 100 || provisionalNecessity;
    return { id: definition.id, ...result, band: provisional ? null : affinityBand(result.score),
      evidenceCount: practices.size, coreEvidenceCount: corePractices.size, coreCoverage, provisional };
  });
}

/** Breadth corroborates affinity; it cannot inflate uniform moderate interest. */
function affinityBreadth(score: number | null, amplitude: number | null): number | null {
  return score === null || amplitude === null ? null : score * amplitude / 100;
}

/** Mean affinity of interested mass, attenuated by the breadth of that interest.
 * No interest is zero, not perfect concentration. Empty evidence remains unknown.
 * These measures are used only with nonnegative coordinates. */
function affinityConcentration(score: number | null, amplitude: number | null): number | null {
  if (score === null || amplitude === null) return null;
  if (amplitude === 0) return 0;
  const interestedMean = score / (amplitude / 100);
  return Math.min(100, interestedMean) * (1 - amplitude / 100);
}
