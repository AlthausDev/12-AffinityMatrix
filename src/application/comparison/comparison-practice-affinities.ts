import type { ComparisonInteraction, ProfileComparisonResult } from '../../domain/comparison/comparison-model';
import type { PracticeCatalogue } from '../../domain/catalogue/models/catalogue';
import { comparisonDirections, comparisonMatchContexts, type ComparisonDirection, type ComparisonMatchContext } from './comparison-directions';
import { preferenceAffinity } from '../profile/analysis/preference-affinity';

export interface PracticeAffinity {
  readonly practiceId: string;
  readonly categoryId: string;
  /** Mean of the lower original preference weight in each positive matched interaction. */
  readonly percentage: number;
  readonly conditional: boolean;
  readonly exploratory: boolean;
  readonly directions: readonly ComparisonDirection[];
  /** A different matched role or context has no common ground. */
  readonly partial?: true;
  /** Present when scoped or partial, so the positive directions are not generalized. */
  readonly matchContexts?: readonly ComparisonMatchContext[];
}

export interface PracticeAffinitySummary {
  readonly practices: readonly PracticeAffinity[];
  readonly physicalInterestCount: number;
}

/** Positive overlap only. A negative role or scope does not erase other positive interactions.
 * Physical preferences cannot establish attraction to a particular person without physical profile data. */
export function positiveInteractions(entries: readonly ComparisonInteraction[]): readonly ComparisonInteraction[] {
  return entries.filter(entry => entry.compatibility.commonGround && entry.compatibility.classification !== 'boundary');
}

export function sharedInteractionIntensity(entries: readonly ComparisonInteraction[]): number {
  return entries.length ? Math.round(100 * entries.reduce((sum, entry) =>
    sum + Math.min(preferenceAffinity(entry.left.answer.preference), preferenceAffinity(entry.right.answer.preference)), 0) / entries.length) : 0;
}

export function buildPracticeAffinities(result: ProfileComparisonResult, catalogue?: PracticeCatalogue): PracticeAffinitySummary {
  const groups = new Map<string, ComparisonInteraction[]>();
  for (const entry of result.interactions) {
    const group = groups.get(entry.practiceId) ?? [];
    group.push(entry);
    groups.set(entry.practiceId, group);
  }
  const practices: PracticeAffinity[] = [];
  let physicalInterestCount = 0;
  for (const [practiceId, entries] of groups) {
    const categoryId = entries[0]!.categoryId;
    const positive = positiveInteractions(entries);
    if (!positive.length) continue;
    if (categoryId === 'body-fetishes') { physicalInterestCount++; continue; }
    const answers = positive.flatMap(entry => [entry.left.answer, entry.right.answer]);
    const partial = positive.length !== entries.length;
    const matchContexts = comparisonMatchContexts(positive, catalogue);
    practices.push({
      practiceId, categoryId, percentage: sharedInteractionIntensity(positive), directions: comparisonDirections(positive, catalogue),
      ...(partial ? {partial: true as const} : {}),
      ...(partial || matchContexts.some(context => context.targetSite) ? {matchContexts} : {}),
      conditional: answers.some(answer => answer.preference === 'depends' || !!answer.details?.dependsOn?.trim() || !!answer.details?.refinements?.length),
      exploratory: answers.some(answer => answer.preference === 'curious' || answer.details?.context === 'fantasy-only'),
    });
  }
  return { practices: practices.sort((a, b) => b.percentage - a.percentage ||
    Number(a.conditional || a.exploratory) - Number(b.conditional || b.exploratory) ||
    a.practiceId.localeCompare(b.practiceId)), physicalInterestCount };
}
