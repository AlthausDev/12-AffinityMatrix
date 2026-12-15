import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProfileStore } from '../../core/state/profile.store';
import { PROFILE_CODE_CODEC } from '../../core/di/profile-codec.token';
import { TranslationService } from '../../i18n/translation.service';
import { TranslationKey } from '../../i18n/ui/es-ui.translations';
import { BrandMarkComponent } from '../../shared/ui/brand-mark.component';
import { UiIconComponent } from '../../shared/ui/ui-icon.component';
import { ReportBuilderComponent } from './reports/report-builder.component';
import { encodeSharedProfile, sharedProfileUrl, SHARE_LINK_GUIDE_LENGTH, SHARE_LINK_MAX_LENGTH, profileShareFilename, canNativeProfileShare, tryNativeProfileShare } from '../../shared/portability/profile-share';

@Component({
  selector: 'app-profile-export-page',
  imports: [RouterLink, BrandMarkComponent, ReportBuilderComponent, UiIconComponent],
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
              <app-ui-icon [name]="item.icon" />
              <span><strong>{{ i18n.t(item.title) }}</strong><small>{{ i18n.t(item.description) }}</small></span>
            </button>
          }
        </nav>
        @if (mode()==='code') {
        <section class="panel share-panel">
          <div class="share-intro">
            <div class="share-symbol"><app-ui-icon name="share" /></div>
            <div><h2>{{ currentProfile.metadata.alias || i18n.t('common.untitledProfile') }}</h2>
              <small>{{ answerCount() }} {{ i18n.t('share.answers') }}</small></div>
          </div>
          <p class="muted share-description">{{ i18n.t('share.readyDescription') }}</p>
          @if (shareCode()) {
            <div class="share-actions">
              <button class="button share-action" type="button" [disabled]="!linkAllowed()" (click)="copy('link')"><app-ui-icon name="link" />{{ i18n.t('share.copyLink') }}</button>
              <button class="button secondary share-action" type="button" (click)="copy('code')"><app-ui-icon name="copy" />{{ i18n.t('share.copyCompact') }}</button>
              <button class="button secondary share-action" type="button" (click)="download()"><app-ui-icon name="download" />{{ i18n.t('share.file') }}</button>
            </div>
            @if (nativeShareAvailable()) {
              <button class="button secondary native-share" type="button" [disabled]="sharing()" (click)="shareLink()"><app-ui-icon name="share" />{{ i18n.t('share.native') }}</button>
            }
            @if (!linkAllowed()) { <p class="muted share-note">{{ i18n.t('share.tooLong') }}</p> }
            @else if (longLink()) { <p class="muted share-note">{{ i18n.t('share.longLink') }}</p> }
          } @else if (!exportResult().error && !shareError()) { <p class="muted" role="status">{{ i18n.t('share.preparing') }}</p> }
          @if (shareError()) { <p class="alert" role="alert">{{ i18n.t('share.error') }}</p> }
          <details class="share-advanced">
            <summary><app-ui-icon name="code" />{{ i18n.t('share.advanced') }}</summary>
            <textarea id="profile-export-code" [attr.aria-label]="i18n.t('share.compactLabel')" readonly class="code-box" [value]="shareCode()"></textarea>
          </details>
          @if (exportResult().error) { <p class="alert" role="alert">{{ exportResult().error }}</p> }
          @if (copyStatus(); as status) {
            <p class="share-status" role="status">
              @if (status==='share.linkCopied'||status==='export.clipboard.copied') { <app-ui-icon name="check" /> }
              {{ i18n.t(status) }}
            </p>
          }
        </section>
        <div class="privacy-note share-privacy">
          <app-ui-icon name="shield" />
          <div><strong>{{ i18n.t('export.privacy.title') }}</strong><span class="muted">{{ i18n.t('export.privacy.description') }}</span></div>
        </div>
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
    .export-modes button{display:flex;align-items:center;gap:.65rem;text-align:left;padding:.8rem;border:1px solid var(--border-subtle);border-radius:.55rem;color:var(--text-primary);background:var(--surface-elevated);font:inherit;cursor:pointer;transition:background .18s,border-color .18s,box-shadow .18s}
    .export-modes button app-ui-icon{color:#c5a5ff;font-size:1.3rem}
    .export-modes button span{display:grid;gap:.25rem;min-width:0}
    .export-modes button small{color:var(--text-secondary);font-size:.78rem;line-height:1.4}
    .export-modes button.active{border-color:#ba9aff;background:linear-gradient(130deg,#203b55,#35274d);box-shadow:inset 2px 0 #ba9aff}
    .export-modes button:hover{border-color:#ba9aff}
    .export-modes button:focus-visible{outline:2px solid #ba9aff;outline-offset:2px}
    .share-panel{display:grid;gap:1.05rem}
    .share-intro{display:flex;align-items:center;gap:.85rem}
    .share-intro h2{margin:0 0 .25rem;font-size:1.25rem;overflow-wrap:anywhere}
    .share-intro small{color:var(--text-secondary);font-size:.8rem}
    .share-symbol{display:grid;place-items:center;flex:none;width:3rem;height:3rem;border:1px solid #9273c4;border-radius:.8rem;color:#c5a5ff;background:linear-gradient(145deg,#293854,#402956);font-size:1.35rem}
    .share-description,.share-note,.share-status{margin:0}
    .share-actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.55rem}
    .share-action{display:flex;align-items:center;justify-content:center;gap:.5rem;min-height:3rem;text-align:center;padding:.65rem .5rem;font-size:.88rem}
    .share-action:nth-child(2) app-ui-icon{color:#76cfff}
    .share-action:nth-child(3) app-ui-icon{color:#f3a5cf}
    .native-share{display:flex;align-items:center;gap:.5rem;justify-self:start}
    .native-share app-ui-icon{color:#ba9aff}
    .share-note,.share-status{font-size:.83rem;color:var(--text-secondary)}
    .share-status{display:flex;align-items:center;gap:.35rem}
    .share-status app-ui-icon{color:#83e3c2}
    .share-advanced{border-top:1px solid var(--border-subtle);padding-top:.8rem}
    .share-advanced summary{cursor:pointer;color:#c5a5ff;font-weight:650;font-size:.88rem}
    .share-advanced summary app-ui-icon{margin-inline:.35rem}
    .code-box{display:block;width:100%;box-sizing:border-box;min-height:6rem;resize:vertical;margin-top:.7rem;padding:.75rem;border:1px solid var(--border-strong);border-radius:.5rem;background:var(--surface-elevated);color:var(--text-primary);font: .8rem/1.45 ui-monospace,SFMono-Regular,Consolas,monospace}
    .share-privacy{display:flex;align-items:flex-start;gap:.75rem}
    .share-privacy app-ui-icon{color:#83e3c2;font-size:1.2rem}
    .share-privacy div{display:grid;gap:.35rem}
    @media(max-width:600px){.export-modes,.share-actions{grid-template-columns:1fr}.share-action{justify-content:flex-start;padding-inline:.9rem}}
    @media(prefers-reduced-motion:reduce){.export-modes button{transition:none}}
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
    {id:'code',icon:'share',title:'report.code.title',description:'report.code.description'},
    {id:'personal',icon:'document',title:'report.personal.title',description:'report.personal.short'},
    {id:'comparison',icon:'compare',title:'report.comparison.title',description:'report.comparison.short'},
  ] as const;
  readonly sharing=signal(false);
  private readonly nativeRejected=signal(false);
  readonly copyStatus = signal<TranslationKey | null>(null);
  readonly exportResult = computed(() => {
    const profile = this.profile();
    if (!profile) {
      return { code: '', error: '' };
    }
    try {
      return {
        code: this.codec.encode(profile, {
          includeSensitiveMetadata: true,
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
  readonly nativeShareAvailable=computed(()=>!this.nativeRejected()&&this.linkAllowed()&&canNativeProfileShare(this.document.defaultView?.navigator,this.shareUrl()));

  constructor(){
    effect(onCleanup=>{
      const profile=this.profile(),code=this.exportResult().code;
      let active=true;
      onCleanup(()=>{active=false;});
      this.shareCode.set('');this.shareError.set(false);
      if(profile&&code)void encodeSharedProfile(profile.id,code).then(value=>{if(active)this.shareCode.set(value);},()=>{if(active)this.shareError.set(true);});
    });
  }

  async copy(kind:'code'|'link'):Promise<void>{
    const text=kind==='link'?(this.linkAllowed()?this.shareUrl():''):this.shareCode();
    if(!text)return;
    try{
      const clipboard=this.document.defaultView?.navigator.clipboard;
      if(!clipboard){this.copyStatus.set('export.clipboard.unavailable');return;}
      await clipboard.writeText(text);
      this.copyStatus.set(kind==='link'?'share.linkCopied':'export.clipboard.copied');
    }catch{this.copyStatus.set('export.clipboard.error');}
  }
  async shareLink():Promise<void>{
    const navigator=this.document.defaultView?.navigator;
    if(!navigator||!this.nativeShareAvailable()||this.sharing())return;
    this.copyStatus.set(null);this.sharing.set(true);
    try{
      const outcome=await tryNativeProfileShare(navigator,this.shareUrl());
      if(outcome==='unavailable'){
        this.nativeRejected.set(true);
        this.copyStatus.set('share.fallbackManual');
      }
    }finally{this.sharing.set(false);}
  }
  download():void{
    if(!this.shareCode())return;
    let url:string|undefined;
    try{
      url=URL.createObjectURL(new Blob([this.shareCode()],{type:'text/plain;charset=utf-8'}));
      const link=this.document.createElement('a');link.href=url;link.download=profileShareFilename(this.profile()?.metadata.alias);
      this.document.body.append(link);try{link.click();}finally{link.remove();}
    }catch{this.copyStatus.set('share.error');}
    finally{if(url){const value=url;this.document.defaultView?.setTimeout(()=>URL.revokeObjectURL(value),1000);}}
  }
}
