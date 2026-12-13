import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslationService } from '../../../i18n/translation.service';
import {
  AnalysisProfile,
  RoleAnalysisPractice,
  buildRoleProfile,
  buildRoleProfileCoordinates,
  RoleProfileEntry,
} from '../../../../application/profile/analysis/profile-analysis';

@Component({
  selector: 'app-dashboard-role-profile',
  template: `
    <article class="dashboard-chart-card dashboard-role-card">
      <header class="dashboard-chart-heading">
        <div>
          <h3>{{ i18n.t('dashboard.roleProfile.title') }}</h3>
          <p>{{ text(
            'Cómo tiendes a participar en las prácticas que has respondido: haciendo, recibiendo o compartiendo la acción.',
            'How you tend to participate in the practices you answered: doing, receiving, or sharing the action.'
          ) }}</p>
        </div>
      </header>

      @if (roleProfileAnswerCount() > 0) {
        <aside class="dashboard-role-summary">
          <span>{{ text('Lectura rápida', 'Quick read') }}</span>
          <strong>{{ roleProfileDiagnosis() }}</strong>
        </aside>

        <section class="dashboard-role-composition" [attr.aria-label]="roleCompositionAriaLabel()">
          <div class="dashboard-role-composition-heading">
            <div>
              <strong>{{ text('Reparto de la afinidad acumulada', 'Share of total affinity') }}</strong>
              <small>{{ text(
                'Cuenta el interés y la cantidad de roles respondidos de cada tipo.',
                'Reflects both interest and the number of answered roles of each type.'
              ) }}</small>
            </div>
            <span>{{ hasRoleAffinity() ? text('Total: 100%', 'Total: 100%') : text('Sin afinidad positiva', 'No positive affinity') }}</span>
          </div>
          <div class="dashboard-role-composition-labels">
            @for (entry of roleProfile(); track entry.perspective) {
              <div class="dashboard-role-composition-item" [attr.data-perspective]="entry.perspective">
                <div class="dashboard-role-composition-value">
                  <b>{{ rolePerspectiveLabel(entry.perspective) }}</b>
                  <strong>{{ entry.answerCount === 0 ? text('Sin datos', 'No data') : entry.profileWeightPercentage + '%' }}</strong>
                </div>
                <div class="dashboard-role-composition-rail" role="img" [attr.aria-label]="entry.answerCount === 0 ? rolePerspectiveLabel(entry.perspective) + ': ' + text('Sin datos', 'No data') : roleMetricAriaLabel(entry, 'weight')">
                  <span class="dashboard-role-composition-segment"
                    [attr.data-perspective]="entry.perspective"
                    [style.width.%]="entry.profileWeightPercentage" aria-hidden="true"></span>
                </div>
              </div>
            }
          </div>
        </section>

        <div class="dashboard-role-profile">
          @for (entry of roleProfile(); track entry.perspective) {
            <div class="dashboard-role-row" [class.dashboard-role-row-empty]="entry.answerCount === 0">
              <div class="dashboard-role-row-heading">
                <div>
                  <strong>{{ rolePerspectiveLabel(entry.perspective) }}</strong>
                  <small>{{ rolePerspectiveDescription(entry.perspective) }}</small>
                </div>
                <span>{{ roleEvidenceLabel(entry.answerCount) }}</span>
              </div>

              <div class="dashboard-role-metrics">
                <div class="dashboard-role-metric">
                  <div class="dashboard-role-metric-label">
                    <span>{{ text('Afinidad media', 'Average affinity') }}</span>
                    <strong>{{ entry.answerCount > 0 ? entry.affinityPercentage + '% · ' + affinityDescriptor(entry.affinityPercentage) : text('Sin datos', 'No data') }}</strong>
                  </div>
                  <div class="dashboard-role-track" aria-hidden="true">
                    <span class="dashboard-role-fill dashboard-role-fill-affinity" [style.width.%]="entry.affinityPercentage"></span>
                  </div>
                  <small class="dashboard-role-metric-hint">{{ text('No me interesa ↔ Favorito', 'Not interested ↔ Favorite') }}</small>
                </div>
              </div>

              <div class="dashboard-role-row-meta">
                <span>{{ text('Favoritos en esta familia', 'Favorites in this family') }}</span>
                <strong>{{ entry.answerCount > 0 ? entry.favoritePercentage + '%' : text('Sin datos', 'No data') }}</strong>
              </div>
            </div>
          }
        </div>

        <section class="dashboard-role-spectra" [attr.aria-label]="text('Tendencias de rol', 'Role tendencies')">
          <div class="dashboard-role-spectrum-block">
            <div class="dashboard-role-spectrum-heading">
              <div>
                <strong>{{ text('Cuando el rol es direccional', 'When the role is directional') }}</strong>
                <small>{{ text(
                  'Compara recibir la acción frente a realizarla. Las prácticas mutuas quedan fuera porque forman una categoría propia.',
                  'Compares receiving the action with doing it. Mutual practices stay out because they form their own category.'
                ) }}</small>
              </div>
              <span>{{ roleDirectionEvidenceLabel() }}</span>
            </div>

            <div class="dashboard-role-spectrum" role="img" [attr.aria-label]="roleSpectrumAriaLabel()">
              <div class="dashboard-role-spectrum-labels" aria-hidden="true">
                <span>{{ i18n.t('dashboard.roleProfile.receptive') }}</span>
                <span>{{ i18n.t('dashboard.roleProfile.balanceCenter') }}</span>
                <span>{{ i18n.t('dashboard.roleProfile.active') }}</span>
              </div>
              <div class="dashboard-role-spectrum-rail">
                <span class="dashboard-role-spectrum-midline" aria-hidden="true"></span>
                @if (hasDirectionalAffinity()) {
                  <span class="dashboard-role-spectrum-marker" [style.left.%]="roleCoordinateLeft()" aria-hidden="true"></span>
                }
              </div>
              <strong class="dashboard-role-spectrum-diagnosis">{{ roleTrendDiagnosis() }}</strong>
            </div>
          </div>

          @if (roleProfileCoordinates().initiativeEvidenceCount > 0) {
            <div class="dashboard-role-spectrum-block dashboard-role-spectrum-initiative">
              <div class="dashboard-role-spectrum-heading">
                <div>
                  <strong>{{ text('Preferencia de iniciativa', 'Initiative preference') }}</strong>
                  <small>{{ text(
                    'Sólo cuenta respuestas donde indicaste quién prefieres que dé el primer paso.',
                    'Only counts answers where you stated who you prefer to make the first move.'
                  ) }}</small>
                </div>
                <span>{{ roleInitiativeEvidenceLabel() }}</span>
              </div>

              <div class="dashboard-role-spectrum" role="img" [attr.aria-label]="initiativeSpectrumAriaLabel()">
                <div class="dashboard-role-spectrum-labels" aria-hidden="true">
                  <span>{{ i18n.t('dashboard.roleProfile.initiativePartner') }}</span>
                  <span>{{ text('Flexible', 'Flexible') }}</span>
                  <span>{{ i18n.t('dashboard.roleProfile.initiativeSelf') }}</span>
                </div>
                <div class="dashboard-role-spectrum-rail dashboard-role-spectrum-rail-initiative">
                  <span class="dashboard-role-spectrum-midline" aria-hidden="true"></span>
                  <span class="dashboard-role-spectrum-marker dashboard-role-spectrum-marker-initiative" [style.left.%]="initiativeCoordinateLeft()" aria-hidden="true"></span>
                </div>
                <strong class="dashboard-role-spectrum-diagnosis">{{ initiativeTrendDiagnosis() }}</strong>
              </div>
            </div>
          }
        </section>
      } @else {
        <div class="dashboard-chart-empty">
          <span aria-hidden="true">◇</span>
          <p>{{ i18n.t('dashboard.roleProfile.empty') }}</p>
        </div>
      }
    </article>
  `,
  styles: `:host { display: block; min-width: 0; }`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardRoleProfileComponent {
  readonly profile = input<AnalysisProfile | undefined>();
  readonly practices = input<readonly RoleAnalysisPractice[] | undefined>();
  readonly i18n = inject(TranslationService);

  readonly roleProfile = computed(() => buildRoleProfile(this.profile(), this.practices()));
  readonly roleProfileCoordinates = computed(() => buildRoleProfileCoordinates(this.profile(), this.practices()));
  readonly roleProfileAnswerCount = computed(() =>
    this.roleProfile().reduce((sum, entry) => sum + entry.answerCount, 0),
  );

  rolePerspectiveLabel(perspective: RoleProfileEntry['perspective']): string {
    if (perspective === 'active') return this.i18n.t('dashboard.roleProfile.active');
    if (perspective === 'receptive') return this.i18n.t('dashboard.roleProfile.receptive');
    return this.i18n.t('dashboard.roleProfile.neutral');
  }

  rolePerspectiveDescription(perspective: RoleProfileEntry['perspective']): string {
    if (perspective === 'active') {
      return this.text('Roles en los que realizas o proporcionas la acción.', 'Roles where you perform or provide the action.');
    }
    if (perspective === 'receptive') {
      return this.text('Roles donde tú recibes o eres el destinatario de la acción.', 'Roles where you receive or are the target of the action.');
    }
    return this.text('Prácticas compartidas, recíprocas o sin una dirección activo/receptivo.', 'Shared or reciprocal practices, or ones without an active/receptive direction.');
  }

  roleEvidenceLabel(count: number): string {
    return this.text(
      `${count} ${count === 1 ? 'rol medido' : 'roles medidos'}`,
      `${count} measured ${count === 1 ? 'role' : 'roles'}`,
    );
  }

  affinityDescriptor(score: number): string {
    if (score < 15) return this.text('muy baja', 'very low');
    if (score < 32) return this.text('baja', 'low');
    if (score < 44) return this.text('condicional', 'conditional');
    if (score < 58) return this.text('curiosidad / mixta', 'curious / mixed');
    if (score < 70) return this.text('positiva', 'positive');
    if (score < 88) return this.text('alta', 'high');
    return this.text('muy alta', 'very high');
  }

  readonly hasRoleAffinity = computed(() => this.roleProfile().some((entry) => entry.profileWeightPercentage > 0));
  readonly hasDirectionalAffinity = computed(() => this.roleProfile().some((entry) =>
    entry.perspective !== 'neutral' && entry.affinityPercentage > 0,
  ));

  roleProfileDiagnosis(): string {
    if (!this.hasRoleAffinity()) return this.text('Todavía no hay afinidad positiva que repartir.', 'There is no positive affinity to distribute yet.');
    const entries = this.roleProfile();
    const active = entries.find((entry) => entry.perspective === 'active')?.profileWeightPercentage ?? 0;
    const receptive = entries.find((entry) => entry.perspective === 'receptive')?.profileWeightPercentage ?? 0;
    const mutual = entries.find((entry) => entry.perspective === 'neutral')?.profileWeightPercentage ?? 0;
    const weights = [
      { perspective: 'active' as const, value: active },
      { perspective: 'receptive' as const, value: receptive },
      { perspective: 'neutral' as const, value: mutual },
    ].sort((a, b) => b.value - a.value);
    const dominant = weights[0];
    const second = weights[1];
    const spread = (dominant?.value ?? 0) - (weights.at(-1)?.value ?? 0);
    const lead = (dominant?.value ?? 0) - (second?.value ?? 0);
    const versatile = Math.min(active, receptive, mutual) >= 18 && spread <= 30;
    const balance = this.roleProfileCoordinates().roleBalance;
    const direction = this.directionalSuffix(balance);

    if (versatile) {
      const dominantLabel = dominant && lead >= 8 ? this.roleProfileFamilyPhrase(dominant.perspective) : '';
      if (dominantLabel && direction) {
        return this.text(
          `Las tres formas de participación tienen bastante peso; destaca ${dominantLabel} y aparece ${direction}.`,
          `All three forms of participation carry substantial weight; ${dominantLabel} stands out and there is ${direction}.`,
        );
      }
      if (dominantLabel) {
        return this.text(
          `Las tres formas de participación están presentes, con algo más de peso ${dominantLabel}.`,
          `All three forms of participation are present, with somewhat more weight ${dominantLabel}.`,
        );
      }
      return this.text(
        'Activo, receptivo y mutuo tienen un peso parecido; ninguno domina con claridad.',
        'Active, receptive, and mutual carry similar weight; none clearly dominates.',
      );
    }

    if (!dominant || lead < 8) {
      return direction
        ? this.text(`El reparto es bastante mixto, con ${direction}.`, `The split is fairly mixed, with ${direction}.`)
        : this.text('El reparto entre las tres familias es bastante mixto.', 'The split across the three families is fairly mixed.');
    }

    const dominantLabel = this.roleProfileFamilyPhrase(dominant.perspective);
    if (dominant.perspective === 'neutral') {
      return direction
        ? this.text(`Pesan más las respuestas ${dominantLabel}, con ${direction}.`, `Answers ${dominantLabel} carry more weight, with ${direction}.`)
        : this.text(`Pesan más las respuestas ${dominantLabel}.`, `Answers ${dominantLabel} carry more weight.`);
    }

    const marked = lead >= 20 || dominant.value >= 50;
    return marked
      ? this.text(`Hay un predominio claro ${dominantLabel}.`, `There is a clear predominance ${dominantLabel}.`)
      : this.text(`Hay algo más de peso ${dominantLabel}.`, `There is somewhat more weight ${dominantLabel}.`);
  }

  roleCompositionAriaLabel(): string {
    if (!this.hasRoleAffinity()) return this.text('Sin afinidad positiva que repartir', 'No positive affinity to distribute');
    const values = this.roleProfile()
      .map((entry) => `${this.rolePerspectiveLabel(entry.perspective)} ${entry.answerCount === 0 ? this.text('sin datos', 'no data') : entry.profileWeightPercentage + '%'}`)
      .join(', ');
    return `${this.text('Reparto de la afinidad acumulada', 'Share of total role affinity')}: ${values}`;
  }

  roleCoordinateLeft(): number {
    return coordinateLeft(this.roleProfileCoordinates().roleBalance);
  }

  initiativeCoordinateLeft(): number {
    return coordinateLeft(this.roleProfileCoordinates().initiativeBalance);
  }

  roleDirectionEvidenceLabel(): string {
    return this.roleEvidenceLabel(this.roleProfileCoordinates().roleEvidenceCount);
  }

  roleInitiativeEvidenceLabel(): string {
    const count = this.roleProfileCoordinates().initiativeEvidenceCount;
    return this.i18n.plural(
      count,
      'dashboard.roleProfile.initiativeEvidence.one',
      'dashboard.roleProfile.initiativeEvidence.other',
    );
  }

  roleTrendDiagnosis(): string {
    if (!this.hasDirectionalAffinity()) {
      return this.roleProfileCoordinates().roleEvidenceCount === 0
        ? this.text('Sin respuestas direccionales', 'No directional answers')
        : this.text('Sin afinidad direccional positiva', 'No positive directional affinity');
    }
    return this.balanceDiagnosis(
      this.roleProfileCoordinates().roleBalance,
      this.i18n.t('dashboard.roleProfile.receptive'),
      this.i18n.t('dashboard.roleProfile.active'),
    );
  }

  initiativeTrendDiagnosis(): string {
    return this.balanceDiagnosis(
      this.roleProfileCoordinates().initiativeBalance,
      this.i18n.t('dashboard.roleProfile.initiativePartner'),
      this.i18n.t('dashboard.roleProfile.initiativeSelf'),
    );
  }

  roleMetricAriaLabel(entry: RoleProfileEntry, metric: 'affinity' | 'weight'): string {
    const label = metric === 'affinity'
      ? this.text('Afinidad', 'Affinity')
      : this.text('Peso relativo', 'Relative weight');
    const value = metric === 'affinity' ? entry.affinityPercentage : entry.profileWeightPercentage;
    return `${this.rolePerspectiveLabel(entry.perspective)} · ${label} ${value}%`;
  }

  roleSpectrumAriaLabel(): string {
    const coordinates = this.roleProfileCoordinates();
    return `${this.text('Tendencia activa / receptiva', 'Active / receptive tendency')} · ${this.roleTrendDiagnosis()} · ${this.roleDirectionEvidenceLabel()}${this.hasDirectionalAffinity() ? ' · ' + coordinates.roleBalance : ''}`;
  }

  initiativeSpectrumAriaLabel(): string {
    const coordinates = this.roleProfileCoordinates();
    return `${this.text('Preferencia de iniciativa', 'Initiative preference')} · ${this.initiativeTrendDiagnosis()} · ${this.roleInitiativeEvidenceLabel()} · ${coordinates.initiativeBalance}`;
  }

  text(es: string, en: string): string {
    return this.i18n.locale() === 'es' ? es : en;
  }

  private roleProfileFamilyPhrase(perspective: RoleProfileEntry['perspective']): string {
    if (perspective === 'active') return this.text('de lo activo', 'of active roles');
    if (perspective === 'receptive') return this.text('de lo receptivo', 'of receptive roles');
    return this.text('de lo mutuo/recíproco', 'of mutual/reciprocal roles');
  }

  private directionalSuffix(value: number): string {
    const magnitude = Math.abs(value);
    if (magnitude < 10) return '';
    const target = value < 0
      ? this.text('una ligera inclinación receptiva', 'a slight receptive lean')
      : this.text('una ligera inclinación activa', 'a slight active lean');
    if (magnitude < 30) return target;
    return value < 0
      ? this.text('una inclinación receptiva clara', 'a clear receptive lean')
      : this.text('una inclinación activa clara', 'a clear active lean');
  }

  private balanceDiagnosis(value: number, low: string, high: string): string {
    const magnitude = Math.abs(value);
    if (magnitude < 10) return this.text('Muy equilibrado', 'Very balanced');
    const target = value < 0 ? low : high;
    if (magnitude < 25) return this.text(`Ligera tendencia hacia ${target}`, `Slight tendency toward ${target}`);
    if (magnitude < 50) return this.text(`Tendencia hacia ${target}`, `Tendency toward ${target}`);
    return this.text(`Tendencia clara hacia ${target}`, `Clear tendency toward ${target}`);
  }
}

function coordinateLeft(value: number): number {
  return Math.max(6, Math.min(94, 50 + value * 0.44));
}
