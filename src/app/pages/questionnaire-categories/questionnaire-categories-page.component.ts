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
import { CompletionProgressComponent, completionColor } from '../../shared/ui/completion-progress.component';
import { PointerGlowDirective } from '../../shared/ui/pointer-glow.directive';
import { findRouteParam } from '../../shared/navigation/route-param';

@Component({
  selector: 'app-questionnaire-categories-page',
  imports: [RouterLink, BrandMarkComponent, CompletionProgressComponent, PointerGlowDirective],
  template: `
    <main class="questionnaire-modal-page categories-page">
      @if (profile()) {
        @if (snapshot()) {
          <header class="page-header categories-header">
            <div class="categories-intro">
              <p class="eyebrow">{{ i18n.t('questionnaire.category.eyebrow', { answered: totalAnswered(), total: totalQuestions() }) }}</p>
              <h1 class="categories-title">
                <app-brand-mark />
                <span>{{ i18n.t('questionnaire.categories.title') }}</span>
              </h1>
              <p class="muted lead">{{ i18n.t('questionnaire.categories.description') }}</p>
            </div>
            <div class="overall-progress">
              <div class="overall-progress-metrics">
                <strong [style.color]="completionColor(totalCompletionPercentage())">{{ totalCompletionPercentage() }}%</strong>
                <span class="muted">{{ i18n.t('questionnaire.progress', { answered: totalAnswered(), total: totalQuestions() }) }}</span>
              </div>
              <app-completion-progress [value]="totalCompletionPercentage()" />
            </div>
          </header>

          <details class="categories-information">
            <summary>{{ i18n.t('questionnaire.categories.information') }}</summary>
            <div class="categories-information-copy">
              <p>{{ i18n.t('questionnaire.categories.consentNotice') }}</p>
              <p>{{ i18n.t('questionnaire.categories.answerHelp') }}</p>
              @if (unknownAnswerCount() > 0) { <p>{{ unknownAnswersLabel(unknownAnswerCount()) }}</p> }
              @if (hiddenSummaries().length > 0) { <p>{{ hiddenCountLabel(hiddenSummaries().length) }}</p> }
            </div>
          </details>

          @if (profileStore.error()) { <p class="alert" role="alert">{{ i18n.t('common.profileStorageError') }}</p> }
          @if (catalogueRelationship() === 'profile-older') { <p class="alert">{{ i18n.t('questionnaire.profileOlder') }}</p> }
          @else if (catalogueRelationship() === 'profile-newer') { <p class="alert">{{ i18n.t('questionnaire.profileNewer') }}</p> }

          @if (totalFiltered() > 0) {
            <label class="check-field questionnaire-filter-toggle">
              <input type="checkbox" [checked]="includeFiltered()" (change)="toggleFiltered($event)" />
              <span><strong>{{ i18n.t('questionnaire.showFiltered') }}</strong><small>{{ filteredExplanation(totalFiltered()) }}</small></span>
            </label>
          }

          @if (summaries().length > 0) {
            <section class="category-list" [attr.aria-label]="i18n.t('questionnaire.categoriesAria')">
              @for (summary of summaries(); track summary.category.id) {
                <article class="category-card" appPointerGlow>
                  <a
                    class="category-main-link"
                    [id]="'category-link-' + summary.category.id"
                    [routerLink]="['/profiles', profileId, 'questionnaire', summary.category.id]"
                    [queryParams]="includeFiltered() ? { filtered: '1' } : null"
                  >
                    <div class="category-card-heading">
                      <h2>{{ catalogueText.categoryLabel(summary.category) }}</h2>
                      <strong class="category-percentage" [style.color]="completionColor(summary.completionPercentage)">{{ summary.completionPercentage }}%</strong>
                    </div>
                    @if (summary.category.description) {
                      <p class="muted category-card-description">{{ catalogueText.categoryDescription(summary.category) }}</p>
                    }
                    <div class="category-card-progress">
                      <div class="category-meta">
                        <span>{{ i18n.t('questionnaire.categoryProgress', { answered: summary.answered, total: summary.total }) }}</span>
                        @if (summary.filtered > 0 && !includeFiltered()) { <span>{{ filteredCountLabel(summary.filtered) }}</span> }
                      </div>
                      <app-completion-progress [value]="summary.completionPercentage" />
                    </div>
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
  styleUrl: './questionnaire-categories-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuestionnaireCategoriesPageComponent {
  readonly completionColor = completionColor;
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
