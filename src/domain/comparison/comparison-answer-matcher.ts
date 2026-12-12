import { PracticeRole } from '../catalogue/models/practice';
import { AnswerKey, PracticeAnswer } from '../profile/models/profile-answer';
import { Sex } from '../profile/models/profile-metadata';
import { ComparedAnswer, ComparisonContextIssues, ComparisonSubject } from './comparison-model';

/** Selects existing answers for a declared role and matches their relational scope. */
export class ComparisonAnswerMatcher {
  findAnswers(
    subject: ComparisonSubject,
    practiceId: string,
    role: PracticeRole,
    counterpartSex: Sex | undefined,
  ): readonly ComparedAnswer[] {
    const requiresCounterpartSex = role.contextAxes?.includes('counterpartSex') ?? false;
    const requiresTargetSite = role.contextAxes?.includes('targetSite') ?? false;
    if (requiresCounterpartSex && !counterpartSex) return [];

    const allowedTargetSites = role.contextValues?.targetSite;
    return Object.entries(subject.answers)
      .filter((entry): entry is [AnswerKey, PracticeAnswer] => {
        const [, answer] = entry;
        if (answer.practiceId !== practiceId || answer.roleId !== role.id) return false;

        if (requiresCounterpartSex) {
          if (answer.scope?.counterpartSex !== counterpartSex) return false;
        } else if (answer.scope?.counterpartSex !== undefined) {
          return false;
        }

        if (requiresTargetSite) {
          const site = answer.scope?.targetSite;
          if (!site || (allowedTargetSites && !allowedTargetSites.includes(site))) return false;
        } else if (answer.scope?.targetSite !== undefined) {
          return false;
        }

        return true;
      })
      .map(([answerKey, answer]) => ({ answerKey, roleId: role.id, answer }));
  }

  scopesCanInteract(
    leftRole: PracticeRole,
    rightRole: PracticeRole,
    leftAnswer: PracticeAnswer,
    rightAnswer: PracticeAnswer,
  ): boolean {
    const leftUsesTargetSite = leftRole.contextAxes?.includes('targetSite') ?? false;
    const rightUsesTargetSite = rightRole.contextAxes?.includes('targetSite') ?? false;
    if (!leftUsesTargetSite && !rightUsesTargetSite) return true;
    return leftAnswer.scope?.targetSite === rightAnswer.scope?.targetSite;
  }

  getContextIssues(left: ComparisonSubject, right: ComparisonSubject): ComparisonContextIssues {
    return {
      leftSexMissing: !left.metadata.sex && this.hasCounterpartScopedAnswers(right),
      rightSexMissing: !right.metadata.sex && this.hasCounterpartScopedAnswers(left),
    };
  }

  private hasCounterpartScopedAnswers(subject: ComparisonSubject): boolean {
    return Object.values(subject.answers).some(
      (answer: PracticeAnswer) => answer.scope?.counterpartSex !== undefined,
    );
  }
}

export const comparisonAnswerMatcher = new ComparisonAnswerMatcher();
