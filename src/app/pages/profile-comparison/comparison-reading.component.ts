import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import type { ComparisonOverview } from '../../../application/comparison/comparison-overview';
import { CatalogueStore } from '../../core/state/catalogue.store';
import { CatalogueTextService } from '../../i18n/catalogue/catalogue-text.service';
import { TranslationService } from '../../i18n/translation.service';
import { discoveryEditorial } from './comparison-editorial-copy';

@Component({
  selector:'app-comparison-reading',
  changeDetection:ChangeDetectionStrategy.OnPush,
  styleUrl:'./comparison-reading.component.css',
  template:`
    @switch (mode()) {
      @case ('summary') {
        <section class="panel reading-panel quick" aria-labelledby="quick-title">
          <p class="eyebrow">{{ i18n.t('comparison.quick.eyebrow') }}</p>
          <h2 id="quick-title">{{ i18n.t('comparison.quick.title') }}</h2>
          <p class="quick-text">{{ i18n.t(quickKey()) }}</p>
          @if (topCategory(); as category) {
            <p>{{ i18n.t('comparison.quick.best',{category:categoryLabel(category)}) }}</p>
          }
          @if (result().practiceAffinity.practices.length) {
            <p class="muted">{{ i18n.t('comparison.quick.matches',{count:result().practiceAffinity.practices.length}) }}
              @if(result().discovery.opportunityCount){ {{ i18n.t('comparison.quick.curiosity',{count:result().discovery.opportunityCount}) }} }
            </p>
          }
          @if (result().practiceAffinity.practices.length) {
            <div class="quick-facts" [attr.aria-label]="i18n.t('comparison.quick.facts')">
              <div><strong>{{ highInterestCount() }}</strong><span>{{ i18n.t('comparison.quick.highInterest') }}</span></div>
              <div><strong>{{ result().discovery.opportunityCount }}</strong><span>{{ i18n.t('comparison.quick.discoveryCount') }}</span></div>
              <div><strong>{{ result().comparableCategoryCount }}/{{ result().totalCategoryCount }}</strong><span>{{ i18n.t('comparison.quick.coverage') }}</span></div>
            </div>
          }
          @if (result().boundaryCount) { <p class="muted note">{{ i18n.t('comparison.quick.boundaries') }}</p> }
        </section>
      }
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
            <details class="difference-list">
              <summary>{{ i18n.t('comparison.differences.count',{count:result().discovery.differences.length}) }}</summary>
              @for (row of result().discovery.differences.slice(0,6); track row.practiceId) {
                <article class="difference-row"><div><strong>{{ practiceLabel(row.practiceId) }}</strong><small>{{ categoryLabel(row.categoryId) }} · {{ i18n.t('comparison.differences.interactions',{count:row.interactionCount}) }}</small></div>
                  <span [attr.data-kind]="row.kind">{{ i18n.t(row.kind === 'boundary' ? 'comparison.differences.boundary' : row.kind === 'both-uninterested' ? 'comparison.differences.both' : 'comparison.differences.mismatch') }}</span></article>
              }
              @if(result().discovery.differences.length>6){
                <details class="difference-rest"><summary>{{ i18n.t('comparison.differences.more',{count:result().discovery.differences.length-6}) }}</summary>
                  @for (row of result().discovery.differences.slice(6); track row.practiceId) {
                    <article class="difference-row"><div><strong>{{ practiceLabel(row.practiceId) }}</strong><small>{{ categoryLabel(row.categoryId) }} · {{ i18n.t('comparison.differences.interactions',{count:row.interactionCount}) }}</small></div>
                      <span [attr.data-kind]="row.kind">{{ i18n.t(row.kind === 'boundary' ? 'comparison.differences.boundary' : row.kind === 'both-uninterested' ? 'comparison.differences.both' : 'comparison.differences.mismatch') }}</span></article>
                  }
                </details>
              }
            </details>
          } @else { <p class="muted">{{ i18n.t('comparison.differences.empty') }}</p> }
        </section>
      }
    }
  `,
})
export class ComparisonReadingComponent {
  readonly mode = input.required<'summary'|'discovery'|'differences'>();
  readonly result = input.required<ComparisonOverview>();
  readonly i18n = inject(TranslationService);
  private readonly catalogue = inject(CatalogueStore);
  private readonly text = inject(CatalogueTextService);
  readonly highInterestCount = computed(() => this.result().discovery.intensityBands.find(row => row.band === 'high')?.count ?? 0);
  readonly topCategory = computed(() => [...this.result().categories].filter(category => category.band === 'aligned')
    .sort((a,b) => (this.result().discovery.categoryScores[b.categoryId] ?? 0) - (this.result().discovery.categoryScores[a.categoryId] ?? 0))[0]?.categoryId);
  readonly quickKey = computed(() => {
    const result = this.result();
    if (result.compatibilityPercentage === null || result.scoredPracticeCount < 3) return 'comparison.quick.early';
    return result.compatibilityPercentage >= 75 ? 'comparison.quick.high' : result.compatibilityPercentage <= 40 ? 'comparison.quick.low' : 'comparison.quick.medium';
  });
  discoveryReading(categoryId:string, practiceId:string, both:boolean):string {
    return discoveryEditorial(categoryId, practiceId, both, this.i18n.locale()==='es');
  }
  categoryLabel(id:string):string {const category=this.catalogue.snapshot()?.catalogue.categories.find(item=>item.id===id);return category?this.text.categoryLabel(category):id;}
  practiceLabel(id:string):string {const practice=this.catalogue.snapshot()?.catalogue.practices.find(item=>item.id===id);return practice?this.text.practiceLabel(practice):id;}
}
