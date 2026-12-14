import { BIPOLAR_DIMENSIONS, SEMANTIC_DIMENSIONS, SemanticDimension } from '../../../../domain/catalogue/models/semantic-vector';
import { Preference } from '../../../../domain/profile/models/preference';
import { AnswerDetails, PracticeAnswer, ProfileAnswers } from '../../../../domain/profile/models/profile-answer';
import { createProfile } from '../../../../domain/profile/models/profile';
import { SemanticAnalysisService, SemanticAnalysisResult } from '../../../../application/profile/analysis/semantic-analysis-service';
import { ProjectedSemanticQuestion, VectorProfileAnalysis, VectorProjection, projectVectorProfile, summarizeVectorProfile, dimensionMaterialization } from '../../../../application/profile/analysis/vector-profile-analysis';
import { analyzeDimension, analyzeInteraction, analyzeSpecial, WeightedResult } from '../../../../application/profile/analysis/vector-statistics';
import { ComparisonService } from '../../../../application/comparison/comparison-service';
import { projectCounterpartEvidence } from '../../../../application/comparison/comparison-overview';
import { StaticCatalogueProvider } from '../../static-catalogue.provider';
import { CURRENT_CATALOGUE_SNAPSHOT as snapshot } from '../catalogue';
import { CATALOGUE_V3_VECTOR_SOURCE } from '../insights/semantic-vectors';

const analysis = new VectorProfileAnalysis(CATALOGUE_V3_VECTOR_SOURCE);
const service = new SemanticAnalysisService(new StaticCatalogueProvider());
const preferences: readonly Preference[] = ['favorite', 'like', 'curious', 'depends', 'not-interested', 'boundary'];
const multiplier: Readonly<Record<Preference, number>> = {
  favorite: 1, like: .78, curious: .5, depends: .38, 'not-interested': 0, boundary: 0,
};
const categories = new Map(snapshot.catalogue.practices.map(p => [p.id, p.categoryId]));
const blank = createProfile({ id: 'stress', now: '2026-12-13T00:00:00Z',
  metadata: { sex: 'female', orientation: 'bisexual' } });
type Choice = Preference | { preference: Preference; details: AnswerDetails };
type Scenario = (q: ProjectedSemanticQuestion, index: number) => Choice | undefined;

function answersFor(questions: readonly ProjectedSemanticQuestion[], scenario: Scenario): ProfileAnswers {
  return Object.fromEntries(questions.flatMap((q, index) => {
    const choice = scenario(q, index);
    if (!choice) return [];
    const answer: PracticeAnswer = { practiceId: q.practiceId, roleId: q.roleId,
      ...(q.scope ? { scope: q.scope } : {}),
      ...(typeof choice === 'string' ? { preference: choice } : choice) };
    return [[q.key, answer] as const];
  }));
}

function execute(scenario: Scenario, base = blank): { result: SemanticAnalysisResult; projection: VectorProjection; answers: ProfileAnswers } {
  const initial = analysis.prepare(snapshot, base);
  const answers = answersFor(initial.questions, scenario);
  const profile = { ...base, answers };
  const before = JSON.stringify(profile);
  const result = service.analyze(profile);
  if (!result.vectorProfile) throw new Error('Missing projection');
  expect(JSON.stringify(profile)).toBe(before);
  expect(result.vectorProfile.evidence).toHaveLength(Object.keys(answers).length);
  expect(result.vectorProfile.unreviewedKeys).toEqual([]);
  expect(result.dimensions).toHaveLength(49);
  expect(result.complexes).toHaveLength(12);
  return { result, projection: result.vectorProfile, answers };
}

// Independent reference: raw answers and exact prerequisite keys, not engine multipliers.
function effective(questions: readonly ProjectedSemanticQuestion[], answers: ProfileAnswers): ReadonlyMap<string, number> {
  const required = new Set(questions.flatMap(q =>
    answers[q.key]?.preference === 'favorite' || answers[q.key]?.preference === 'like' ? q.requires ?? [] : []));
  return new Map(questions.flatMap(q => {
    const original = answers[q.key]?.preference;
    return original === undefined ? [] : [[q.key, multiplier[original === 'not-interested' && required.has(q.key) ? 'depends' : original]] as const];
  }));
}

function oracle(questions: readonly ProjectedSemanticQuestion[], weights: ReadonlyMap<string, number>,
  coordinate: (q: ProjectedSemanticQuestion) => number) {
  const rows = questions.flatMap(q => {
    const r = weights.get(q.key);
    const w = coordinate(q);
    return r === undefined || w === 0 ? [] : [{ r, w, practiceId: q.practiceId }];
  });
  const maximum = rows.reduce((sum, row) => sum + Math.abs(row.w), 0);
  const points = rows.reduce((sum, row) => sum + row.w * row.r, 0);
  const mean = maximum ? rows.reduce((sum, row) => sum + Math.abs(row.w) * row.r, 0) / maximum : 0;
  return { maximum, points, score: maximum ? 100 * points / maximum : null,
    amplitude: maximum ? 100 * rows.filter(row => row.r > 0).reduce((sum, row) => sum + Math.abs(row.w), 0) / maximum : null,
    dispersion: maximum ? Math.sqrt(rows.reduce((sum, row) => sum + Math.abs(row.w) * (row.r - mean) ** 2, 0) / maximum) : null,
    evidenceCount: rows.length, practiceCount: new Set(rows.map(row => row.practiceId)).size };
}

function near(actual: number | null, expected: number | null): void {
  if (expected === null) expect(actual).toBeNull();
  else expect(actual).toBeCloseTo(expected, 6);
}

function checkWeighted(actual: WeightedResult, expected: ReturnType<typeof oracle>): void {
  near(actual.score, expected.score);
  near(actual.points, expected.points);
  near(actual.maximum, expected.maximum);
  near(actual.amplitude, expected.amplitude);
  near(actual.dispersion, expected.dispersion);
  expect(actual.evidenceCount).toBe(expected.evidenceCount);
  expect(actual.practiceCount).toBe(expected.practiceCount);
}

function checkCoordinates(projection: VectorProjection, answers: ProfileAnswers): void {
  const weights = effective(projection.questions, answers);
  const results = summarizeVectorProfile(projection);
  SEMANTIC_DIMENSIONS.forEach((id, i) => {
    const coordinate = (q: ProjectedSemanticQuestion) => q.vector[i] ?? 0;
    const expected = oracle(projection.questions, weights, coordinate);
    const actual = results[i];
    if (!actual) throw new Error('Missing coordinate ' + id);
    checkWeighted(actual, expected);
    const total = projection.questions.reduce((sum, q) => sum + Math.abs(coordinate(q)), 0);
    near(actual.coverage, total ? 100 * expected.maximum / total : null);
    const contrast = oracle(projection.questions, weights, q => q.contrasts?.includes(id) ? 1 : 0);
    near(actual.necessity, expected.score === null ? null : Math.abs(expected.score) * (1 - (contrast.score ?? 0) / 100));
    expect(actual.necessityProvisional).toBe(contrast.evidenceCount === 0);
    near(actual.selectivity, expected.dispersion === null ? null : 200 * expected.dispersion);
  });
}

function assertBounds(result: SemanticAnalysisResult): void {
  for (const d of result.dimensions ?? []) {
    if (d.score !== null) {
      expect(Number.isFinite(d.score)).toBe(true);
      expect(d.score).toBeGreaterThanOrEqual(BIPOLAR_DIMENSIONS.has(d.dimension) ? -100.0000001 : 0);
      expect(d.score).toBeLessThanOrEqual(100.0000001);
    }
    for (const value of [d.coverage, d.amplitude, d.necessity, d.selectivity]) {
      if (value === null) continue;
      expect(Number.isFinite(value)).toBe(true);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(100.0000001);
    }
  }
  for (const c of result.complexes ?? []) {
    if (c.score !== null) {
      expect(Number.isFinite(c.score)).toBe(true);
      expect(c.score).toBeGreaterThanOrEqual(0);
      expect(c.score).toBeLessThanOrEqual(100.0000001);
    }
    expect(c.provisional ? c.band === null : c.band !== null).toBe(true);
    expect(c.coreEvidenceCount).toBeLessThanOrEqual(c.evidenceCount);
  }
  for (const map of result.coordinateMaps) {
    expect(Math.abs(map.x)).toBeLessThanOrEqual(100);
    expect(Math.abs(map.y)).toBeLessThanOrEqual(100);
  }
}

function report(name: string, result: SemanticAnalysisResult): void {
  console.log('SEMANTIC_STRESS ' + JSON.stringify({
    name, answered: result.vectorProfile?.evidence.length,
    corrected: result.vectorProfile?.evidence.filter(e => e.inferredFrom.length > 0).length,
    dimensions: result.dimensions?.map(d => [d.dimension, d.score, d.necessity, d.amplitude, d.coverage]),
    complexes: result.complexes?.map(c => [c.id, c.score, c.coreCoverage, c.provisional]),
  }));
}

function seeded(key: string, seed: number): number {
  let hash = seed >>> 0;
  for (let i = 0; i < key.length; i++) hash = Math.imul(hash ^ key.charCodeAt(i), 16777619) >>> 0;
  return hash;
}

describe('full-catalogue semantic stress and independent oracle', () => {
  it('audits all six uniform response states across all 49 coordinates', () => {
    for (const preference of preferences) {
      const { result, projection, answers } = execute(() => preference);
      checkCoordinates(projection, answers);
      assertBounds(result);
      for (const d of result.dimensions ?? []) {
        if (d.score !== null && !BIPOLAR_DIMENSIONS.has(d.dimension)) near(d.score, 100 * multiplier[preference]);
        if (d.score !== null) {
          near(d.coverage, 100);
          near(d.dispersion, 0);
        }
      }
      if (preference === 'favorite' || preference === 'boundary') report('uniform-' + preference, result);
    }
  }, 30_000);

  it('checks every one of the 1176 distinct coordinate pairs against row-wise products', () => {
    const { result, projection, answers } = execute(q => preferences[seeded(q.key, 7301) % preferences.length]);
    const weights = effective(projection.questions, answers);
    checkCoordinates(projection, answers);
    let supported = 0;
    let absent = 0;
    SEMANTIC_DIMENSIONS.forEach((left, i) => {
      SEMANTIC_DIMENSIONS.slice(i + 1).forEach((right, offset) => {
        const j = i + offset + 1;
        const expected = oracle(projection.questions, weights, q => (q.vector[i] ?? 0) * (q.vector[j] ?? 0));
        const forward = analyzeInteraction(projection.evidence, { dimension: left }, { dimension: right });
        const reverse = analyzeInteraction(projection.evidence, { dimension: right }, { dimension: left });
        checkWeighted(forward, expected);
        near(reverse.score, forward.score);
        if (forward.score === null) absent++; else supported++;
      });
    });
    expect(supported + absent).toBe(1176);
    expect(supported).toBeGreaterThan(0);
    expect(absent).toBeGreaterThan(0);
    console.log('SEMANTIC_PAIR_AUDIT ' + JSON.stringify({ supported, absent, total: supported + absent }));
    assertBounds(result);
  }, 60_000);

  it('exercises fully answered mixed profiles independently of the vectors', () => {
    const relational = new Set(['affection-intimacy', 'sexual-style']);
    const creative = new Set(['roleplay', 'surrealism', 'clothing-appearance']);
    const physical = new Set(['manual-masturbation', 'oral', 'penetration', 'sexual-positions']);
    const scenarios: readonly [string, Scenario][] = [
      ['relational-private', q => relational.has(categories.get(q.practiceId) ?? '') ? 'favorite'
        : ['groups', 'exhibitionism', 'edge'].includes(categories.get(q.practiceId) ?? '') ? 'not-interested' : 'depends'],
      ['creative-fantasy', q => creative.has(categories.get(q.practiceId) ?? '')
        ? { preference: 'favorite', details: { context: 'fantasy-only' } }
        : q.practiceId === 'romantic-sex' ? 'like' : 'not-interested'],
      ['physical-direct', q => physical.has(categories.get(q.practiceId) ?? '') ? 'favorite'
        : ['power', 'roleplay', 'surrealism'].includes(categories.get(q.practiceId) ?? '') ? 'not-interested' : 'curious'],
      ['contextual-mixed', q => q.scope?.counterpartSex === 'male' ? 'like'
        : q.scope?.counterpartSex === 'female' ? 'not-interested' : 'depends'],
    ];
    const results = new Map<string, SemanticAnalysisResult>();
    for (const [name, scenario] of scenarios) {
      const { result, projection, answers } = execute(scenario);
      checkCoordinates(projection, answers);
      assertBounds(result);
      report(name, result);
      results.set(name, result);
    }
    const score = (name: string, id: SemanticDimension) => results.get(name)?.dimensions?.find(d => d.dimension === id)?.score ?? -101;
    expect(score('relational-private', 'intimacy')).toBeGreaterThan(score('physical-direct', 'intimacy'));
    expect(score('relational-private', 'intimacy')).toBeGreaterThan(score('relational-private', 'plurality'));
    expect(score('creative-fantasy', 'unreality')).toBeGreaterThan(score('relational-private', 'unreality'));
    expect(score('physical-direct', 'physicality')).toBeGreaterThan(score('creative-fantasy', 'physicality'));
    expect(results.get('creative-fantasy')?.complexes?.find(c => c.id === 'specialized')?.score).toBe(0);
    expect(results.get('contextual-mixed')?.complexes?.find(c => c.id === 'specialized')?.score).toBe(0);
  }, 30_000);

  it('reconstructs signed totals from disjoint counterpart projections', () => {
    const { projection } = execute(q => q.scope?.counterpartSex === 'male' ? 'favorite'
      : q.scope?.counterpartSex === 'female' ? 'not-interested' : 'curious');
    const parts = [projectVectorProfile(projection, q => q.scope?.counterpartSex === 'male'),
      projectVectorProfile(projection, q => q.scope?.counterpartSex === 'female'),
      projectVectorProfile(projection, q => q.scope?.counterpartSex === undefined)];
    const all = summarizeVectorProfile(projection);
    const summaries = parts.map(summarizeVectorProfile);
    expect(parts.reduce((sum, p) => sum + p.evidence.length, 0)).toBe(projection.evidence.length);
    all.forEach((d, i) => {
      near(d.points, summaries.reduce((sum, p) => sum + (p[i]?.points ?? 0), 0));
      near(d.maximum, summaries.reduce((sum, p) => sum + (p[i]?.maximum ?? 0), 0));
    });
  });

  it('checks every declared sex/orientation combination without inventing evidence', () => {
    for (const sex of ['male', 'female'] as const) {
      for (const orientation of ['heterosexual', 'homosexual', 'bisexual'] as const) {
        const base = createProfile({ id: 'scope', now: blank.createdAt, metadata: { sex, orientation } });
        const { result, projection, answers } = execute(q => preferences[seeded(q.key, 449) % preferences.length], base);
        checkCoordinates(projection, answers);
        assertBounds(result);
        console.log('SEMANTIC_SCOPE_AUDIT ' + JSON.stringify({ sex, orientation, answered: projection.evidence.length }));
      }
    }
  }, 30_000);

  it('preserves scores under answer insertion order and repeated analysis', () => {
    const { result, answers } = execute(q => preferences[seeded(q.key, 913) % preferences.length]);
    const reversed = Object.fromEntries(Object.entries(answers).reverse());
    const again = service.analyze({ ...blank, answers: reversed });
    expect(again).toEqual(result);
  });

  it('audits sparse seeded profiles and preserves boundaries under inferred corrections', () => {
    for (const seed of [11, 97, 601, 2026]) {
      const { result, projection, answers } = execute(q => {
        const n = seeded(q.key, seed);
        return n % 5 === 0 ? undefined : preferences[n % preferences.length];
      });
      checkCoordinates(projection, answers);
      assertBounds(result);
      const weights = effective(projection.questions, answers);
      for (const entry of projection.evidence) {
        near(entry.weight, weights.get(entry.question.key) ?? null);
        if (entry.answer.preference === 'boundary') expect(entry.effectivePreference).toBe('boundary');
        if (entry.inferredFrom.length) {
          expect(entry.answer.preference).toBe('not-interested');
          expect(entry.effectivePreference).toBe('depends');
        }
      }
    }
  }, 30_000);

  it('separates all three declared experience contexts and special properties', () => {
    const contexts = ['fantasy-only', 'want-to-try', 'current'] as const;
    const { projection, answers } = execute(q => ({
      preference: 'like', details: { context: contexts[seeded(q.key, 13) % contexts.length] ?? 'current' },
    }));
    const weights = effective(projection.questions, answers);
    SEMANTIC_DIMENSIONS.forEach((dimension, i) => {
      const measures = dimensionMaterialization(projection, { dimension });
      for (const context of contexts) {
        const expected = oracle(projection.questions.filter(q => answers[q.key]?.details?.context === context),
          weights, q => q.vector[i] ?? 0);
        const actual = measures.find(m => m.context === context)?.result;
        if (!actual) throw new Error('Missing experience context');
        checkWeighted(actual, expected);
      }
    });
    for (const property of ['risk', 'extremity'] as const) {
      checkWeighted(analyzeSpecial(projection.evidence, property), oracle(projection.questions, weights, q => q[property] ?? 0));
    }
  }, 30_000);
});


describe('0.4.7 mathematical validation', () => {
  it('reconstructs every signed axis from its independently normalized poles across all profile combinations', () => {
    let checked = 0;
    for (const sex of ['male', 'female'] as const) {
      for (const orientation of ['heterosexual', 'homosexual', 'bisexual'] as const) {
        const profile = createProfile({ id: 'pole-audit', now: blank.createdAt, metadata: { sex, orientation } });
        const { projection, answers } = execute(q => preferences[seeded(q.key, 470) % preferences.length], profile);
        const weights = effective(projection.questions, answers);
        for (const dimension of BIPOLAR_DIMENSIONS) {
          const index = SEMANTIC_DIMENSIONS.indexOf(dimension);
          const signed = analyzeDimension(projection.questions, projection.evidence, { dimension });
          const poles = ([1, -1] as const).map(direction => {
            const coordinate = (q: ProjectedSemanticQuestion): number => Math.max(0, direction * (q.vector[index] ?? 0));
            const actual = analyzeDimension(projection.questions, projection.evidence, { dimension, direction });
            checkWeighted(actual, oracle(projection.questions, weights, coordinate));
            const eligible = projection.questions.reduce((sum, q) => sum + coordinate(q), 0);
            near(actual.coverage, eligible ? 100 * actual.maximum / eligible : null);
            return actual;
          });
          const positive = poles[0]!;
          const negative = poles[1]!;
          near(signed.points, positive.points - negative.points);
          near(signed.maximum, positive.maximum + negative.maximum);
          expect(signed.evidenceCount).toBe(positive.evidenceCount + negative.evidenceCount);
          expect(signed.boundaryCount).toBe(positive.boundaryCount + negative.boundaryCount);
          near(signed.score, signed.maximum ? 100 * (positive.points - negative.points) / signed.maximum : null);
          checked++;
        }
      }
    }
    expect(checked).toBe(66);
    console.log('SEMANTIC_POLE_AUDIT_047 ' + JSON.stringify({ checked }));
  }, 30_000);

  it('reconstructs all coordinates from disjoint category, role and target-site partitions', () => {
    const { projection } = execute(q => preferences[seeded(q.key, 471) % preferences.length]);
    const dimensions = summarizeVectorProfile(projection);
    const partitionKeys = [
      (q: ProjectedSemanticQuestion) => q.categoryId ?? '',
      (q: ProjectedSemanticQuestion) => q.roleId,
      (q: ProjectedSemanticQuestion) => q.scope?.targetSite ?? '',
    ];
    for (const key of partitionKeys) {
      const keys = new Set(projection.questions.map(key));
      const parts = [...keys].map(id => projectVectorProfile(projection, q => key(q) === id));
      expect(parts.reduce((sum, part) => sum + part.questions.length, 0)).toBe(projection.questions.length);
      expect(parts.reduce((sum, part) => sum + part.evidence.length, 0)).toBe(projection.evidence.length);
      const summaries = parts.map(summarizeVectorProfile);
      dimensions.forEach((dimension, index) => {
        near(dimension.points, summaries.reduce((sum, part) => sum + part[index]!.points, 0));
        near(dimension.maximum, summaries.reduce((sum, part) => sum + part[index]!.maximum, 0));
        expect(dimension.evidenceCount).toBe(summaries.reduce((sum, part) => sum + part[index]!.evidenceCount, 0));
        expect(dimension.boundaryCount).toBe(summaries.reduce((sum, part) => sum + part[index]!.boundaryCount, 0));
      });
    }
  }, 30_000);
});

describe('0.4.9 diagnostic computation benchmark', () => {
  it('records warm full-analysis timing for empty, partial and complete synthetic profiles', () => {
    const questions = analysis.prepare(snapshot, blank).questions;
    const cases: readonly [string, Scenario][] = [
      ['empty', () => undefined],
      ['partial', (q, index) => index % 4 === 0 ? preferences[seeded(q.key, 490) % preferences.length] : undefined],
      ['complete', q => preferences[seeded(q.key, 491) % preferences.length]],
    ];
    for (const [name, scenario] of cases) {
      const answers = answersFor(questions, scenario);
      const profile = { ...blank, answers };
      const expected = service.analyze(profile);
      service.analyze(profile);
      const timings: number[] = [];
      for (let iteration = 0; iteration < 7; iteration++) {
        const start = performance.now();
        const actual = service.analyze(profile);
        timings.push(performance.now() - start);
        expect(actual.dimensions).toEqual(expected.dimensions);
        expect(actual.complexes).toEqual(expected.complexes);
        expect(actual.vectorProfile?.evidence.length).toBe(Object.keys(answers).length);
      }
      timings.sort((a, b) => a - b);
      console.log('SEMANTIC_PERFORMANCE_049 ' + JSON.stringify({
        name, answered: Object.keys(answers).length, iterations: timings.length,
        medianMs: timings[3], maximumMs: timings[6],
      }));
    }
    // Timings are diagnostic measurements, not a hardware-dependent pass/fail budget.
  }, 30_000);
});


describe('0.5 counterpart context isolation across the current catalogue', () => {
  it('audits all expanded dependency edges and keeps the full comparison invariant when excluded answers change', () => {
    const comparison = new ComparisonService(undefined, service);
    const sexes = ['female', 'male'] as const;
    const profiles = sexes.map(sex => createProfile({id: 'scope-' + sex, now: blank.createdAt,
      metadata: {sex, orientation: 'bisexual'}}));
    let edges = 0;
    for (const profile of profiles) {
      const prepared = analysis.prepare(snapshot, profile);
      const questions = new Map(prepared.questions.map(q => [q.key, q]));
      for (const question of prepared.questions) {
        for (const key of question.requires ?? []) {
          const prerequisite = questions.get(key);
          expect(prerequisite, key).toBeDefined();
          expect(prerequisite?.scope, key).toEqual(question.scope);
          expect(prerequisite?.roleId, key).toBe(question.roleId);
          edges++;
        }
      }
    }
    expect(edges).toBeGreaterThan(0);

    const make = (profile: typeof blank, counterpartSex: 'female' | 'male', excluded: Preference) => {
      const questions = analysis.prepare(snapshot, profile).questions;
      const answers = answersFor(questions, q => q.scope?.counterpartSex !== undefined &&
        q.scope.counterpartSex !== counterpartSex ? excluded : preferences[seeded(q.key, 509) % preferences.length]);
      return {...profile, answers};
    };
    let pairs = 0;
    for (const left of profiles) {
      for (const right of profiles) {
        const a = make(left, right.metadata.sex!, 'favorite');
        const b = make(right, left.metadata.sex!, 'favorite');
        const aChanged = make(left, right.metadata.sex!, 'boundary');
        const bChanged = make(right, left.metadata.sex!, 'not-interested');
        const expected = comparison.compareOverview(snapshot, a, b);
        expect(comparison.compareOverview(snapshot, aChanged, b)).toEqual(expected);
        expect(comparison.compareOverview(snapshot, a, bChanged)).toEqual(expected);
        expect(comparison.compareOverview(snapshot, aChanged, bChanged)).toEqual(expected);
        const first = projectCounterpartEvidence(analysis.prepare(snapshot, a), right.metadata.sex);
        const second = projectCounterpartEvidence(analysis.prepare(snapshot, aChanged), right.metadata.sex);
        expect(second).toEqual(first);
        expect(first.questions.every(q => q.scope?.counterpartSex === undefined ||
          q.scope.counterpartSex === right.metadata.sex)).toBe(true);
        pairs++;
      }
    }
    expect(pairs).toBe(4);
    console.log('COMPARISON_CONTEXT_AUDIT_050 ' + JSON.stringify({edges, orderedPairs: pairs, overviewVariations: pairs * 3}));
  }, 30_000);
});
