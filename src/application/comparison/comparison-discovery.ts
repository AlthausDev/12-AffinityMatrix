import type { ComparisonInteraction, ProfileComparisonResult } from '../../domain/comparison/comparison-model';
import type { PracticeAffinity } from './comparison-practice-affinities';

export interface DiscoveryPractice {
  readonly practiceId: string;
  readonly categoryId: string;
  readonly percentage: number;
  readonly bothCurious: boolean;
}
export interface ComparisonDifference {
  readonly practiceId: string;
  readonly categoryId: string;
  readonly kind: 'boundary' | 'different-interest' | 'both-uninterested';
  readonly interactionCount: number;
  /** Explicit limits in matched interactions only; not inferred from disinterest. */
  readonly boundarySide?: 'left' | 'right' | 'both';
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
export function buildComparisonDiscovery(result: ProfileComparisonResult, affinities: readonly PracticeAffinity[]): ComparisonDiscovery {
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
    const excluded = entries.filter(entry => !entry.compatibility.commonGround);
    if (excluded.length) {
      const kind = excluded.some(entry => entry.compatibility.classification === 'boundary') ? 'boundary'
        : excluded.every(entry => entry.left.answer.preference === 'not-interested' && entry.right.answer.preference === 'not-interested') && excluded.length === entries.length
          ? 'both-uninterested' : 'different-interest';
      const leftBoundary = excluded.some(entry => entry.left.answer.preference === 'boundary');
      const rightBoundary = excluded.some(entry => entry.right.answer.preference === 'boundary');
      const boundarySide = leftBoundary && rightBoundary ? 'both' : leftBoundary ? 'left' : rightBoundary ? 'right' : undefined;
      differences.push({practiceId, categoryId, kind, interactionCount: excluded.length,
        ...(boundarySide ? {boundarySide} : {})});
    }
    const affinity = byId.get(practiceId);
    if (!affinity || affinity.conditional || (scores[categoryId] ?? 0) <= 40) continue;
    const answers = entries.flatMap(entry => [entry.left.answer, entry.right.answer]);
    if (answers.some(answer => answer.details?.context === 'fantasy-only')) continue;
    const curious = (entry: ComparisonInteraction) => [entry.left.answer, entry.right.answer].some(answer =>
      answer.preference === 'curious' || answer.details?.context === 'want-to-try');
    if (!entries.some(curious)) continue;
    const bothCurious = entries.some(entry => [entry.left.answer, entry.right.answer].every(answer =>
      answer.preference === 'curious' || answer.details?.context === 'want-to-try'));
    candidates.push({practiceId,categoryId,percentage:affinity.percentage,bothCurious});
  }
  candidates.sort((a,b) => Number(b.bothCurious)-Number(a.bothCurious) ||
    (scores[b.categoryId] ?? 0)-(scores[a.categoryId] ?? 0) || b.percentage-a.percentage ||
    a.practiceId.localeCompare(b.practiceId));
  const diverse = candidates.filter((row,index) => candidates.findIndex(other => other.categoryId === row.categoryId) === index);
  const opportunities = [...diverse, ...candidates.filter(row => !diverse.includes(row))].slice(0,6);
  const priority = { boundary:0, 'different-interest':1, 'both-uninterested':2 } as const;
  differences.sort((a,b) => priority[a.kind]-priority[b.kind] || a.categoryId.localeCompare(b.categoryId) || a.practiceId.localeCompare(b.practiceId));
  return { opportunities, opportunityCount:candidates.length, differences, categoryScores:scores,
    intensityBands:[
      {band:'high',count:affinities.filter(row=>row.percentage>=78).length},
      {band:'medium',count:affinities.filter(row=>row.percentage>=50 && row.percentage<78).length},
      {band:'low',count:affinities.filter(row=>row.percentage<50).length},
    ] };
}
