import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { AnalysisProfile } from '../../../../application/profile/analysis/profile-analysis';
import { SEMANTIC_ANALYSIS_SERVICE } from '../../../core/di/semantic-analysis-service.token';
import { DimensionResult } from '../../../../application/profile/analysis/vector-statistics';
import { affinityLabel, dimensionLabel, dimensionDescription, dimensionScoreLabel, dimensionReading, selectDimensionHighlights, hasComparableEvidence, hasSemanticEvidence } from '../analysis/semantic-presentation';
import { TranslationService } from '../../../i18n/translation.service';
import {
  SemanticAxisDefinition,
  SemanticCoordinateMapEntry,
  SemanticThemeEntry,
} from '../../../../application/profile/analysis/semantic-analysis';

@Component({
  selector: 'app-dashboard-semantic-map',
  template: `
    <article class="dashboard-chart-card dashboard-semantic-card">
      <header class="dashboard-chart-heading semantic-heading">
        <div>
          <h3>{{ i18n.t('dashboard.semantic.title') }}</h3>
          <p>{{ i18n.t('dashboard.semantic.description') }}</p>
        </div>
      </header>

      @if (hasEvidence()) {
        <section class="semantic-theme-panel" [attr.aria-label]="i18n.t('dashboard.semantic.themes')">
          <div class="semantic-panel-kicker semantic-dimension-heading">
            <div>
              <p class="semantic-kicker">{{ i18n.t('dashboard.semantic.themes') }}</p>
              <strong>{{ i18n.t('dashboard.semantic.inventory', { dimensions: themes().length, tags: semanticTagCount() }) }}</strong>
            </div>
            <small class="semantic-scale-inline-note">{{ text(
              'Cada barra resume un conjunto de preferencias distintas. 0% indica ausencia de afinidad positiva en lo respondido; no demuestra la preferencia contraria. 100% es el máximo ponderado.',
              'Each bar summarizes a set of distinct preferences. 0% means no positive affinity in the answered items; it does not establish an opposite preference. 100% is the weighted maximum.'
            ) }}</small>
          </div>

          <div class="semantic-theme-list">
            @for (entry of themes(); track entry.theme.id) {
              <div
                class="semantic-theme"
                [class.semantic-theme-empty]="entry.evidenceCount === 0"
                [attr.data-theme]="entry.theme.id"
              >
                <div class="semantic-theme-heading">
                  <div>
                    <strong>{{ themeLabel(entry) }}</strong>
                    <small>{{ themeDescription(entry) }}</small>
                  </div>
                  @if (entry.evidenceCount > 0) {
                    <span>{{ entry.score }}% · {{ dimensionAffinityLabel(entry.score) }}</span>
                  } @else {
                    <span class="semantic-no-score">{{ text('Sin datos', 'No data') }}</span>
                  }
                </div>

                <div class="semantic-spectrum-endpoints" aria-hidden="true">
                  <span><b>0%</b> {{ text('Sin afinidad', 'No affinity') }}</span>
                  <span><b>100%</b> {{ text('Afinidad máxima', 'Maximum affinity') }}</span>
                </div>
                <div class="semantic-spectrum" role="img" [attr.aria-label]="themeAriaLabel(entry)">
                  @if (entry.evidenceCount > 0) {
                    <span class="semantic-spectrum-marker" [style.left.%]="scorePosition(entry.score)" aria-hidden="true"></span>
                  }
                </div>

                <div class="semantic-theme-footer">
                  <small>{{ entry.evidenceCount > 0 ? evidenceLabel(entry.evidenceCount) : text('Aún no has respondido prácticas de esta dimensión', 'You have not answered practices in this dimension yet') }}</small>
                  @if (entry.evidenceCount > 0) {
                    <small>{{ entry.evidenceCount < 4 ? text('Pocas prácticas: lectura inicial', 'Few practices: initial reading') : text('Según lo respondido', 'Based on answered items') }}</small>
                  }
                </div>
              </div>
            }
          </div>
        </section>

        @if (coordinateMaps().length > 0) {
          <section class="semantic-relative-section" [attr.aria-label]="i18n.t('dashboard.semantic.coordinates')">
            <header class="semantic-relative-heading">
              <div>
                <p class="semantic-kicker">{{ i18n.t('dashboard.semantic.coordinates') }}</p>
                <h4>{{ text('Cuatro comparaciones rápidas', 'Four quick comparisons') }}</h4>
                <p>{{ text(
                  'Cada eje compara dos conjuntos de preferencias independientes. El centro indica puntuaciones parecidas, no un nivel alto de interés. Sólo se sitúa el marcador si hay respuestas en ambos lados y alguna afinidad positiva.',
                  'Each axis compares two independent sets of preferences. The center means similar scores, not high interest. A marker requires answers on both sides and some positive affinity.'
                ) }}</p>
              </div>
            </header>

            <div class="semantic-relative-groups">
              @for (entry of coordinateMaps(); track entry.map.id) {
                <article class="semantic-relative-group">
                  <header>
                    <strong>{{ coordinateMapLabel(entry) }}</strong>
                    <small>{{ evidenceLabel(entry.evidenceCount) }}</small>
                  </header>
                  <div class="semantic-relative-grid">
                    <div class="semantic-relative-axis">
                      <div class="semantic-relative-labels" aria-hidden="true">
                        <strong>{{ axisLabel(entry.map.x, 'low') }}</strong>
                        <span>{{ i18n.t('dashboard.semantic.coordinatesCenter') }}</span>
                        <strong>{{ axisLabel(entry.map.x, 'high') }}</strong>
                      </div>
                      <div class="semantic-relative-rail" role="img" [attr.aria-label]="relativeAxisAriaLabel(entry.x, entry.map.x, canCompare(entry.map.x, entry.xHasAffinity))">
                        <span class="semantic-relative-midline" aria-hidden="true"></span>
                        @if (canCompare(entry.map.x, entry.xHasAffinity)) {
                          <span class="semantic-relative-marker" [style.left.%]="coordinateLeft(entry.x)" aria-hidden="true"></span>
                        }
                      </div>
                      <small>{{ relativeAxisSummary(entry.x, entry.map.x, canCompare(entry.map.x, entry.xHasAffinity)) }}</small>
                    </div>

                    <div class="semantic-relative-axis">
                      <div class="semantic-relative-labels" aria-hidden="true">
                        <strong>{{ axisLabel(entry.map.y, 'low') }}</strong>
                        <span>{{ i18n.t('dashboard.semantic.coordinatesCenter') }}</span>
                        <strong>{{ axisLabel(entry.map.y, 'high') }}</strong>
                      </div>
                      <div class="semantic-relative-rail semantic-relative-rail-secondary" role="img" [attr.aria-label]="relativeAxisAriaLabel(entry.y, entry.map.y, canCompare(entry.map.y, entry.yHasAffinity))">
                        <span class="semantic-relative-midline" aria-hidden="true"></span>
                        @if (canCompare(entry.map.y, entry.yHasAffinity)) {
                          <span class="semantic-relative-marker semantic-relative-marker-secondary" [style.left.%]="coordinateLeft(entry.y)" aria-hidden="true"></span>
                        }
                      </div>
                      <small>{{ relativeAxisSummary(entry.y, entry.map.y, canCompare(entry.map.y, entry.yHasAffinity)) }}</small>
                    </div>
                  </div>
                </article>
              }
            </div>
          </section>

          <section class="semantic-coordinate-section" [attr.aria-label]="text('Mapas de coordenadas', 'Coordinate maps')">
            <div class="semantic-panel-kicker">
              <div>
                <p class="semantic-kicker">{{ text('Mapas de coordenadas', 'Coordinate maps') }}</p>
                <strong>{{ text('Las mismas comparaciones en dos ejes', 'The same comparisons on two axes') }}</strong>
              </div>
            </div>

            <div class="semantic-coordinate-grid">
              @for (entry of coordinateMaps(); track entry.map.id) {
                <article class="semantic-coordinate-card">
                  <header>
                    <strong>{{ coordinateMapLabel(entry) }}</strong>
                    <small>{{ evidenceLabel(entry.evidenceCount) }}</small>
                  </header>
                  @if (canCompare(entry.map.x, entry.xHasAffinity) && canCompare(entry.map.y, entry.yHasAffinity)) {
                  <div class="semantic-coordinate-plane" aria-hidden="true">
                    <span class="semantic-coordinate-axis axis-x" aria-hidden="true"></span>
                    <span class="semantic-coordinate-axis axis-y" aria-hidden="true"></span>
                    <span class="coordinate-label label-left">{{ axisLabel(entry.map.x, 'low') }}</span>
                    <span class="coordinate-label label-right">{{ axisLabel(entry.map.x, 'high') }}</span>
                    <span class="coordinate-label label-top">{{ axisLabel(entry.map.y, 'high') }}</span>
                    <span class="coordinate-label label-bottom">{{ axisLabel(entry.map.y, 'low') }}</span>
                    <span
                      class="semantic-coordinate-marker"
                      [style.left.%]="coordinateLeft(entry.x)"
                      [style.top.%]="coordinateTop(entry.y)"
                      aria-hidden="true"
                    ></span>
                  </div>
                  }
                  <div class="semantic-coordinate-summary">
                    <small>{{ relativeAxisAriaLabel(entry.x, entry.map.x, canCompare(entry.map.x, entry.xHasAffinity)) }}</small>
                    <small>{{ relativeAxisAriaLabel(entry.y, entry.map.y, canCompare(entry.map.y, entry.yHasAffinity)) }}</small>
                  </div>
                </article>
              }
            </div>
          </section>
        }

        <section class="semantic-highlight-panel" [attr.aria-label]="i18n.t('dashboard.semantic.highlights')">
          <div class="semantic-panel-kicker semantic-highlight-heading">
            <div>
              <p class="semantic-kicker">{{ i18n.t('dashboard.semantic.highlights') }}</p>
              <strong>{{ text('Tus resultados destacados; cada concepto mide algo distinto', 'Highlighted results; each concept measures something different') }}</strong>
            </div>
          </div>

          <p class="semantic-highlight-description">{{ text('En las dimensiones con dos direcciones, el signo indica cuál predomina; no indica rechazo. Las demás usan una escala de afinidad del 0 al 100%.', 'For dimensions with two directions, the sign indicates which predominates, not rejection. Other dimensions use an affinity scale from 0 to 100%.') }}</p>
          @if (dimensionHighlights().length > 0) {
            <div class="semantic-highlight-grid">
              @for (entry of dimensionHighlights(); track entry.dimension) {
                <article class="semantic-highlight">
                  <div class="semantic-highlight-topline">
                    <strong>{{ coordinateLabel(entry) }}</strong>
                    <span>{{ coordinateScore(entry) }}</span>
                  </div>
                  <span class="semantic-highlight-diagnosis">{{ coordinateReading(entry) }}</span>
                  <p class="semantic-highlight-description">{{ coordinateDescription(entry) }}</p>
                  <small>{{ evidenceLabel(entry.practiceCount) }} @if (entry.practiceCount < 4) { · {{ text('Lectura inicial', 'Initial reading') }} }</small>
                </article>
              }
            </div>
          } @else {
            <p class="semantic-highlight-empty">{{ text('Todavía no hay resultados destacados con afinidad positiva o dirección neta.', 'No highlighted results with positive affinity or a net direction yet.') }}</p>
          }
          @if (dimensions().length > 0) {
            <details class="semantic-dimension-details">
              <summary>{{ text('Consultar las 49 dimensiones', 'View all 49 dimensions') }}</summary>
              <p>{{ text('Los valores con signo comparan dos direcciones. Un 0% neto puede ocultar afinidades en ambas; no significa rechazo. La cobertura indica cuánto se ha respondido del peso aplicable a esa dimensión.', 'Signed values compare two directions. A net 0% may conceal affinity for both; it does not mean rejection. Coverage indicates how much applicable weight has been answered.') }}</p>
              <div class="semantic-highlight-grid">
                @for (entry of dimensions(); track entry.dimension) {
                  <article class="semantic-highlight">
                    <div class="semantic-highlight-topline">
                      <strong>{{ coordinateLabel(entry) }}</strong>
                      <span>{{ coordinateScore(entry) }}</span>
                    </div>
                    <span class="semantic-highlight-diagnosis">{{ coordinateReading(entry) }}</span>
                    <p class="semantic-highlight-description">{{ coordinateDescription(entry) }}</p>
                    <small>{{ evidenceLabel(entry.practiceCount) }} · {{ text('Cobertura', 'Coverage') }}: {{ entry.coverage === null ? text('No aplicable', 'Not applicable') : roundedCoverage(entry.coverage) }}</small>
                  </article>
                }
              </div>
            </details>
          }
        </section>

        <p class="semantic-note">{{ i18n.t('dashboard.semantic.note') }}</p>
      } @else {
        <div class="dashboard-chart-empty semantic-empty">
          <span aria-hidden="true">◇</span>
          <p>{{ i18n.t('dashboard.semantic.empty') }}</p>
        </div>
      }
    </article>
  `,
  styles: `:host { display: block; min-width: 0; }`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardSemanticMapComponent {
  readonly profile = input<AnalysisProfile | undefined>();
  readonly i18n = inject(TranslationService);

  private readonly analysisService = inject(SEMANTIC_ANALYSIS_SERVICE);
  private readonly analysis = computed(() => this.analysisService.analyze(this.profile()));
  readonly insights = computed(() => this.analysis().insights);
  readonly themes = computed(() => this.analysis().themes);
  readonly dimensions = computed(() => this.analysis().dimensions ?? []);
  readonly dimensionHighlights = computed(() => selectDimensionHighlights(this.dimensions()));
  readonly coordinateMaps = computed(() =>
    this.analysis().coordinateMaps.filter((entry) => entry.evidenceCount >= 3),
  );
  readonly semanticTagCount = computed(() => this.analysis().tagCount);
  readonly hasEvidence = computed(() => hasSemanticEvidence(this.dimensions(), this.themes()));

  themeLabel(entry: SemanticThemeEntry): string {
    return this.i18n.locale() === 'es' ? entry.theme.es : entry.theme.en;
  }

  themeDescription(entry: SemanticThemeEntry): string {
    return this.i18n.locale() === 'es' ? entry.theme.descriptionEs : entry.theme.descriptionEn;
  }

  coordinateLabel(entry: DimensionResult): string { return dimensionLabel(entry, this.i18n.locale() === 'es'); }
  coordinateDescription(entry: DimensionResult): string { return dimensionDescription(entry, this.i18n.locale() === 'es'); }
  coordinateScore(entry: DimensionResult): string { return dimensionScoreLabel(entry, this.i18n.locale() === 'es'); }
  coordinateReading(entry: DimensionResult): string { return dimensionReading(entry, this.i18n.locale() === 'es'); }
  roundedCoverage(value: number): string { return Math.round(value) + '%'; }

  canCompare(axis: SemanticAxisDefinition, hasAffinity: boolean): boolean {
    return hasAffinity && hasComparableEvidence(axis, this.insights());
  }

  coordinateMapLabel(entry: SemanticCoordinateMapEntry): string {
    return this.i18n.locale() === 'es' ? entry.map.es : entry.map.en;
  }

  axisLabel(axis: SemanticAxisDefinition, side: 'low' | 'high'): string {
    if (this.i18n.locale() === 'es') return side === 'low' ? axis.lowEs : axis.highEs;
    return side === 'low' ? axis.lowEn : axis.highEn;
  }

  dimensionAffinityLabel(score: number): string {
    return affinityLabel(score, this.i18n.locale() === 'es');
  }

  scorePosition(score: number): number {
    return Math.max(0, Math.min(100, score));
  }

  coordinateLeft(value: number): number {
    return Math.max(5, Math.min(95, 50 + value * 0.45));
  }

  coordinateTop(value: number): number {
    return Math.max(5, Math.min(95, 50 - value * 0.45));
  }

  relativeDiagnosis(value: number, axis: SemanticAxisDefinition): string {
    const magnitude = Math.abs(value);
    if (magnitude < 7) return this.text('Puntuaciones similares', 'Similar scores');
    const target = this.axisLabel(axis, value < 0 ? 'low' : 'high');
    if (magnitude < 22) return this.text(`Ligera inclinación hacia ${target}`, `Slight lean toward ${target}`);
    if (magnitude < 45) return this.text(`Tendencia hacia ${target}`, `Tendency toward ${target}`);
    return this.text(`Tendencia clara hacia ${target}`, `Clear tendency toward ${target}`);
  }

  themeAriaLabel(entry: SemanticThemeEntry): string {
    if (entry.evidenceCount === 0) return `${this.themeLabel(entry)} · ${this.text('sin datos', 'no data')}`;
    return `${this.themeLabel(entry)} · ${entry.score}% · ${this.dimensionAffinityLabel(entry.score)} · ${this.evidenceLabel(entry.evidenceCount)}`;
  }

  relativeAxisSummary(value: number, axis: SemanticAxisDefinition, hasAffinity: boolean): string {
    return hasAffinity
      ? this.relativeDiagnosis(value, axis)
      : this.text('Sin respuestas comparables o sin afinidad positiva', 'No comparable answers or no positive affinity');
  }

  relativeAxisAriaLabel(value: number, axis: SemanticAxisDefinition, hasAffinity: boolean): string {
    return `${this.axisLabel(axis, 'low')} ↔ ${this.axisLabel(axis, 'high')}: ${this.relativeAxisSummary(value, axis, hasAffinity)}`;
  }

  evidenceLabel(count: number): string {
    return this.i18n.plural(
      count,
      'dashboard.semantic.evidence.one',
      'dashboard.semantic.evidence.other',
    );
  }

  text(es: string, en: string): string {
    return this.i18n.locale() === 'es' ? es : en;
  }

}
