import { inject, InjectionToken } from '@angular/core';
import { CatalogueInsightSource } from '../../../application/catalogue/catalogue-insight-source';
import { CatalogueProvider } from '../../../application/catalogue/catalogue-provider';
import { StaticCatalogueProvider } from '../../../infrastructure/catalogue/static-catalogue.provider';

const STATIC_CATALOGUE = new InjectionToken<StaticCatalogueProvider>('STATIC_CATALOGUE', {
  providedIn: 'root',
  factory: () => new StaticCatalogueProvider(),
});

export const CATALOGUE_PROVIDER = new InjectionToken<CatalogueProvider>('CATALOGUE_PROVIDER', {
  providedIn: 'root',
  factory: () => inject(STATIC_CATALOGUE),
});

/** Both contracts share one publication of the catalogue. */
export const CATALOGUE_INSIGHT_SOURCE = new InjectionToken<CatalogueInsightSource>('CATALOGUE_INSIGHT_SOURCE', {
  providedIn: 'root',
  factory: () => inject(STATIC_CATALOGUE),
});
