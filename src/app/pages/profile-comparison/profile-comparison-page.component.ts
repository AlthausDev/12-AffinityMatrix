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
import { ComparisonChartsComponent } from './comparison-charts.component';
import { ComparisonAffinityListComponent } from './comparison-affinity-list.component';
import { ComparisonReadingComponent } from './comparison-reading.component';
import { ComparisonNavigationComponent } from './comparison-navigation.component';


@Component({
  selector: 'app-profile-comparison-page',
  imports: [RouterLink, BrandMarkComponent, PointerGlowDirective, ComparisonChartsComponent, ComparisonAffinityListComponent, ComparisonReadingComponent, ComparisonNavigationComponent],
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
          <section id="comparison-profiles" class="panel comparison-selector" aria-labelledby="comparison-target-title">
            <div class="pair-heading">
              <div><h2 id="comparison-target-title">{{ i18n.t('comparison.profiles') }}</h2><p>{{ i18n.t('comparison.pair.subtitle') }}</p></div>
              <label class="select-field"><span>{{ i18n.t('comparison.compareWith') }}</span>
                <select [value]="rightProfile.id" (change)="selectProfile($event)">
                  @for (candidate of otherProfiles(); track candidate.id) {
                    <option [value]="candidate.id">{{ candidate.metadata.alias || i18n.t('common.untitledProfile') }}</option>
                  }
                </select>
              </label>
            </div>
            <div class="profile-pair">
              <a class="profile-pair-card comparison-accent-card" data-accent="cyan" appPointerGlow [routerLink]="['/profiles', leftProfile.id]">
                <span class="profile-monogram" aria-hidden="true">{{ initials(leftProfile.metadata.alias) }}</span>
                <div><p class="eyebrow">{{ i18n.t('common.firstProfile') }}</p><strong>{{ leftProfile.metadata.alias || i18n.t('common.untitledProfile') }}</strong><small>{{ i18n.t('comparison.pair.open') }} ↗</small></div>
              </a>
              <span class="profile-connection" aria-hidden="true"><i></i><b>✦</b><i></i></span>
              <a class="profile-pair-card comparison-accent-card" data-accent="rose" appPointerGlow [routerLink]="['/profiles', rightProfile.id]">
                <span class="profile-monogram" aria-hidden="true">{{ initials(rightProfile.metadata.alias) }}</span>
                <div><p class="eyebrow">{{ i18n.t('common.secondProfile') }}</p><strong>{{ rightProfile.metadata.alias || i18n.t('common.untitledProfile') }}</strong><small>{{ i18n.t('comparison.pair.open') }} ↗</small></div>
              </a>
            </div>
          </section>

          @if (comparison(); as result) {
            @if (contextIssueMessage(result.contextIssues); as issueMessage) {
              <p class="alert" role="alert">{{ issueMessage }}</p>
            }

            <app-comparison-navigation [hasIdeas]="result.sharedActivityIdeas.length > 0" />
            <section id="comparison-global" class="panel comparison-hero comparison-accent-card" [attr.data-tone]="overviewTone(result)" appPointerGlow aria-labelledby="comparison-overview-title">
              <div class="comparison-hero-copy">
                <p class="eyebrow">{{ i18n.t('comparison.overview.score') }}</p>
                <h2 id="comparison-overview-title">{{ i18n.t('comparison.overview.title') }}</h2>
                <p class="comparison-reading">{{ overviewReading(result) }}</p>
                @if (summaryCategories().length) {
                  <p class="hero-detail">{{ i18n.t('comparison.hero.categories',{categories:summaryCategories().join(' · ')}) }}</p>
                }
                @if (summaryPractices().length) {
                  <p class="hero-detail">{{ i18n.t('comparison.hero.practices',{practices:summaryPractices().join(' · ')}) }}</p>
                }
                @if (result.discovery.opportunityCount) {
                  <p class="hero-detail">{{ i18n.t('comparison.hero.curiosity',{count:result.discovery.opportunityCount}) }}</p>
                }
                <p class="muted comparison-basis">{{ i18n.t('comparison.overview.basis', {
                  scored: result.scoredInteractionCount, practices: result.comparablePracticeCount,
                  categories: result.comparableCategoryCount, total: result.totalCategoryCount
                }) }}</p>
              </div>
              <div class="compatibility-dial" [style.--compatibility]="result.compatibilityPercentage ?? 0">
                <div><strong>{{ result.compatibilityPercentage === null ? '—' : result.compatibilityPercentage + '%' }}</strong>
                  <span>{{ i18n.t('comparison.overview.score') }}</span></div>
              </div>
              <div class="hero-facts">
                <div><strong>{{ result.practiceAffinity.practices.length }}</strong><span>{{ i18n.t('comparison.hero.matches') }}</span></div>
                <div><strong>{{ highInterestCount() }}</strong><span>{{ i18n.t('comparison.quick.highInterest') }}</span></div>
                <div><strong>{{ result.discovery.opportunityCount }}</strong><span>{{ i18n.t('comparison.quick.discoveryCount') }}</span></div>
                <div><strong>{{ result.comparableCategoryCount }}/{{ result.totalCategoryCount }}</strong><span>{{ i18n.t('comparison.quick.coverage') }}</span></div>
              </div>
            </section>

            <app-comparison-charts id="comparison-graphs" [result]="result" />
            <app-comparison-affinity-list id="comparison-affinities" [summary]="result.practiceAffinity" [interestDetails]="result.interestDetails" [leftAlias]="leftProfile.metadata.alias || i18n.t('common.firstProfile')" [rightAlias]="rightProfile.metadata.alias || i18n.t('common.secondProfile')" />

            <section id="comparison-themes" class="panel comparison-section" aria-labelledby="comparison-themes-title">
              <h2 id="comparison-themes-title">{{ i18n.t('comparison.themes.title') }}</h2>
              <p class="muted">{{ i18n.t('comparison.themes.description') }}</p>
              @if (result.sharedThemes.length) {
                <div class="shared-themes">
                  @for (theme of result.sharedThemes; track theme.dimension + ':' + (theme.direction ?? 0)) {
                    <article class="theme-card" [attr.data-accent]="themeStyle(theme).accent">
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
              <section id="comparison-ideas" class="panel comparison-section ideas-section" aria-labelledby="comparison-ideas-title">
                <p class="eyebrow">{{ i18n.t('comparison.ideas.eyebrow') }}</p>
                <h2 id="comparison-ideas-title">{{ i18n.t('comparison.ideas.title') }}</h2>
                <p class="muted">{{ i18n.t('comparison.ideas.description') }}</p>
                <div class="activity-ideas">
                  @for (id of result.sharedActivityIdeas; track id; let index = $index) {
                    <article class="activity-card" [attr.data-accent]="index % 2 === 0 ? 'rose' : 'violet'">
                      <span class="idea-number" aria-hidden="true">{{ index + 1 }}</span>
                      <div class="idea-title"><h3>{{ practiceLabel(id) }}</h3><small>{{ activityCategory(id) }}</small></div>
                      <p>{{ activityReading(id) }}</p>
                    </article>
                  }
                </div>
              </section>
            }

            <app-comparison-reading id="comparison-discoveries" mode="discovery" [result]="result" [leftAlias]="leftProfile.metadata.alias || i18n.t('common.firstProfile')" [rightAlias]="rightProfile.metadata.alias || i18n.t('common.secondProfile')" />

            <section id="comparison-categories" class="panel comparison-section" aria-labelledby="comparison-categories-title">
              <h2 id="comparison-categories-title">{{ i18n.t('comparison.categories.title') }}</h2>
              <div class="category-bands">
                @for (band of categoryBands(); track band.band) {
                  <section class="category-band" [attr.data-band]="band.band">
                    <div class="band-heading"><h3>{{ i18n.t(band.title) }}</h3><span class="band-count">{{ band.ids.length }}</span></div>
                    <p class="muted">{{ i18n.t(band.description) }}</p>
                    <div class="category-band-cards">
                      @for (id of band.ids; track id; let index = $index) {
                        <article class="category-mini-card" [attr.data-tone]="band.band" [id]="'comparison-category-' + id">
                          <h4>{{ categoryLabel(id) }}</h4>
                          @let score = result.discovery.categoryScores[id];
                          @if (score !== undefined) {
                            <div class="aligned-score"><strong>{{ score }}%</strong><span>{{ i18n.t('comparison.overview.score') }}</span></div>
                            <div class="aligned-track" aria-hidden="true"><span [style.width.%]="score"></span></div>
                          } @else { <div class="category-signal" aria-hidden="true"><i></i><i></i><i></i></div> }
                          <p>{{ categoryReading(id, band.band, index) }}</p>
                        </article>
                      }
                    </div>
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
            <app-comparison-reading id="comparison-differences" mode="differences" [result]="result" [leftAlias]="leftProfile.metadata.alias || i18n.t('common.firstProfile')" [rightAlias]="rightProfile.metadata.alias || i18n.t('common.secondProfile')" />
            <details id="comparison-method" class="panel comparison-explanation">
              <summary>{{ i18n.t('comparison.overview.score') }}</summary>
              <p>{{ i18n.t('comparison.explanation') }}</p>
              <p>{{ i18n.t('comparison.overview.privacy') }}</p>
              <p>{{ i18n.t('comparison.detail.note') }}</p>
              <p>{{ i18n.t('comparison.affinity.formula') }}</p>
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
  styleUrls: ['./profile-comparison-page.css', './comparison-editorial.css'],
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
  readonly highInterestCount = computed(() =>
    this.comparison()?.discovery.intensityBands.find(row => row.band === 'high')?.count ?? 0);
  readonly summaryCategories = computed(() => (this.comparison()?.categories ?? []).filter(row => row.band === 'aligned').slice(0,3).map(row => this.categoryLabel(row.categoryId)));
  readonly summaryPractices = computed(() => {
    const result = this.comparison();
    if (!result) return [];
    const aligned = new Set(result.categories.filter(row => row.band === 'aligned').map(row => row.categoryId));
    const matches = result.practiceAffinity.practices.filter(row => aligned.has(row.categoryId) && row.percentage >= 78 && !row.conditional && !row.exploratory && !row.partial);
    return matches.filter((row,index) => matches.findIndex(other => other.categoryId === row.categoryId) === index)
      .slice(0,3).map(row => this.practiceLabel(row.practiceId));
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
    return (alias ?? '').trim().split(/[^\p{L}\p{N}]+/u).filter(Boolean).slice(0, 2).map(part => [...part][0] ?? '').join('').toLocaleUpperCase() || '✦';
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
  activityCategory(id: SharedActivityId): string {
    const practice = this.catalogueStore.snapshot()?.catalogue.practices.find(item => item.id === id);
    return practice ? this.categoryLabel(practice.categoryId) : '';
  }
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
