import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { COMPARISON_OVERVIEW_POLICY, ComparisonOverview, SharedActivityId, SharedSemanticTheme } from '../../../application/comparison/comparison-overview';
import { CatalogueStore } from '../../core/state/catalogue.store';
import { COMPARISON_SERVICE } from '../../core/di/comparison-service.token';
import { ProfileStore } from '../../core/state/profile.store';
import { CatalogueTextService } from '../../i18n/catalogue/catalogue-text.service';
import { TranslationService } from '../../i18n/translation.service';
import { DIMENSION_COPY } from '../../shared/ui/semantic-dimension-copy';
import { BrandMarkComponent } from '../../shared/ui/brand-mark.component';
import { PointerGlowDirective } from '../../shared/ui/pointer-glow.directive';
import { ACTIVITY_IDEAS, categoryEditorial, themeEditorial } from './comparison-editorial-copy';


@Component({
  selector: 'app-profile-comparison-page',
  imports: [RouterLink, BrandMarkComponent, PointerGlowDirective],
  template: `
    <main class="page comparison-page">
      @if (profile(); as leftProfile) {
        <a class="back-link" [routerLink]="['/profiles', leftProfile.id]">{{ i18n.t('comparison.backProfile') }}</a>

        <header class="page-header comparison-header">
          <div>
            <p class="eyebrow">{{ i18n.t('comparison.eyebrow') }}</p>
            <h1 class="comparison-title"><app-brand-mark /><span>{{ i18n.t('comparison.title') }}</span></h1>
            <p class="muted lead">{{ i18n.t('comparison.description') }}</p>
          </div>
        </header>

        @if (catalogueStore.error()) {
          <p class="alert" role="alert">{{ i18n.t('common.questionnaire.unavailable.description') }}</p>
        }

        @if (otherProfiles().length === 0) {
          <section class="panel empty-state">
            <h2>{{ i18n.t('comparison.noSecond.title') }}</h2>
            <p class="muted">{{ i18n.t('comparison.noSecond.description') }}</p>
            <div class="button-row">
              <a class="button" routerLink="/profiles/new">{{ i18n.t('common.createProfile') }}</a>
              <a class="button secondary" routerLink="/profiles/import">{{ i18n.t('common.importProfile') }}</a>
            </div>
          </section>
        } @else if (selectedProfile(); as rightProfile) {
          <section class="panel comparison-selector" aria-labelledby="comparison-target-title">
            <h2 id="comparison-target-title">{{ i18n.t('comparison.profiles') }}</h2>
            <div class="profile-pair">
              <article class="profile-pair-card comparison-accent-card" data-accent="cyan" appPointerGlow>
                <span class="profile-monogram" aria-hidden="true">{{ initials(leftProfile.metadata.alias) }}</span>
                <div><p class="eyebrow">{{ i18n.t('common.firstProfile') }}</p><strong>{{ leftProfile.metadata.alias || i18n.t('common.untitledProfile') }}</strong></div>
              </article>
              <span class="profile-connection" aria-hidden="true"><i></i><b>✦</b><i></i></span>
              <article class="profile-pair-card comparison-accent-card" data-accent="rose" appPointerGlow>
                <span class="profile-monogram" aria-hidden="true">{{ initials(rightProfile.metadata.alias) }}</span>
                <div><p class="eyebrow">{{ i18n.t('common.secondProfile') }}</p><strong>{{ rightProfile.metadata.alias || i18n.t('common.untitledProfile') }}</strong></div>
              </article>
            </div>
            <label class="select-field"><span>{{ i18n.t('comparison.compareWith') }}</span>
              <select [value]="rightProfile.id" (change)="selectProfile($event)">
                @for (candidate of otherProfiles(); track candidate.id) {
                  <option [value]="candidate.id">{{ candidate.metadata.alias || i18n.t('common.untitledProfile') }}</option>
                }
              </select>
            </label>
          </section>

          @if (comparison(); as result) {
            @if (contextIssueMessage(result.contextIssues); as issueMessage) {
              <p class="alert" role="alert">{{ issueMessage }}</p>
            }

            <section class="panel comparison-hero comparison-accent-card" [attr.data-tone]="overviewTone(result)" appPointerGlow aria-labelledby="comparison-overview-title">
              <div class="comparison-hero-copy">
                <p class="eyebrow">{{ i18n.t('comparison.overview.score') }}</p>
                <h2 id="comparison-overview-title">{{ i18n.t('comparison.overview.title') }}</h2>
                <p class="comparison-reading">{{ overviewReading(result) }}</p>
                <p class="muted comparison-basis">{{ i18n.t('comparison.overview.basis', {
                  scored: result.scoredInteractionCount, practices: result.comparablePracticeCount,
                  categories: result.comparableCategoryCount, total: result.totalCategoryCount
                }) }}</p>
              </div>
              <div class="compatibility-dial" [style.--compatibility]="result.compatibilityPercentage ?? 0">
                <div><strong>{{ result.compatibilityPercentage === null ? '—' : result.compatibilityPercentage + '%' }}</strong>
                  <span>{{ i18n.t('comparison.overview.score') }}</span></div>
              </div>
            </section>

            <section class="panel comparison-section response-chart" aria-labelledby="response-chart-title">
              <h2 id="response-chart-title">{{ i18n.t('comparison.chart.title') }}</h2>
              @if (result.answeredInteractionCount > 0) {
                <div class="distribution-track" aria-hidden="true">
                  @for (segment of distribution(); track segment.key) {
                    <span [attr.data-accent]="segment.accent" [style.flex-grow]="segment.count"></span>
                  }
                </div>
                <div class="distribution-legend">
                  @for (segment of distribution(); track segment.key) {
                    <div class="distribution-item" [attr.data-accent]="segment.accent">
                      <span class="legend-dot" aria-hidden="true"></span><span>{{ i18n.t(segment.key) }}</span>
                      <strong>{{ segment.count }}</strong><small>{{ percentage(segment.count, result.answeredInteractionCount) }}%</small>
                      <div class="mini-track" aria-hidden="true"><span [style.width.%]="percentage(segment.count, result.answeredInteractionCount)"></span></div>
                    </div>
                  }
                </div>
                <p class="muted chart-legend">{{ i18n.t('comparison.chart.legend') }}</p>
              }
              <div class="coverage-chart"><span>{{ i18n.t('comparison.chart.coverage') }}</span><strong>{{ result.comparableCategoryCount }}/{{ result.totalCategoryCount }}</strong>
                <div class="mini-track" aria-hidden="true"><span [style.width.%]="percentage(result.comparableCategoryCount, result.totalCategoryCount)"></span></div>
              </div>
            </section>
            <section class="comparison-summary" [attr.aria-label]="i18n.t('comparison.summaryAria')">
              <article class="summary-card comparison-accent-card" data-accent="cyan" appPointerGlow><strong>{{ result.answeredInteractionCount }}</strong><span>{{ i18n.t('comparison.summary.answered') }}</span></article>
              <article class="summary-card comparison-accent-card" data-accent="mint" appPointerGlow><strong>{{ result.commonGroundCount }}</strong><span>{{ i18n.t('comparison.summary.commonGround') }}</span></article>
              <article class="summary-card comparison-accent-card" data-accent="amber" appPointerGlow><strong>{{ result.discussionCount }}</strong><span>{{ i18n.t('comparison.summary.discuss') }}</span></article>
              <article class="summary-card comparison-accent-card" data-accent="rose" appPointerGlow><strong>{{ result.boundaryCount }}</strong><span>{{ i18n.t('comparison.summary.boundaries') }}</span></article>
            </section>

            <section class="panel comparison-section" aria-labelledby="comparison-themes-title">
              <h2 id="comparison-themes-title">{{ i18n.t('comparison.themes.title') }}</h2>
              <p class="muted">{{ i18n.t('comparison.themes.description') }}</p>
              @if (result.sharedThemes.length) {
                <div class="shared-themes">
                  @for (theme of result.sharedThemes; track theme.dimension + ':' + (theme.direction ?? 0)) {
                    <article class="theme-card comparison-accent-card" [attr.data-accent]="themeStyle(theme).accent" appPointerGlow>
                      <p class="theme-kicker">{{ i18n.t('comparison.themes.match') }}</p>
                      <h3>{{ themeLabel(theme) }}</h3>
                      <div class="theme-meter" [attr.data-level]="theme.level" aria-hidden="true"><i></i><i></i><i></i></div>
                      <small class="meter-label">{{ i18n.t(themeLevelKey(theme)) }}</small>
                      <p class="theme-reading">{{ themeStyle(theme).reading[i18n.locale() === 'es' ? 0 : 1] }}</p>
                    </article>
                  }
                </div>
                <p class="muted chart-legend">{{ i18n.t('comparison.theme.legend') }}</p>
              } @else { <p class="muted">{{ i18n.t('comparison.themes.empty') }}</p> }
            </section>

            @if (result.sharedActivityIdeas.length) {
              <section class="panel comparison-section ideas-section" aria-labelledby="comparison-ideas-title">
                <p class="eyebrow">{{ i18n.t('comparison.ideas.eyebrow') }}</p>
                <h2 id="comparison-ideas-title">{{ i18n.t('comparison.ideas.title') }}</h2>
                <p class="muted">{{ i18n.t('comparison.ideas.description') }}</p>
                <div class="activity-ideas">
                  @for (id of result.sharedActivityIdeas; track id; let index = $index) {
                    <article class="activity-card comparison-accent-card" [attr.data-accent]="index % 2 === 0 ? 'rose' : 'violet'" appPointerGlow>
                      <p class="theme-kicker">{{ i18n.t('comparison.ideas.match') }}</p>
                      <h3>{{ practiceLabel(id) }}</h3>
                      <div class="idea-line" aria-hidden="true"></div>
                      <p>{{ activityReading(id) }}</p>
                    </article>
                  }
                </div>
              </section>
            }

            <section class="panel comparison-section" aria-labelledby="comparison-shared-title">
              <h2 id="comparison-shared-title">{{ i18n.t('comparison.shared.title') }}</h2>
              <p class="muted">{{ i18n.t('comparison.shared.description') }}</p>
              @for (group of result.sharedPractices.slice(0, 6); track group.categoryId) {
                <details class="shared-group">
                  <summary><span>{{ categoryLabel(group.categoryId) }}
                    @if (group.preliminary) { <small>{{ i18n.t('comparison.shared.preliminary') }}</small> }
                  </span><span>{{ i18n.t('comparison.shared.count', {count: group.practiceIds.length}) }}</span></summary>
                  <p class="shared-reading">{{ group.preliminary ? i18n.t('comparison.shared.initialReading') : categoryReading(group.categoryId, 'aligned', 0) }}</p>
                  <div class="shared-group-meter"><span>{{ i18n.t('comparison.shared.groupChart') }}</span><div class="mini-track" aria-hidden="true"><span [style.width.%]="percentage(group.practiceIds.length, totalSharedPractices())"></span></div></div>
                  <ul class="shared-practice-list">@for (practiceId of group.practiceIds.slice(0, 3); track practiceId) { <li><span class="match-symbol" aria-hidden="true">✓</span>{{ practiceLabel(practiceId) }}</li> }</ul>
                  @if (group.practiceIds.length > 3) { <details class="remaining-matches"><summary>{{ i18n.t('comparison.shared.remaining', {count: group.practiceIds.length - 3}) }}</summary>
                    <ul class="shared-practice-list">@for (practiceId of group.practiceIds.slice(3); track practiceId) { <li>{{ practiceLabel(practiceId) }}</li> }</ul>
                  </details> }
                </details>
              } @empty { <p class="muted">{{ i18n.t('comparison.shared.empty') }}</p> }
              @if (result.sharedPractices.length > 6) { <p class="muted chart-legend">{{ i18n.t('comparison.more.categories', {count: result.sharedPractices.length - 6}) }}</p> }
            </section>

            <section class="panel comparison-section" aria-labelledby="comparison-categories-title">
              <h2 id="comparison-categories-title">{{ i18n.t('comparison.categories.title') }}</h2>
              <div class="category-bands">
                @for (band of categoryBands(); track band.band) {
                  <section class="category-band" [attr.data-band]="band.band">
                    <div class="band-heading"><h3>{{ i18n.t(band.title) }}</h3><span class="band-count">{{ band.ids.length }}</span></div>
                    <p class="muted">{{ i18n.t(band.description) }}</p>
                    <div class="category-band-cards">
                      @for (id of band.ids.slice(0, band.band === 'aligned' ? 6 : 3); track id; let index = $index) {
                        <article class="category-mini-card comparison-accent-card" [attr.data-tone]="band.band" appPointerGlow>
                          <h4>{{ categoryLabel(id) }}</h4>
                          <div class="category-signal" aria-hidden="true"><i></i><i></i><i></i></div>
                          <p>{{ categoryReading(id, band.band, index) }}</p>
                        </article>
                      }
                    </div>
                    @if (band.ids.length > (band.band === 'aligned' ? 6 : 3)) {
                      <p class="muted chart-legend">{{ i18n.t('comparison.more.categories', {count: band.ids.length - (band.band === 'aligned' ? 6 : 3)}) }}</p>
                    }
                  </section>
                } @empty { <p class="muted">{{ i18n.t('comparison.categories.empty') }}</p> }
              </div>
              @if (result.limitedCategoryCount > 0) {
                <p class="muted category-note">{{ i18n.t('comparison.categories.limited', { count: result.limitedCategoryCount }) }}</p>
              }
              @if (result.totalCategoryCount > result.comparableCategoryCount) {
                <p class="muted category-note">{{ i18n.t('comparison.categories.unanswered', {count: result.totalCategoryCount - result.comparableCategoryCount}) }}</p>
              }
            </section>
            <details class="panel comparison-explanation">
              <summary>{{ i18n.t('comparison.overview.score') }}</summary>
              <p>{{ i18n.t('comparison.explanation') }}</p>
              <p>{{ i18n.t('comparison.overview.privacy') }}</p>
            </details>
          } @else if (catalogueStore.loading()) {
            <section class="panel"><h2>{{ i18n.t('comparison.loading.title') }}</h2><p class="muted">{{ i18n.t('comparison.loading.description') }}</p></section>
          }
        }
      } @else {
        <a class="back-link" routerLink="/">{{ i18n.t('dashboard.backProfiles') }}</a>
        <section class="panel"><h1>{{ i18n.t('common.profileNotFound.title') }}</h1><p class="muted">{{ i18n.t('common.profileNotFound.description') }}</p></section>
      }
    </main>
  `,
  styleUrl: './profile-comparison-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileComparisonPageComponent {
  readonly profileStore = inject(ProfileStore);
  readonly catalogueStore = inject(CatalogueStore);
  readonly i18n = inject(TranslationService);
  private readonly catalogueText = inject(CatalogueTextService);
  private readonly comparisonService = inject(COMPARISON_SERVICE);
  private readonly route = inject(ActivatedRoute);
  private readonly profileId = this.route.snapshot.paramMap.get('id') ?? '';

  readonly selectedProfileId = signal('');
  readonly profile = computed(() => this.profileStore.findById(this.profileId));
  readonly otherProfiles = computed(() => this.profileStore.profiles().filter((profile) => profile.id !== this.profileId));
  readonly selectedProfile = computed(() => {
    const profiles = this.otherProfiles();
    const requested = this.selectedProfileId();
    return profiles.find((profile) => profile.id === requested) ?? profiles[0];
  });
  readonly comparison = computed(() => {
    const snapshot = this.catalogueStore.snapshot();
    const left = this.profile();
    const right = this.selectedProfile();
    return snapshot && left && right ? this.comparisonService.compareOverview(snapshot, left, right) : undefined;
  });
  readonly totalSharedPractices = computed(() => this.comparison()?.sharedPractices.reduce((sum, group) => sum + group.practiceIds.length, 0) ?? 0);
  readonly distribution = computed(() => {
    const result = this.comparison();
    if (!result) return [];
    return [
      { key: 'comparison.chart.common', accent: 'mint', count: result.commonGroundCount - result.discussionCount },
      { key: 'comparison.chart.discuss', accent: 'amber', count: result.discussionCount },
      { key: 'comparison.chart.unshared', accent: 'violet', count: result.answeredInteractionCount - result.commonGroundCount - result.boundaryCount },
      { key: 'comparison.chart.boundaries', accent: 'rose', count: result.boundaryCount },
    ] as const;
  });
  readonly categoryBands = computed(() => {
    const categories = this.comparison()?.categories ?? [];
    const bands = [
      { band: 'aligned', title: 'comparison.categories.aligned', description: 'comparison.categories.alignedDescription' },
      { band: 'mixed', title: 'comparison.categories.mixed', description: 'comparison.categories.mixedDescription' },
      { band: 'distant', title: 'comparison.categories.distant', description: 'comparison.categories.distantDescription' },
    ] as const;
    return bands.map(band => ({ ...band, ids: categories.filter(category => category.band === band.band)
      .map(category => category.categoryId) })).filter(band => band.ids.length > 0);
  });

  constructor() {
    void this.catalogueStore.initialize();
  }

  selectProfile(event: Event): void {
    this.selectedProfileId.set((event.target as HTMLSelectElement).value);
  }

  contextIssueMessage(issues: ComparisonOverview['contextIssues']): string {
    if (issues.leftSexMissing && issues.rightSexMissing) return this.i18n.t('comparison.missingSex.both');
    if (issues.leftSexMissing) return this.i18n.t('comparison.missingSex.left');
    if (issues.rightSexMissing) return this.i18n.t('comparison.missingSex.right');
    return '';
  }

  initials(alias: string | undefined): string {
    return (alias ?? '').trim().split(/\s+/u).filter(Boolean).slice(0, 2).map(part => [...part][0] ?? '').join('').toLocaleUpperCase() || '✦';
  }

  percentage(count: number, total: number): number { return total > 0 ? Math.round(100 * count / total) : 0; }

  themeLevelKey(theme: SharedSemanticTheme): 'comparison.theme.clear' | 'comparison.theme.strong' | 'comparison.theme.veryStrong' {
    return theme.level === 'very-strong' ? 'comparison.theme.veryStrong' : theme.level === 'strong' ? 'comparison.theme.strong' : 'comparison.theme.clear';
  }

  overviewReading(result: ComparisonOverview): string {
    if (result.compatibilityPercentage === null) return this.i18n.t('comparison.overview.empty');
    if (result.scoredPracticeCount < COMPARISON_OVERVIEW_POLICY.categoryPracticeMinimum) return this.i18n.t('comparison.overview.early');
    return this.i18n.t(result.compatibilityPercentage >= COMPARISON_OVERVIEW_POLICY.aligned ? 'comparison.overview.high'
      : result.compatibilityPercentage <= COMPARISON_OVERVIEW_POLICY.distant ? 'comparison.overview.low' : 'comparison.overview.mid');
  }

  overviewTone(result: ComparisonOverview): 'aligned' | 'mixed' | 'distant' | 'unknown' {
    if (result.compatibilityPercentage === null || result.scoredPracticeCount < COMPARISON_OVERVIEW_POLICY.categoryPracticeMinimum) return 'unknown';
    return result.compatibilityPercentage >= COMPARISON_OVERVIEW_POLICY.aligned ? 'aligned'
      : result.compatibilityPercentage <= COMPARISON_OVERVIEW_POLICY.distant ? 'distant' : 'mixed';
  }

  themeStyle(theme: SharedSemanticTheme): ReturnType<typeof themeEditorial> { return themeEditorial(theme); }
  activityReading(id: SharedActivityId): string { return ACTIVITY_IDEAS[id][this.i18n.locale() === 'es' ? 0 : 1]; }
  categoryReading(id: string, band: 'aligned' | 'mixed' | 'distant', index: number): string {
    return categoryEditorial(id, band, index, this.i18n.locale() === 'es');
  }

  themeLabel(theme: SharedSemanticTheme): string {
    const copy = DIMENSION_COPY[theme.dimension];
    const index = this.i18n.locale() === 'es' ? 0 : 1;
    return theme.direction !== undefined && copy.poles
      ? copy.poles[theme.direction === -1 ? 0 : 1][index] : copy.label[index];
  }

  categoryLabel(categoryId: string): string {
    const category = this.catalogueStore.snapshot()?.catalogue.categories.find((candidate) => candidate.id === categoryId);
    return category ? this.catalogueText.categoryLabel(category) : categoryId;
  }

  practiceLabel(practiceId: string): string {
    const practice = this.catalogueStore.snapshot()?.catalogue.practices.find((candidate) => candidate.id === practiceId);
    return practice ? this.catalogueText.practiceLabel(practice) : practiceId;
  }

}
