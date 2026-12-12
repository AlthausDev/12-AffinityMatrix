import { CatalogueInsightTagDefinition, PracticeInsightSignals } from '../../domain/catalogue/models/catalogue-insight';

/** Read-only semantic dataset for analysis. Independent of a catalogue implementation or UI. */
export interface CatalogueInsightDataset {
  readonly tags: readonly CatalogueInsightTagDefinition[];
  readonly practices: readonly PracticeInsightSignals[];
}

export interface CatalogueInsightSource {
  getInsights(): CatalogueInsightDataset;
}
