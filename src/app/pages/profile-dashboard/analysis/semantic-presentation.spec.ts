import { BIPOLAR_DIMENSIONS, SEMANTIC_DIMENSIONS } from '../../../../domain/catalogue/models/semantic-vector';
import { DimensionResult } from '../../../../application/profile/analysis/vector-statistics';
import { affinityLabel, DIMENSION_COPY, dimensionReading, dimensionScoreLabel, hasComparableEvidence, hasSemanticEvidence, selectDimensionHighlights } from './semantic-presentation';

function dimension(dimension: DimensionResult['dimension'], score: number | null): DimensionResult {
  return { dimension, score, points: 0, maximum: 1, evidenceCount: 1, practiceCount: 1, boundaryCount: 0,
    amplitude: 100, dispersion: 0, coverage: 20, necessity: null, necessityProvisional: true, contrastEvidenceCount: 0, selectivity: 0 };
}

describe('semantic presentation', () => {
  it('defines all coordinates distinctly and only assigns poles to bipolar coordinates', () => {
    expect(Object.keys(DIMENSION_COPY)).toHaveLength(49);
    for (const id of SEMANTIC_DIMENSIONS) {
      expect(DIMENSION_COPY[id].description.every(Boolean)).toBe(true);
      expect(!!DIMENSION_COPY[id].poles).toBe(BIPOLAR_DIMENSIONS.has(id));
    }
    expect(new Set(Object.values(DIMENSION_COPY).map(d => d.label[0])).size).toBe(49);
  });

  it('does not interpret low affinity as an opposite preference or a declared answer', () => {
    expect(affinityLabel(0, true)).toBe('Sin afinidad positiva');
    expect(affinityLabel(38, true)).toBe('Afinidad baja');
    expect(affinityLabel(50, true)).toBe('Afinidad moderada');
    expect(affinityLabel(78, true)).toBe('Afinidad elevada');
    expect(dimensionReading(dimension('control', 0), true)).toBe('Sin predominio neto');
    expect(dimensionReading(dimension('control', -55), true)).toBe('Predomina: Ceder control');
    expect(dimensionScoreLabel(dimension('control', -55), true)).toBe('-55%');
    expect(dimensionScoreLabel(dimension('control', 55), true)).toBe('+55%');
    expect(dimensionReading(dimension('intimacy', null), true)).toBe('Sin datos');
  });

  it('selects actual coordinates including negative directions but never absent or zero results', () => {
    expect(selectDimensionHighlights([dimension('intimacy', null), dimension('pace', -80),
      dimension('control', 0), dimension('play', 75)]).map(d => d.dimension)).toEqual(['pace', 'play']);
  });

  it('shows vector-only results and distinguishes measured zero from missing data', () => {
    expect(hasSemanticEvidence([dimension('exclusivity', 100)], [])).toBe(true);
    expect(hasSemanticEvidence([dimension('exclusivity', 0)], [])).toBe(true);
    expect(hasSemanticEvidence([dimension('exclusivity', null)], [])).toBe(false);
  });

  it('requires answered evidence from both sides of a comparison', () => {
    const axis = { lowEn: 'Connection', lowEs: 'Conexión', highEn: 'Exploration', highEs: 'Exploración',
      lowTags: ['connection'] as const, highTags: ['exploration'] as const };
    const entry = (id: 'connection' | 'exploration', score: number) => ({
      tag: { id, en: id, es: id, descriptionEn: id, descriptionEs: id },
      score, evidenceCount: 1, evidencePracticeIds: ['a'], weightedEvidence: 1,
    });
    expect(hasComparableEvidence(axis, [entry('connection', 90)])).toBe(false);
    expect(hasComparableEvidence(axis, [entry('connection', 90), entry('exploration', 0)])).toBe(true);
  });
});
