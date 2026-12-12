import { InjectionToken } from '@angular/core';
import { CatalogueInsightSource } from '../../../application/catalogue/catalogue-insight-source';
import { CatalogueProvider } from '../../../application/catalogue/catalogue-provider';
import { StaticCatalogueProvider } from '../../../infrastructure/catalogue/static-catalogue.provider';

export const CATALOGUE_PROVIDER = new InjectionToken<CatalogueProvider>('CATALOGUE_PROVIDER', {
  providedIn: 'root',
  factory: () => new StaticCatalogueProvider(),
});

/** Wired alongside the catalogue provider until the composition root is consolidated. */
export const CATALOGUE_INSIGHT_SOURCE = new InjectionToken<CatalogueInsightSource>('CATALOGUE_INSIGHT_SOURCE', {
  providedIn: 'root',
  factory: () => new StaticCatalogueProvider(),
});
