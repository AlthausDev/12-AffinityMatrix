import { CatalogueInsightDataset, CatalogueInsightSource } from '../../catalogue/catalogue-insight-source';
import { AnalysisProfile } from './profile-analysis';
import { SemanticAnalysisService } from './semantic-analysis-service';

const dataset: CatalogueInsightDataset = {
  tags: [{ id: 'connection', en: 'Connection', es: 'Conexión', descriptionEn: 'Connection', descriptionEs: 'Conexión' }],
  practices: [{ practiceId: 'practice', signals: { connection: 1 } }],
};

describe('SemanticAnalysisService', () => {
  it('uses the injected source once and preserves the exact analysis result', () => {
    const source: CatalogueInsightSource = { getInsights: () => dataset };
    const read = vi.spyOn(source, 'getInsights');
    const profile: AnalysisProfile = {
      answers: { 'practice::role': { practiceId: 'practice', roleId: 'role', preference: 'favorite' } },
    };
    const result = new SemanticAnalysisService(source).analyze(profile);

    expect(read).toHaveBeenCalledTimes(1);
    expect(result.tagCount).toBe(1);
    expect(result.insights).toEqual([{
      tag: dataset.tags[0], score: 100, evidenceCount: 1, evidencePracticeIds: ['practice'], weightedEvidence: 1,
    }]);
    expect(result.highlights).toEqual(result.insights);
    expect(result.themes.find(entry => entry.theme.id === 'connection')).toMatchObject({ score: 100, evidenceCount: 1 });
    expect(result.coordinateMaps.find(entry => entry.map.id === 'style')).toMatchObject({ x: -100, xHasAffinity: true, evidenceCount: 1 });
  });

  it('distinguishes no answers from zero-valued evidence', () => {
    const service = new SemanticAnalysisService({ getInsights: () => dataset });
    const empty = service.analyze(undefined);
    expect(empty.insights).toEqual([]);
    expect(empty.highlights).toEqual([]);
    expect(empty.themes.every(entry => entry.evidenceCount === 0)).toBe(true);
    expect(empty.coordinateMaps.every(entry => !entry.xHasAffinity && !entry.yHasAffinity)).toBe(true);

    const negative = service.analyze({ answers: {
      'practice::role': { practiceId: 'practice', roleId: 'role', preference: 'boundary' },
    } });
    expect(negative.insights).toMatchObject([{ score: 0, evidenceCount: 1 }]);
    expect(negative.highlights).toEqual([]);
    expect(negative.themes.find(entry => entry.theme.id === 'connection')).toMatchObject({ score: 0, evidenceCount: 1 });
  });
});
