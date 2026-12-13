import { BIPOLAR_DIMENSIONS, SemanticDimension } from '../../../../domain/catalogue/models/semantic-vector';
import { Preference } from '../../../../domain/profile/models/preference';
import { AnswerDetails, PracticeAnswer } from '../../../../domain/profile/models/profile-answer';
import { createProfile } from '../../../../domain/profile/models/profile';
import { SemanticAnalysisService, SemanticAnalysisResult } from '../../../../application/profile/analysis/semantic-analysis-service';
import { ProjectedSemanticQuestion, VectorProfileAnalysis, projectVectorProfile, summarizeVectorProfile, dimensionMaterialization } from '../../../../application/profile/analysis/vector-profile-analysis';
import { analyzeDimension } from '../../../../application/profile/analysis/vector-statistics';
import { StaticCatalogueProvider } from '../../static-catalogue.provider';
import { CURRENT_CATALOGUE_SNAPSHOT } from '../catalogue';
import { CATALOGUE_V3_VECTOR_SOURCE } from '../insights/semantic-vectors';

const snapshot = CURRENT_CATALOGUE_SNAPSHOT;
const provider = new StaticCatalogueProvider();
const service = new SemanticAnalysisService(provider);
const analysis = new VectorProfileAnalysis(CATALOGUE_V3_VECTOR_SOURCE);
const blank = createProfile({ id: 'synthetic-calibration', now: '2026-12-13T00:00:00Z',
  metadata: { sex: 'female', orientation: 'bisexual' } });
const categories = new Map(snapshot.catalogue.practices.map(p => [p.id, p.categoryId]));

type Choice = Preference | { preference: Preference; details: AnswerDetails };
type Scenario = (q: ProjectedSemanticQuestion) => Choice | undefined;

function run(scenario: Scenario): SemanticAnalysisResult {
  const initial = analysis.prepare(snapshot, blank);
  const pairs = initial.questions.flatMap(q => {
    const choice = scenario(q);
    if (!choice) return [];
    const answer: PracticeAnswer = { practiceId: q.practiceId, roleId: q.roleId,
      ...(q.scope ? { scope: q.scope } : {}),
      ...(typeof choice === 'string' ? { preference: choice } : choice) };
    return [[q.key, answer] as const];
  });
  const result = service.analyze({ ...blank, answers: Object.fromEntries(pairs) });
  expect(result.vectorProfile?.evidence).toHaveLength(pairs.length);
  return result;
}

function dimension(result: SemanticAnalysisResult, id: SemanticDimension) {
  const value = result.dimensions?.find(d => d.dimension === id);
  if (!value) throw new Error('Missing dimension: ' + id);
  return value;
}

function complex(result: SemanticAnalysisResult, id: string) {
  const value = result.complexes?.find(c => c.id === id);
  if (!value) throw new Error('Missing complex: ' + id);
  return value;
}

function summary(name: string, result: SemanticAnalysisResult, ids: readonly SemanticDimension[], complexes: readonly string[]): void {
  console.log('SEMANTIC_PROFILE ' + JSON.stringify({
    name, answered: result.vectorProfile?.evidence.length,
    dimensions: ids.map(id => { const d = dimension(result, id); return {
      id, score: d.score, necessity: d.necessity, coverage: d.coverage, evidence: d.practiceCount,
    }; }),
    complexes: complexes.map(id => complex(result, id)),
  }));
}

describe('independent semantic calibration profiles', () => {
  it('distinguishes no answers, rejection and uniform curiosity', () => {
    const empty = run(() => undefined);
    expect(empty.dimensions?.every(d => d.score === null)).toBe(true);
    expect(empty.complexes?.every(c => c.score === null && c.provisional && c.band === null)).toBe(true);
    const rejected = run(() => 'not-interested');
    expect(rejected.dimensions?.every(d => d.score === null || d.score === 0)).toBe(true);
    const curious = run(() => 'curious');
    for (const d of curious.dimensions ?? []) {
      if (d.score === null) continue;
      if (!BIPOLAR_DIMENSIONS.has(d.dimension)) expect(d.score).toBeCloseTo(50);
      expect(d.amplitude).toBe(100);
      expect(d.dispersion).toBeCloseTo(0);
    }
    expect(complex(curious, 'experimental').score).toBeCloseTo(50);
    expect(complex(rejected, 'specialized').score).toBe(0);
    summary('uniform-curiosity', curious, ['intimacy', 'control', 'exploration'], ['romantic', 'experimental']);
  });

  it('holds intimacy affinity constant while contrasting whether it is necessary', () => {
    const romantic: Scenario = q => categories.get(q.practiceId) === 'affection-intimacy' || q.practiceId === 'romantic-sex'
      ? 'favorite' : undefined;
    const strict = run(q => romantic(q) ?? (q.practiceId === 'anonymous-group-scene' ? 'not-interested' : undefined));
    const flexible = run(q => romantic(q) ?? (q.practiceId === 'anonymous-group-scene' ? 'favorite' : undefined));
    expect(dimension(strict, 'intimacy').score).toBe(100);
    expect(dimension(flexible, 'intimacy').score).toBe(100);
    expect(dimension(strict, 'intimacy').necessity).toBe(100);
    expect(dimension(flexible, 'intimacy').necessity).toBe(0);
    expect(dimension(strict, 'intimacy').necessityProvisional).toBe(false);
    expect(dimension(strict, 'plurality').score).toBe(0);
    expect(dimension(flexible, 'plurality').score).toBe(100);
    // Enjoying a negative pole is not evidence against the same preferred pole.
    expect(dimension(flexible, 'familiarity').necessity).toBe(100);
    expect(dimension(flexible, 'familiarity').necessityProvisional).toBe(true);
    summary('intimacy-required', strict, ['intimacy', 'affectivity', 'plurality'], ['romantic', 'intimate']);
    summary('intimacy-flexible', flexible, ['intimacy', 'affectivity', 'plurality'], ['romantic', 'intimate']);
  });

  it('distinguishes the two sides of an authority preference without changing the signed formula', () => {
    const exercise = new Set(['dominant', 'command', 'set-rules', 'set-protocol', 'owner', 'grant-permission',
      'receive-sexual-service', 'receive-domestic-service']);
    const yieldControl = new Set(['submissive', 'obey', 'follow-rules', 'follow-protocol', 'owned', 'ask-permission',
      'provide-sexual-service', 'provide-domestic-service']);
    const scenario = (reversed: boolean): Scenario => q => exercise.has(q.roleId) ? (reversed ? 'not-interested' : 'favorite')
      : yieldControl.has(q.roleId) ? (reversed ? 'favorite' : 'not-interested') : undefined;
    const dominant = run(scenario(false));
    const submissive = run(scenario(true));
    expect(dimension(dominant, 'control').score).toBeGreaterThan(0);
    expect(dimension(submissive, 'control').score).toBeLessThan(0);
    expect(dimension(dominant, 'hierarchy').score).toBeCloseTo(dimension(submissive, 'hierarchy').score ?? 0);
    expect(complex(dominant, 'dominant').score).toBeGreaterThan(complex(dominant, 'submissive').score ?? 100);
    expect(complex(submissive, 'submissive').score).toBeGreaterThan(complex(submissive, 'dominant').score ?? 100);
    summary('authority-exercise', dominant, ['control', 'hierarchy', 'service'], ['dominant', 'submissive', 'devotional']);
    summary('authority-yield', submissive, ['control', 'hierarchy', 'service'], ['dominant', 'submissive', 'devotional']);
  });

  it('measures familiarity and exclusivity only from explicit contexts', () => {
    const positive = run(q => ['familiar-partner-context', 'exclusive-partner-context'].includes(q.practiceId)
      ? 'favorite' : undefined);
    expect(dimension(positive, 'familiarity').score).toBe(100);
    expect(dimension(positive, 'exclusivity').score).toBe(100);
    const affection = run(q => q.practiceId === 'kissing' ? 'favorite' : undefined);
    expect(dimension(affection, 'familiarity').score).toBeNull();
    expect(dimension(affection, 'exclusivity').score).toBeNull();
    const negative = run(q => q.practiceId === 'anonymous-group-scene' ? 'favorite' : undefined);
    expect(dimension(negative, 'familiarity').score).toBe(-100);
    expect(dimension(negative, 'exclusivity').score).toBe(-100);
  });

  it('supplies direct joint evidence for the devotional complex without equating ordinary service with belonging', () => {
    const result = run(() => 'favorite');
    expect(complex(result, 'devotional').coverage).toBe(100);
    expect(complex(result, 'devotional').provisional).toBe(false);
    const projection = result.vectorProfile;
    if (!projection) throw new Error('Missing projection');
    expect(projection.questions.filter(q => q.practiceId === 'devotional-service').length).toBeGreaterThan(0);
    const serviceOnly = run(q => q.practiceId === 'domestic-service' ? 'favorite' : undefined);
    expect(dimension(serviceOnly, 'belonging').score).toBeNull();
    expect(complex(serviceOnly, 'devotional').provisional).toBe(true);
  });

  it('keeps preferences by counterpart separate from the global result', () => {
    const result = run(q => q.practiceId === 'kissing' && q.scope?.counterpartSex
      ? q.scope.counterpartSex === 'male' ? 'favorite' : 'not-interested' : undefined);
    const projection = result.vectorProfile;
    if (!projection) throw new Error('Missing projection');
    const score = (sex: 'male' | 'female') => summarizeVectorProfile(projectVectorProfile(projection,
      q => q.scope?.counterpartSex === sex)).find(d => d.dimension === 'intimacy')?.score;
    expect(score('male')).toBe(100);
    expect(score('female')).toBe(0);
    expect(dimension(result, 'intimacy').score).toBe(50);
  });

  it('distinguishes liking fantasy from its materialization', () => {
    const result = run(q => categories.get(q.practiceId) === 'surrealism'
      ? { preference: 'favorite', details: { context: 'fantasy-only' } }
      : q.practiceId === 'roleplay-general' ? { preference: 'like', details: { context: 'current' } } : undefined);
    const projection = result.vectorProfile;
    if (!projection) throw new Error('Missing projection');
    const contexts = dimensionMaterialization(projection, { dimension: 'unreality' });
    expect(contexts.find(c => c.context === 'fantasy-only')?.result.score).toBe(100);
    expect(contexts.find(c => c.context === 'current')?.result.score).toBeNull();
    expect(complex(result, 'surrealist').score).toBeGreaterThan(80);
    summary('fiction-focused', result, ['fantasy', 'unreality', 'transformation'], ['surrealist', 'introspective']);
  });

  it('does not classify a sparse profile using a single shared complex component', () => {
    const result = run(q => q.practiceId === 'kissing' ? 'favorite' : undefined);
    expect(dimension(result, 'intimacy').score).toBe(100);
    expect(complex(result, 'devotional').coreEvidenceCount).toBe(0);
    expect(complex(result, 'devotional').provisional).toBe(true);
    expect(complex(result, 'devotional').band).toBeNull();
    expect(complex(result, 'romantic').coreEvidenceCount).toBe(1);
    expect(complex(result, 'romantic').band).toBeNull();
    expect(complex(result, 'romantic').coreCoverage).toBeLessThan(10);
    summary('sparse-affection', result, ['intimacy', 'affectivity'], ['romantic', 'devotional']);
  });

  it('retains explicit boundaries and distinguishes them from lack of evidence', () => {
    const result = run(q => q.practiceId === 'planned-sex' ? 'boundary' : q.practiceId === 'spontaneous-sex' ? 'favorite' : undefined);
    const projection = result.vectorProfile;
    if (!projection) throw new Error('Missing projection');
    const planned = analyzeDimension(projection.questions, projection.evidence, { dimension: 'structure', direction: 1 });
    expect(planned.score).toBe(0);
    expect(planned.boundaryCount).toBeGreaterThan(0);
    expect(dimension(result, 'structure').score).toBeLessThan(0);
    expect(projection.evidence.filter(e => e.answer.preference === 'boundary').every(e => e.effectivePreference === 'boundary')).toBe(true);
  });

  it('keeps a focused body preference distinguishable from broad interest', () => {
    const focused = run(q => categories.get(q.practiceId) === 'body-fetishes'
      ? q.practiceId === 'feet' || q.practiceId === 'toes' ? 'favorite' : 'not-interested' : undefined);
    const broad = run(q => categories.get(q.practiceId) === 'body-fetishes' ? 'curious' : undefined);
    expect(dimension(focused, 'focus').amplitude).toBeLessThan(dimension(broad, 'focus').amplitude ?? 0);
    expect(dimension(focused, 'focus').dispersion).toBeGreaterThan(dimension(broad, 'focus').dispersion ?? 1);
    expect(dimension(focused, 'focus').selectivity).toBeGreaterThan(0);
    expect(complex(focused, 'specialized').score).toBeGreaterThan(60);
    expect(complex(focused, 'specialized').scopeCategoryId).toBe('body-fetishes');
    expect(complex(focused, 'specialized').score).toBeGreaterThan(complex(broad, 'specialized').score ?? 100);
    const rejected = run(q => categories.get(q.practiceId) === 'body-fetishes' ? 'not-interested' : undefined);
    expect(complex(rejected, 'specialized').score).toBe(0);
    summary('focused-body', focused, ['focus', 'aesthetics'], ['specialized']);
    summary('broad-body', broad, ['focus', 'aesthetics'], ['specialized']);
  });
});
