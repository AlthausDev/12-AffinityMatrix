import { CatalogueSnapshot } from '../../domain/catalogue/models/catalogue-snapshot';
import { PracticeCategory } from '../../domain/catalogue/models/practice';
import { defaultQuestionVisibilityPolicy, QuestionVisibilityPolicy } from '../../domain/catalogue/policies/question-visibility-policy';
import { defaultQuestionScopePolicy, QuestionScopePolicy } from '../../domain/catalogue/policies/question-scope-policy';
import { Profile } from '../../domain/profile/models/profile';
import { QuestionnaireProjection } from './questionnaire-projection';
import {
  CatalogueRelationship,
  QuestionnaireCategorySummary,
  QuestionnaireCategoryView,
  QuestionnaireNeighbours,
} from './questionnaire-view';

// Preserve existing application API while consumers migrate to the focused view contract.
export type {
  CatalogueRelationship,
  QuestionnaireCategorySummary,
  QuestionnaireCategoryView,
  QuestionnaireNeighbours,
  QuestionnairePracticeView,
  QuestionnaireRoleView,
} from './questionnaire-view';

export class QuestionnaireService {
  private readonly projection: QuestionnaireProjection;

  constructor(
    visibilityPolicy: QuestionVisibilityPolicy = defaultQuestionVisibilityPolicy,
    scopePolicy: QuestionScopePolicy = defaultQuestionScopePolicy,
  ) {
    this.projection = new QuestionnaireProjection(visibilityPolicy, scopePolicy);
  }

  getCategorySummaries(
    snapshot: CatalogueSnapshot,
    profile: Profile,
    includeFiltered = false,
    excludedCategoryIds: readonly string[] = [],
  ): readonly QuestionnaireCategorySummary[] {
    const excluded = new Set(excludedCategoryIds);
    return this.sortedCategories(snapshot)
      .filter(category => !excluded.has(category.id))
      .map(category => {
        const { practices: _practices, ...summary } = this.projection.projectCategory(
          snapshot.catalogue.practices, profile, category, includeFiltered,
        );
        return summary;
      });
  }

  getCategory(
    snapshot: CatalogueSnapshot,
    profile: Profile,
    categoryId: string,
    includeFiltered = false,
  ): QuestionnaireCategoryView | undefined {
    const category = snapshot.catalogue.categories.find(candidate => candidate.id === categoryId);
    return category
      ? this.projection.projectCategory(snapshot.catalogue.practices, profile, category, includeFiltered)
      : undefined;
  }

  getNeighbours(
    snapshot: CatalogueSnapshot,
    categoryId: string,
    excludedCategoryIds: readonly string[] = [],
  ): QuestionnaireNeighbours {
    const excluded = new Set(excludedCategoryIds);
    const categories = this.sortedCategories(snapshot).filter(category => !excluded.has(category.id));
    const index = categories.findIndex(category => category.id === categoryId);
    if (index < 0) return {};
    const previousCategoryId = categories[index - 1]?.id;
    const nextCategoryId = categories[index + 1]?.id;
    return {
      ...(previousCategoryId !== undefined ? { previousCategoryId } : {}),
      ...(nextCategoryId !== undefined ? { nextCategoryId } : {}),
    };
  }

  getCatalogueRelationship(snapshot: CatalogueSnapshot, profile: Profile): CatalogueRelationship {
    if (profile.catalogueVersion < snapshot.version) return 'profile-older';
    if (profile.catalogueVersion > snapshot.version) return 'profile-newer';
    return 'current';
  }

  countUnknownAnswers(snapshot: CatalogueSnapshot, profile: Profile): number {
    return this.projection.countUnknownAnswers(snapshot.catalogue.practices, profile);
  }

  private sortedCategories(snapshot: CatalogueSnapshot): readonly PracticeCategory[] {
    return [...snapshot.catalogue.categories].sort((left, right) => left.order - right.order);
  }
}
