import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { AnalysisProfile } from '../../../../application/profile/analysis/profile-analysis';
import { SEMANTIC_ANALYSIS_SERVICE } from '../../../core/di/semantic-analysis-service.token';
import { DimensionResult } from '../../../../application/profile/analysis/vector-statistics';
import { affinityLabel, dimensionLabel, dimensionDescription, dimensionScoreLabel, dimensionReading, dimensionEvidenceNote, relativeEvidenceNote, selectDimensionHighlights, orderDimensionsBySimilarity, remainingDimensions, hasComparableEvidence, hasSemanticEvidence, DIMENSION_COPY, MetricMapPoint, selectMetricMapPoints, resolveMetricPoint } from '../analysis/semantic-presentation';
import { TranslationService } from '../../../i18n/translation.service';
import { PointerGlowDirective } from '../../../shared/ui/pointer-glow.directive';
import {
  SemanticAxisDefinition,
  SemanticCoordinateMapEntry,
  SemanticThemeEntry,
} from '../../../../application/profile/analysis/semantic-analysis';

@Component({
  selector: 'app-dashboard-semantic-map',
  imports: [PointerGlowDirective],
  template: `
    <article class="dashboard-chart-card dashboard-semantic-card">
      <header class="dashboard-chart-heading semantic-heading">
        <div>
          <h3>{{ i18n.t('dashboard.semantic.title') }}</h3>
        </div>
      </header>

      @if (hasEvidence()) {
        @if (coordinateMaps().length > 0) {
          <section class="semantic-relative-section" [attr.aria-label]="i18n.t('dashboard.semantic.coordinates')">
            <header class="semantic-relative-heading">
              <div>
                <p class="semantic-kicker">{{ i18n.t('dashboard.semantic.coordinates') }}</p>
                <p>{{ text(
                  'El centro indica afinidades similares cuando hay respuestas comparables e interés positivo.',
                  'The center indicates similar affinities when comparable answers and positive interest are present.'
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

        }

        <section class="semantic-highlight-panel" [attr.aria-label]="i18n.t('dashboard.semantic.highlights')">
          <div class="semantic-panel-kicker semantic-highlight-heading">
            <div>
              <p class="semantic-kicker">{{ i18n.t('dashboard.semantic.highlights') }}</p>
            </div>
          </div>

          @if (dimensionHighlights().length > 0) {
            <div class="semantic-highlight-grid">
              @for (entry of dimensionHighlights(); track entry.dimension; let i = $index) {
                <article class="semantic-highlight" appPointerGlow [style.--dimension-index]="i">
                  <div class="semantic-highlight-topline">
                    <strong>{{ coordinateLabel(entry) }}</strong>
                    <span>{{ coordinateScore(entry) }}</span>
                  </div>
                  <span class="semantic-highlight-diagnosis">{{ coordinateReading(entry) }}</span>
                  <p class="semantic-highlight-description">{{ coordinateDescription(entry) }}</p>
                  @if (coordinateEvidenceNote(entry); as note) {
                    <small class="muted">{{ note }}</small>
                  }
                  <footer class="semantic-highlight-footer">
                    <small>{{ evidenceLabel(entry.practiceCount) }}</small>
                    <small>{{ text('Cobertura', 'Coverage') }}: {{ entry.coverage === null ? text('No aplicable', 'Not applicable') : roundedCoverage(entry.coverage) }}</small>
                  </footer>
                </article>
              }
            </div>
          } @else {
            <p class="semantic-highlight-empty">{{ text('Todavía no hay tendencias destacadas.', 'No highlighted tendencies yet.') }}</p>
          }
          @if (otherDimensions().length > 0) {
            <details class="semantic-dimension-details">
              <summary>{{ text('Consultar las demás dimensiones', 'View remaining dimensions') }} ({{ otherDimensions().length }})</summary>
              <p>{{ text('El signo indica la dirección en los ejes bipolares. En las demás dimensiones, la etiqueta resume el interés y el porcentaje indica su intensidad; no es una comparación entre dimensiones.', 'The sign indicates direction on bipolar axes. In other dimensions, the label summarizes the interest and the percentage shows its strength; it is not a comparison between dimensions.') }}</p>
              <div class="semantic-highlight-grid">
                @for (entry of otherDimensions(); track entry.dimension; let i = $index) {
                  <article class="semantic-highlight" appPointerGlow [style.--dimension-index]="dimensionHighlights().length + i">
                    <div class="semantic-highlight-topline">
                      <strong>{{ coordinateLabel(entry) }}</strong>
                      <span>{{ coordinateScore(entry) }}</span>
                    </div>
                    <span class="semantic-highlight-diagnosis">{{ coordinateReading(entry) }}</span>
                    <p class="semantic-highlight-description">{{ coordinateDescription(entry) }}</p>
                  @if (coordinateEvidenceNote(entry); as note) {
                    <small class="muted">{{ note }}</small>
                  }
                    <footer class="semantic-highlight-footer">
                      <small>{{ evidenceLabel(entry.practiceCount) }}</small>
                      <small>{{ text('Cobertura', 'Coverage') }}: {{ entry.coverage === null ? text('No aplicable', 'Not applicable') : roundedCoverage(entry.coverage) }}</small>
                    </footer>
                  </article>
                }
              </div>
            </details>
          }
        </section>

        <section class="semantic-theme-panel" [attr.aria-label]="i18n.t('dashboard.semantic.themes')">
          <div class="semantic-panel-kicker semantic-dimension-heading">
            <div>
              <p class="semantic-kicker">{{ i18n.t('dashboard.semantic.themes') }}</p>
            </div>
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
                  <small>{{ entry.evidenceCount > 0 ? evidenceLabel(entry.evidenceCount) : text('Sin prácticas respondidas', 'No answered practices') }}</small>
                </div>
              </div>
            }
          </div>
        </section>

        @if (metricPoints().length > 0) {
          <section class="semantic-coordinate-section" [attr.aria-label]="text('Mapa de preferencias', 'Preference map')">
            <div class="semantic-panel-kicker">
              <p class="semantic-kicker">{{ text('Mapa de preferencias', 'Preference map') }}</p>
            </div>
            <div class="semantic-metric-legend" role="group" [attr.aria-label]="text('Seleccionar dimensión', 'Select dimension')">
              @for (point of metricPoints(); track point.dimension; let i = $index) {
                <button type="button" class="semantic-metric-chip"
                  [attr.aria-pressed]="activeMetricPoint()?.dimension === point.dimension"
                  [attr.data-metric-index]="i + 1"
                  (click)="selectedMetricDimension.set(point.dimension)">
                  <span class="semantic-metric-index" aria-hidden="true">{{ i + 1 }}</span>
                  <span>{{ metricLabel(point) }}</span>
                </button>
              }
            </div>
            <div class="semantic-coordinate-grid">
              @for (chart of metricCharts; track chart.key) {
                <article class="semantic-coordinate-card semantic-metric-card">
                  <header><strong>{{ text(chart.titleEs, chart.titleEn) }}</strong></header>
                  <small>{{ text(chart.descriptionEs, chart.descriptionEn) }}</small>
                  <div class="semantic-metric-frame">
                    <div class="semantic-metric-y-title">{{ text(chart.labelEs, chart.labelEn) }}</div>
                    <div class="semantic-metric-y-ticks" aria-hidden="true"><span>100%</span><span>50%</span><span>0%</span></div>
                    <div class="semantic-metric-plane" role="group"
                      [attr.aria-label]="metricChartAriaLabel(chart.key)">
                      <div class="semantic-metric-inner">
                        @for (point of metricPoints(); track point.dimension; let i = $index) {
                          <button type="button" class="semantic-metric-point"
                            [class.is-selected]="activeMetricPoint()?.dimension === point.dimension"
                            [attr.data-metric-index]="i + 1"
                            [attr.aria-pressed]="activeMetricPoint()?.dimension === point.dimension"
                            [attr.aria-label]="metricLabel(point) + ': ' + roundedCoverage(point.affinity) + ' · ' + text(chart.labelEs, chart.labelEn) + ' ' + roundedCoverage(point[chart.key])"
                            [style.left.%]="point.affinity" [style.bottom.%]="point[chart.key]"
                            (click)="selectedMetricDimension.set(point.dimension)">{{ i + 1 }}</button>
                        }
                      </div>
                    </div>
                    <div class="semantic-metric-x-ticks" aria-hidden="true"><span>0%</span><span>50%</span><span>100%</span></div>
                    <div class="semantic-metric-x-title">{{ text('Cuánto te gusta', 'How much you like it') }}</div>
                  </div>
                </article>
              }
            </div>
            @if (activeMetricPoint(); as point) {
              <div class="semantic-metric-reading" aria-live="polite">
                <div class="semantic-metric-reading-copy">
                  <strong>{{ metricLabel(point) }}</strong>
                  <p>{{ metricDescription(point) }}</p>
                </div>
                <dl class="semantic-metric-values">
                  <div><dt>{{ text('Cuánto te gusta', 'How much you like it') }}</dt><dd>{{ roundedCoverage(point.affinity) }}</dd></div>
                  <div><dt>{{ text('Amplitud del interés', 'Breadth of interest') }}</dt><dd>{{ roundedCoverage(point.amplitude) }}</dd></div>
                  <div><dt>{{ text('Contraste entre valoraciones', 'Contrast between ratings') }}</dt><dd>{{ roundedCoverage(point.selectivity) }}</dd></div>
                </dl>
              </div>
            }
          </section>
        }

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
  readonly dimensionHighlights = computed(() => orderDimensionsBySimilarity(selectDimensionHighlights(this.dimensions())));
  readonly otherDimensions = computed(() => remainingDimensions(this.dimensions(), this.dimensionHighlights()));
  readonly metricPoints = computed(() => selectMetricMapPoints(this.dimensions()));
  readonly selectedMetricDimension = signal<MetricMapPoint['dimension'] | null>(null);
  readonly activeMetricPoint = computed<MetricMapPoint | null>(() => resolveMetricPoint(this.metricPoints(), this.selectedMetricDimension()));
  readonly metricCharts = [
    { key: 'amplitude', titleEs: '¿Qué parte de lo respondido te interesa?', titleEn: 'How much of the answered evidence interests you?', labelEs: 'Amplitud del interés', labelEn: 'Breadth of interest', descriptionEs: 'Arriba, mayor proporción de interés positivo entre tus respuestas, teniendo en cuenta su peso semántico.', descriptionEn: 'Higher points indicate a greater share of positive interest among your answers, weighted by semantic relevance.' },
    { key: 'selectivity', titleEs: '¿Cuánto varían tus gustos según la práctica?', titleEn: 'How much do your preferences vary by practice?', labelEs: 'Contraste entre valoraciones', labelEn: 'Contrast between ratings', descriptionEs: 'Arriba, gustos muy distintos. Abajo, valoraciones similares, sean altas o bajas.', descriptionEn: 'Higher up, ratings differ greatly. Lower down, ratings are similar, whether high or low.' },
  ] as const;
  readonly coordinateMaps = computed(() =>
    this.analysis().coordinateMaps.filter((entry) => entry.evidenceCount >= 3),
  );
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
  coordinateEvidenceNote(entry: DimensionResult): string | null { return dimensionEvidenceNote(entry, this.i18n.locale() === 'es'); }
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

  metricLabel(point: MetricMapPoint): string {
    return DIMENSION_COPY[point.dimension].label[this.i18n.locale() === 'es' ? 0 : 1];
  }

  metricDescription(point: MetricMapPoint): string {
    return DIMENSION_COPY[point.dimension].description[this.i18n.locale() === 'es' ? 0 : 1];
  }

  metricChartAriaLabel(metric: 'amplitude' | 'selectivity'): string {
    const chart = this.metricCharts.find(item => item.key === metric);
    const label = chart ? this.text(chart.titleEs, chart.titleEn) : '';
    return label + ': ' + this.metricPoints().map(point => this.metricLabel(point) + ' · '
      + this.text('Afinidad', 'Affinity') + ' ' + this.roundedCoverage(point.affinity) + ' · '
      + (chart ? this.text(chart.labelEs, chart.labelEn) + ' ' : '') + this.roundedCoverage(point[metric])).join('; ');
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
    return relativeEvidenceNote(axis, this.insights(), hasAffinity, this.i18n.locale() === 'es')
      ?? this.relativeDiagnosis(value, axis);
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
