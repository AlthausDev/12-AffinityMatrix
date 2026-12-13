import { CatalogueInsightTagDefinition, PracticeInsightSignals } from '../../domain/catalogue/models/catalogue-insight';
import { CatalogueSnapshot } from '../../domain/catalogue/models/catalogue-snapshot';
import { SemanticRoleDefinition } from './semantic-vector-source';

/** Read-only semantic dataset for analysis. Independent of a catalogue implementation or UI. */
export interface CatalogueInsightDataset {
  readonly tags: readonly CatalogueInsightTagDefinition[];
  readonly practices: readonly PracticeInsightSignals[];
}

export interface VectorCatalogueDataset {
  readonly snapshot: CatalogueSnapshot;
  readonly definitions: readonly SemanticRoleDefinition[];
}

export interface CatalogueInsightSource {
  getInsights(): CatalogueInsightDataset;
  /** Legacy test/import adapters may omit the vector dataset. */
  getVectorDataset?(): VectorCatalogueDataset;
}
