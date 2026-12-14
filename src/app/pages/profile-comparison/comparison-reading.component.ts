import { ComparisonInterestDetailComponent } from './comparison-interest-detail.component';
import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import type { ComparisonOverview } from '../../../application/comparison/comparison-overview';
import { CatalogueStore } from '../../core/state/catalogue.store';
import { CatalogueTextService } from '../../i18n/catalogue/catalogue-text.service';
import { TranslationService } from '../../i18n/translation.service';
import { discoveryEditorial } from './comparison-editorial-copy';
import { comparisonAlias } from './comparison-direction-copy';
import { ComparisonDirectionLabelComponent } from './comparison-direction-label.component';
import type { ComparisonDifference, DiscoveryPractice } from '../../../application/comparison/comparison-discovery';

@Component({
  selector:'app-comparison-reading',
  imports:[NgTemplateOutlet,ComparisonInterestDetailComponent,ComparisonDirectionLabelComponent],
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
              @for (row of result().discovery.opportunities.slice(0,6); track row.practiceId) {
                <ng-container [ngTemplateOutlet]="discoveryRow" [ngTemplateOutletContext]="{ $implicit: row }" />
              }
            </div>
            @if (result().discovery.opportunities.length > 6) {
              <details class="discovery-more">
                <summary>{{ i18n.t('comparison.discovery.more',{count:result().discovery.opportunities.length-6}) }}</summary>
                <div class="discovery-grid">
                  @for (row of result().discovery.opportunities.slice(6); track row.practiceId) {
                    <ng-container [ngTemplateOutlet]="discoveryRow" [ngTemplateOutletContext]="{ $implicit: row }" />
                  }
                </div>
              </details>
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
              <details class="difference-list" [attr.data-kind]="group.kind">
                <summary><span>{{ i18n.t(group.key) }}</span><span class="difference-count">{{ group.rows.length }}</span></summary>
                @for (row of group.rows; track row.practiceId) {
                  <article class="difference-row"><div class="difference-main"><strong>{{ practiceLabel(row.practiceId) }}</strong><div class="difference-meta"><small>{{ categoryLabel(row.categoryId) }}</small>
                    @if (row.partial) { <small class="partial-note">{{ i18n.t('comparison.differences.partial') }}</small> }
                    </div>
                    @if (row.matchContexts?.length) { <app-comparison-direction-label [contexts]="row.matchContexts" [leftAlias]="leftAlias()" [rightAlias]="rightAlias()" /> }
                  </div>
                    <span class="difference-label" [attr.data-kind]="row.kind" [attr.data-side]="row.kind === 'boundary' ? row.boundarySide : row.greaterInterest">{{ differenceLabel(row) }}</span>
                    @if (row.kind === 'different-interest') {
                      <app-comparison-interest-detail class="difference-detail" [details]="result().interestDetails" [practiceId]="row.practiceId"
                        kind="different-interest" [leftAlias]="leftAlias()" [rightAlias]="rightAlias()" />
                    }
                  </article>
                }
              </details>
            }
          } @else { <p class="muted">{{ i18n.t('comparison.differences.empty') }}</p> }
        </section>
      }
    }
    <ng-template #discoveryRow let-row>
                <article class="discovery-card" [attr.data-mutual]="row.bothCurious">
                  <div class="discovery-topic">
                    <small>{{ categoryLabel(row.categoryId) }}</small>
                    <h3>{{ practiceLabel(row.practiceId) }}</h3>
                    <small class="tag">{{ curiosityLabel(row) }}</small>
                    <app-comparison-direction-label [contexts]="row.matchContexts ?? []" [directions]="row.directions" [leftAlias]="leftAlias()" [rightAlias]="rightAlias()" />
                  </div>
                  <div class="discovery-score"><strong>{{ row.percentage }}%</strong>
                    <div class="track" aria-hidden="true"><span [style.width.%]="row.percentage"></span></div>
                  </div>
                  <p>{{ discoveryReading(row.categoryId, row.practiceId, row.bothCurious) }} @if (row.partial) { <span class="partial-note">{{ i18n.t('comparison.affinity.partial') }}</span> }</p>
                </article>

    </ng-template>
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
    if (row.kind !== 'boundary') {
      if (row.kind === 'both-uninterested') return this.i18n.t('comparison.differences.both');
      if (row.greaterInterest === 'left' || row.greaterInterest === 'right') return this.i18n.t('comparison.differences.greater',{profile: this.alias(row.greaterInterest)});
      return this.i18n.t(row.greaterInterest === 'mixed' ? 'comparison.differences.mixed' : 'comparison.differences.equal');
    }
    if (row.boundarySide === 'both') return this.i18n.t('comparison.differences.boundaryBoth');
    if (!row.boundarySide) return this.i18n.t('comparison.differences.boundary');
    return this.i18n.t('comparison.differences.boundaryProfile',{profile:this.alias(row.boundarySide)});
  }
  private alias(side:'left'|'right'):string { return comparisonAlias(this.i18n,this.leftAlias(),this.rightAlias(),side); }
  curiosityLabel(row:DiscoveryPractice):string {
    if (row.bothCurious) return this.i18n.t('comparison.discovery.both');
    if (row.curiousSide === 'both') return this.i18n.t('comparison.discovery.bothDifferent');
    return this.i18n.t('comparison.discovery.curiousProfile',{profile:this.alias(row.curiousSide)});
  }
  discoveryReading(categoryId:string, practiceId:string, both:boolean):string {
    return discoveryEditorial(categoryId, practiceId, both, this.i18n.locale()==='es');
  }
  categoryLabel(id:string):string {const category=this.catalogue.snapshot()?.catalogue.categories.find(item=>item.id===id);return category?this.text.categoryLabel(category):id;}
  practiceLabel(id:string):string {const practice=this.catalogue.snapshot()?.catalogue.practices.find(item=>item.id===id);return practice?this.text.practiceLabel(practice):id;}
}
