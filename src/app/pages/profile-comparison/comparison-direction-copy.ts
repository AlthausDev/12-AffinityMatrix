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
