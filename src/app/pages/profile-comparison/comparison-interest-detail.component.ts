import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import type { ComparisonInterestDetail, ComparisonInterestDetails } from '../../../application/comparison/comparison-interest-details';
import { TranslationService } from '../../i18n/translation.service';
import { comparisonAlias, contextCopy } from './comparison-direction-copy';

@Component({
  selector:'app-comparison-interest-detail',
  changeDetection:ChangeDetectionStrategy.OnPush,
  template:`
    @if (rows().length) {
      <details>
        <summary>{{ i18n.t('comparison.detail.open') }} <span>{{ rows().length }}</span></summary>
        <div class="detail-body">
          <div class="detail-legend"><strong>{{ leftName() }}</strong><strong>{{ rightName() }}</strong></div>
          @for (row of rows(); track $index) {
            <div class="detail-row">
              <p class="detail-context">{{ context(row) }} @if (row.interactionCount > 1) { <small> · {{ i18n.t('comparison.detail.mean',{count:row.interactionCount}) }}</small> }</p>
              <div class="detail-bars">
                <strong class="left-value">{{ row.leftIntensity }}%</strong>
                <div class="detail-track left-track" aria-hidden="true"><i [style.width.%]="row.leftIntensity"></i></div>
                <div class="detail-track right-track" aria-hidden="true"><i [style.width.%]="row.rightIntensity"></i></div>
                <strong class="right-value">{{ row.rightIntensity }}%</strong>
              </div>
              <div class="detail-metrics">
                <span>{{ i18n.t('comparison.detail.shared') }} <b>{{ row.sharedIntensity }}%</b></span>
                <span>{{ i18n.t('comparison.detail.compatibility') }} <b>{{ row.compatibility }}%</b></span>
                <span>{{ i18n.t('comparison.detail.gap') }} <b>{{ gap(row) }} {{ i18n.t('comparison.detail.points') }}</b></span>
              </div>
            </div>
          }
          <p class="detail-note">{{ i18n.t('comparison.detail.note') }}</p>
        </div>
      </details>
    }
  `,
  styles:`
    :host{display:block;min-width:0}
    details{font-size:.8rem;color:var(--text-secondary)}
    summary{cursor:pointer;width:fit-content;max-width:100%;color:#ba9aff;padding:.2rem 0;font-weight:600;overflow-wrap:anywhere}
    summary span{font-size:.7rem;font-weight:400;margin-inline-start:.35rem;color:var(--text-secondary)}
    summary:focus-visible{outline:2px solid #ba9aff;outline-offset:3px}
    .detail-body{margin-top:.65rem;padding:.65rem 0 .3rem;border-block:1px solid var(--border-subtle);display:grid;gap:.55rem}
    .detail-legend{display:grid;grid-template-columns:1fr 1fr;gap:.75rem;font-size:.78rem;overflow-wrap:anywhere}
    .detail-legend strong:first-child,.left-value{color:#76cfff}
    .detail-legend strong:last-child,.right-value{color:#f3a5cf;text-align:right}
    .detail-row{display:grid;gap:.4rem;padding:.35rem 0}
    .detail-row+.detail-row{border-top:1px solid var(--border-subtle)}
    .detail-context{margin:0;text-align:center;color:var(--text-primary);font-weight:600;overflow-wrap:anywhere}
    .detail-context small{font-weight:400;color:var(--text-secondary)}
    .detail-bars{display:grid;grid-template-columns:3rem minmax(0,1fr) minmax(0,1fr) 3rem;gap:.35rem;align-items:center;font-variant-numeric:tabular-nums}
    .detail-track{height:.42rem;border-radius:.2rem;background:#131e32;display:flex;overflow:hidden}
    .left-track{justify-content:flex-end}.left-track i{background:#76cfff}
    .right-track i{background:#f3a5cf}.detail-track i{height:100%;display:block}
    .detail-metrics{display:flex;justify-content:center;flex-wrap:wrap;gap:.25rem .9rem;font-size:.72rem}
    .detail-metrics b{color:var(--text-primary);font-variant-numeric:tabular-nums}
    .detail-note{margin:0;font-size:.72rem;line-height:1.45}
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
  context(row:ComparisonInterestDetail):string { return contextCopy(this.i18n,[row.context],this.leftAlias(),this.rightAlias()); }
  gap(row:ComparisonInterestDetail):number { return Math.abs(row.leftIntensity-row.rightIntensity); }
}
