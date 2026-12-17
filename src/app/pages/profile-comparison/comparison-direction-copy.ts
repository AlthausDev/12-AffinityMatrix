import type { ComparisonDifference, DiscoveryPractice } from '../../../application/comparison/comparison-discovery';
import type { ComparisonDirection, ComparisonMatchContext } from '../../../application/comparison/comparison-directions';
import type { TranslationKey, TranslationService } from '../../i18n/translation.service';

export function comparisonAlias(i18n: TranslationService, left: string, right: string, side: 'left' | 'right'): string {
  const name = side === 'left' ? left : right;
  const role = i18n.t(side === 'left' ? 'common.firstProfile' : 'common.secondProfile');
  return !name ? role : left === right ? name + ' (' + role + ')' : name;
}

export function directionCopy(i18n: TranslationService, directions: readonly ComparisonDirection[], left: string, right: string): string {
  const a = comparisonAlias(i18n,left,right,'left'), b = comparisonAlias(i18n,left,right,'right');
  const forward = directions.includes('left-to-right'), backward = directions.includes('right-to-left');
  const labels: string[] = [];
  if (forward && backward) labels.push(a + ' ↔ ' + b);
  else if (forward) labels.push(a + ' → ' + b);
  else if (backward) labels.push(b + ' → ' + a);
  if (directions.includes('mutual')) labels.push(i18n.t('comparison.direction.mutual'));
  if (directions.includes('parallel')) labels.push(i18n.t('comparison.direction.parallel'));
  if (directions.includes('complementary')) labels.push(i18n.t('comparison.direction.complementary'));
  return labels.join(' · ');
}

/** Keep each site's direction attached to its own context, rather than combining unrelated sites. */
export function contextCopy(i18n: TranslationService, contexts: readonly ComparisonMatchContext[], left: string, right: string): string {
  const groups = new Map<NonNullable<ComparisonMatchContext['targetSite']> | '', ComparisonDirection[]>();
  for (const context of contexts) {
    const key = context.targetSite ?? '';
    groups.set(key, [...(groups.get(key) ?? []), context.direction]);
  }
  return [...groups].map(([site,directions]) => {
    const direction = directionCopy(i18n,directions,left,right);
    if (!site) return direction;
    const key: TranslationKey = `questionnaireRole.targetSite.${site === 'external-genitals' ? 'externalGenitals' : site}`;
    return direction + ' (' + i18n.t(key) + ')';
  }).join(' · ');
}


export type DisplayDirection = ComparisonDirection | 'bidirectional';
export interface DirectionGroup {
  readonly direction: DisplayDirection;
  readonly sites: readonly NonNullable<ComparisonMatchContext['targetSite']>[];
}

/** Combine reciprocal matches only at the same site, then compact identical directions
 * across sites. Unscoped evidence remains a separate group. */
export function groupDirections(contexts: readonly ComparisonMatchContext[], directions: readonly ComparisonDirection[] = []): readonly DirectionGroup[] {
  const bySite = new Map<ComparisonMatchContext['targetSite'], Set<ComparisonDirection>>();
  const entries = contexts.length ? contexts : directions.map(direction => ({direction}));
  for (const context of entries) {
    const site = 'targetSite' in context ? context.targetSite : undefined;
    const set = bySite.get(site) ?? new Set<ComparisonDirection>();
    set.add(context.direction);
    bySite.set(site,set);
  }
  const groups = new Map<string, {direction:DisplayDirection;sites:NonNullable<ComparisonMatchContext['targetSite']>[]}>();
  for (const [site,set] of bySite) {
    const reciprocal = set.has('left-to-right') && set.has('right-to-left');
    const display: DisplayDirection[] = reciprocal
      ? ['bidirectional',...[...set].filter(direction => direction !== 'left-to-right' && direction !== 'right-to-left')]
      : [...set];
    for (const direction of display) {
      const key = direction + ':' + (site ? 'scoped' : 'unscoped');
      const group = groups.get(key) ?? {direction,sites:[]};
      if (site) group.sites.push(site);
      groups.set(key,group);
    }
  }
  const order: readonly DisplayDirection[] = ['bidirectional','left-to-right','right-to-left','mutual','parallel','complementary'];
  return [...groups.values()].sort((a,b) => order.indexOf(a.direction)-order.indexOf(b.direction) || a.sites.length-b.sites.length);
}

export function siteLabel(i18n: TranslationService, site: NonNullable<ComparisonMatchContext['targetSite']>): string {
  const key: TranslationKey = `questionnaireRole.targetSite.${site === 'external-genitals' ? 'externalGenitals' : site}`;
  return i18n.t(key);
}

export function differenceCopy(i18n: TranslationService, row: ComparisonDifference, left: string, right: string): string {
  if (row.kind !== 'boundary') {
    if (row.kind === 'both-uninterested') return i18n.t('comparison.differences.both');
    if (row.greaterInterest === 'left' || row.greaterInterest === 'right') return i18n.t('comparison.differences.greater',{profile: comparisonAlias(i18n,left,right,row.greaterInterest)});
    return i18n.t(row.greaterInterest === 'mixed' ? 'comparison.differences.mixed' : 'comparison.differences.equal');
  }
  if (row.boundarySide === 'both') return i18n.t('comparison.differences.boundaryBoth');
  if (!row.boundarySide) return i18n.t('comparison.differences.boundary');
  return i18n.t('comparison.differences.boundaryProfile',{profile:comparisonAlias(i18n,left,right,row.boundarySide)});
}

export function curiosityCopy(i18n: TranslationService, row: DiscoveryPractice, left: string, right: string): string {
  if (row.bothCurious) return i18n.t('comparison.discovery.both');
  if (row.curiousSide === 'both') return i18n.t('comparison.discovery.bothDifferent');
  return i18n.t('comparison.discovery.curiousProfile',{profile:comparisonAlias(i18n,left,right,row.curiousSide)});
}
