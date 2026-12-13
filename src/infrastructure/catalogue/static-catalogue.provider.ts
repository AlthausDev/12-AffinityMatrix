import { CatalogueInsightDataset, CatalogueInsightSource, VectorCatalogueDataset } from '../../application/catalogue/catalogue-insight-source';
import { CATALOGUE_INSIGHT_TAGS, CATALOGUE_V3_PRACTICE_INSIGHTS } from './v3/insights/insights';
import { CatalogueProvider } from '../../application/catalogue/catalogue-provider';
import { CatalogueSnapshot } from '../../domain/catalogue/models/catalogue-snapshot';
import { catalogueSnapshotValidator } from '../../domain/catalogue/models/catalogue-snapshot';
import { CURRENT_CATALOGUE_SNAPSHOT } from './v3/catalogue';
import { CATALOGUE_V3_SEMANTIC_DEFINITIONS } from './v3/insights/semantic-vectors';

export class StaticCatalogueProvider implements CatalogueProvider, CatalogueInsightSource {
  getInsights(): CatalogueInsightDataset {
    return { tags: CATALOGUE_INSIGHT_TAGS, practices: CATALOGUE_V3_PRACTICE_INSIGHTS };
  }

  getVectorDataset(): VectorCatalogueDataset {
    return { snapshot: CURRENT_CATALOGUE_SNAPSHOT, definitions: CATALOGUE_V3_SEMANTIC_DEFINITIONS };
  }

  async getCurrent(): Promise<CatalogueSnapshot> {
    return catalogueSnapshotValidator.assert(
      CURRENT_CATALOGUE_SNAPSHOT,
      'Static catalogue failed domain validation.',
    );
  }
}
