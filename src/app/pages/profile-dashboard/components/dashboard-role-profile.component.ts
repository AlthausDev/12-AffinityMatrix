import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { affinityLabel } from '../analysis/semantic-presentation';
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
            'Tu afinidad con cada forma de participar.',
            'Your affinity for each way of participating.'
          ) }}</p>
        </div>
      </header>

      @if (roleProfileAnswerCount() > 0) {
        <div class="dashboard-role-profile">
          @for (entry of roleProfile(); track entry.perspective) {
            <div class="dashboard-role-row" [class.dashboard-role-row-empty]="entry.answerCount === 0" [attr.data-perspective]="entry.perspective">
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
                    <span>{{ text('Afinidad', 'Affinity') }}</span>
                    <strong>{{ entry.answerCount > 0 ? entry.affinityPercentage + '% · ' + affinityDescriptor(entry.affinityPercentage) : text('Sin datos', 'No data') }}</strong>
                  </div>
                  <div class="dashboard-role-track" aria-hidden="true">
                    <span class="dashboard-role-fill dashboard-role-fill-affinity" [style.width.%]="entry.affinityPercentage"></span>
                  </div>
                </div>
              </div>

            </div>
          }
        </div>

        <section class="dashboard-role-spectra" [attr.aria-label]="text('Tendencias de rol', 'Role tendencies')">
          <div class="dashboard-role-spectrum-block">
            <div class="dashboard-role-spectrum-heading">
              <div>
                <strong>{{ text('Tendencia activa o receptiva', 'Active or receptive tendency') }}</strong>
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
      `${count} ${count === 1 ? 'rol respondido' : 'roles respondidos'}`,
      `${count} answered ${count === 1 ? 'role' : 'roles'}`,
    );
  }

  affinityDescriptor(score: number): string {
    return affinityLabel(score, this.i18n.locale() === 'es').toLocaleLowerCase();
  }

  readonly hasDirectionalEvidence = computed(() => {
    const roles = this.roleProfile();
    return roles.some(entry => entry.perspective === 'active' && entry.answerCount > 0)
      && roles.some(entry => entry.perspective === 'receptive' && entry.answerCount > 0);
  });

  readonly hasDirectionalAffinity = computed(() => this.hasDirectionalEvidence() && this.roleProfile().some(entry =>
    entry.perspective !== 'neutral' && entry.affinityPercentage > 0,
  ));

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
      return !this.hasDirectionalEvidence()
        ? this.text('Sin datos comparables', 'No comparable data')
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

  private balanceDiagnosis(value: number, low: string, high: string): string {
    const magnitude = Math.abs(value);
    if (magnitude < 10) return this.text('Afinidades similares', 'Similar affinities');
    const target = value < 0 ? low : high;
    if (magnitude < 25) return this.text(`Ligera tendencia hacia ${target}`, `Slight tendency toward ${target}`);
    if (magnitude < 50) return this.text(`Tendencia hacia ${target}`, `Tendency toward ${target}`);
    return this.text(`Tendencia clara hacia ${target}`, `Clear tendency toward ${target}`);
  }
}

function coordinateLeft(value: number): number {
  return Math.max(0, Math.min(100, 50 + value / 2));
}
