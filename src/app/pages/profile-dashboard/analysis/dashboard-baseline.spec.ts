import { SemanticAnalysisService } from '../../../../application/profile/analysis/semantic-analysis-service';
import { StaticCatalogueProvider } from '../../../../infrastructure/catalogue/static-catalogue.provider';
import { QuestionnaireService } from '../../../../application/questionnaire/questionnaire-service';
import { defaultQuestionVisibilityPolicy } from '../../../../domain/catalogue/policies/question-visibility-policy';
import { defaultQuestionScopePolicy } from '../../../../domain/catalogue/policies/question-scope-policy';
import { createProfile } from '../../../../domain/profile/models/profile';
import { AnswerKey, createAnswerKey, PracticeAnswer } from '../../../../domain/profile/models/profile-answer';
import { PREFERENCE_VALUES } from '../../../../domain/profile/models/preference';
import { CURRENT_CATALOGUE_SNAPSHOT } from '../../../../infrastructure/catalogue/v3/catalogue';
import { CATALOGUE_INSIGHT_TAGS, CATALOGUE_V3_PRACTICE_INSIGHTS } from '../../../../infrastructure/catalogue/v3/insights/insights';
import { buildPreferenceDistribution, buildRoleProfile, buildRoleProfileCoordinates } from '../../../../application/profile/analysis/profile-analysis';
import { buildSemanticInsights, buildSemanticThemes, buildSemanticCoordinateMaps, strongestSemanticInsights } from '../../../../application/profile/analysis/semantic-analysis';

describe('0.4 synthetic calculation baseline', () => {
  it('records repeatable workload sizes and informational compute timings', () => {
    const snapshot = CURRENT_CATALOGUE_SNAPSHOT;
    const practices = snapshot.catalogue.practices;
    const answers: Record<AnswerKey, PracticeAnswer> = {};
    let index = 0;
    for (const practice of practices) {
      for (const role of practice.roles) {
        for (const scope of defaultQuestionScopePolicy.getScopes(role)) {
          const key = createAnswerKey(practice.id, role.id, scope);
          answers[key] = {
            practiceId: practice.id,
            roleId: role.id,
            ...(Object.keys(scope).length ? { scope } : {}),
            preference: PREFERENCE_VALUES[index++ % PREFERENCE_VALUES.length] ?? 'like',
          };
        }
      }
    }
    const full = createProfile({ id: 'synthetic-full', now: '2026-12-12T00:00:00.000Z', answers });
    const sparse = createProfile({ id: 'synthetic-sparse', now: full.createdAt,
      answers: Object.fromEntries(Object.entries(answers).filter((_, i) => i % 10 === 0)) as Record<AnswerKey, PracticeAnswer>,
    });
    const service = new QuestionnaireService();
    const provider = new StaticCatalogueProvider();
    expect(provider.getInsights()).toEqual({ tags: CATALOGUE_INSIGHT_TAGS, practices: CATALOGUE_V3_PRACTICE_INSIGHTS });
    const semanticService = new SemanticAnalysisService(provider);
    const legacyService = new SemanticAnalysisService({ getInsights: () => provider.getInsights() });
    for (const profile of [sparse, full]) {
      const expectedInsights = buildSemanticInsights(profile, CATALOGUE_INSIGHT_TAGS, CATALOGUE_V3_PRACTICE_INSIGHTS);
      expect(legacyService.analyze(profile)).toEqual({
        insights: expectedInsights,
        themes: buildSemanticThemes(expectedInsights),
        highlights: strongestSemanticInsights(expectedInsights, 10),
        coordinateMaps: buildSemanticCoordinateMaps(expectedInsights),
        tagCount: CATALOGUE_INSIGHT_TAGS.length,
      });
      const current = semanticService.analyze(profile);
      expect(current.tagCount).toBe(49);
      expect(current.dimensions).toHaveLength(49);
      expect(current.vectorProfile?.unreviewedKeys).toEqual([]);
      const applicableAnswered = practices.flatMap(practice => practice.roles.flatMap(role =>
        defaultQuestionScopePolicy.getScopes(role).filter(scope =>
          defaultQuestionVisibilityPolicy.isRoleApplicable(role, profile, scope)
          && profile.answers[createAnswerKey(practice.id, role.id, scope)] !== undefined)));
      expect(current.vectorProfile?.evidence).toHaveLength(applicableAnswered.length);
      expect(current.complexes).toHaveLength(12);
      // Independent reference calculation over resolved rows for every signed coordinate.
      current.dimensions?.forEach((dimension, coordinate) => {
        const rows = current.vectorProfile?.evidence ?? [];
        const maximum = rows.reduce((sum, row) => sum + Math.abs(row.question.vector[coordinate] ?? 0), 0);
        const points = rows.reduce((sum, row) => sum + (row.question.vector[coordinate] ?? 0) * row.weight, 0);
        expect(dimension.maximum).toBeCloseTo(maximum);
        if (maximum === 0) expect(dimension.score).toBeNull();
        else expect(dimension.score).toBeCloseTo(100 * points / maximum);
      });
      const jobs: Readonly<Record<string, () => unknown>> = {
        questionnaire: () => service.getCategorySummaries(snapshot, profile),
        distribution: () => buildPreferenceDistribution(profile),
        roleAnalysis: () => [buildRoleProfile(profile, practices), buildRoleProfileCoordinates(profile, practices)],
        semanticAnalysis: () => semanticService.analyze(profile),
        legacySemanticAnalysis: () => {
          const insights = buildSemanticInsights(profile, CATALOGUE_INSIGHT_TAGS, CATALOGUE_V3_PRACTICE_INSIGHTS);
          return [insights, buildSemanticThemes(insights), buildSemanticCoordinateMaps(insights)];
        },
      };
      const timings: Record<string, number> = {};
      for (const [name, run] of Object.entries(jobs)) {
        const expected = run();
        expect(run()).toEqual(expected);
        const samples: number[] = [];
        for (let i = 0; i < 15; i++) {
          const start = performance.now();
          run();
          samples.push(performance.now() - start);
        }
        samples.sort((a, b) => a - b);
        timings[name] = Number((samples[7] ?? 0).toFixed(3));
      }
      console.log('CALCULATION_AUDIT_04 ' + JSON.stringify({
        answers: Object.keys(profile.answers).length, medianMs: timings, samplesPerOperation: 15,
      }));
    }
    expect(Object.keys(full.answers).length).toBe(index);
  }, 30_000); // Informational benchmark also runs under coverage instrumentation.
});
