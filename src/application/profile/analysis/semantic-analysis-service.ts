import { CatalogueInsightSource } from '../../catalogue/catalogue-insight-source';
import { Profile, createProfile } from '../../../domain/profile/models/profile';
import { AnalysisProfile } from './profile-analysis';
import {
  buildSemanticCoordinateMaps,
  buildSemanticInsights,
  buildSemanticThemes,
  SemanticCoordinateMapEntry,
  SemanticInsightEntry,
  SemanticThemeEntry,
  strongestSemanticInsights,
} from './semantic-analysis';
import { PreparedVectorProfile, VectorProfileAnalysis, summarizeVectorProfile } from './vector-profile-analysis';
import { DimensionResult } from './vector-statistics';
import { buildVectorDashboardInsights, buildVectorDashboardThemes } from './vector-dashboard';
import { VectorComplex, buildVectorComplexes } from './vector-complexes';

export interface SemanticAnalysisResult {
  readonly insights: readonly SemanticInsightEntry[];
  readonly themes: readonly SemanticThemeEntry[];
  readonly highlights: readonly SemanticInsightEntry[];
  readonly coordinateMaps: readonly SemanticCoordinateMapEntry[];
  readonly tagCount: number;
  readonly vectorProfile?: PreparedVectorProfile;
  readonly dimensions?: readonly DimensionResult[];
  readonly complexes?: readonly VectorComplex[];
}

type ProfileInput = AnalysisProfile & Partial<Pick<Profile, 'metadata' | 'settings'>>;

/** The real catalogue supplies vectors; retain the legacy path for older external adapters. */
export class SemanticAnalysisService {
  constructor(private readonly source: CatalogueInsightSource) {}

  analyze(profile: ProfileInput | undefined): SemanticAnalysisResult {
    const dataset = this.source.getInsights();
    const vectorDataset = this.source.getVectorDataset?.();
    if (vectorDataset && profile) {
      const model = createProfile({
        id: 'analysis', now: '1970-01-01T00:00:00.000Z', answers: profile.answers,
        ...(profile.metadata ? { metadata: profile.metadata } : {}),
        ...(profile.settings ? { settings: profile.settings } : {}),
      });
      const vectorProfile = new VectorProfileAnalysis({ getDefinitions: () => vectorDataset.definitions })
        .prepare(vectorDataset.snapshot, model);
      const insights = buildVectorDashboardInsights(vectorProfile.evidence, dataset.tags);
      return {
        insights, themes: buildVectorDashboardThemes(vectorProfile.evidence),
        highlights: strongestSemanticInsights(insights, 10),
        coordinateMaps: buildSemanticCoordinateMaps(insights),
        tagCount: 49, vectorProfile,
        dimensions: summarizeVectorProfile(vectorProfile),
        complexes: buildVectorComplexes(vectorProfile),
      };
    }
    const insights = buildSemanticInsights(profile, dataset.tags, dataset.practices);
    return {
      insights,
      themes: buildSemanticThemes(insights),
      highlights: strongestSemanticInsights(insights, 10),
      coordinateMaps: buildSemanticCoordinateMaps(insights),
      tagCount: dataset.tags.length,
    };
  }
}
