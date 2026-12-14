import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import type { ComparisonOverview } from '../../../application/comparison/comparison-overview';
import { TranslationService } from '../../i18n/translation.service';

@Component({
  selector: 'app-comparison-charts',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './comparison-charts.component.css',
  template: `
    <section class="panel chart-panel" aria-labelledby="response-chart-title">
      <h2 id="response-chart-title">{{ i18n.t('comparison.chart.title') }}</h2>
      @if (result().answeredInteractionCount > 0) {
        <div class="response-layout">
          <div class="donut" [style.background]="donut()" aria-hidden="true"><div><strong>{{ result().answeredInteractionCount }}</strong><small>{{ i18n.t('comparison.summary.answered') }}</small></div></div>
          <div class="response-detail">
            <div class="distribution-track" aria-hidden="true">
              @for (segment of distribution(); track segment.key) { <span [style.background]="segment.color" [style.flex-grow]="segment.count"></span> }
            </div>
            <div class="distribution-legend">
              @for (segment of distribution(); track segment.key) {
                <div class="distribution-item" [style.--accent]="segment.color">
                  <i aria-hidden="true"></i><span>{{ i18n.t(segment.key) }}</span>
                  <strong>{{ segment.count }}</strong><small>{{ percent(segment.count, result().answeredInteractionCount) }}%</small>
                  <div class="mini-track" aria-hidden="true"><span [style.width.%]="percent(segment.count, result().answeredInteractionCount)"></span></div>
                </div>
              }
            </div>
          </div>
        </div>
        <p class="muted note">{{ i18n.t('comparison.chart.legend') }}</p>
      }
      <div class="coverage"><span>{{ i18n.t('comparison.chart.coverage') }}</span><strong>{{ result().comparableCategoryCount }}/{{ result().totalCategoryCount }}</strong>
        <div class="mini-track" aria-hidden="true"><span [style.width.%]="percent(result().comparableCategoryCount, result().totalCategoryCount)"></span></div></div>
    </section>
    @if (result().categoryEvidence.length) {
      <section class="panel chart-panel" aria-labelledby="category-map-title">
        <h2 id="category-map-title">{{ i18n.t('comparison.points.title') }}</h2>
        <p class="muted">{{ i18n.t('comparison.points.description') }}</p>
        <div class="point-grid">
          <span class="point-axis-title">{{ i18n.t('comparison.points.count') }}</span>
          <span class="point-column-title">{{ i18n.t('comparison.points.axis') }}</span>
          <span></span>
          @for (band of bands; track band.id) { <strong class="point-axis" [style.color]="band.color">{{ i18n.t(band.key) }}</strong> }
          @for (size of sizes; track size.id) {
            <span class="point-axis">{{ i18n.t(size.key) }}</span>
            @for (band of bands; track band.id) {
              <div class="point-cell" [style.--accent]="band.color" [attr.aria-label]="i18n.t(band.key) + ' · ' + i18n.t(size.key) + ': ' + cells()[band.id][size.id]">
                <div class="dots" aria-hidden="true">@for (dot of dots(cells()[band.id][size.id]); track $index) { <i></i> }</div>
                <small>{{ cells()[band.id][size.id] }}</small>
              </div>
            }
          }
        </div>
        <p class="muted note">{{ i18n.t('comparison.points.legend') }}</p>
      </section>
    }
  `,
})
export class ComparisonChartsComponent {
  readonly result = input.required<ComparisonOverview>();
  readonly i18n = inject(TranslationService);
  readonly bands = [
    {id:'distant',key:'comparison.points.distant',color:'#e7a5a9'},
    {id:'mixed',key:'comparison.points.mixed',color:'#ebc479'},
    {id:'aligned',key:'comparison.points.aligned',color:'#83e3c2'},
  ] as const;
  readonly sizes = [
    {id:'large',key:'comparison.points.large'}, {id:'medium',key:'comparison.points.medium'}, {id:'small',key:'comparison.points.small'},
  ] as const;
  readonly cells = computed(() => {
    const cells = { distant:{small:0,medium:0,large:0}, mixed:{small:0,medium:0,large:0}, aligned:{small:0,medium:0,large:0} };
    for (const entry of this.result().categoryEvidence) cells[entry.band][entry.size]++;
    return cells;
  });
  readonly distribution = computed(() => {
    const result = this.result();
    return [
      {key:'comparison.chart.common', color:'#83e3c2', count:result.commonGroundCount-result.discussionCount},
      {key:'comparison.chart.discuss', color:'#ebc479', count:result.discussionCount},
      {key:'comparison.chart.unshared', color:'#76cfff', count:result.answeredInteractionCount-result.commonGroundCount-result.boundaryCount},
      {key:'comparison.chart.boundaries', color:'#f3a5cf', count:result.boundaryCount},
    ] as const;
  });
  readonly donut = computed(() => {
    const total = this.result().answeredInteractionCount;
    if (!total) return '#23304a';
    let cursor = 0;
    return 'conic-gradient(' + this.distribution().map(segment => {
      const start = cursor;
      cursor += 100 * segment.count / total;
      return segment.color + ' ' + start + '% ' + cursor + '%';
    }).join(', ') + ')';
  });
  percent(count: number, total: number): number { return total ? Math.round(100 * count / total) : 0; }
  dots(count: number): readonly number[] { return Array.from({length:count}, (_, index) => index); }
}
