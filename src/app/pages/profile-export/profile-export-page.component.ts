import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProfileStore } from '../../core/state/profile.store';
import { PROFILE_CODE_CODEC } from '../../core/di/profile-codec.token';
import { TranslationService } from '../../i18n/translation.service';
import { TranslationKey } from '../../i18n/ui/es-ui.translations';
import { BrandMarkComponent } from '../../shared/ui/brand-mark.component';
import { ReportBuilderComponent } from './reports/report-builder.component';
import { encodeSharedProfile, sharedProfileUrl, SHARE_LINK_GUIDE_LENGTH, SHARE_LINK_MAX_LENGTH } from '../../shared/portability/profile-share';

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
          <div class="share-intro">
            <div class="share-symbol" aria-hidden="true">↗</div>
            <div><h2>{{ i18n.t('share.readyTitle') }}</h2><p class="muted">{{ i18n.t('share.readyDescription') }}</p>
              <small>{{ currentProfile.metadata.alias || i18n.t('common.untitledProfile') }} · {{ answerCount() }} {{ i18n.t('share.answers') }}</small></div>
          </div>
          @if (shareCode(); as compact) {
            <div class="share-actions">
              <button class="button" type="button" [disabled]="!linkAllowed()" (click)="copy('link')">{{ i18n.t('share.copyLink') }}</button>
              @if (nativeShare()) { <button class="button secondary" type="button" [disabled]="!linkAllowed()" (click)="shareLink()">{{ i18n.t('share.native') }}</button> }
              <button class="button secondary" type="button" (click)="copy('compact')">{{ i18n.t('share.copyCompact') }}</button>
              <button class="button secondary" type="button" (click)="download()">{{ i18n.t('share.file') }}</button>
            </div>
            <div class="share-length"><span>{{ i18n.t('share.length',{count:compact.length}) }}</span><span>{{ i18n.t('share.linkLength',{count:shareUrl().length}) }}</span></div>
            @if (!linkAllowed()) { <p class="muted">{{ i18n.t('share.tooLong') }}</p> }
            @else if (longLink()) { <p class="muted">{{ i18n.t('share.longLink') }}</p> }
          } @else if (!exportResult().error && !shareError()) { <p class="muted" role="status">{{ i18n.t('share.preparing') }}</p> }
          @if (shareError()) { <p class="alert" role="alert">{{ i18n.t('share.error') }}</p> }
          <details class="share-advanced">
            <summary>{{ i18n.t('share.advanced') }}</summary>
            <label class="field"><span>{{ i18n.t('share.compactLabel') }}</span><textarea readonly class="code-box" [value]="shareCode()"></textarea></label>
            <label class="field"><span>{{ i18n.t('export.codeLabel') }}</span><textarea id="profile-export-code" class="code-box" readonly [value]="exportResult().code"></textarea></label>
            <button type="button" class="button secondary" [disabled]="!exportResult().code" (click)="copy('legacy')">{{ i18n.t('share.copyLegacy') }}</button>
          </details>
          @if (exportResult().error) { <p class="alert" role="alert">{{ exportResult().error }}</p> }
          @if (copyStatus(); as status) { <p class="muted form-note" role="status">{{ i18n.t(status) }}</p> }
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
    .share-intro{display:flex;align-items:center;gap:1rem;padding:.7rem 0}
    .share-intro h2,.share-intro p{margin:0 0 .35rem}
    .share-intro small,.share-length{color:var(--text-secondary);font-size:.8rem}
    .share-symbol{display:grid;place-items:center;flex:none;width:3rem;height:3rem;border:1px solid #9273c4;border-radius:.8rem;color:#c5a5ff;background:#35274d;font-size:1.55rem}
    .share-actions{display:flex;gap:.6rem;flex-wrap:wrap}
    .share-length{display:flex;justify-content:space-between;gap:.5rem;flex-wrap:wrap}
    .share-advanced{border-top:1px solid var(--border-subtle);padding-top:.8rem}
    .share-advanced summary{cursor:pointer;color:#c5a5ff;font-weight:650;margin-bottom:.6rem}
    .share-advanced .field{margin-bottom:.7rem}
    .code-box { min-height: 6rem; resize: vertical; padding: 0.75rem; border: 1px solid var(--border-strong); border-radius: 0.5rem; background: var(--surface-elevated); color: var(--text-primary); font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 0.8rem; line-height: 1.45; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileExportPageComponent {
  readonly i18n = inject(TranslationService);
  private readonly profileStore = inject(ProfileStore);
  private readonly document=inject(DOCUMENT);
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

  readonly shareCode=signal('');
  readonly shareError=signal(false);
  readonly answerCount=computed(()=>Object.keys(this.profile()?.answers??{}).length);
  readonly shareUrl=computed(()=>this.shareCode()?sharedProfileUrl(this.document.baseURI,this.shareCode()):'');
  readonly longLink=computed(()=>this.shareUrl().length>SHARE_LINK_GUIDE_LENGTH);
  readonly linkAllowed=computed(()=>!!this.shareUrl()&&this.shareUrl().length<=SHARE_LINK_MAX_LENGTH);
  readonly nativeShare=()=>typeof this.document.defaultView?.navigator.share==='function';

  constructor(){
    effect(onCleanup=>{
      const profile=this.profile(),code=this.exportResult().code;
      let active=true;
      onCleanup(()=>{active=false;});
      this.shareCode.set('');this.shareError.set(false);
      if(profile&&code)void encodeSharedProfile(profile.id,code).then(value=>{if(active)this.shareCode.set(value);},()=>{if(active)this.shareError.set(true);});
    });
  }

  toggleSensitiveMetadata(event: Event): void {
    this.includeSensitiveMetadata.set((event.target as HTMLInputElement).checked);
    this.shareCode.set('');
    this.copyStatus.set(null);
  }

  async copy(kind:'compact'|'legacy'|'link'):Promise<void>{
    const text=kind==='link'?(this.linkAllowed()?this.shareUrl():''):kind==='compact'?this.shareCode():this.exportResult().code;
    if(!text)return;
    try{
      const clipboard=this.document.defaultView?.navigator.clipboard;
      if(!clipboard){this.copyStatus.set('export.clipboard.unavailable');return;}
      await clipboard.writeText(text);
      this.copyStatus.set(kind==='link'?'share.linkCopied':'export.clipboard.copied');
    }catch{this.copyStatus.set('export.clipboard.error');}
  }
  async shareLink():Promise<void>{
    if(!this.linkAllowed())return;
    try{await this.document.defaultView?.navigator.share({title:'DesireSync',url:this.shareUrl()});}
    catch(error:unknown){if(!(error instanceof DOMException&&error.name==='AbortError'))this.copyStatus.set('share.error');}
  }
  download():void{
    if(!this.shareCode())return;
    let url:string|undefined;
    try{
      url=URL.createObjectURL(new Blob([this.shareCode()],{type:'text/plain;charset=utf-8'}));
      const link=this.document.createElement('a');link.href=url;link.download='desiresync-profile.txt';
      this.document.body.append(link);try{link.click();}finally{link.remove();}
    }catch{this.copyStatus.set('share.error');}
    finally{if(url){const value=url;this.document.defaultView?.setTimeout(()=>URL.revokeObjectURL(value),1000);}}
  }
}
