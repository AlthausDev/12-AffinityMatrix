import { SemanticDimension, SemanticVector, validateSemanticVector } from '../../../domain/catalogue/models/semantic-vector';
import { AnswerKey, PracticeAnswer, ProfileAnswers, createAnswerKey } from '../../../domain/profile/models/profile-answer';
import { Preference } from '../../../domain/profile/models/preference';
import { preferenceAffinity } from './preference-affinity';

/** The catalogue adapter expands practice/role definitions into applicable canonical question keys. */
export interface SemanticQuestion {
  readonly key: AnswerKey;
  readonly vector: SemanticVector;
  readonly tags: readonly string[];
  /** Exact, scoped prerequisites, never inferred from shared tags alone. */
  readonly requires?: readonly AnswerKey[];
  /** Explicit evidence that this question can be enjoyed without the given characteristic. */
  readonly contrasts?: readonly SemanticDimension[];
  readonly risk?: number;
  readonly extremity?: number;
}

export interface SemanticEvidence {
  readonly question: SemanticQuestion;
  readonly answer: PracticeAnswer;
  readonly effectivePreference: Preference;
  readonly weight: number;
  readonly inferredFrom: readonly AnswerKey[];
}

/** Resolve once from original answers; do not mutate saved answers or cascade inferred preferences. */
export function resolveSemanticEvidence(
  questions: readonly SemanticQuestion[],
  answers: ProfileAnswers,
): readonly SemanticEvidence[] {
  const known = new Set<AnswerKey>();
  for (const question of questions) {
    if (known.has(question.key)) throw new Error('Duplicate semantic question: ' + question.key);
    known.add(question.key);
    validateSemanticVector(question.vector);
    for (const value of [question.risk, question.extremity]) {
      if (value !== undefined && (!Number.isFinite(value) || value < 0 || value > 1)) {
        throw new Error('Invalid special catalogue weight');
      }
    }
  }
  const support = new Map<AnswerKey, AnswerKey[]>();
  for (const question of questions) {
    const preference = answers[question.key]?.preference;
    if (preference !== 'favorite' && preference !== 'like') continue;
    for (const prerequisite of new Set(question.requires ?? [])) {
      if (prerequisite === question.key || !known.has(prerequisite)) continue;
      const previous = support.get(prerequisite) ?? [];
      support.set(prerequisite, [...previous, question.key]);
    }
  }
  return questions.flatMap((question): SemanticEvidence[] => {
    const answer = answers[question.key];
    if (!answer) return [];
    if (createAnswerKey(answer.practiceId, answer.roleId, answer.scope) !== question.key) {
      throw new Error('Answer key does not match answer identity');
    }
    const inferredFrom = answer.preference === 'not-interested' ? support.get(question.key) ?? [] : [];
    const effectivePreference = inferredFrom.length > 0 ? 'depends' : answer.preference;
    return [{ question, answer, effectivePreference, weight: preferenceAffinity(effectivePreference), inferredFrom }];
  });
}
