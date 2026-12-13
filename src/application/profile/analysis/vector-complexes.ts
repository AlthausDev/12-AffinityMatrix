import { analyzeComplex, affinityBand, AffinityBand } from './semantic-complex';
import { VectorProjection } from './vector-profile-analysis';
import { Coordinate, analyzeDimension, analyzeInteraction } from './vector-statistics';

interface Component {
  readonly coordinate: Coordinate;
  readonly with?: Coordinate;
  readonly measure?: 'necessity' | 'amplitude' | 'concentration';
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
  { id: 'experimental', components: [c('exploration'), c('singularity', 0.5), { ...c('exploration', 0.75), measure: 'amplitude' }] },
  { id: 'ceremonial', components: [c('rituality'), c('symbolism', 0.75), c('structure', 0.75, 1)] },
  { id: 'romantic', components: [c('affectivity'), c('intimacy'), c('seduction', 0.75)] },
  { id: 'sensual', components: [c('sensuality'), c('pace', 0.5, -1), c('aesthetics', 0.5)] },
  { id: 'specialized', components: [c('focus'), c('singularity', 0.75), { ...c('focus', 0.75), measure: 'concentration' }] },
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
}

export function buildVectorComplexes(projection: VectorProjection): readonly VectorComplex[] {
  return DEFINITIONS.map(definition => {
    const components = definition.components.map(component => {
      const result = analyzeDimension(projection.questions, projection.evidence, component.coordinate);
      const value = component.with ? analyzeInteraction(projection.evidence, component.coordinate, component.with).score
        : component.measure === 'necessity' ? result.necessity
        : component.measure === 'amplitude' ? result.amplitude
        : component.measure === 'concentration' ? (result.amplitude === null ? null : 100 - result.amplitude)
        : result.score;
      return { value, weight: component.weight };
    });
    const result = analyzeComplex(components);
    return { id: definition.id, ...result, band: affinityBand(result.score) };
  });
}
