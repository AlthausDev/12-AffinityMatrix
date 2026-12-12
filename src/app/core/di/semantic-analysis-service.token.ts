import { inject, InjectionToken } from '@angular/core';
import { SemanticAnalysisService } from '../../../application/profile/analysis/semantic-analysis-service';
import { CATALOGUE_INSIGHT_SOURCE } from './catalogue-provider.token';

export const SEMANTIC_ANALYSIS_SERVICE = new InjectionToken<SemanticAnalysisService>('SEMANTIC_ANALYSIS_SERVICE', {
  providedIn: 'root',
  factory: () => new SemanticAnalysisService(inject(CATALOGUE_INSIGHT_SOURCE)),
});
