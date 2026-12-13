import { summarizeQuestionnaireProgress } from '../../../application/questionnaire/questionnaire-progress';
import { DOCUMENT } from '@angular/common';
import { afterNextRender, ChangeDetectionStrategy, Component, computed, inject, Injector, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CatalogueStore } from '../../core/state/catalogue.store';
import { ProfileStore } from '../../core/state/profile.store';
import { QUESTIONNAIRE_SERVICE } from '../../core/di/questionnaire-service.token';
import { UiPreferencesService } from '../../core/state/ui-preferences.service';
import { CatalogueTextService } from '../../i18n/catalogue/catalogue-text.service';
import { TranslationService } from '../../i18n/translation.service';
import { BrandMarkComponent } from '../../shared/ui/brand-mark.component';
import { CompletionProgressComponent } from '../../shared/ui/completion-progress.component';
import { findRouteParam } from '../../shared/navigation/route-param';

@Component({
  selector: 'app-questionnaire-categories-page',
  imports: [RouterLink, BrandMarkComponent, CompletionProgressComponent],
  template: `
    <main class="questionnaire-modal-page categories-page">
      @if (profile()) {
        @if (snapshot(); as currentSnapshot) {
          <header class="page-header categories-header">
            <div class="categories-intro">
              <p class="eyebrow">{{ i18n.t('questionnaire.eyebrow', { version: currentSnapshot.version }) }}</p>
              <h1 class="categories-title">
                <app-brand-mark />
                <span>{{ i18n.t('questionnaire.categories.title') }}</span>
              </h1>
              <p class="muted lead">{{ i18n.t('questionnaire.categories.description') }}</p>
              @if (hiddenSummaries().length > 0) {
                <p class="muted hidden-count">{{ hiddenCountLabel(hiddenSummaries().length) }}</p>
              }
            </div>
            <div class="overall-progress">
              <div class="overall-progress-metrics">
                <strong>{{ totalCompletionPercentage() }}%</strong>
                <span class="muted">{{ i18n.t('questionnaire.progress', { answered: totalAnswered(), total: totalQuestions() }) }}</span>
              </div>
              <app-completion-progress [value]="totalCompletionPercentage()" />
            </div>
          </header>

          <p class="consent-note" role="note">{{ i18n.t('questionnaire.categories.consentNotice') }}</p>

          @if (profileStore.error()) { <p class="alert" role="alert">{{ i18n.t('common.profileStorageError') }}</p> }
          @if (catalogueRelationship() === 'profile-older') { <p class="alert">{{ i18n.t('questionnaire.profileOlder') }}</p> }
          @else if (catalogueRelationship() === 'profile-newer') { <p class="alert">{{ i18n.t('questionnaire.profileNewer') }}</p> }
          @if (unknownAnswerCount() > 0) { <p class="muted form-note history-note">{{ unknownAnswersLabel(unknownAnswerCount()) }}</p> }

          @if (totalFiltered() > 0) {
            <label class="check-field questionnaire-filter-toggle">
              <input type="checkbox" [checked]="includeFiltered()" (change)="toggleFiltered($event)" />
              <span><strong>{{ i18n.t('questionnaire.showFiltered') }}</strong><small>{{ filteredExplanation(totalFiltered()) }}</small></span>
            </label>
          }

          @if (summaries().length > 0) {
            <section class="category-list" [attr.aria-label]="i18n.t('questionnaire.categoriesAria')">
              @for (summary of summaries(); track summary.category.id) {
                <article class="category-card">
                  <a
                    class="category-main-link"
                    [id]="'category-link-' + summary.category.id"
                    [routerLink]="['/profiles', profileId, 'questionnaire', summary.category.id]"
                    [queryParams]="includeFiltered() ? { filtered: '1' } : null"
                  >
                    <div class="category-card-heading">
                      <h2>{{ catalogueText.categoryLabel(summary.category) }}</h2>
                      <strong class="category-percentage">{{ summary.completionPercentage }}%</strong>
                    </div>
                    <div class="category-meta">
                      <span>{{ i18n.t('questionnaire.categoryProgress', { answered: summary.answered, total: summary.total }) }}</span>
                      @if (summary.filtered > 0 && !includeFiltered()) { <span>{{ filteredCountLabel(summary.filtered) }}</span> }
                    </div>
                    @if (summary.category.description) {
                      <p class="muted category-card-description">{{ catalogueText.categoryDescription(summary.category) }}</p>
                    }
                    <app-completion-progress [value]="summary.completionPercentage" />
                  </a>
                  <button
                    class="category-visibility-action"
                    type="button"
                    [attr.aria-label]="i18n.t('questionnaire.categories.hideAria', { category: catalogueText.categoryLabel(summary.category) })"
                    (click)="hideCategory(summary.category.id)"
                  >{{ i18n.t('questionnaire.categories.hide') }}</button>
                </article>
              }
            </section>
          } @else {
            <section class="panel all-hidden-panel">
              <h2>{{ i18n.t('questionnaire.categories.allHidden.title') }}</h2>
              <p class="muted">{{ i18n.t('questionnaire.categories.allHidden.description') }}</p>
              <button id="show-all-hidden-categories" class="button" type="button" (click)="showAllCategories()">{{ i18n.t('questionnaire.categories.showAll') }}</button>
            </section>
          }

          @if (hiddenSummaries().length > 0) {
            <section class="hidden-categories panel" aria-labelledby="hidden-categories-title">
              <header class="hidden-heading">
                <div>
                  <h2 id="hidden-categories-title">{{ i18n.t('questionnaire.categories.hiddenTitle') }}</h2>
                  <p class="muted">{{ i18n.t('questionnaire.categories.hiddenDescription') }}</p>
                </div>
                <button class="button secondary compact-action" type="button" (click)="showAllCategories()">{{ i18n.t('questionnaire.categories.showAll') }}</button>
              </header>
              <div class="hidden-list">
                @for (summary of hiddenSummaries(); track summary.category.id) {
                  <div class="hidden-row">
                    <span>{{ catalogueText.categoryLabel(summary.category) }}</span>
                    <button class="text-action" type="button" [attr.aria-label]="i18n.t('questionnaire.categories.showAria', { category: catalogueText.categoryLabel(summary.category) })" (click)="showCategory(summary.category.id)">{{ i18n.t('questionnaire.categories.show') }}</button>
                  </div>
                }
              </div>
            </section>
          }
        } @else if (catalogueStore.loading()) {
          <section class="panel"><h1>{{ i18n.t('common.questionnaire.loading.title') }}</h1><p class="muted">{{ i18n.t('common.questionnaire.loading.description') }}</p></section>
        } @else {
          <section class="panel"><h1>{{ i18n.t('common.questionnaire.unavailable.title') }}</h1><p class="muted">{{ i18n.t('common.questionnaire.unavailable.description') }}</p></section>
        }
      } @else {
        <section class="panel"><h1>{{ i18n.t('common.profileNotFound.title') }}</h1><p class="muted">{{ i18n.t('common.profileNotFound.description') }}</p></section>
      }
    </main>
  `,
  styles: `
    .categories-page { max-width: 78rem; }
    .categories-header {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(13rem, 18rem);
      gap: clamp(1rem, 2.5vw, 2rem);
      align-items: center;
      padding: 1rem 1.15rem;
    }
    /* Use the inherited body font scale, not rem-based text overrides. */
    .categories-intro { min-width: 0; text-align: left; }
    .categories-header .eyebrow { margin-bottom: 0.35rem; font-size: 0.78em; }
    .categories-header .categories-title {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      gap: 0.72rem;
      margin: 0;
      font-size: 2.6em;
      line-height: 1.1;
      letter-spacing: -0.045em;
      text-align: left;
    }
    .categories-title app-brand-mark { --brand-mark-size: 2.9rem; }
    .categories-title span { min-width: 0; overflow-wrap: anywhere; }
    .categories-header .lead {
      max-width: 46rem;
      margin: 0.52rem 0 0;
      font-size: 0.95em;
      line-height: 1.5;
    }
    .hidden-count { margin: 0.35rem 0 0; font-size: 0.85em; }
    .overall-progress {
      display: grid;
      gap: 0.42rem;
      padding: 0.7rem 0.78rem;
      border: 1px solid color-mix(in srgb, var(--border-strong) 48%, var(--neon-violet));
      border-radius: 0.72rem;
      background: color-mix(in srgb, var(--surface-elevated) 60%, transparent);
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.035);
    }
    .overall-progress-metrics { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0.35rem 0.75rem; }
    .overall-progress strong { font-size: 1.55em; line-height: 1.1; }
    .overall-progress span { min-width: 0; font-size: 0.85em; text-align: right; }
    .consent-note {
      margin: -0.15rem 0 0.7rem;
      padding: 0.62rem 0.78rem;
      border: 1px solid color-mix(in srgb, var(--focus-ring) 42%, transparent);
      border-radius: 0.55rem;
      background: color-mix(in srgb, var(--surface-elevated) 38%, transparent);
      color: var(--text-secondary);
      font-size: 0.8em;
      line-height: 1.48;
    }
    .history-note { margin: 0.35rem 0 0.65rem; font-size: 0.85em; }
    .questionnaire-filter-toggle { margin-bottom: 0.8rem; padding-block: 0.55rem; }
    .category-list {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.65rem;
      align-items: stretch;
    }
    .category-card {
      display: grid;
      grid-template-rows: 1fr auto;
      min-width: 0;
      border: 1px solid transparent;
      border-radius: 0.72rem;
      background: linear-gradient(color-mix(in srgb, var(--surface-panel) 91%, transparent), color-mix(in srgb, var(--surface-panel) 91%, transparent)) padding-box, var(--window-border-gradient-soft) border-box;
      transition: transform 140ms ease, box-shadow 140ms ease, background 140ms ease;
    }
    .category-card:hover, .category-card:focus-within {
      background: linear-gradient(color-mix(in srgb, var(--surface-elevated) 96%, transparent), color-mix(in srgb, var(--surface-elevated) 96%, transparent)) padding-box, var(--window-border-gradient) border-box;
      box-shadow: 0 0.55rem 1.4rem rgba(5, 10, 28, 0.18);
      transform: translateY(-1px);
    }
    .category-main-link {
      display: flex;
      flex-direction: column;
      gap: 0.38rem;
      min-width: 0;
      padding: 0.78rem 0.85rem 0.3rem;
      text-decoration: none;
    }
    .category-card-heading { display: flex; align-items: flex-start; justify-content: space-between; gap: 0.65rem; min-width: 0; }
    .category-card-heading h2 {
      min-width: 0;
      margin: 0;
      font-size: 1.05em;
      line-height: 1.2;
      letter-spacing: -0.018em;
    }
    .category-percentage { flex: 0 0 auto; font-size: 0.92em; line-height: 1.2; }
    .category-meta {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 0.2rem 0.6rem;
      color: var(--text-secondary);
      font-size: 0.76em;
      font-weight: 720;
      letter-spacing: 0.055em;
      line-height: 1.35;
      text-transform: uppercase;
    }
    .category-card-description {
      margin: 0 0 0.25rem;
      font-size: 0.88em;
      line-height: 1.45;
    }
    .category-main-link app-completion-progress { display: block; margin-top: auto; }
    .category-visibility-action {
      justify-self: end;
      margin: 0 0.48rem 0.2rem;
      min-width: 2.75rem;
      min-height: 1.65rem;
      padding: 0.18rem 0.28rem;
      border: 0;
      background: transparent;
      color: var(--text-secondary);
      cursor: pointer;
      font-size: 0.8em;
      line-height: 1.25;
      text-decoration: underline;
      text-underline-offset: 0.16em;
    }
    .category-visibility-action:hover, .category-visibility-action:focus-visible, .text-action:hover, .text-action:focus-visible { color: var(--text-primary); }
    .hidden-categories { margin-top: 1rem; padding: 0.9rem; }
    .hidden-heading { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; }
    .hidden-heading h2, .hidden-heading p { margin-top: 0; }
    .hidden-heading p { margin-bottom: 0; font-size: 0.9em; }
    .hidden-heading h2, .all-hidden-panel h2 { font-size: 1.25em; }
    .hidden-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 1rem; margin-top: 0.65rem; }
    .hidden-row { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 0.4rem 0; border-top: 1px solid var(--border-subtle); font-size: 0.9em; }
    .text-action { min-height: 1.75rem; padding: 0 0.2rem; border: 0; background: transparent; color: var(--text-secondary); cursor: pointer; text-decoration: underline; }
    .compact-action { min-height: 2.1rem; padding: 0.35rem 0.62rem; font-size: 0.85em; }
    .all-hidden-panel { display: grid; gap: 0.8rem; }
    .all-hidden-panel h2, .all-hidden-panel p { margin: 0; }
    .all-hidden-panel .button { width: fit-content; }
    @media (pointer: coarse) {
      .category-visibility-action, .text-action { min-height: 2.75rem; }
    }
    @media (prefers-reduced-motion: reduce) {
      .category-card { transition: none; }
      .category-card:hover, .category-card:focus-within { transform: none; }
    }
    @media (max-width: 1100px) {
      .categories-page { max-width: 66rem; }
      .category-list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 720px) {
      .categories-header { grid-template-columns: 1fr; gap: 0.65rem; padding: 0.85rem; }
      .categories-header .categories-title { font-size: 1.9em; }
      .categories-title app-brand-mark { --brand-mark-size: 2.55rem; }
      .overall-progress { padding: 0.62rem 0.68rem; }
      .overall-progress span { text-align: left; }
      .consent-note { margin-top: 0; }
      .category-list { grid-template-columns: 1fr; gap: 0.55rem; }
      .category-main-link { padding: 0.72rem 0.78rem 0.3rem; }
      .hidden-heading { flex-direction: column; }
      .hidden-list { grid-template-columns: 1fr; }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuestionnaireCategoriesPageComponent {
  readonly profileStore = inject(ProfileStore);
  readonly catalogueStore = inject(CatalogueStore);
  readonly i18n = inject(TranslationService);
  readonly catalogueText = inject(CatalogueTextService);
  private readonly questionnaireService = inject(QUESTIONNAIRE_SERVICE);
  private readonly preferences = inject(UiPreferencesService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);

  readonly profileId = findRouteParam(this.route, 'id') ?? '';
  readonly includeFiltered = signal(this.route.snapshot.queryParamMap.get('filtered') === '1');
  readonly profile = computed(() => this.profileStore.findById(this.profileId));
  readonly snapshot = computed(() => this.catalogueStore.snapshot());
  readonly hiddenCategoryIds = computed(() => this.preferences.hiddenCategoryIds(this.profileId));
  readonly allSummaries = computed(() => {
    const profile = this.profile(); const snapshot = this.snapshot();
    return profile && snapshot ? this.questionnaireService.getCategorySummaries(snapshot, profile, this.includeFiltered()) : [];
  });
  readonly summaries = computed(() => {
    const hidden = new Set(this.hiddenCategoryIds());
    return this.allSummaries().filter((summary) => !hidden.has(summary.category.id));
  });
  readonly hiddenSummaries = computed(() => {
    const hidden = new Set(this.hiddenCategoryIds());
    return this.allSummaries().filter((summary) => hidden.has(summary.category.id));
  });
  private readonly progress = computed(() => summarizeQuestionnaireProgress(this.summaries()));
  readonly totalAnswered = computed(() => this.progress().answered);
  readonly totalQuestions = computed(() => this.progress().total);
  readonly totalCompletionPercentage = computed(() => this.progress().percentage);
  readonly totalFiltered = computed(() => {
    const profile = this.profile(); const snapshot = this.snapshot();
    return profile && snapshot ? this.questionnaireService.getCategorySummaries(snapshot, profile, false, this.hiddenCategoryIds()).reduce((sum, item) => sum + item.filtered, 0) : 0;
  });
  readonly catalogueRelationship = computed(() => {
    const profile = this.profile(); const snapshot = this.snapshot();
    return profile && snapshot ? this.questionnaireService.getCatalogueRelationship(snapshot, profile) : 'current';
  });
  readonly unknownAnswerCount = computed(() => {
    const profile = this.profile(); const snapshot = this.snapshot();
    return profile && snapshot ? this.questionnaireService.countUnknownAnswers(snapshot, profile) : 0;
  });

  constructor() { void this.catalogueStore.initialize(); }

  hideCategory(categoryId: string): void {
    const visible = this.summaries();
    const index = visible.findIndex((summary) => summary.category.id === categoryId);
    const focusId = visible[index + 1]?.category.id ?? visible[index - 1]?.category.id;
    this.preferences.setCategoryHidden(this.profileId, categoryId, true);
    afterNextRender(() => {
      const target = focusId
        ? this.document.getElementById(`category-link-${focusId}`)
        : this.document.getElementById('show-all-hidden-categories');
      target?.focus();
    }, { injector: this.injector });
  }

  showCategory(categoryId: string): void {
    this.preferences.setCategoryHidden(this.profileId, categoryId, false);
    this.focusRestoredCategory(categoryId);
  }

  showAllCategories(): void {
    const firstHidden = this.hiddenSummaries()[0]?.category.id;
    this.preferences.showAllCategories(this.profileId);
    if (firstHidden) this.focusRestoredCategory(firstHidden);
  }

  private focusRestoredCategory(categoryId: string): void {
    afterNextRender(() => {
      this.document.getElementById(`category-link-${categoryId}`)?.focus();
    }, { injector: this.injector });
  }

  toggleFiltered(event: Event): void {
    const include = (event.target as HTMLInputElement).checked;
    this.includeFiltered.set(include);
    void this.router.navigate([], { relativeTo: this.route, queryParams: { filtered: include ? '1' : null }, queryParamsHandling: 'merge', replaceUrl: true });
  }

  hiddenCountLabel(count: number): string { return this.i18n.plural(count, 'questionnaire.categories.hiddenCount.one', 'questionnaire.categories.hiddenCount.other'); }
  unknownAnswersLabel(count: number): string { return this.i18n.plural(count, 'questionnaire.unknownAnswers.one', 'questionnaire.unknownAnswers.other'); }
  filteredExplanation(count: number): string { return this.i18n.plural(count, 'questionnaire.filteredExplanation.one', 'questionnaire.filteredExplanation.other'); }
  filteredCountLabel(count: number): string { return this.i18n.plural(count, 'questionnaire.filteredCount.one', 'questionnaire.filteredCount.other'); }
}
