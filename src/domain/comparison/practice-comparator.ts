import { Practice, PracticeRole } from '../catalogue/models/practice';
import { ComparisonInteraction, ComparisonSubject, RoleRelation } from './comparison-model';
import { ComparisonAnswerMatcher, comparisonAnswerMatcher } from './comparison-answer-matcher';
import { defaultPreferenceCompatibilityPolicy, PreferenceCompatibilityPolicy } from './preference-compatibility-policy';

/** Builds interactions for a practice in its declared compatibility-pair order. */
export class PracticeComparator {
  constructor(
    private readonly preferencePolicy: PreferenceCompatibilityPolicy = defaultPreferenceCompatibilityPolicy,
    private readonly matcher: ComparisonAnswerMatcher = comparisonAnswerMatcher,
  ) {}

  compare(
    practice: Practice,
    left: ComparisonSubject,
    right: ComparisonSubject,
  ): readonly ComparisonInteraction[] {
    const interactions: ComparisonInteraction[] = [];

    for (const pair of practice.compatibleRolePairs) {
      const leftRole = practice.roles.find((role) => role.id === pair.leftRoleId);
      const rightRole = practice.roles.find((role) => role.id === pair.rightRoleId);
      if (!leftRole || !rightRole) continue;

      interactions.push(...this.compareOrientation(practice, leftRole, rightRole, left, right));

      if (leftRole.id !== rightRole.id) {
        interactions.push(...this.compareOrientation(practice, rightRole, leftRole, left, right));
      }
    }

    return interactions;
  }

  private compareOrientation(
    practice: Practice,
    leftRole: PracticeRole,
    rightRole: PracticeRole,
    left: ComparisonSubject,
    right: ComparisonSubject,
  ): readonly ComparisonInteraction[] {
    const leftAnswers = this.matcher.findAnswers(left, practice.id, leftRole, right.metadata.sex);
    const rightAnswers = this.matcher.findAnswers(right, practice.id, rightRole, left.metadata.sex);
    const roleRelation: RoleRelation = leftRole.id === rightRole.id ? 'mutual' : 'complementary';
    const interactions: ComparisonInteraction[] = [];

    for (const leftAnswer of leftAnswers) {
      for (const rightAnswer of rightAnswers) {
        if (!this.matcher.scopesCanInteract(leftRole, rightRole, leftAnswer.answer, rightAnswer.answer)) continue;

        const compatibility = this.preferencePolicy.compare(
          leftAnswer.answer.preference,
          rightAnswer.answer.preference,
        );
        interactions.push({
          id: `${practice.id}::${leftAnswer.answerKey}=>${rightAnswer.answerKey}`,
          categoryId: practice.categoryId,
          practiceId: practice.id,
          roleRelation,
          left: leftAnswer,
          right: rightAnswer,
          compatibility,
        });
      }
    }

    return interactions;
  }
}
