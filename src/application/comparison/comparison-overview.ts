import type { PracticeCatalogue } from '../../domain/catalogue/models/catalogue';
import { BIPOLAR_DIMENSIONS, SEMANTIC_DIMENSIONS, SemanticDimension } from '../../domain/catalogue/models/semantic-vector';
import { ComparisonContextIssues, ComparisonInteraction, ProfileComparisonResult } from '../../domain/comparison/comparison-model';
import { Sex } from '../../domain/profile/models/profile-metadata';
import { ProfileAnswers } from '../../domain/profile/models/profile-answer';
import { resolveSemanticEvidence } from '../profile/analysis/semantic-evidence';
import { projectVectorProfile, VectorProjection } from '../profile/analysis/vector-profile-analysis';
import { analyzeDimension, Coordinate, coordinateWeight } from '../profile/analysis/vector-statistics';
import { buildPracticeAffinities, PracticeAffinitySummary } from './comparison-practice-affinities';
import { buildComparisonDiscovery, ComparisonDiscovery } from './comparison-discovery';
import { buildComparisonInterestDetails, type ComparisonInterestDetails } from './comparison-interest-details';

/** Disclosure thresholds for this presentation contract, not new preference weights. */
export const COMPARISON_OVERVIEW_POLICY = {
  aligned: 75,
  distant: 40,
  categoryPracticeMinimum: 3,
  semanticPracticeMinimum: 2,
  semanticInterestMinimum: 40,
  semanticMaximumGap: 20,
  semanticHighlightLimit: 6,
} as const;

/** Curated everyday gestures only; catalogue affinity alone is not an activity recommendation. */
export const SHARED_ACTIVITY_IDS = [
  'kissing', 'holding-hands', 'verbal-affection', 'cuddling', 'hair-stroking',
  'face-caressing', 'back-rubs', 'spooning', 'eye-contact', 'cosplay', 'silk-satin', 'lace-clothing', 'first-date-roleplay', 'suits', 'gloves', 'uniforms',
  'strangers-roleplay', 'fantasy-character-roleplay', 'praise-kink', 'teasing-verbal', 'feather-sensation', 'feather-tickler',
] as const;
export type SharedActivityId = (typeof SHARED_ACTIVITY_IDS)[number];

export interface SharedSemanticTheme {
  readonly dimension: SemanticDimension;
  readonly direction?: 1 | -1;
  /** Collective interest band, never either individual's score. */
  readonly level: 'clear' | 'strong' | 'very-strong';
}

export interface SharedPracticeGroup {
  readonly categoryId: string;
  readonly practiceIds: readonly string[];
  /** A small sample is a real match but not a representative category assessment. */
  readonly preliminary: boolean;
}

export interface ComparisonCategoryOverview {
  readonly categoryId: string;
  readonly band: 'aligned' | 'mixed' | 'distant';
}

/** Collective results, positive highlights and a separate list of differences.
 * Optional matched-context interest weights are separated from the collective overview.
 * No raw answer keys or private notes. */
export interface ComparisonOverview {
  readonly compatibilityPercentage: number | null;
  readonly answeredInteractionCount: number;
  readonly scoredInteractionCount: number;
  readonly comparablePracticeCount: number;
  readonly scoredPracticeCount: number;
  readonly comparableCategoryCount: number;
  readonly totalCategoryCount: number;
  readonly commonGroundCount: number;
  readonly boundaryCount: number;
  readonly discussionCount: number;
  readonly contextIssues: ComparisonContextIssues;
  readonly sharedPractices: readonly SharedPracticeGroup[];
  readonly practiceAffinity: PracticeAffinitySummary;
  readonly interestDetails: ComparisonInterestDetails;
  readonly discovery: ComparisonDiscovery;
  readonly categoryEvidence: readonly { band: ComparisonCategoryOverview['band']; size: 'small' | 'medium' | 'large' }[];
  readonly categoryMap: readonly { readonly categoryId: string; readonly band: ComparisonCategoryOverview['band']; readonly compatibility: number; readonly intensity: number | null; readonly scoredPracticeCount: number; readonly sharedPracticeCount: number }[];
  readonly alignedCategoryScores: Readonly<Record<string, number>>;
  readonly sharedActivityIdeas: readonly SharedActivityId[];
  readonly sharedThemes: readonly SharedSemanticTheme[];
  readonly categories: readonly ComparisonCategoryOverview[];
  readonly limitedCategoryCount: number;
}

export function projectCounterpartEvidence(projection: VectorProjection, counterpartSex: Sex | undefined): VectorProjection {
  const selected = projectVectorProfile(projection, question =>
    question.scope?.counterpartSex === undefined || question.scope.counterpartSex === counterpartSex);
  // Unlike an individual dashboard projection, a comparison must resolve dependencies
  // solely from original answers in the selected counterpart context. A discarded
  // question must never promote a retained prerequisite to conditional interest.
  const answers: ProfileAnswers = Object.fromEntries(selected.evidence.map(entry =>
    [entry.question.key, entry.answer] as const));
  return { questions: selected.questions, evidence: resolveSemanticEvidence(selected.questions, answers) };
}

function distinctPractices(interactions: readonly ComparisonInteraction[]): number {
  return new Set(interactions.map(entry => entry.practiceId)).size;
}

function average(interactions: readonly ComparisonInteraction[]): number | null {
  return interactions.length === 0 ? null
    : interactions.reduce((sum, entry) => sum + entry.compatibility.score, 0) / interactions.length;
}

/** Do not disclose a practice if any comparable pairing for it is not a strong match. */
function sharedPracticeIds(interactions: readonly ComparisonInteraction[]): readonly string[] {
  const groups = new Map<string, ComparisonInteraction[]>();
  for (const entry of interactions) {
    const group = groups.get(entry.practiceId) ?? [];
    group.push(entry);
    groups.set(entry.practiceId, group);
  }
  return [...groups].filter(([, entries]) => entries.every(entry =>
    entry.compatibility.classification === 'strong-match' && entry.compatibility.commonGround))
    .map(([id]) => id);
}

/** Suggestions are deliberately narrower than disclosed shared interests. */
function sharedActivityIdeas(
  interactions: readonly ComparisonInteraction[],
  shared: readonly SharedPracticeGroup[],
  projections: readonly (VectorProjection | undefined)[],
): readonly SharedActivityId[] {
  const disclosed = new Set(shared.flatMap(group => group.practiceIds));
  const candidates = SHARED_ACTIVITY_IDS.filter(id => {
    if (!disclosed.has(id)) return false;
    const matches = interactions.filter(entry => entry.practiceId === id);
    if (!matches.length || !matches.every(entry => [entry.left.answer, entry.right.answer].every(answer =>
      answer.details?.context !== 'fantasy-only' && !answer.details?.dependsOn?.trim() &&
      !answer.details?.refinements?.length))) return false;
    // Do not suggest a gesture when other applicable answers qualify or reject it.
    return projections.every(projection => !projection?.evidence.some(entry =>
      entry.answer.practiceId === id && (entry.answer.preference === 'boundary' ||
        entry.answer.preference === 'not-interested' || entry.answer.preference === 'depends' ||
        entry.answer.details?.context === 'fantasy-only' || !!entry.answer.details?.dependsOn?.trim() ||
        !!entry.answer.details?.refinements?.length)));
  });
  const categoryOf = (id: SharedActivityId) => interactions.find(entry => entry.practiceId === id)?.categoryId;
  const categoryScore = (id: SharedActivityId) => {
    const categoryId = categoryOf(id);
    return average(interactions.filter(entry => entry.categoryId === categoryId && entry.compatibility.classification !== 'boundary')) ?? 0;
  };
  const ranked = candidates.sort((a, b) => categoryScore(b) - categoryScore(a) ||
    (average(interactions.filter(entry => entry.practiceId === b)) ?? 0) -
    (average(interactions.filter(entry => entry.practiceId === a)) ?? 0));
  const distinct = ranked.filter((id, index) => ranked.findIndex(other => categoryOf(other) === categoryOf(id)) === index);
  return distinct.slice(0, 6);
}

function positivePracticeCount(projection: VectorProjection, coordinate: Coordinate): number {
  return new Set(projection.evidence.filter(entry =>
    entry.weight > 0 && entry.answer.preference !== 'not-interested' && entry.answer.preference !== 'boundary' && coordinateWeight(entry.question, coordinate) > 0)
    .map(entry => entry.answer.practiceId)).size;
}

/** Positive overlap only. Signed axes are compared pole by pole, not by net zero. */
export function sharedSemanticThemes(left: VectorProjection, right: VectorProjection): readonly SharedSemanticTheme[] {
  const coordinates: Coordinate[] = SEMANTIC_DIMENSIONS.flatMap<Coordinate>(dimension =>
    BIPOLAR_DIMENSIONS.has(dimension)
      ? [{ dimension, direction: -1 as const }, { dimension, direction: 1 as const }]
      : [{ dimension }]);
  const candidates = coordinates.flatMap(coordinate => {
    const a = analyzeDimension(left.questions, left.evidence, coordinate);
    const b = analyzeDimension(right.questions, right.evidence, coordinate);
    if (a.score === null || b.score === null ||
        positivePracticeCount(left, coordinate) < COMPARISON_OVERVIEW_POLICY.semanticPracticeMinimum ||
        positivePracticeCount(right, coordinate) < COMPARISON_OVERVIEW_POLICY.semanticPracticeMinimum ||
        a.score < COMPARISON_OVERVIEW_POLICY.semanticInterestMinimum ||
        b.score < COMPARISON_OVERVIEW_POLICY.semanticInterestMinimum ||
        Math.abs(a.score - b.score) > COMPARISON_OVERVIEW_POLICY.semanticMaximumGap) return [];
    const mean = (a.score + b.score) / 2;
    const level: SharedSemanticTheme['level'] = mean >= 80 ? 'very-strong' : mean >= 60 ? 'strong' : 'clear';
    return [{ coordinate, level, strength: Math.min(a.score, b.score) * Math.min(a.coverage ?? 0, b.coverage ?? 0) / 100 }];
  }).sort((a, b) => b.strength - a.strength);
  return candidates.slice(0, COMPARISON_OVERVIEW_POLICY.semanticHighlightLimit)
    .map(({ coordinate, level }) => ({ dimension: coordinate.dimension, level,
      ...(coordinate.direction === undefined ? {} : { direction: coordinate.direction }) }));
}

export function buildComparisonOverview(
  result: ProfileComparisonResult,
  left?: VectorProjection,
  right?: VectorProjection,
  catalogue?: PracticeCatalogue,
): ComparisonOverview {
  const scored = result.interactions.filter(entry => entry.compatibility.classification !== 'boundary');
  const global = average(scored);
  const sharedPractices: SharedPracticeGroup[] = [];
  const categoryCandidates: { readonly overview: ComparisonCategoryOverview; readonly score: number }[] = [];
  const reservedCategories = new Set<string>();
  const reservedPractices = new Set(result.interactions.filter(entry =>
    !entry.compatibility.commonGround || entry.compatibility.classification === 'boundary').map(entry => entry.practiceId));
  const categoryEvidence: ComparisonOverview['categoryEvidence'][number][] = [];
  const alignedCategoryScores: Record<string, number> = {};
  let limitedCategoryCount = 0;
  for (const category of result.categories) {
    if (category.answeredInteractionCount === 0) continue;
    const basis = category.interactions.filter(entry => entry.compatibility.classification !== 'boundary');
    const score = average(basis);
    if (score === null || score <= COMPARISON_OVERVIEW_POLICY.distant) reservedCategories.add(category.categoryId);
    const sufficient = distinctPractices(basis) >= COMPARISON_OVERVIEW_POLICY.categoryPracticeMinimum;
    if (score !== null && score >= COMPARISON_OVERVIEW_POLICY.aligned) {
      const practiceIds = sharedPracticeIds(category.interactions);
      if (practiceIds.length) sharedPractices.push({ categoryId: category.categoryId, practiceIds, preliminary: !sufficient });
    }
    if (!sufficient || score === null) {
      limitedCategoryCount++;
      continue;
    }
    const band = score >= COMPARISON_OVERVIEW_POLICY.aligned ? 'aligned'
      : score <= COMPARISON_OVERVIEW_POLICY.distant ? 'distant' : 'mixed';
    categoryCandidates.push({ overview: { categoryId: category.categoryId, band }, score });
    const count = distinctPractices(basis);
    categoryEvidence.push({band, size: count >= 15 ? 'large' : count >= 6 ? 'medium' : 'small'});
    if (band === 'aligned') alignedCategoryScores[category.categoryId] = Math.round(score);
  }
  // Rank high compatibility first; low compatibility receives a separate final section.
  const categories = categoryCandidates.sort((a, b) => a.overview.band === 'distant' && b.overview.band === 'distant' ? a.score - b.score : b.score - a.score).map(entry => entry.overview);
  const mayHighlight = (projection: VectorProjection): VectorProjection => projectVectorProfile(projection, question =>
    !reservedPractices.has(question.practiceId) && !reservedCategories.has(question.categoryId ?? ''));
  const practiceAffinity = buildPracticeAffinities(result, catalogue);
  const categoryMap = categoryCandidates.map(({overview, score}) => {
    const matches = practiceAffinity.practices.filter(row => row.categoryId === overview.categoryId);
    const category = result.categories.find(row => row.categoryId === overview.categoryId);
    const scored = category?.interactions.filter(entry => entry.compatibility.classification !== 'boundary') ?? [];
    return { ...overview, compatibility: Math.round(score),
      intensity: matches.length ? Math.round(matches.reduce((sum, row) => sum + row.percentage, 0) / matches.length) : null,
      scoredPracticeCount: distinctPractices(scored), sharedPracticeCount: matches.length };
  });
  return {
    compatibilityPercentage: global === null ? null : Math.round(global),
    answeredInteractionCount: result.answeredInteractionCount,
    scoredInteractionCount: scored.length,
    comparablePracticeCount: distinctPractices(result.interactions),
    scoredPracticeCount: distinctPractices(scored),
    comparableCategoryCount: result.categories.filter(category => category.answeredInteractionCount > 0).length,
    totalCategoryCount: result.categories.length,
    commonGroundCount: result.commonGroundCount,
    boundaryCount: result.boundaryCount,
    discussionCount: result.classifications.conditioned + result.classifications.explorable + result.classifications['intensity-mismatch'],
    contextIssues: result.contextIssues,
    sharedPractices: sharedPractices.filter(group => group.categoryId !== 'body-fetishes').sort((a, b) => b.practiceIds.length - a.practiceIds.length), sharedActivityIdeas: sharedActivityIdeas(result.interactions, sharedPractices, [left, right]),
    sharedThemes: left && right ? sharedSemanticThemes(mayHighlight(left), mayHighlight(right)) : [],
    categories, limitedCategoryCount, categoryEvidence, categoryMap, alignedCategoryScores,
    practiceAffinity, interestDetails: buildComparisonInterestDetails(result, catalogue),
    discovery: buildComparisonDiscovery(result, practiceAffinity.practices, catalogue),
  };
}
