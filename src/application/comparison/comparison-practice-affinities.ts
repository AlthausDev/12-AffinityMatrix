import type { ComparisonInteraction, ProfileComparisonResult } from '../../domain/comparison/comparison-model';
import type { PracticeCatalogue } from '../../domain/catalogue/models/catalogue';
import { comparisonDirections, type ComparisonDirection } from './comparison-directions';
import { preferenceAffinity } from '../profile/analysis/preference-affinity';

export interface PracticeAffinity {
  readonly practiceId: string;
  readonly categoryId: string;
  /** Mean of the lower original preference weight in each matched interaction. */
  readonly percentage: number;
  readonly conditional: boolean;
  readonly exploratory: boolean;
  readonly directions: readonly ComparisonDirection[];
}

export interface PracticeAffinitySummary {
  readonly practices: readonly PracticeAffinity[];
  readonly physicalInterestCount: number;
}

/** Positive overlap only. Reject any practice with a rejected or bounded pairing.
 * Category-wide disagreement does not erase a concrete match. Physical preferences cannot establish attraction
 * to a particular person without physical profile data. */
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
    if (!entries.every(entry => entry.compatibility.commonGround &&
      entry.compatibility.classification !== 'boundary')) continue;
    if (categoryId === 'body-fetishes') { physicalInterestCount++; continue; }
    const answers = entries.flatMap(entry => [entry.left.answer, entry.right.answer]);
    const percentage = Math.round(100 * entries.reduce((sum, entry) =>
      sum + Math.min(preferenceAffinity(entry.left.answer.preference), preferenceAffinity(entry.right.answer.preference)), 0) / entries.length);
    practices.push({
      practiceId, categoryId, percentage, directions: comparisonDirections(entries, catalogue),
      conditional: answers.some(answer => answer.preference === 'depends' || !!answer.details?.dependsOn?.trim() || !!answer.details?.refinements?.length),
      exploratory: answers.some(answer => answer.preference === 'curious' || answer.details?.context === 'fantasy-only'),
    });
  }
  return { practices: practices.sort((a, b) => b.percentage - a.percentage ||
    Number(a.conditional || a.exploratory) - Number(b.conditional || b.exploratory) ||
    a.practiceId.localeCompare(b.practiceId)), physicalInterestCount };
}
