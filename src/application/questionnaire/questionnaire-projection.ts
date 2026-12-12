import { Practice, PracticeCategory } from '../../domain/catalogue/models/practice';
import { QuestionScopePolicy } from '../../domain/catalogue/policies/question-scope-policy';
import { ProfileQuestionContext, QuestionVisibilityPolicy } from '../../domain/catalogue/policies/question-visibility-policy';
import { AnswerScope, createAnswerKey } from '../../domain/profile/models/profile-answer';
import { Profile } from '../../domain/profile/models/profile';
import { QuestionnaireCategoryView, QuestionnairePracticeView, QuestionnaireRoleView } from './questionnaire-view';

interface PracticeProjection {
  readonly roles: readonly QuestionnaireRoleView[];
  readonly filtered: number;
}

/** Shares the role/variant traversal between category progress and detail views. */
export class QuestionnaireProjection {
  constructor(
    private readonly visibilityPolicy: QuestionVisibilityPolicy,
    private readonly scopePolicy: QuestionScopePolicy,
  ) {}

  projectCategory(
    practices: readonly Practice[],
    profile: Profile,
    category: PracticeCategory,
    includeFiltered: boolean,
  ): QuestionnaireCategoryView {
    const context: ProfileQuestionContext = { metadata: profile.metadata, settings: profile.settings };
    const views: QuestionnairePracticeView[] = [];
    let answered = 0;
    let filtered = 0;

    for (const practice of practices) {
      if (practice.categoryId !== category.id) continue;
      const projection = this.projectPractice(profile, practice, context, includeFiltered);
      filtered += projection.filtered;
      if (projection.roles.length === 0) continue;
      views.push({ practice, roles: projection.roles });
      if (projection.roles.some(role => role.answer !== undefined)) answered++;
    }

    const total = views.length;
    return {
      category, answered, total, filtered,
      completionPercentage: total === 0 ? 0 : Math.round((answered / total) * 100),
      practices: views,
    };
  }

  countUnknownAnswers(practices: readonly Practice[], profile: Profile): number {
    const knownKeys = new Set<string>();
    for (const practice of practices) {
      for (const role of practice.roles) {
        for (const candidate of this.scopePolicy.getScopes(role)) {
          knownKeys.add(createAnswerKey(practice.id, role.id, this.nonEmptyScope(candidate)));
        }
      }
    }
    return Object.keys(profile.answers).filter(key => !knownKeys.has(key)).length;
  }

  private projectPractice(
    profile: Profile,
    practice: Practice,
    context: ProfileQuestionContext,
    includeFiltered: boolean,
  ): PracticeProjection {
    let filtered = 0;
    const roles: QuestionnaireRoleView[] = [];
    for (const role of practice.roles) {
      for (const candidate of this.scopePolicy.getScopes(role)) {
        const scope = this.nonEmptyScope(candidate);
        if (!this.visibilityPolicy.isRoleApplicable(role, context, scope)) continue;
        const visible = this.visibilityPolicy.isRoleVisible(role, context, scope);
        if (!visible) filtered++;
        if (!visible && !includeFiltered) continue;

        const answerKey = createAnswerKey(practice.id, role.id, scope);
        const answer = profile.answers[answerKey];
        roles.push({
          role, answerKey,
          ...(scope ? { scope } : {}),
          ...(scope?.counterpartSex ? { counterpartSex: scope.counterpartSex } : {}),
          ...(answer ? { answer } : {}),
          filtered: !visible,
        });
      }
    }
    return { roles, filtered };
  }

  private nonEmptyScope(scope: AnswerScope): AnswerScope | undefined {
    return scope.counterpartSex || scope.targetSite ? scope : undefined;
  }
}
