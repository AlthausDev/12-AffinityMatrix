import { CatalogueSnapshot } from '../../domain/catalogue/models/catalogue-snapshot';

export interface CatalogueProvider {
  getCurrent(): Promise<CatalogueSnapshot>;
}
