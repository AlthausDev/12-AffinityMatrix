import { CatalogueProvider } from '../../application/catalogue/catalogue-provider';
import { CatalogueSnapshot } from '../../domain/catalogue/models/catalogue-snapshot';
import { catalogueSnapshotValidator } from '../../domain/catalogue/models/catalogue-snapshot';
import { CURRENT_CATALOGUE_SNAPSHOT } from './v3/catalogue';

export class StaticCatalogueProvider implements CatalogueProvider {
  async getCurrent(): Promise<CatalogueSnapshot> {
    return catalogueSnapshotValidator.assert(
      CURRENT_CATALOGUE_SNAPSHOT,
      'Static catalogue failed domain validation.',
    );
  }
}
