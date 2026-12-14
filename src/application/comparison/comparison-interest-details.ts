import type { PracticeCatalogue } from '../../domain/catalogue/models/catalogue';
import type { ComparisonInteraction, ProfileComparisonResult } from '../../domain/comparison/comparison-model';
import { preferenceAffinity } from '../profile/analysis/preference-affinity';
import { comparisonMatchContexts, type ComparisonMatchContext } from './comparison-directions';

export interface ComparisonInterestDetail {
  readonly context: ComparisonMatchContext;
  readonly kind: 'positive' | 'different-interest';
  readonly leftIntensity: number;
  readonly rightIntensity: number;
  readonly sharedIntensity: number;
  readonly compatibility: number;
  readonly interactionCount: number;
}
export type ComparisonInterestDetails = Readonly<Partial<Record<string, readonly ComparisonInterestDetail[]>>>;

/** Optional detail derived solely from matched, scored interactions. Boundaries are not
 * numerical preferences. Equal disinterest and physical-attraction inference are omitted. */
export function buildComparisonInterestDetails(result: ProfileComparisonResult, catalogue?: PracticeCatalogue): ComparisonInterestDetails {
  const groups = new Map<string, Map<string, {context: ComparisonMatchContext; kind: ComparisonInterestDetail['kind']; entries: ComparisonInteraction[]}>>();
  for (const entry of result.interactions) {
    if (entry.categoryId === 'body-fetishes' || entry.compatibility.classification === 'boundary' ||
      (entry.left.answer.preference === 'not-interested' && entry.right.answer.preference === 'not-interested')) continue;
    const context = comparisonMatchContexts([entry], catalogue).at(0);
    if (!context) continue;
    const kind = entry.compatibility.commonGround ? 'positive' : 'different-interest';
    const practice = groups.get(entry.practiceId) ?? new Map<string, {context: ComparisonMatchContext; kind: ComparisonInterestDetail['kind']; entries: ComparisonInteraction[]}>();
    const key = kind + ':' + context.direction + ':' + (context.targetSite ?? '');
    const group = practice.get(key) ?? {context,kind,entries:[]};
    group.entries.push(entry);
    practice.set(key,group);
    groups.set(entry.practiceId,practice);
  }
  return Object.fromEntries([...groups].map(([practiceId,groups]) => [practiceId,
    [...groups.entries()].sort(([a],[b]) => a.localeCompare(b)).map(([,group]) => {
      const mean = (value: (entry: ComparisonInteraction) => number) => Math.round(group.entries.reduce((sum,entry) => sum + value(entry),0) / group.entries.length);
      const left = (entry: ComparisonInteraction) => 100 * preferenceAffinity(entry.left.answer.preference);
      const right = (entry: ComparisonInteraction) => 100 * preferenceAffinity(entry.right.answer.preference);
      return {context:group.context,kind:group.kind,leftIntensity:mean(left),rightIntensity:mean(right),
        sharedIntensity:mean(entry => Math.min(left(entry),right(entry))),
        compatibility:mean(entry => entry.compatibility.score),interactionCount:group.entries.length};
    })]));
}
