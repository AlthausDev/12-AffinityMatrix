import type { ComparisonInteraction, ProfileComparisonResult } from '../../domain/comparison/comparison-model';
import type { PracticeCatalogue } from '../../domain/catalogue/models/catalogue';
import { comparisonDirections, comparisonMatchContexts, type ComparisonDirection, type ComparisonMatchContext } from './comparison-directions';
import { preferenceAffinity } from '../profile/analysis/preference-affinity';
import { positiveInteractions, sharedInteractionIntensity, type PracticeAffinity } from './comparison-practice-affinities';

export interface DiscoveryPractice {
  readonly practiceId: string;
  readonly categoryId: string;
  readonly percentage: number;
  readonly bothCurious: boolean;
  readonly curiousSide: 'left' | 'right' | 'both';
  readonly directions: readonly ComparisonDirection[];
  readonly partial?: true;
  readonly matchContexts?: readonly ComparisonMatchContext[];
}
export interface ComparisonDifference {
  readonly practiceId: string;
  readonly categoryId: string;
  readonly kind: 'boundary' | 'different-interest' | 'both-uninterested';
  readonly interactionCount: number;
  /** Explicit limits in matched interactions only; not inferred from disinterest. */
  readonly boundarySide?: 'left' | 'right' | 'both';
  /** Relative declared interest in non-boundary, non-shared interactions only. */
  readonly greaterInterest?: 'left' | 'right' | 'equal' | 'mixed';
  readonly partial?: true;
  readonly matchContexts?: readonly ComparisonMatchContext[];
}
export interface ComparisonDiscovery {
  readonly opportunities: readonly DiscoveryPractice[];
  readonly opportunityCount: number;
  readonly differences: readonly ComparisonDifference[];
  readonly intensityBands: readonly { readonly band: 'high' | 'medium' | 'low'; readonly count: number }[];
  readonly categoryScores: Readonly<Record<string, number>>;
}

/** Positive curiosity and differences are separate from the established compatibility calculation.
 * Only matched counterpart-context interactions are used. No free-text notes or individual answer keys. */
export function buildComparisonDiscovery(result: ProfileComparisonResult, affinities: readonly PracticeAffinity[], catalogue?: PracticeCatalogue): ComparisonDiscovery {
  const groups = new Map<string, ComparisonInteraction[]>();
  for (const entry of result.interactions) {
    const group = groups.get(entry.practiceId) ?? [];
    group.push(entry);
    groups.set(entry.practiceId, group);
  }
  const scores: Readonly<Record<string, number>> = Object.fromEntries(result.categories.flatMap(category =>
    category.affinityPercentage === null ? [] : [[category.categoryId, category.affinityPercentage] as const]));
  const candidates: DiscoveryPractice[] = [];
  const differences: ComparisonDifference[] = [];
  const byId = new Map(affinities.map(row => [row.practiceId, row]));
  for (const [practiceId, entries] of groups) {
    const categoryId = entries[0]!.categoryId;
    const positive = positiveInteractions(entries);
    const excluded = entries.filter(entry => !entry.compatibility.commonGround || entry.compatibility.classification === 'boundary');
    // Keep distinct types of disagreement, including a boundary alongside a separate valid match.
    const groupsByKind = [
      {kind:'boundary', rows:excluded.filter(entry => entry.compatibility.classification === 'boundary')},
      {kind:'both-uninterested', rows:excluded.filter(entry => entry.compatibility.classification !== 'boundary' &&
        entry.left.answer.preference === 'not-interested' && entry.right.answer.preference === 'not-interested')},
      {kind:'different-interest', rows:excluded.filter(entry => entry.compatibility.classification !== 'boundary' &&
        !(entry.left.answer.preference === 'not-interested' && entry.right.answer.preference === 'not-interested'))},
    ] as const;
    for (const {kind, rows} of groupsByKind) {
      if (!rows.length) continue;
      const leftBoundary = rows.some(entry => entry.left.answer.preference === 'boundary');
      const rightBoundary = rows.some(entry => entry.right.answer.preference === 'boundary');
      const boundarySide = leftBoundary && rightBoundary ? 'both' : leftBoundary ? 'left' : rightBoundary ? 'right' : undefined;
      const deltas = rows.map(entry => preferenceAffinity(entry.left.answer.preference) - preferenceAffinity(entry.right.answer.preference));
      const leftHigher = deltas.some(delta => delta > 0), rightHigher = deltas.some(delta => delta < 0);
      const greaterInterest = leftHigher && rightHigher ? 'mixed' : leftHigher ? 'left' : rightHigher ? 'right' : 'equal';
      const matchContexts = comparisonMatchContexts(rows, catalogue);
      differences.push({practiceId, categoryId, kind, interactionCount: rows.length,
        ...(boundarySide ? {boundarySide} : {}), ...(kind !== 'boundary' ? {greaterInterest} : {}),
        ...(positive.length ? {partial:true as const} : {}),
        ...(rows.length !== entries.length || matchContexts.some(context => context.targetSite || context.direction !== 'mutual') ? {matchContexts} : {})});
    }
    const affinity = byId.get(practiceId);
    if (!affinity || (scores[categoryId] ?? 0) <= 40) continue;
    const curious = (answer: ComparisonInteraction['left']['answer']) =>
      answer.preference === 'curious' || answer.details?.context === 'want-to-try';
    const eligible = (answer: ComparisonInteraction['left']['answer']) =>
      answer.preference !== 'depends' && answer.details?.context !== 'fantasy-only' &&
      !answer.details?.dependsOn?.trim() && !answer.details?.refinements?.length;
    const exploratory = positive.filter(entry => eligible(entry.left.answer) && eligible(entry.right.answer) &&
      (curious(entry.left.answer) || curious(entry.right.answer)));
    if (!exploratory.length) continue;
    const leftCurious = exploratory.some(entry => curious(entry.left.answer));
    const rightCurious = exploratory.some(entry => curious(entry.right.answer));
    const bothCurious = exploratory.some(entry => curious(entry.left.answer) && curious(entry.right.answer));
    const matchContexts = comparisonMatchContexts(exploratory, catalogue);
    candidates.push({practiceId,categoryId,percentage:sharedInteractionIntensity(exploratory),bothCurious,
      curiousSide: leftCurious && rightCurious ? 'both' : leftCurious ? 'left' : 'right',
      directions: comparisonDirections(exploratory, catalogue),
      ...(affinity.partial ? {partial:true as const} : {}),
      ...(affinity.partial || exploratory.length !== positive.length || matchContexts.some(context => context.targetSite) ? {matchContexts} : {})});
  }
  candidates.sort((a,b) => Number(b.bothCurious)-Number(a.bothCurious) ||
    (scores[b.categoryId] ?? 0)-(scores[a.categoryId] ?? 0) || b.percentage-a.percentage ||
    a.practiceId.localeCompare(b.practiceId));
  const diverse = candidates.filter((row,index) => candidates.findIndex(other => other.categoryId === row.categoryId) === index);
  const opportunities = [...diverse, ...candidates.filter(row => !diverse.includes(row))];
  const priority = { boundary:0, 'different-interest':1, 'both-uninterested':2 } as const;
  differences.sort((a,b) => priority[a.kind]-priority[b.kind] || a.categoryId.localeCompare(b.categoryId) || a.practiceId.localeCompare(b.practiceId));
  return { opportunities, opportunityCount:candidates.length, differences, categoryScores:scores,
    intensityBands:[
      {band:'high',count:affinities.filter(row=>row.percentage>=78).length},
      {band:'medium',count:affinities.filter(row=>row.percentage>=50 && row.percentage<78).length},
      {band:'low',count:affinities.filter(row=>row.percentage<50).length},
    ] };
}
