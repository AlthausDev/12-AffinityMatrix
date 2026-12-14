import type { PracticeCatalogue } from '../../domain/catalogue/models/catalogue';
import type { TargetSite } from '../../domain/profile/models/profile-answer';
import type { ComparisonInteraction } from '../../domain/comparison/comparison-model';

export type ComparisonDirection = 'left-to-right' | 'right-to-left' | 'mutual' | 'parallel' | 'complementary';

const ORDER: readonly ComparisonDirection[] = ['left-to-right','right-to-left','mutual','parallel','complementary'];

/** Project the actual matched roles, never the order of a declared compatibility pair.
 * Arrows run from active/observing/interested role to receptive/observed/target role.
 * Same self-only role is parallel interest, not reciprocal action. Unknown complementary
 * roles remain complementary without inventing a direction. */
export function comparisonDirections(entries: readonly ComparisonInteraction[], catalogue?: PracticeCatalogue): readonly ComparisonDirection[] {
  const values = new Set<ComparisonDirection>();
  const practice = catalogue?.practices.find(row => row.id === entries[0]?.practiceId);
  for (const entry of entries) {
    const l = entry.left.roleId, r = entry.right.roleId;
    if (l === r) {
      values.add(['self','use-on-self','self-state','wear','interest'].includes(l) ? 'parallel' : 'mutual');
      continue;
    }
    const left = practice?.roles.find(role => role.id === l)?.perspective;
    const right = practice?.roles.find(role => role.id === r)?.perspective;
    if ((left === 'active' && right === 'receptive') || (l === 'partner-state' && r === 'self-state') || (l === 'partner-wears' && r === 'wear')) {
      values.add('left-to-right');
    } else if ((right === 'active' && left === 'receptive') || (r === 'partner-state' && l === 'self-state') || (r === 'partner-wears' && l === 'wear')) {
      values.add('right-to-left');
    } else {
      values.add('complementary');
    }
  }
  return ORDER.filter(value => values.has(value));
}

/** A matched role direction and target site, not a raw answer or an inferred scope. */
export interface ComparisonMatchContext {
  readonly direction: ComparisonDirection;
  readonly targetSite?: TargetSite;
}

export function comparisonMatchContexts(entries: readonly ComparisonInteraction[], catalogue?: PracticeCatalogue): readonly ComparisonMatchContext[] {
  const contexts = new Map<string, ComparisonMatchContext>();
  for (const entry of entries) {
    const targetSite = entry.left.answer.scope?.targetSite ?? entry.right.answer.scope?.targetSite;
    for (const direction of comparisonDirections([entry], catalogue)) {
      contexts.set(direction + ':' + (targetSite ?? ''), {direction, ...(targetSite ? {targetSite} : {})});
    }
  }
  return [...contexts.values()].sort((a,b) => ORDER.indexOf(a.direction) - ORDER.indexOf(b.direction) ||
    (a.targetSite ?? '').localeCompare(b.targetSite ?? ''));
}
