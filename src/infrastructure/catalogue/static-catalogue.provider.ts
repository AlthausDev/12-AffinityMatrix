import { CatalogueInsightDataset, CatalogueInsightSource, VectorCatalogueDataset } from '../../application/catalogue/catalogue-insight-source';
import { CATALOGUE_INSIGHT_TAGS, CATALOGUE_V3_PRACTICE_INSIGHTS } from './v3/insights/insights';
import { CataloguePresentationSource } from '../../application/catalogue/catalogue-presentation-source';
import { cataloguePresentation } from './v3/catalogue-presentation';
import { CatalogueProvider, validatePublishedCatalogue } from '../../application/catalogue/catalogue-provider';
import { CURRENT_CATALOGUE_SNAPSHOT } from './v3/catalogue';
import { CATALOGUE_V3_SEMANTIC_DEFINITIONS } from './v3/insights/semantic-vectors';

export class StaticCatalogueProvider implements CatalogueProvider, CatalogueInsightSource, CataloguePresentationSource {
  getCategoryText = cataloguePresentation.getCategoryText;
  getPracticeText = cataloguePresentation.getPracticeText;
  getSubcategories = cataloguePresentation.getSubcategories;

  getInsights(): CatalogueInsightDataset {
    return { tags: CATALOGUE_INSIGHT_TAGS, practices: CATALOGUE_V3_PRACTICE_INSIGHTS };
  }

  getVectorDataset(): VectorCatalogueDataset {
    return { snapshot: CURRENT_CATALOGUE_SNAPSHOT, definitions: CATALOGUE_V3_SEMANTIC_DEFINITIONS };
  }

  async getCurrent() {
    return validatePublishedCatalogue(CURRENT_CATALOGUE_SNAPSHOT);
  }
}
