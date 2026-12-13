import { createSemanticVector } from '../../../../domain/catalogue/models/semantic-vector';
import { createProfile } from '../../../../domain/profile/models/profile';
import { createAnswerKey } from '../../../../domain/profile/models/profile-answer';
import { SemanticAnalysisService } from '../../../../application/profile/analysis/semantic-analysis-service';
import { VectorProfileAnalysis } from '../../../../application/profile/analysis/vector-profile-analysis';
import { StaticCatalogueProvider } from '../../static-catalogue.provider';
import { CURRENT_CATALOGUE_SNAPSHOT } from '../catalogue';
import { CATALOGUE_V3_SEMANTIC_DEFINITIONS, CATALOGUE_V3_VECTOR_SOURCE } from '../insights/semantic-vectors';

describe('complete vector catalogue and live analysis', () => {
  it('covers every actual practice and role with valid 49-coordinate vectors', () => {
    const practices = CURRENT_CATALOGUE_SNAPSHOT.catalogue.practices;
    const keys = practices.flatMap(p => p.roles.map(r => createAnswerKey(p.id, r.id)));
    expect(CATALOGUE_V3_SEMANTIC_DEFINITIONS.map(d => createAnswerKey(d.practiceId, d.roleId ?? '')).sort())
      .toEqual(keys.sort());
    for (const definition of CATALOGUE_V3_SEMANTIC_DEFINITIONS) {
      expect(createSemanticVector(definition.weights)).toHaveLength(49);
    }
    for (const sex of ['male', 'female'] as const) {
      const profile = createProfile({ id: 'synthetic', now: '2026-12-13T00:00:00Z', metadata: { sex, orientation: 'bisexual' } });
      expect(new VectorProfileAnalysis(CATALOGUE_V3_VECTOR_SOURCE).prepare(CURRENT_CATALOGUE_SNAPSHOT, profile).unreviewedKeys).toEqual([]);
    }
  });

  it('uses the vector model in the dashboard service without modifying the profile', () => {
    const provider = new StaticCatalogueProvider();
    const snapshot = provider.getVectorDataset().snapshot;
    const blank = createProfile({ id: 'synthetic', now: '2026-12-13T00:00:00Z',
      metadata: { sex: 'female', orientation: 'bisexual' } });
    const prepared = new VectorProfileAnalysis(CATALOGUE_V3_VECTOR_SOURCE).prepare(snapshot, blank);
    const question = prepared.questions.find(q => q.practiceId === 'kissing');
    if (!question) throw new Error('Missing kissing question');
    const profile = { ...blank, answers: { [question.key]: {
      practiceId: question.practiceId, roleId: question.roleId, ...(question.scope ? { scope: question.scope } : {}),
      preference: 'favorite' as const,
    } } };
    const before = JSON.stringify(profile);
    const result = new SemanticAnalysisService(provider).analyze(profile);
    expect(result.dimensions).toHaveLength(49);
    expect(result.dimensions?.find(d => d.dimension === 'intimacy')?.score).toBe(100);
    expect(result.vectorProfile?.unreviewedKeys).toEqual([]);
    expect(result.themes.find(t => t.theme.id === 'connection')?.score).toBe(100);
    expect(result.complexes?.length).toBeGreaterThan(0);
    expect(JSON.stringify(profile)).toBe(before);
  });
});
