import { CatalogueInsightSource } from '../../catalogue/catalogue-insight-source';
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

export interface SemanticAnalysisResult {
  readonly insights: readonly SemanticInsightEntry[];
  readonly themes: readonly SemanticThemeEntry[];
  readonly highlights: readonly SemanticInsightEntry[];
  readonly coordinateMaps: readonly SemanticCoordinateMapEntry[];
  readonly tagCount: number;
}

/** Orchestrates the existing analysis against the supplied catalogue dataset. */
export class SemanticAnalysisService {
  constructor(private readonly source: CatalogueInsightSource) {}

  analyze(profile: AnalysisProfile | undefined): SemanticAnalysisResult {
    const dataset = this.source.getInsights();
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
