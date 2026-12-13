import { BIPOLAR_DIMENSIONS, SEMANTIC_DIMENSIONS, SemanticWeights, createSemanticVector } from '../../../domain/catalogue/models/semantic-vector';
import { Preference } from '../../../domain/profile/models/preference';
import { ProfileAnswers } from '../../../domain/profile/models/profile-answer';
import { SemanticQuestion, resolveSemanticEvidence } from './semantic-evidence';
import { analyzeDimension, analyzeInteraction, analyzeWithout } from './vector-statistics';
import { affinityBand, analyzeComplex } from './semantic-complex';
import { VectorProjection, compareVectorInteraction, projectVectorTag } from './vector-profile-analysis';

function question(id: string, weights: SemanticWeights, extra: Partial<SemanticQuestion> = {}): SemanticQuestion {
  return { key: id + '::role' as SemanticQuestion['key'], vector: createSemanticVector(weights), tags: [], ...extra };
}

function answers(values: Readonly<Record<string, Preference>>): ProfileAnswers {
  return Object.fromEntries(Object.entries(values).map(([id, preference]) =>
    [id + '::role', { practiceId: id, roleId: 'role', preference }]));
}

describe('versioned vector analysis', () => {
  it('defines the agreed coordinate space and validates editorial values', () => {
    expect(SEMANTIC_DIMENSIONS).toHaveLength(49);
    expect(new Set(SEMANTIC_DIMENSIONS).size).toBe(49);
    expect(BIPOLAR_DIMENSIONS.size).toBe(11);
    expect(() => createSemanticVector({ intimacy: -0.5 })).toThrow();
    expect(() => createSemanticVector({ intimacy: 0.3 })).toThrow();
    expect(() => createSemanticVector({ control: 1 })).toThrow();
  });

  it('normalizes by the answered absolute maximum and excludes unanswered rows', () => {
    const qs = [question('a', { sensuality: 1 }), question('b', { sensuality: 0.75 }), question('c', { sensuality: 0.5 })];
    const evidence = resolveSemanticEvidence(qs, answers({ a: 'favorite', b: 'like' }));
    const result = analyzeDimension(qs, evidence, { dimension: 'sensuality' });
    expect(result.maximum).toBe(1.75);
    expect(result.score).toBeCloseTo(100 * 1.585 / 1.75);
    expect(result.coverage).toBeCloseTo(100 * 1.75 / 2.25);
    expect(analyzeDimension(qs, evidence, { dimension: 'fantasy' }).score).toBeNull();
  });

  it('retains the signed total without artificially balancing the poles', () => {
    const qs = [question('a', { control: 1, hierarchy: 1 }), question('b', { control: 0.5, hierarchy: 0.5 }),
      question('c', { control: -0.75, hierarchy: 0.75 }), question('d', { control: -1, hierarchy: 1 })];
    const evidence = resolveSemanticEvidence(qs, answers({ a: 'favorite', b: 'like', c: 'favorite', d: 'like' }));
    expect(analyzeDimension(qs, evidence, { dimension: 'control' }).score).toBeCloseTo(-100 * 0.14 / 3.25);
  });

  it('resolves explicit requirements once without altering originals or overriding boundaries', () => {
    const qs = [question('a', { consumption: 1 }), question('b', { consumption: 1, food: 1 }, { requires: ['a::role', 'c::role'] }),
      question('c', { consumption: 1 }), question('d', { consumption: 1 }, { tags: ['shared'] })];
    const original = answers({ a: 'not-interested', b: 'favorite', c: 'boundary', d: 'not-interested' });
    const evidence = resolveSemanticEvidence(qs, original);
    expect(evidence.map(e => e.effectivePreference)).toEqual(['depends', 'favorite', 'boundary', 'not-interested']);
    expect(original['a::role']?.preference).toBe('not-interested');
    expect(evidence[0]?.inferredFrom).toEqual(['b::role']);
    expect(analyzeDimension(qs.slice(0, 2), evidence.slice(0, 2), { dimension: 'consumption' }).score).toBe(69);
  });

  it('does not infer through an inferred answer or confuse shared tags with prerequisites', () => {
    const qs = [question('a', { play: 1 }), question('b', { play: 1 }, { requires: ['a::role'], tags: ['shared'] }),
      question('c', { play: 1 }, { requires: ['b::role'], tags: ['shared'] }), question('d', { play: 1 }, { tags: ['shared'] })];
    const evidence = resolveSemanticEvidence(qs, answers({ a: 'not-interested', b: 'not-interested', c: 'like', d: 'not-interested' }));
    expect(evidence.map(e => e.effectivePreference)).toEqual(['not-interested', 'depends', 'like', 'not-interested']);
  });

  it('calculates interactions from rows and distinguishes missing from rejected combinations', () => {
    const qs = [question('a', { consumption: 1 }), question('b', { food: 1 }),
      question('c', { consumption: 1, food: 1 })];
    const evidence = resolveSemanticEvidence(qs, answers({ a: 'favorite', b: 'favorite', c: 'not-interested' }));
    expect(analyzeInteraction(evidence, { dimension: 'consumption' }, { dimension: 'food' }).score).toBe(0);
    expect(analyzeWithout(evidence, { dimension: 'consumption' }, 'food').score).toBe(100);
    expect(analyzeInteraction(evidence.slice(0, 2), { dimension: 'consumption' }, { dimension: 'food' }).score).toBeNull();
  });

  it('attenuates necessity only with explicit contrasting evidence', () => {
    const qs = [question('a', { intimacy: 1 }), question('b', { plurality: 1 }, { contrasts: ['intimacy'] }),
      question('c', { play: 1 })];
    const evidence = resolveSemanticEvidence(qs, answers({ a: 'favorite', b: 'like', c: 'favorite' }));
    const result = analyzeDimension(qs, evidence, { dimension: 'intimacy' });
    expect(result.necessity).toBeCloseTo(22);
    expect(result.contrastEvidenceCount).toBe(1);
    expect(analyzeDimension(qs, evidence.slice(0, 1), { dimension: 'intimacy' }).necessity).toBe(100);
  });

  it('compares tagged interactions using resolved answers instead of unrelated subjects', () => {
    const qs = [
      question('a', { consumption: 1 }, { tags: ['subject'] }),
      question('b', { consumption: 1, food: 1 }, { tags: ['subject'], requires: ['a::role'] }),
      question('c', { consumption: 1 }, { tags: ['other'] }),
    ];
    const evidence = resolveSemanticEvidence(qs, answers({ a: 'not-interested', b: 'favorite', c: 'favorite' }));
    const projection: VectorProjection = {
      questions: qs.map((q, i) => ({ ...q, practiceId: ['a', 'b', 'c'][i] ?? '', roleId: 'role' })), evidence,
    };
    const result = compareVectorInteraction(projectVectorTag(projection, 'subject'),
      { dimension: 'consumption' }, { dimension: 'food' });
    expect(result.leftOnly.score).toBe(38);
    expect(result.combined.score).toBe(100);
    expect(result.combinedVsLeft).toBe(62);
    expect(result.combinedVsRight).toBeNull();
  });

  it('keeps distribution, coverage and affinity distinct and composes measured complexes', () => {
    const qs = [question('a', { play: 1 }), question('b', { play: 1 })];
    const evidence = resolveSemanticEvidence(qs, answers({ a: 'favorite', b: 'not-interested' }));
    expect(analyzeDimension(qs, evidence, { dimension: 'play' })).toMatchObject({ score: 50, amplitude: 50, dispersion: 0.5, coverage: 100 });
    expect(analyzeComplex([{ value: 80, weight: 1 }, { value: null, weight: 1 }])).toEqual({ score: 80, coverage: 50 });
    expect(affinityBand(80)).toBe('very-high');
    expect(affinityBand(null)).toBeNull();
  });
});
