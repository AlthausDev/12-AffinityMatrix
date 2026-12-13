import { CatalogueSnapshot } from '../../../domain/catalogue/models/catalogue-snapshot';
import { SEMANTIC_DIMENSIONS, SemanticVector, createSemanticVector } from '../../../domain/catalogue/models/semantic-vector';
import { Profile } from '../../../domain/profile/models/profile';
import { AnswerKey, AnswerScope, EXPERIENCE_CONTEXT_VALUES, ExperienceContext, createAnswerKey } from '../../../domain/profile/models/profile-answer';
import { SemanticRoleDefinition, SemanticVectorSource } from '../../catalogue/semantic-vector-source';
import { QuestionnaireService } from '../../questionnaire/questionnaire-service';
import { SemanticEvidence, SemanticQuestion, resolveSemanticEvidence } from './semantic-evidence';
import { Coordinate, DimensionResult, WeightedResult, aggregateSemantic, analyzeDimension, analyzeInteraction, coordinateWeight } from './vector-statistics';

export interface ProjectedSemanticQuestion extends SemanticQuestion {
  readonly practiceId: string;
  readonly categoryId?: string;
  readonly roleId: string;
  readonly scope?: AnswerScope;
}

export interface VectorProjection {
  readonly questions: readonly ProjectedSemanticQuestion[];
  readonly evidence: readonly SemanticEvidence[];
}

export interface PreparedVectorProfile extends VectorProjection {
  /** Missing editorial vectors are not treated as zeros or included in a denominator. */
  readonly unreviewedKeys: readonly AnswerKey[];
}

export interface DimensionMaterialization {
  readonly context: ExperienceContext;
  readonly result: WeightedResult;
}

interface CompiledDefinition {
  readonly definition: SemanticRoleDefinition;
  readonly vector: SemanticVector;
}

export class VectorProfileAnalysis {
  constructor(
    private readonly source: SemanticVectorSource,
    private readonly questionnaire: QuestionnaireService = new QuestionnaireService(),
  ) {}

  prepare(snapshot: CatalogueSnapshot, profile: Profile): PreparedVectorProfile {
    const definitions = this.indexDefinitions(snapshot);
    const questions: ProjectedSemanticQuestion[] = [];
    const unreviewedKeys: AnswerKey[] = [];
    for (const category of snapshot.catalogue.categories) {
      const view = this.questionnaire.getCategory(snapshot, profile, category.id, true);
      for (const practice of view?.practices ?? []) {
        for (const item of practice.roles) {
          // Explicitly answered soft-filtered variants remain evidence; hidden unanswered variants do not.
          if (item.filtered && !item.answer) continue;
          const compiled = definitions.get(createAnswerKey(practice.practice.id, item.role.id))
            ?? definitions.get(practice.practice.id);
          if (!compiled) {
            unreviewedKeys.push(item.answerKey);
            continue;
          }
          const { definition, vector } = compiled;
          questions.push({
            key: item.answerKey, practiceId: practice.practice.id, categoryId: category.id, roleId: item.role.id,
            ...(item.scope ? { scope: item.scope } : {}),
            vector, tags: definition.tags,
            ...(definition.contrasts ? { contrasts: definition.contrasts } : {}),
            ...(definition.risk !== undefined ? { risk: definition.risk } : {}),
            ...(definition.extremity !== undefined ? { extremity: definition.extremity } : {}),
            ...(definition.requires ? { requires: definition.requires.map(requirement =>
              createAnswerKey(requirement.practiceId, requirement.roleId,
                requirement.scope === 'same' ? item.scope : undefined)) } : {}),
          });
        }
      }
    }
    // A role-level requirement can cover fewer target sites than its specialization.
    // Only keep the exact applicable, reviewed question keys in this projection.
    const keys = new Set(questions.map(question => question.key));
    const applicableQuestions = questions.map(question => question.requires?.length
      ? { ...question, requires: question.requires.filter(key => key !== question.key && keys.has(key)) }
      : question);
    return { questions: applicableQuestions, unreviewedKeys,
      evidence: resolveSemanticEvidence(applicableQuestions, profile.answers) };
  }

  private indexDefinitions(snapshot: CatalogueSnapshot): ReadonlyMap<string, CompiledDefinition> {
    const index = new Map<string, CompiledDefinition>();
    const practices = new Map(snapshot.catalogue.practices.map(practice => [practice.id, practice]));
    for (const definition of this.source.getDefinitions()) {
      const practice = practices.get(definition.practiceId);
      if (!practice || (definition.roleId !== undefined && !practice.roles.some(role => role.id === definition.roleId))) {
        throw new Error('Orphan semantic definition: ' + definition.practiceId);
      }
      const key = definition.roleId === undefined ? definition.practiceId : createAnswerKey(definition.practiceId, definition.roleId);
      if (index.has(key)) throw new Error('Duplicate semantic definition: ' + key);
      const vector = createSemanticVector(definition.weights);
      for (const requirement of definition.requires ?? []) {
        if (!practices.get(requirement.practiceId)?.roles.some(role => role.id === requirement.roleId)) {
          throw new Error('Orphan semantic requirement: ' + requirement.practiceId);
        }
      }
      index.set(key, { definition, vector });
    }
    return index;
  }
}

/** Filter the already resolved evidence: a projection never changes effective responses. */
export function projectVectorProfile(
  profile: VectorProjection,
  predicate: (question: ProjectedSemanticQuestion) => boolean,
): VectorProjection {
  const questions = profile.questions.filter(predicate);
  const keys = new Set(questions.map(question => question.key));
  return { questions, evidence: profile.evidence.filter(entry => keys.has(entry.question.key)) };
}

export function summarizeVectorProfile(projection: VectorProjection): readonly DimensionResult[] {
  return SEMANTIC_DIMENSIONS.map(dimension => analyzeDimension(projection.questions, projection.evidence, { dimension }));
}

/** Experience contexts are independent projections, not extra multipliers. */
export function dimensionMaterialization(
  projection: VectorProjection,
  coordinate: Coordinate,
): readonly DimensionMaterialization[] {
  return EXPERIENCE_CONTEXT_VALUES.map(context => ({
    context,
    result: aggregateSemantic(projection.evidence.filter(entry => entry.answer.details?.context === context),
      entry => coordinateWeight(entry.question, coordinate)),
  }));
}

/** Signed percentage-point contrast between explicitly comparable projections. */
export function contrastScores(left: WeightedResult, right: WeightedResult): number | null {
  return left.score === null || right.score === null ? null : right.score - left.score;
}

/** A shared tag identifies a subject without supplying any additional score. */
export function projectVectorTag(projection: VectorProjection, tag: string): VectorProjection {
  return projectVectorProfile(projection, question => question.tags.includes(tag));
}

export interface ContextualInteraction {
  readonly combined: WeightedResult;
  readonly leftOnly: WeightedResult;
  readonly rightOnly: WeightedResult;
  readonly combinedVsLeft: number | null;
  readonly combinedVsRight: number | null;
}

/** Comparisons use matched rows in the selected projection, not unrelated global means. */
export function compareVectorInteraction(
  projection: VectorProjection,
  left: Coordinate,
  right: Coordinate,
): ContextualInteraction {
  const combined = analyzeInteraction(projection.evidence, left, right);
  const leftOnly = aggregateSemantic(projection.evidence, entry =>
    coordinateWeight(entry.question, right) === 0 ? coordinateWeight(entry.question, left) : 0);
  const rightOnly = aggregateSemantic(projection.evidence, entry =>
    coordinateWeight(entry.question, left) === 0 ? coordinateWeight(entry.question, right) : 0);
  return {
    combined, leftOnly, rightOnly,
    combinedVsLeft: contrastScores(leftOnly, combined),
    combinedVsRight: contrastScores(rightOnly, combined),
  };
}
