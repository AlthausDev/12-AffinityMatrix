import { CatalogueSnapshot } from '../catalogue/models/catalogue-snapshot';
import { ComparisonInteraction, ComparisonSubject, ProfileComparisonResult } from './comparison-model';
import { ComparisonAnswerMatcher, comparisonAnswerMatcher } from './comparison-answer-matcher';
import { ComparisonSummary, comparisonSummary } from './comparison-summary';
import { PracticeComparator } from './practice-comparator';
import { defaultPreferenceCompatibilityPolicy, PreferenceCompatibilityPolicy } from './preference-compatibility-policy';

export class ProfileComparator {
  private readonly practiceComparator: PracticeComparator;

  constructor(
    preferencePolicy: PreferenceCompatibilityPolicy = defaultPreferenceCompatibilityPolicy,
    private readonly matcher: ComparisonAnswerMatcher = comparisonAnswerMatcher,
    private readonly summary: ComparisonSummary = comparisonSummary,
  ) {
    this.practiceComparator = new PracticeComparator(preferencePolicy, matcher);
  }

  compare(
    snapshot: CatalogueSnapshot,
    left: ComparisonSubject,
    right: ComparisonSubject,
  ): ProfileComparisonResult {
    const interactions: readonly ComparisonInteraction[] = snapshot.catalogue.practices.flatMap(
      (practice): readonly ComparisonInteraction[] => this.practiceComparator.compare(practice, left, right),
    );

    return this.summary.summarize(
      snapshot.catalogue.categories,
      interactions,
      this.matcher.getContextIssues(left, right),
    );
  }
}

export const profileComparator = new ProfileComparator();
