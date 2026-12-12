import { Sex } from './profile-metadata';
import { Preference } from './preference';

export const EXPERIENCE_CONTEXT_VALUES = [
  'fantasy-only',
  'want-to-try',
  'current',
] as const;
export type ExperienceContext = (typeof EXPERIENCE_CONTEXT_VALUES)[number];

export const DESIRED_FREQUENCY_VALUES = [
  'rarely',
  'occasionally',
  'regularly',
  'frequently',
] as const;
export type DesiredFrequency = (typeof DESIRED_FREQUENCY_VALUES)[number];

export const INITIATIVE_PREFERENCE_VALUES = [
  'prefer-partner',
  'either',
  'prefer-initiate',
] as const;
export type InitiativePreference = (typeof INITIATIVE_PREFERENCE_VALUES)[number];

export const TARGET_SITE_VALUES = [
  'mouth',
  'vaginal',
  'anal',
  'external-genitals',
  'penis',
  'nipples',
  'body',
] as const;
export type TargetSite = (typeof TARGET_SITE_VALUES)[number];

export const DEPENDS_ON_MAX_LENGTH = 500;
export const MAX_ANSWER_REFINEMENTS = 32;

export interface AnswerDetails {
  readonly context?: ExperienceContext;
  readonly desiredFrequency?: DesiredFrequency;
  readonly initiative?: InitiativePreference;
  readonly dependsOn?: string;
  /** Stable ids for optional catalogue-specific nuances such as preferred hair length. */
  readonly refinements?: readonly string[];
}

/** Relational and semantic dimensions that qualify an answer without changing its role. */
export interface AnswerScope {
  readonly counterpartSex?: Sex;
  readonly targetSite?: TargetSite;
}

export interface PracticeAnswer {
  readonly practiceId: string;
  readonly roleId: string;
  readonly scope?: AnswerScope;
  readonly preference: Preference;
  readonly details?: AnswerDetails;
}

export type UnscopedAnswerKey = `${string}::${string}`;
export type CounterpartSexAnswerKey = `${string}::${string}::counterpart-sex=${Sex}`;
export type TargetSiteAnswerKey = `${string}::${string}::target-site=${TargetSite}`;
export type CounterpartTargetSiteAnswerKey = `${string}::${string}::counterpart-sex=${Sex}::target-site=${TargetSite}`;
export type AnswerKey =
  | UnscopedAnswerKey
  | CounterpartSexAnswerKey
  | TargetSiteAnswerKey
  | CounterpartTargetSiteAnswerKey;

/** Sparse collection of answers, indexed by their canonical identity. */
export type ProfileAnswers = Readonly<Record<AnswerKey, PracticeAnswer>>;

/** Canonical answer identity. Scope fields are serialized in a stable order here only. */
export function createAnswerKey(
  practiceId: string,
  roleId: string,
  scope?: AnswerScope,
): AnswerKey {
  const base: UnscopedAnswerKey = `${practiceId}::${roleId}`;
  if (scope?.counterpartSex && scope.targetSite) {
    return `${base}::counterpart-sex=${scope.counterpartSex}::target-site=${scope.targetSite}`;
  }
  if (scope?.counterpartSex) return `${base}::counterpart-sex=${scope.counterpartSex}`;
  if (scope?.targetSite) return `${base}::target-site=${scope.targetSite}`;
  return base;
}

export function clonePracticeAnswer(answer: PracticeAnswer): PracticeAnswer {
  return {
    ...answer,
    ...(answer.scope ? { scope: { ...answer.scope } } : {}),
    ...(answer.details
      ? {
          details: {
            ...answer.details,
            ...(answer.details.refinements ? { refinements: [...answer.details.refinements] } : {}),
          },
        }
      : {}),
  };
}

export function cloneAnswers(
  answers: ProfileAnswers,
): ProfileAnswers {
  return Object.fromEntries<PracticeAnswer>(
    Object.entries(answers).map(([key, answer]): [string, PracticeAnswer] => [key, clonePracticeAnswer(answer)]),
  );
}
