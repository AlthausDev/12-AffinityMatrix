import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProfileStore } from '../../core/state/profile.store';
import { PROFILE_CODE_CODEC } from '../../core/di/profile-codec.token';
import { TranslationService } from '../../i18n/translation.service';
import { TranslationKey } from '../../i18n/ui/es-ui.translations';
import { BrandMarkComponent } from '../../shared/ui/brand-mark.component';
import { ReportBuilderComponent } from './reports/report-builder.component';

@Component({
  selector: 'app-profile-export-page',
  imports: [RouterLink, BrandMarkComponent, ReportBuilderComponent],
  template: `
    <main class="page narrow-page export-page" [class.report-mode]="mode() !== 'code'">
      @if (profile(); as currentProfile) {
        <a class="back-link" [routerLink]="['/profiles', currentProfile.id]">{{ i18n.t('export.backProfile') }}</a>
        <header class="page-header">
          <p class="eyebrow">{{ i18n.t('export.eyebrow') }}</p>
          <div class="subpage-title-row">
            <app-brand-mark />
            <h1>{{ i18n.t('export.title') }}</h1>
          </div>
          <p class="muted">{{ i18n.t('report.hub.description') }}</p>
        </header>
        <nav class="export-modes" [attr.aria-label]="i18n.t('report.hub.modes')">
          @for (item of modes; track item.id) {
            <button type="button" [attr.data-mode]="item.id" [class.active]="mode()===item.id" [attr.aria-pressed]="mode()===item.id" (click)="mode.set(item.id)">
              <strong>{{ i18n.t(item.title) }}</strong><small>{{ i18n.t(item.description) }}</small>
            </button>
          }
        </nav>
        @if (mode()==='code') {
        <section class="panel form-grid">
          <p class="muted">{{ i18n.t('export.description') }}</p>
          @if (currentProfile.metadata.sex || currentProfile.metadata.orientation) {
            <label class="check-field">
              <input type="checkbox" [checked]="includeSensitiveMetadata()" (change)="toggleSensitiveMetadata($event)" />
              <span><strong>{{ i18n.t('export.includeMetadata.title') }}</strong><small>{{ i18n.t('export.includeMetadata.description') }}</small></span>
            </label>
          }
          <label class="field">
            <span>{{ i18n.t('export.codeLabel') }}</span>
            <textarea
              id="profile-export-code"
              class="code-box"
              readonly
              [value]="exportResult().code"
              [attr.aria-invalid]="exportResult().error ? 'true' : null"
              [attr.aria-describedby]="exportResult().error ? 'profile-export-code-error' : null"
            ></textarea>
          </label>
          @if (exportResult().error) {
            <p id="profile-export-code-error" class="alert" role="alert">{{ exportResult().error }}</p>
          }
          @if (copyStatus(); as status) { <p class="muted form-note" role="status">{{ i18n.t(status) }}</p> }
          <div class="form-actions"><button class="button" type="button" [disabled]="!exportResult().code" (click)="copyCode()">{{ i18n.t('export.copyCode') }}</button></div>
        </section>
        <p class="privacy-note"><strong>{{ i18n.t('export.privacy.title') }}</strong><span class="muted">{{ i18n.t('export.privacy.description') }}</span></p>
        } @else {
          @if (mode()==='personal') {
            <app-report-builder mode="personal" [profile]="currentProfile" />
          } @else {
            <app-report-builder mode="comparison" [profile]="currentProfile" />
          }
        }
      } @else {
        <a class="back-link" routerLink="/">{{ i18n.t('dashboard.backProfiles') }}</a>
        <section class="panel"><h1>{{ i18n.t('common.profileNotFound.title') }}</h1><p class="muted">{{ i18n.t('common.profileNotFound.description') }}</p></section>
      }
    </main>
  `,
  styles: `
    .export-page.report-mode{max-width:70rem}
    .export-modes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.6rem;margin:1rem 0}
    .export-modes button{display:grid;gap:.25rem;text-align:left;padding:.8rem;border:1px solid var(--border-subtle);border-radius:.55rem;color:var(--text-primary);background:var(--surface-elevated);font:inherit;cursor:pointer;transition:background .18s,border-color .18s,box-shadow .18s}
    .export-modes button small{color:var(--text-secondary);font-size:.78rem;line-height:1.4}
    .export-modes button.active{border-color:#ba9aff;background:linear-gradient(130deg,#203b55,#35274d);box-shadow:inset 2px 0 #ba9aff}
    .export-modes button:hover{border-color:#ba9aff}
    .export-modes button:focus-visible{outline:2px solid #ba9aff;outline-offset:2px}
    @media(max-width:600px){.export-modes{grid-template-columns:1fr}}
    @media(prefers-reduced-motion:reduce){.export-modes button{transition:none}}
    .code-box { min-height: 14rem; resize: vertical; padding: 0.75rem; border: 1px solid var(--border-strong); border-radius: 0.5rem; background: var(--surface-elevated); color: var(--text-primary); font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 0.8rem; line-height: 1.45; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileExportPageComponent {
  readonly i18n = inject(TranslationService);
  private readonly profileStore = inject(ProfileStore);
  private readonly codec = inject(PROFILE_CODE_CODEC);
  private readonly route = inject(ActivatedRoute);
  private readonly profileId = this.route.snapshot.paramMap.get('id') ?? '';

  readonly profile = computed(() => this.profileStore.findById(this.profileId));
  readonly mode=signal<'code'|'personal'|'comparison'>('code');
  readonly modes=[
    {id:'code',title:'report.code.title',description:'report.code.description'},
    {id:'personal',title:'report.personal.title',description:'report.personal.short'},
    {id:'comparison',title:'report.comparison.title',description:'report.comparison.short'},
  ] as const;
  readonly includeSensitiveMetadata = signal(false);
  readonly copyStatus = signal<TranslationKey | null>(null);
  readonly exportResult = computed(() => {
    const profile = this.profile();
    if (!profile) {
      return { code: '', error: '' };
    }
    try {
      return {
        code: this.codec.encode(profile, {
          includeSensitiveMetadata: this.includeSensitiveMetadata(),
        }),
        error: '',
      };
    } catch {
      return {
        code: '',
        error: this.i18n.t('export.error.generic'),
      };
    }
  });

  toggleSensitiveMetadata(event: Event): void {
    this.includeSensitiveMetadata.set((event.target as HTMLInputElement).checked);
    this.copyStatus.set(null);
  }

  async copyCode(): Promise<void> {
    const code = this.exportResult().code;
    if (!code) return;
    try {
      if (!navigator.clipboard) {
        this.copyStatus.set('export.clipboard.unavailable');
        return;
      }
      await navigator.clipboard.writeText(code);
      this.copyStatus.set('export.clipboard.copied');
    } catch {
      this.copyStatus.set('export.clipboard.error');
    }
  }
}
