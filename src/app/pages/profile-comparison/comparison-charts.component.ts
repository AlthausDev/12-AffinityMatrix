import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import type { ComparisonOverview } from '../../../application/comparison/comparison-overview';
import { DOCUMENT } from '@angular/common';
import { CatalogueStore } from '../../core/state/catalogue.store';
import { CatalogueTextService } from '../../i18n/catalogue/catalogue-text.service';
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
    @if (result().categoryMap.length) {
      <section class="panel chart-panel" aria-labelledby="category-map-title">
        <h2 id="category-map-title">{{ i18n.t('comparison.points.title') }}</h2>
        <p class="muted">{{ i18n.t('comparison.points.description') }}</p>
        <div class="map-layout">
          <div class="map-visual">
            <p class="axis-label">{{ i18n.t('comparison.points.intensity') }} ↑</p>
            <div class="scatter-wrap">
              <div class="y-ticks" aria-hidden="true">@for (tick of yTicks; track tick) { <span [style.bottom.%]="tick">{{ tick }}</span> }</div>
              <div class="scatter">
                <div class="scatter-zones" aria-hidden="true"><i></i><i></i><i></i></div>
                @for (tick of ticks; track tick) {
                  <i class="grid-line horizontal" [style.bottom.%]="tick" aria-hidden="true"></i>
                  <i class="grid-line vertical" [style.left.%]="tick" aria-hidden="true"></i>
                }
                @for (point of plotted(); track point.categoryId) {
                  <button type="button" class="map-point" [class.selected]="selected()?.categoryId === point.categoryId"
                    [style.left.%]="point.compatibility" [style.bottom.%]="point.intensity"
                    [style.--point-size.px]="pointSize(point.scoredPracticeCount)" [attr.data-band]="point.band"
                    [attr.aria-label]="pointLabel(point)" [attr.aria-pressed]="selected()?.categoryId === point.categoryId"
                    [title]="pointLabel(point)" (click)="selection.set(point.categoryId)"></button>
                }
              </div>
              <div class="x-ticks" aria-hidden="true">@for (tick of ticks; track tick) { <span [style.left.%]="tick">{{ tick }}</span> }</div>
            </div>
            <p class="axis-label x-label">{{ i18n.t('comparison.points.axis') }} →</p>
          </div>
          <div class="map-details">
            <label>{{ i18n.t('comparison.points.select') }}
              <select [value]="selected()?.categoryId ?? ''" (change)="choose($event)">
                @for (point of result().categoryMap; track point.categoryId) {
                  <option [value]="point.categoryId">{{ categoryLabel(point.categoryId) }}</option>
                }
              </select>
            </label>
            @if (selected(); as point) {
              <div class="map-detail-values" [attr.data-band]="point.band" aria-live="polite">
                <h3>{{ categoryLabel(point.categoryId) }}</h3>
                <dl>
                  <div><dt>{{ i18n.t('comparison.points.axis') }}</dt><dd>{{ point.compatibility }}%</dd></div>
                  <div><dt>{{ i18n.t('comparison.points.intensity') }}</dt><dd>{{ point.intensity === null ? '—' : point.intensity + '%' }}</dd></div>
                  <div><dt>{{ i18n.t('comparison.points.count') }}</dt><dd>{{ point.scoredPracticeCount }}</dd></div>
                  <div><dt>{{ i18n.t('comparison.points.shared') }}</dt><dd>{{ point.sharedPracticeCount }}</dd></div>
                </dl>
                @if (point.intensity === null) { <p class="muted note">{{ i18n.t('comparison.points.noIntensity') }}</p> }
                <button class="map-jump" type="button" (click)="goCategory(point.categoryId)">{{ i18n.t('comparison.points.jump') }} ↗</button>
              </div>
            }
          </div>
        </div>
        <div class="map-legend">@for (band of bands; track band.id) { <span [style.--accent]="band.color"><i aria-hidden="true"></i>{{ i18n.t(band.key) }}</span> }</div>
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
  private readonly catalogue = inject(CatalogueStore);
  private readonly catalogueText = inject(CatalogueTextService);
  private readonly document = inject(DOCUMENT);
  readonly ticks = [0,25,50,75,100] as const;
  readonly yTicks = this.ticks;
  readonly selection = signal('');
  readonly plotted = computed(() => this.result().categoryMap.filter(point => point.intensity !== null));
  readonly selected = computed<ComparisonOverview['categoryMap'][number] | undefined>(() =>
    this.result().categoryMap.find(point => point.categoryId === this.selection())
    ?? this.plotted().at(0) ?? this.result().categoryMap.at(0));
  categoryLabel(id:string):string {
    const category = this.catalogue.snapshot()?.catalogue.categories.find(row => row.id === id);
    return category ? this.catalogueText.categoryLabel(category) : id;
  }
  pointLabel(point:ComparisonOverview['categoryMap'][number]):string {
    return this.categoryLabel(point.categoryId) + ' · ' + this.i18n.t('comparison.points.axis') + ': ' + point.compatibility + '% · '
      + this.i18n.t('comparison.points.intensity') + ': ' + (point.intensity === null ? '—' : point.intensity + '%');
  }
  pointSize(count:number):number { return Math.min(34, 10 + Math.sqrt(count) * 2.7); }
  choose(event:Event):void { this.selection.set((event.target as HTMLSelectElement).value); }
  goCategory(id:string):void {
    const target = this.document.getElementById('comparison-category-' + id);
    if (!target) return;
    target.setAttribute('tabindex','-1');
    target.focus({preventScroll:true});
    target.style.scrollMarginTop = '6rem';
    const reduced = this.document.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({behavior:reduced?'instant':'smooth',block:'center'});
  }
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
}
