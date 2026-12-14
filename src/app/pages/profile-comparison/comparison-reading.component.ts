import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import type { ComparisonOverview } from '../../../application/comparison/comparison-overview';
import { CatalogueStore } from '../../core/state/catalogue.store';
import { CatalogueTextService } from '../../i18n/catalogue/catalogue-text.service';
import { TranslationService } from '../../i18n/translation.service';
import { discoveryEditorial } from './comparison-editorial-copy';
import type { ComparisonDifference } from '../../../application/comparison/comparison-discovery';

@Component({
  selector:'app-comparison-reading',
  changeDetection:ChangeDetectionStrategy.OnPush,
  styleUrl:'./comparison-reading.component.css',
  template:`
    @switch (mode()) {
      @case ('discovery') {
        <section class="panel reading-panel discovery" aria-labelledby="discovery-title">
          <p class="eyebrow">{{ i18n.t('comparison.discovery.eyebrow') }}</p>
          <h2 id="discovery-title">{{ i18n.t('comparison.discovery.title') }}</h2>
          <p class="muted">{{ i18n.t('comparison.discovery.description') }}</p>
          @if (result().discovery.opportunities.length) {
            <div class="discovery-grid">
              @for (row of result().discovery.opportunities; track row.practiceId) {
                <article class="discovery-card" [attr.data-mutual]="row.bothCurious">
                  <div class="discovery-topic">
                    <small>{{ categoryLabel(row.categoryId) }}</small>
                    <h3>{{ practiceLabel(row.practiceId) }}</h3>
                    <small class="tag">{{ i18n.t(row.bothCurious ? 'comparison.discovery.both' : 'comparison.discovery.one') }}</small>
                  </div>
                  <div class="discovery-score"><strong>{{ row.percentage }}%</strong>
                    <div class="track" aria-hidden="true"><span [style.width.%]="row.percentage"></span></div>
                  </div>
                  <p>{{ discoveryReading(row.categoryId, row.practiceId, row.bothCurious) }}</p>
                </article>
              }
            </div>
            @if (result().discovery.opportunityCount > result().discovery.opportunities.length) {
              <p class="muted note">{{ i18n.t('comparison.discovery.more',{count:result().discovery.opportunityCount-result().discovery.opportunities.length}) }}</p>
            }
          } @else { <p class="muted">{{ i18n.t('comparison.discovery.empty') }}</p> }
          @if(result().practiceAffinity.practices.length){
            <div class="intensity">
              <h3>{{ i18n.t('comparison.intensity.title') }}</h3>
              <p class="muted note">{{ i18n.t('comparison.intensity.description') }}</p>
              @for (row of result().discovery.intensityBands; track row.band) {
                <div class="intensity-row" [attr.data-tone]="row.band">
                  <span>{{ i18n.t(row.band === 'high' ? 'comparison.intensity.high' : row.band === 'medium' ? 'comparison.intensity.medium' : 'comparison.intensity.low') }}</span>
                  <strong>{{ row.count }}</strong>
                  <div class="track" aria-hidden="true"><span [style.width.%]="100*row.count/result().practiceAffinity.practices.length"></span></div>
                </div>
              }
            </div>
          }
        </section>
      }
      @case ('differences') {
        <section class="panel reading-panel differences" aria-labelledby="differences-title">
          <h2 id="differences-title">{{ i18n.t('comparison.differences.title') }}</h2>
          <p class="muted">{{ i18n.t('comparison.differences.description') }}</p>
          @if (result().discovery.differences.length) {
            @for (group of differenceGroups(); track group.kind) {
              <details class="difference-list">
                <summary>{{ i18n.t(group.key) }} · {{ group.rows.length }}</summary>
                @for (row of group.rows; track row.practiceId) {
                  <article class="difference-row"><div><strong>{{ practiceLabel(row.practiceId) }}</strong><small>{{ categoryLabel(row.categoryId) }} · {{ i18n.t('comparison.differences.interactions',{count:row.interactionCount}) }}</small></div>
                    <span [attr.data-kind]="row.kind">{{ differenceLabel(row) }}</span></article>
                }
              </details>
            }
          } @else { <p class="muted">{{ i18n.t('comparison.differences.empty') }}</p> }
        </section>
      }
    }
  `,
})
export class ComparisonReadingComponent {
  readonly mode = input.required<'discovery'|'differences'>();
  readonly result = input.required<ComparisonOverview>();
  readonly i18n = inject(TranslationService);
  private readonly catalogue = inject(CatalogueStore);
  private readonly text = inject(CatalogueTextService);
  readonly leftAlias = input('');
  readonly rightAlias = input('');
  readonly differenceGroups = computed(() => {
    const groups = [
      {kind:'boundary',key:'comparison.differences.groupBoundaries'},
      {kind:'different-interest',key:'comparison.differences.groupMismatch'},
      {kind:'both-uninterested',key:'comparison.differences.groupBoth'},
    ] as const;
    return groups.map(group => ({...group,rows:this.result().discovery.differences.filter(row => row.kind === group.kind)}))
      .filter(group => group.rows.length > 0);
  });
  differenceLabel(row: ComparisonDifference): string {
    if (row.kind !== 'boundary') return this.i18n.t(row.kind === 'both-uninterested' ? 'comparison.differences.both' : 'comparison.differences.mismatch');
    if (row.boundarySide === 'both') return this.i18n.t('comparison.differences.boundaryBoth');
    if (!row.boundarySide) return this.i18n.t('comparison.differences.boundary');
    const left = this.leftAlias(), right = this.rightAlias();
    const profile = row.boundarySide === 'left' ? left : right;
    return this.i18n.t('comparison.differences.boundaryProfile',{profile: left === right
      ? profile + ' (' + this.i18n.t(row.boundarySide === 'left' ? 'common.firstProfile' : 'common.secondProfile') + ')' : profile});
  }
  discoveryReading(categoryId:string, practiceId:string, both:boolean):string {
    return discoveryEditorial(categoryId, practiceId, both, this.i18n.locale()==='es');
  }
  categoryLabel(id:string):string {const category=this.catalogue.snapshot()?.catalogue.categories.find(item=>item.id===id);return category?this.text.categoryLabel(category):id;}
  practiceLabel(id:string):string {const practice=this.catalogue.snapshot()?.catalogue.practices.find(item=>item.id===id);return practice?this.text.practiceLabel(practice):id;}
}
