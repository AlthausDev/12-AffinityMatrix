import { CatalogueSnapshot } from '../../domain/catalogue/models/catalogue-snapshot';
import { ComparisonSubject, ProfileComparisonResult } from '../../domain/comparison/comparison-model';
import { ProfileComparator } from '../../domain/comparison/profile-comparator';
import { Profile } from '../../domain/profile/models/profile';
import { SemanticAnalysisService } from '../profile/analysis/semantic-analysis-service';
import { buildComparisonOverview, ComparisonOverview, projectCounterpartEvidence } from './comparison-overview';

export class ComparisonService {
  constructor(
    private readonly comparator: ProfileComparator = new ProfileComparator(),
    private readonly semanticAnalysis?: SemanticAnalysisService,
  ) {}

  compare(
    snapshot: CatalogueSnapshot,
    left: ComparisonSubject,
    right: ComparisonSubject,
  ): ProfileComparisonResult {
    return this.comparator.compare(snapshot, left, right);
  }

  compareOverview(snapshot: CatalogueSnapshot, left: Profile, right: Profile): ComparisonOverview {
    const result = this.compare(snapshot, left, right);
    const leftProjection = this.semanticAnalysis?.analyze(left).vectorProfile;
    const rightProjection = this.semanticAnalysis?.analyze(right).vectorProfile;
    return buildComparisonOverview(result,
      leftProjection ? projectCounterpartEvidence(leftProjection, right.metadata.sex) : undefined,
      rightProjection ? projectCounterpartEvidence(rightProjection, left.metadata.sex) : undefined,
      snapshot.catalogue);
  }
}
