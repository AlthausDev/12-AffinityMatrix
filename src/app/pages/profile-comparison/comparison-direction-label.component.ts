import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import type { ComparisonDirection, ComparisonMatchContext } from '../../../application/comparison/comparison-directions';
import { TranslationService } from '../../i18n/translation.service';
import { comparisonAlias, groupDirections, siteLabel } from './comparison-direction-copy';

@Component({
  selector:'app-comparison-direction-label',
  changeDetection:ChangeDetectionStrategy.OnPush,
  template:`
    @if (groups().length) {
      <div class="relations">
        @for (group of groups(); track $index) {
          <span class="relation" [attr.data-direction]="group.direction">
            @switch (group.direction) {
              @case ('left-to-right') {
                <span class="name left">{{ leftName() }}</span><span class="arrow">→</span><span class="name right">{{ rightName() }}</span>
              }
              @case ('right-to-left') {
                <span class="name right">{{ rightName() }}</span><span class="arrow">→</span><span class="name left">{{ leftName() }}</span>
              }
              @case ('bidirectional') {
                <span class="name left">{{ leftName() }}</span><span class="arrow">↔</span><span class="name right">{{ rightName() }}</span>
              }
              @case ('mutual') { <span class="neutral mutual">↔ {{ i18n.t('comparison.direction.mutual') }}</span> }
              @case ('parallel') { <span class="neutral parallel">∥ {{ i18n.t('comparison.direction.parallel') }}</span> }
              @default { <span class="neutral">{{ i18n.t('comparison.direction.complementary') }}</span> }
            }
            @if (group.sites.length) {
              <span class="sites">@for (site of group.sites; track site) { <span class="site">{{ label(site) }}</span> }</span>
            }
          </span>
        }
      </div>
    }
  `,
  styles:`
    :host{display:block;min-width:0;font-size:.81rem;line-height:1.4}
    .relations{display:flex;flex-wrap:wrap;gap:.28rem .7rem;align-items:center}
    .relation{display:inline-flex;flex-wrap:wrap;align-items:center;gap:.25rem .4rem;min-width:0;max-width:100%;padding:.14rem 0}
    .relation+.relation{border-inline-start:1px solid var(--border-subtle);padding-inline-start:.65rem}
    .name{font-weight:650;overflow-wrap:anywhere;min-width:0}
    .left{color:#76cfff}.right{color:#f3a5cf}
    .arrow{font-size:1.2em;line-height:1;color:#c5a5ff;font-weight:700}
    [data-direction="left-to-right"] .arrow{color:#76cfff}
    [data-direction="right-to-left"] .arrow{color:#f3a5cf}
    .neutral{font-weight:600;color:var(--text-secondary)}
    .mutual{color:#83e3c2}.parallel{color:#c5a5ff}
    .sites{display:inline-flex;flex-wrap:wrap;gap:.25rem;align-items:center}
    .site{border:1px solid color-mix(in srgb,#ba9aff 26%,var(--border-subtle));border-radius:.3rem;padding:.04rem .35rem;font-size:.73rem;color:var(--text-secondary);background:color-mix(in srgb,#ba9aff 6%,transparent)}
    @media(max-width:520px){.relations{align-items:flex-start;gap:.22rem}.relation{flex-basis:100%}.relation+.relation{border-inline-start:0;padding-inline-start:0}}
  `,
})
export class ComparisonDirectionLabelComponent {
  readonly contexts = input<readonly ComparisonMatchContext[]>([]);
  readonly directions = input<readonly ComparisonDirection[]>([]);
  readonly leftAlias = input('');
  readonly rightAlias = input('');
  readonly i18n = inject(TranslationService);
  readonly groups = computed(() => groupDirections(this.contexts(),this.directions()));
  readonly leftName = computed(() => comparisonAlias(this.i18n,this.leftAlias(),this.rightAlias(),'left'));
  readonly rightName = computed(() => comparisonAlias(this.i18n,this.leftAlias(),this.rightAlias(),'right'));
  label(site:NonNullable<ComparisonMatchContext['targetSite']>):string { return siteLabel(this.i18n,site); }
}
