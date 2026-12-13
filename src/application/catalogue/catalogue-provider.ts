import { CatalogueSnapshot, catalogueSnapshotValidator } from '../../domain/catalogue/models/catalogue-snapshot';

export interface CatalogueProvider {
  getCurrent(): Promise<CatalogueSnapshot>;
}

/** Enforce the application publication boundary before exposing a static snapshot. */
export function validatePublishedCatalogue(value: unknown): CatalogueSnapshot {
  return catalogueSnapshotValidator.assert(value, 'Static catalogue failed domain validation.');
}
