import { TestBed } from '@angular/core/testing';
import { CATALOGUE_PROVIDER, CATALOGUE_INSIGHT_SOURCE, CATALOGUE_PRESENTATION_SOURCE } from './catalogue-provider.token';

describe('Catalogue composition', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('uses the same static adapter for catalogue and semantic contracts', async () => {
    const provider = TestBed.inject(CATALOGUE_PROVIDER);
    const insights = TestBed.inject(CATALOGUE_INSIGHT_SOURCE);
    expect(provider).toBe(insights);
    expect(provider).toBe(TestBed.inject(CATALOGUE_PRESENTATION_SOURCE));
    const snapshot = await provider.getCurrent();
    expect(insights.getVectorDataset?.().snapshot).toBe(snapshot);
  });
});
