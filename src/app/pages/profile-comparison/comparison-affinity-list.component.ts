import { ComparisonInterestDetailComponent } from './comparison-interest-detail.component';
import type { ComparisonInterestDetails } from '../../../application/comparison/comparison-interest-details';
import { ComparisonDirectionLabelComponent } from './comparison-direction-label.component';
import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import type { PracticeAffinity, PracticeAffinitySummary } from '../../../application/comparison/comparison-practice-affinities';
import { CatalogueStore } from '../../core/state/catalogue.store';
import { CatalogueTextService } from '../../i18n/catalogue/catalogue-text.service';
import { TranslationService } from '../../i18n/translation.service';

@Component({
  selector:'app-comparison-affinity-list',
  changeDetection:ChangeDetectionStrategy.OnPush,
  styleUrl:'./comparison-affinity-list.component.css',
  template: `
    <section class="panel affinity-panel" aria-labelledby="affinity-title">
      <div><p class="eyebrow">{{ i18n.t('comparison.affinity.eyebrow') }}</p><h2 id="affinity-title">{{ i18n.t('comparison.affinity.title') }}</h2></div>
      <p class="muted">{{ i18n.t('comparison.affinity.description') }}</p>
      @if (summary().practices.length) {
        <label class="affinity-filter"><span>{{ i18n.t('comparison.affinity.filter') }}</span><select [value]="category()" (change)="changeCategory($event)">
          <option value="">{{ i18n.t('comparison.affinity.all') }}</option>
          @for (id of categories(); track id) { <option [value]="id">{{ categoryLabel(id) }}</option> }
        </select></label>
        <div class="affinity-tools">
          <label class="affinity-filter"><span>{{ i18n.t('comparison.affinity.focus') }}</span>
            <select [value]="focus()" (change)="changeFocus($event)">
              <option value="all">{{ i18n.t('comparison.affinity.allInterests') }}</option>
              <option value="high">{{ i18n.t('comparison.affinity.focusHigh') }}</option>
              <option value="exploratory">{{ i18n.t('comparison.affinity.focusCurious') }}</option>
              <option value="conditional">{{ i18n.t('comparison.affinity.focusConditional') }}</option>
            </select>
          </label>
          <p class="muted note" aria-live="polite">{{ i18n.t('comparison.affinity.results',{count:visible().length,total:summary().practices.length}) }}</p>
        </div>
        @if (!visible().length) { <p class="muted">{{ i18n.t('comparison.affinity.noResults') }}</p> }
        <div class="affinity-rows">
          @for (row of visible().slice(0,6); track row.practiceId) { <ng-container [ngTemplateOutlet]="affinityRow" [ngTemplateOutletContext]="{ $implicit: row }" /> }
        </div>
        @if (visible().length > 6) {
          <details class="affinity-more"><summary>{{ i18n.t('comparison.affinity.more', {count:visible().length-6}) }}</summary>
            <div class="affinity-rows">@for (row of visible().slice(6); track row.practiceId) { <ng-container [ngTemplateOutlet]="affinityRow" [ngTemplateOutletContext]="{ $implicit: row }" /> }</div>
          </details>
        }
        <p class="muted note">{{ i18n.t('comparison.affinity.formula') }}</p>
      } @else { <p class="muted">{{ i18n.t('comparison.shared.empty') }}</p> }
      @if (summary().physicalInterestCount) {
        <aside class="physical-note"><strong>{{ i18n.t('comparison.physical.title') }}</strong>
          <p>{{ i18n.t('comparison.physical.description', {count:summary().physicalInterestCount}) }}</p>
        </aside>
      }
    </section>
    <ng-template #affinityRow let-row>
      <article class="affinity-row" [attr.data-tone]="tone(row)">
        <div class="affinity-name">
          <strong>{{ practiceLabel(row.practiceId) }}</strong>
          <div class="affinity-meta"><small>{{ categoryLabel(row.categoryId) }}</small>
            @if (row.partial) { <span class="meta-flag">{{ i18n.t('comparison.affinity.partial') }}</span> }
            @if (row.conditional) { <span class="meta-flag conditional">{{ i18n.t('comparison.affinity.conditionTag') }}</span> }
            @if (row.exploratory) { <span class="meta-flag exploratory">{{ i18n.t('comparison.affinity.exploreTag') }}</span> }
          </div>
          <app-comparison-direction-label [contexts]="row.matchContexts ?? []" [directions]="row.directions" [leftAlias]="leftAlias()" [rightAlias]="rightAlias()" />
        </div>
        <div class="affinity-score-group"><strong class="affinity-score">{{ row.percentage }}%</strong>
          <div class="affinity-track" aria-hidden="true"><span [style.width.%]="row.percentage"></span></div>
        </div>
        <app-comparison-interest-detail class="affinity-detail" [details]="interestDetails()" [practiceId]="row.practiceId"
          kind="positive" [leftAlias]="leftAlias()" [rightAlias]="rightAlias()" />
      </article>
    </ng-template>
  `,
  imports:[NgTemplateOutlet,ComparisonInterestDetailComponent,ComparisonDirectionLabelComponent],
})
export class ComparisonAffinityListComponent {
  readonly summary = input.required<PracticeAffinitySummary>();
  readonly interestDetails = input<ComparisonInterestDetails>({});
  readonly leftAlias = input('');
  readonly rightAlias = input('');
  readonly i18n = inject(TranslationService);
  private readonly catalogue = inject(CatalogueStore);
  private readonly text = inject(CatalogueTextService);
  private readonly selection = signal('');
  readonly categories = computed(() => [...new Set(this.summary().practices.map(row => row.categoryId))]);
  readonly category = computed(() => this.categories().includes(this.selection()) ? this.selection() : '');
  readonly focus = signal<'all' | 'high' | 'exploratory' | 'conditional'>('all');
  readonly visible = computed(() => this.summary().practices.filter(row => {
    if (this.category() && row.categoryId !== this.category()) return false;
    switch (this.focus()) {
      case 'high': return row.percentage >= 78 && !row.conditional && !row.exploratory;
      case 'exploratory': return row.exploratory;
      case 'conditional': return row.conditional;
      default: return true;
    }
  }));
  changeFocus(event:Event):void {
    const value = (event.target as HTMLSelectElement).value;
    if (value === 'all' || value === 'high' || value === 'exploratory' || value === 'conditional') this.focus.set(value);
  }
  changeCategory(event:Event):void { this.selection.set((event.target as HTMLSelectElement).value); }
  tone(row:PracticeAffinity):string { return row.conditional || row.exploratory ? 'mixed' : row.percentage >= 90 ? 'very-high' : 'high'; }
  categoryLabel(id:string):string { const category=this.catalogue.snapshot()?.catalogue.categories.find(item=>item.id===id); return category?this.text.categoryLabel(category):id; }
  practiceLabel(id:string):string { const practice=this.catalogue.snapshot()?.catalogue.practices.find(item=>item.id===id); return practice?this.text.practiceLabel(practice):id; }
}
