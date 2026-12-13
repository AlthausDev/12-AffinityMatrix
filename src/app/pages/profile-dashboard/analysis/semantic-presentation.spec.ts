import { BIPOLAR_DIMENSIONS, SEMANTIC_DIMENSIONS } from '../../../../domain/catalogue/models/semantic-vector';
import { DIMENSION_INTEREST_LABELS } from './semantic-dimension-labels';
import { DIRECTION_TONE, SUBTLE_DIRECTION_TONE } from './semantic-dimension-direction-tone';
import { DimensionResult } from '../../../../application/profile/analysis/vector-statistics';
import { affinityLabel, DIMENSION_COPY, dimensionDescription, orderDimensionsBySimilarity, remainingDimensions, dimensionReading, dimensionScoreLabel, dimensionEvidenceNote, relativeEvidenceNote, hasComparableEvidence, hasSemanticEvidence, selectDimensionHighlights, selectMetricMapPoints, resolveMetricPoint } from './semantic-presentation';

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

  it('groups all dimensions by conceptual similarity without losing or duplicating coordinates', () => {
    const entries = SEMANTIC_DIMENSIONS.map(id => dimension(id, 50));
    const ordered = orderDimensionsBySimilarity(entries);
    const ids = ordered.map(d => d.dimension);
    expect(ids).toHaveLength(49);
    expect(new Set(ids)).toEqual(new Set(SEMANTIC_DIMENSIONS));
    expect(ids.slice(0, 3)).toEqual(['affectivity', 'intimacy', 'seduction']);
    expect(ids.indexOf('service')).toBe(ids.indexOf('hierarchy') + 1);
    expect(ids.indexOf('privacy')).toBe(ids.indexOf('audiovisual') + 1);
    expect(orderDimensionsBySimilarity([...entries].reverse())).toEqual(ordered);
    const highlights = selectDimensionHighlights(entries);
    expect(new Set(orderDimensionsBySimilarity(highlights))).toEqual(new Set(highlights));
  });

  it('shows every dimension exactly once between highlights and the expanded list', () => {
    const entries = SEMANTIC_DIMENSIONS.map(id => dimension(id, 66));
    for (const limit of [0, 3, 10, 49]) {
      const highlights = selectDimensionHighlights(entries, limit);
      const others = remainingDimensions(entries, highlights);
      expect(others).toHaveLength(49 - highlights.length);
      expect(others.some(entry => highlights.some(h => h.dimension === entry.dimension))).toBe(false);
      expect(new Set([...highlights, ...others].map(entry => entry.dimension))).toEqual(new Set(SEMANTIC_DIMENSIONS));
      expect(remainingDimensions([...entries].reverse(), highlights)).toEqual(others);
    }
    const empty = entries.map(entry => ({ ...entry, score: null }));
    expect(remainingDimensions(empty, selectDimensionHighlights(empty))).toHaveLength(49);
    expect(remainingDimensions([], [])).toEqual([]);
  });

  it('provides different dimension-specific descriptions at every affinity band in both languages', () => {
    for (const id of SEMANTIC_DIMENSIONS) {
      for (const es of [true, false]) {
        const definition = DIMENSION_COPY[id].description[es ? 0 : 1];
        expect(dimensionDescription(dimension(id, null), es)).toBe(definition);
        const scores = BIPOLAR_DIMENSIONS.has(id) ? [-95, -70, -50, -30, -10, 0, 10, 30, 50, 70, 95] : [0, 10, 30, 50, 70, 95];
        const readings = scores.map(score => dimensionDescription(dimension(id, score), es));
        expect(new Set(readings).size, id).toBe(scores.length);
        expect(readings.every(reading => reading.length > 10 && reading !== definition && !reading.includes('undefined')), id).toBe(true);
      }
    }
    expect(dimensionDescription(dimension('reciprocity', 66), true)).toContain('intercambio mutuo');
    expect(dimensionDescription(dimension('reciprocity', 66), true)).not.toBe(dimensionDescription(dimension('sensuality', 66), true));
    expect(dimensionDescription(dimension('reciprocity', 0), true)).toContain('no muestran interés');
    expect(dimensionDescription(dimension('control', -80), true)).toContain('ceder control');
    expect(dimensionDescription(dimension('control', 80), true)).toContain('ejercer control');
    expect(dimensionDescription(dimension('control', 0), true)).toContain('no muestran un predominio neto');
    expect(dimensionDescription(dimension('setting', 90), true)).toContain('el cuándo');
    expect(dimensionDescription(dimension('privacy', 90), true)).toContain('entornos reservados');
    expect(dimensionDescription(dimension('fantasy', 90), true)).toContain('sin que eso implique querer hacerlo realidad');
  });

  it('selects actual coordinates including negative directions but never absent or zero results', () => {
    expect(selectDimensionHighlights([dimension('intimacy', null), dimension('pace', -80),
      dimension('control', 0), dimension('play', 75)]).map(d => d.dimension)).toEqual(['pace', 'play']);
  });

  it('diversifies highlights before repeating closely related concepts', () => {
    const entries = [
      dimension('affectivity', 99), dimension('intimacy', 98), dimension('seduction', 97),
      dimension('sensuality', 90), dimension('pace', -89), dimension('intensity', 88),
      dimension('control', -80), dimension('hierarchy', 79), dimension('service', 78),
      dimension('exploration', 70), dimension('fantasy', 65), dimension('setting', 60),
      dimension('reciprocity', 55), dimension('play', 50), dimension('exclusivity', 45),
      dimension('focus', 40), dimension('food', 35),
    ];
    const result = selectDimensionHighlights(entries);
    expect(result).toHaveLength(10);
    expect(result.map(d => d.dimension)).toEqual([
      'affectivity', 'sensuality', 'control', 'exploration', 'fantasy', 'setting',
      'reciprocity', 'play', 'exclusivity', 'focus',
    ]);
    expect(selectDimensionHighlights([...entries].reverse())).toEqual(result);
    expect(selectDimensionHighlights(entries.slice(0, 3))).toHaveLength(3);
  });

  it('maps actual unipolar metrics without confusing signed direction with affinity', () => {
    const points = selectMetricMapPoints([
      { ...dimension('intimacy', 78), amplitude: 90, selectivity: 20 },
      { ...dimension('play', 0), amplitude: 0, selectivity: 0 },
      dimension('control', -80), dimension('pace', 75), dimension('fantasy', null),
      { ...dimension('exploration', 50), amplitude: null },
    ]);
    expect(points).toEqual([
      { dimension: 'intimacy', affinity: 78, amplitude: 90, selectivity: 20 },
      { dimension: 'play', affinity: 0, amplitude: 0, selectivity: 0 },
    ]);
    expect(selectMetricMapPoints([])).toEqual([]);
  });

  it('resolves the selected map point and safely handles empty or stale selections', () => {
    const points = selectMetricMapPoints([dimension('setting', 90), dimension('privacy', 60)]);
    expect(resolveMetricPoint(points, 'privacy')?.dimension).toBe('privacy');
    expect(resolveMetricPoint(points, 'fantasy')).toBe(points[0]);
    expect(resolveMetricPoint(points, null)).toBe(points[0]);
    expect(resolveMetricPoint([], 'privacy')).toBeNull();
    expect(resolveMetricPoint([], null)).toBeNull();
  });

  it('limits the map to twelve dimensions, preserving conceptual diversity and deterministic order', () => {
    const ids = ['affectivity', 'sensuality', 'exploration', 'fantasy', 'setting',
      'reciprocity', 'play', 'focus', 'food', 'privacy', 'hierarchy', 'plurality',
      'vulnerability', 'intimacy', 'physicality'] as const;
    const entries = ids.map((id, i) => dimension(id, 90 - i));
    const points = selectMetricMapPoints(entries);
    expect(points).toHaveLength(12);
    expect(points.map(point => point.dimension)).toEqual(ids.slice(0, 12));
    expect(new Set(points.map(point => point.dimension)).size).toBe(12);
    expect(selectMetricMapPoints([...entries].reverse())).toEqual(points);
    expect(selectDimensionHighlights(entries)).toHaveLength(10);
    expect(selectMetricMapPoints(entries.slice(0, 3))).toHaveLength(3);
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


describe('thematic dimension readings', () => {
  it('covers every unipolar and bipolar dimension with localized editorial copy', () => {
    expect(Object.keys(DIMENSION_INTEREST_LABELS).sort()).toEqual(SEMANTIC_DIMENSIONS.filter(id => !BIPOLAR_DIMENSIONS.has(id)).sort());
    expect(Object.keys(DIRECTION_TONE).sort()).toEqual([...BIPOLAR_DIMENSIONS].sort());
    for (const id of SEMANTIC_DIMENSIONS) {
      for (const es of [true, false]) {
        expect(dimensionReading(dimension(id, null), es)).toBe(es ? 'Sin datos' : 'No data');
        expect(dimensionReading(dimension(id, 0), es)).toBe(BIPOLAR_DIMENSIONS.has(id)
          ? (es ? 'Sin predominio neto' : 'No net predominance') : (es ? 'Sin interés positivo' : 'No positive interest'));
        for (const score of [10, 30, 50, 70, 95]) {
          const label = dimensionReading(dimension(id, score), es);
          expect(label.startsWith(es ? 'Predomina: ' : 'Leans toward: ')).toBe(true);
          expect(label).not.toMatch(/Afinidad|affinity/);
        }
      }
    }
    expect(dimensionReading(dimension('seduction', 81), true)).toBe('Predomina: Juego de la seducción');
    expect(dimensionReading(dimension('sensuality', 67), true)).toBe('Predomina: Placer sensorial');
    expect(dimensionReading(dimension('play', 100), true)).toBe('Predomina: Picardía y complicidad');
  });
});


describe('editorial voice regression', () => {
  it('keeps individual readings concise and distinct in each language', () => {
    for (const es of [true, false]) {
      for (const score of [30, 50, 70, 95]) {
        const unipolar = SEMANTIC_DIMENSIONS.filter(id => !BIPOLAR_DIMENSIONS.has(id));
        const readings = unipolar.map(id => dimensionDescription(dimension(id, score), es));
        expect(new Set(readings).size).toBe(unipolar.length);
        expect(readings.every(reading => reading.length <= 280)).toBe(true);
      }
      for (const id of BIPOLAR_DIMENSIONS) {
        expect(dimensionDescription(dimension(id, -70), es)).not.toBe(dimensionDescription(dimension(id, 70), es));
      }
    }
  });
});


describe('subtle signed readings', () => {
  it('uses individually authored bilingual readings for each signed pole and lower band', () => {
    expect(Object.keys(SUBTLE_DIRECTION_TONE).sort()).toEqual([...BIPOLAR_DIMENSIONS].sort());
    for (const es of [true, false]) {
      const readings = [...BIPOLAR_DIMENSIONS].flatMap(id =>
        [-50, -30, -10, 10, 30, 50].map(score => dimensionDescription(dimension(id, score), es)));
      expect(new Set(readings).size).toBe(66);
      expect(readings.every(reading => reading.length > 10 && reading.length <= 280 && !/\\basoma\\b/i.test(reading))).toBe(true);
    }
    expect(dimensionDescription(dimension('exposure', -4), true)).toBe("Observar parece atraerte un poquito más que ser observado, aunque apenas hay diferencia.");
    expect(dimensionDescription(dimension('familiarity', 13), true)).toBe("Compartir el momento con alguien que ya conoces parece gustarte un poquito más.");
    expect(dimensionDescription(dimension('purpose', -15), true)).toBe("Parece gustarte un poquito más disfrutar del momento por sí mismo, aunque la diferencia es pequeña.");
    expect(dimensionDescription(dimension('exclusivity', -39), true)).toBe("La idea de una relación con cierta apertura acordada parece atraerte algo más.");
  });
});


describe('0.4.8 interpretation boundaries', () => {
  it('distinguishes positive bipolar balance, rejected poles and absent evidence in both languages', () => {
    const balanced = { ...dimension('control', 0), amplitude: 100 };
    const rejected = { ...balanced, amplitude: 0 };
    const absent = { ...balanced, score: null, amplitude: null };
    for (const es of [true, false]) {
      expect(dimensionReading(balanced, es)).toBe(es ? 'Sin predominio neto' : 'No net predominance');
      expect(dimensionReading(rejected, es)).toBe(es ? 'Sin interés positivo' : 'No positive interest');
      expect(dimensionReading(absent, es)).toBe(es ? 'Sin datos' : 'No data');
      expect(dimensionDescription(rejected, es)).not.toBe(dimensionDescription(balanced, es));
      expect(dimensionDescription(absent, es)).toBe(DIMENSION_COPY.control.description[es ? 0 : 1]);
    }
  });

  it('does not present a tiny positive affinity as a rejection when rounded', () => {
    for (const es of [true, false]) {
      const tiny = dimension('intimacy', .25);
      expect(dimensionScoreLabel(tiny, es)).toBe('<1%');
      expect(dimensionReading(tiny, es)).not.toBe(dimensionReading(dimension('intimacy', 0), es));
      expect(dimensionDescription(tiny, es)).not.toBe(dimensionDescription(dimension('intimacy', 0), es));
      for (const score of [-.25, .25]) expect(dimensionScoreLabel(dimension('control', score), es)).toBe('≈0%');
    }
  });

  it('marks a single distinct practice as an initial reading, even with multiple answers', () => {
    const sparse = { ...dimension('intimacy', 100), evidenceCount: 6, practiceCount: 1 };
    expect(dimensionEvidenceNote(sparse, true)).toContain('una sola práctica');
    expect(dimensionEvidenceNote(sparse, false)).toContain('only one practice');
    expect(dimensionEvidenceNote({ ...sparse, practiceCount: 2 }, true)).toBeNull();
    expect(dimensionEvidenceNote(dimension('intimacy', null), true)).toBeNull();
  });

  it('distinguishes missing relative evidence from answered zero on both sides', () => {
    const axis = { lowEn: 'Connection', lowEs: 'Conexión', highEn: 'Exploration', highEs: 'Exploración',
      lowTags: ['connection'] as const, highTags: ['exploration'] as const };
    const entry = (id: 'connection' | 'exploration', score: number) => ({
      tag: { id, en: id, es: id, descriptionEn: id, descriptionEs: id },
      score, evidenceCount: 1, evidencePracticeIds: ['a'], weightedEvidence: 1,
    });
    expect(relativeEvidenceNote(axis, [entry('connection', 0)], false, true)).toBe('Faltan respuestas comparables');
    expect(relativeEvidenceNote(axis, [entry('connection', 0), entry('exploration', 0)], false, true)).toBe('Sin afinidad positiva en ambos extremos');
    expect(relativeEvidenceNote(axis, [entry('connection', 90), entry('exploration', 0)], true, false)).toBeNull();
  });
});
