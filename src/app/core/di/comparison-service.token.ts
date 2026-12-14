import { inject, InjectionToken } from '@angular/core';
import { ComparisonService } from '../../../application/comparison/comparison-service';

import { SEMANTIC_ANALYSIS_SERVICE } from './semantic-analysis-service.token';

export const COMPARISON_SERVICE = new InjectionToken<ComparisonService>('COMPARISON_SERVICE', {
  providedIn: 'root',
  factory: () => new ComparisonService(undefined, inject(SEMANTIC_ANALYSIS_SERVICE)),
});
