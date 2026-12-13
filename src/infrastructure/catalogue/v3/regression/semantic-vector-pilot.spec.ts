import { VectorProfileAnalysis, projectVectorProfile, summarizeVectorProfile } from '../../../../application/profile/analysis/vector-profile-analysis';
import { createProfile } from '../../../../domain/profile/models/profile';
import { createAnswerKey } from '../../../../domain/profile/models/profile-answer';
import { CURRENT_CATALOGUE_SNAPSHOT } from '../catalogue';
import { AFFECTION_SEMANTIC_DEFINITIONS, AFFECTION_VECTOR_SOURCE } from '../insights/semantic-vectors-affection';

describe('V3 semantic vector editorial pilot', () => {
  it('resolves reviewed real catalogue definitions and explicitly identifies pending rows', () => {
    const snapshot = CURRENT_CATALOGUE_SNAPSHOT;
    const profile = createProfile({ id: 'synthetic', now: '2026-12-13T00:00:00.000Z',
      metadata: { sex: 'female', orientation: 'bisexual' } });
    const prepared = new VectorProfileAnalysis(AFFECTION_VECTOR_SOURCE).prepare(snapshot, profile);
    expect(AFFECTION_SEMANTIC_DEFINITIONS).toHaveLength(14);
    expect(new Set(prepared.questions.map(q => q.practiceId)).size).toBe(14);
    expect(prepared.unreviewedKeys.length).toBeGreaterThan(0);
    expect(prepared.evidence).toHaveLength(0);
    expect(summarizeVectorProfile(prepared).every(result => result.score === null)).toBe(true);
  });

  it('keeps counterpart variants separate while calculating the global affinity from the rows', () => {
    const snapshot = CURRENT_CATALOGUE_SNAPSHOT;
    const practice = snapshot.catalogue.practices.find(item => item.id === 'kissing');
    const role = practice?.roles.find(item => item.contextAxes?.includes('counterpartSex'));
    if (!role) throw new Error('Expected a scoped kissing role');
    const male = { counterpartSex: 'male' as const };
    const female = { counterpartSex: 'female' as const };
    const profile = createProfile({ id: 'synthetic', now: '2026-12-13T00:00:00.000Z',
      metadata: { sex: 'female', orientation: 'bisexual' },
      answers: {
        [createAnswerKey('kissing', role.id, male)]: { practiceId: 'kissing', roleId: role.id, scope: male, preference: 'favorite' },
        [createAnswerKey('kissing', role.id, female)]: { practiceId: 'kissing', roleId: role.id, scope: female, preference: 'not-interested' },
      },
    });
    const prepared = new VectorProfileAnalysis(AFFECTION_VECTOR_SOURCE).prepare(snapshot, profile);
    const affinity = (projection: typeof prepared | ReturnType<typeof projectVectorProfile>) =>
      summarizeVectorProfile(projection).find(result => result.dimension === 'intimacy')?.score;
    expect(affinity(prepared)).toBe(50);
    expect(affinity(projectVectorProfile(prepared, q => q.scope?.counterpartSex === 'male'))).toBe(100);
    expect(affinity(projectVectorProfile(prepared, q => q.scope?.counterpartSex === 'female'))).toBe(0);
  });
});
