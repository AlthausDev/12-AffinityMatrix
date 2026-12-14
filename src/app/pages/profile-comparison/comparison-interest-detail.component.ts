import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import type { ComparisonInterestDetail, ComparisonInterestDetails } from '../../../application/comparison/comparison-interest-details';
import { TranslationService } from '../../i18n/translation.service';
import { comparisonAlias } from './comparison-direction-copy';
import { ComparisonDirectionLabelComponent } from './comparison-direction-label.component';

@Component({
  selector:'app-comparison-interest-detail',
  imports:[ComparisonDirectionLabelComponent],
  changeDetection:ChangeDetectionStrategy.OnPush,
  template:`
    @if (rows().length) {
      <details>
        <summary>{{ i18n.t('comparison.detail.open') }} @if (rows().length > 1) { <span>{{ i18n.t('comparison.detail.variants',{count:rows().length}) }}</span> }</summary>
        <div class="detail-body">
          <div class="detail-legend"><strong>{{ leftName() }}</strong><strong>{{ rightName() }}</strong></div>
          @for (row of rows(); track $index) {
            <div class="detail-row">
              <div class="detail-context">
                <app-comparison-direction-label [contexts]="[row.context]" [leftAlias]="leftAlias()" [rightAlias]="rightAlias()" />
                @if (row.interactionCount > 1) { <small>{{ i18n.t('comparison.detail.mean',{count:row.interactionCount}) }}</small> }
              </div>
              <div class="detail-bars">
                <strong class="left-value">{{ row.leftIntensity }}%</strong>
                <div class="detail-track left-track" aria-hidden="true"><i [style.width.%]="row.leftIntensity"></i></div>
                <div class="detail-track right-track" aria-hidden="true"><i [style.width.%]="row.rightIntensity"></i></div>
                <strong class="right-value">{{ row.rightIntensity }}%</strong>
              </div>
              @if (row.kind === 'positive') {
                <div class="detail-metrics">
                  <span class="shared-metric">{{ i18n.t('comparison.detail.shared') }} <b>{{ row.sharedIntensity }}%</b></span>
                  <span>{{ i18n.t('comparison.detail.compatibility') }} <b>{{ row.compatibility }}%</b></span>
                </div>
              }
            </div>
          }
        </div>
      </details>
    }
  `,
  styles:`
    :host{display:block;min-width:0}
    details{font-size:.8rem;color:var(--text-secondary)}
    summary{cursor:pointer;width:fit-content;max-width:100%;color:#ba9aff;padding:.2rem 0;font-weight:600;overflow-wrap:anywhere}
    summary span{font-size:.73rem;font-weight:400;margin-inline-start:.45rem;color:var(--text-secondary)}
    summary:hover{color:#e2c6ff}
    summary:focus-visible{outline:2px solid #ba9aff;outline-offset:3px}
    .detail-body{margin:.5rem 0 .15rem;padding:.75rem clamp(.35rem,2vw,1.3rem);border-inline-start:2px solid color-mix(in srgb,#ba9aff 55%,transparent);border-radius:.35rem;background:color-mix(in srgb,#111b30 34%,transparent);display:grid;gap:.5rem}
    .detail-body>*{width:100%;max-width:52rem;margin-inline:auto}
    .detail-legend{display:grid;grid-template-columns:1fr 1fr;gap:.75rem;font-size:.78rem;overflow-wrap:anywhere}
    .detail-legend strong:first-child,.left-value{color:#76cfff}
    .detail-legend strong:last-child,.right-value{color:#f3a5cf;text-align:right}
    .detail-row{display:grid;gap:.4rem;padding:.35rem 0}
    .detail-row+.detail-row{border-top:1px solid var(--border-subtle)}
    .detail-context{display:flex;justify-content:space-between;align-items:center;gap:.4rem;flex-wrap:wrap;min-width:0;overflow-wrap:anywhere}
    .detail-context small{font-weight:400;color:var(--text-secondary)}
    .detail-bars{display:grid;grid-template-columns:3rem minmax(0,1fr) minmax(0,1fr) 3rem;gap:.35rem;align-items:center;font-variant-numeric:tabular-nums}
    .detail-track{height:.55rem;border-radius:.3rem;background:#131e32;display:flex;overflow:hidden}
    .left-track{justify-content:flex-end}.left-track i{background:#76cfff}
    .right-track i{background:#f3a5cf}.detail-track i{height:100%;display:block}
    .detail-metrics{display:flex;justify-content:center;flex-wrap:wrap;gap:.25rem .9rem;font-size:.76rem}
    .detail-metrics .shared-metric b{color:#83e3c2}
    .detail-metrics b{color:var(--text-primary);font-variant-numeric:tabular-nums}
    @media(forced-colors:active){.detail-track{border:1px solid CanvasText}.detail-track i{background:Highlight}}
  `,
})
export class ComparisonInterestDetailComponent {
  readonly details = input.required<ComparisonInterestDetails>();
  readonly practiceId = input.required<string>();
  readonly kind = input.required<ComparisonInterestDetail['kind']>();
  readonly leftAlias = input('');
  readonly rightAlias = input('');
  readonly i18n = inject(TranslationService);
  readonly rows = computed(() => (this.details()[this.practiceId()] ?? []).filter(row => row.kind === this.kind()));
  readonly leftName = computed(() => comparisonAlias(this.i18n,this.leftAlias(),this.rightAlias(),'left'));
  readonly rightName = computed(() => comparisonAlias(this.i18n,this.leftAlias(),this.rightAlias(),'right'));
}
