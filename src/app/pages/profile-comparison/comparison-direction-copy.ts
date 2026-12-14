import type { ComparisonDirection } from '../../../application/comparison/comparison-directions';
import type { TranslationService } from '../../i18n/translation.service';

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
