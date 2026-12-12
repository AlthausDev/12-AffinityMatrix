import { Practice, PracticeCategory, PracticeRole } from '../../domain/catalogue/models/practice';
import { AnswerKey, AnswerScope, PracticeAnswer } from '../../domain/profile/models/profile-answer';
import { Sex } from '../../domain/profile/models/profile-metadata';

export interface QuestionnaireCategorySummary {
  readonly category: PracticeCategory;
  readonly answered: number;
  readonly total: number;
  readonly filtered: number;
  readonly completionPercentage: number;
}

export interface QuestionnaireRoleView {
  readonly role: PracticeRole;
  readonly answerKey: AnswerKey;
  readonly scope?: AnswerScope;
  readonly counterpartSex?: Sex;
  readonly answer?: PracticeAnswer;
  readonly filtered: boolean;
}

export interface QuestionnairePracticeView {
  readonly practice: Practice;
  readonly roles: readonly QuestionnaireRoleView[];
}

export interface QuestionnaireCategoryView extends QuestionnaireCategorySummary {
  readonly practices: readonly QuestionnairePracticeView[];
}

export interface QuestionnaireNeighbours {
  readonly previousCategoryId?: string;
  readonly nextCategoryId?: string;
}

export type CatalogueRelationship = 'current' | 'profile-older' | 'profile-newer';
