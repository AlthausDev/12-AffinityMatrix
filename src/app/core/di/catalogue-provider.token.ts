import { inject, InjectionToken } from '@angular/core';
import { CatalogueInsightSource } from '../../../application/catalogue/catalogue-insight-source';
import { CataloguePresentationSource } from '../../../application/catalogue/catalogue-presentation-source';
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

/** All read contracts share one publication of the catalogue. */
export const CATALOGUE_INSIGHT_SOURCE = new InjectionToken<CatalogueInsightSource>('CATALOGUE_INSIGHT_SOURCE', {
  providedIn: 'root',
  factory: () => inject(STATIC_CATALOGUE),
});

export const CATALOGUE_PRESENTATION_SOURCE = new InjectionToken<CataloguePresentationSource>('CATALOGUE_PRESENTATION_SOURCE', {
  providedIn: 'root',
  factory: () => inject(STATIC_CATALOGUE),
});
