import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProfileStore } from '../../core/state/profile.store';
import { toPortableProfile } from '../../../application/profile/portability/portable-profile';
import { TranslationService } from '../../i18n/translation.service';
import { TranslationKey } from '../../i18n/ui/es-ui.translations';
import { BrandMarkComponent } from '../../shared/ui/brand-mark.component';
import { UiIconComponent } from '../../shared/ui/ui-icon.component';
import { PointerGlowDirective } from '../../shared/ui/pointer-glow.directive';
import { EXPORT_INTERACTION_STYLES } from './export-interaction.styles';
import { ReportBuilderComponent } from './reports/report-builder.component';
import { encodeSharedProfile, sharedProfileUrl, SHARE_LINK_GUIDE_LENGTH, SHARE_LINK_MAX_LENGTH, profileShareFilename } from '../../shared/portability/profile-share';

type ExportAction='link'|'code'|'file';
interface ExportActionFeedback {readonly kind:ExportAction;readonly phase:'pending'|'success'|'error';}

@Component({
  selector: 'app-profile-export-page',
  imports: [RouterLink, BrandMarkComponent, ReportBuilderComponent, UiIconComponent, PointerGlowDirective],
  template: `
    <main class="page narrow-page export-page" [class.report-mode]="mode() !== 'code'">
      @if (profile(); as currentProfile) {
        <a class="back-link export-glow" appPointerGlow [routerLink]="['/profiles', currentProfile.id]">{{ i18n.t('export.backProfile') }}</a>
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
            <button class="export-interactive export-glow" appPointerGlow type="button" [attr.data-mode]="item.id" [class.active]="mode()===item.id" [attr.aria-pressed]="mode()===item.id" (click)="mode.set(item.id)">
              <app-ui-icon [name]="item.icon" />
              <span><strong>{{ i18n.t(item.title) }}</strong><small>{{ i18n.t(item.description) }}</small></span>
            </button>
          }
        </nav>
        @if (mode()==='code') {
        <section class="panel share-panel export-glow export-glow-panel" appPointerGlow>
          <div class="share-intro">
            <div class="share-symbol"><app-ui-icon name="share" /></div>
            <div><h2>{{ currentProfile.metadata.alias || i18n.t('common.untitledProfile') }}</h2>
              <small>{{ answerCount() }} {{ i18n.t('share.answers') }}</small></div>
          </div>
          <p class="muted share-description">{{ i18n.t('share.readyDescription') }}</p>
          @if (shareCode()) {
            <div class="share-actions">
              @for (item of actions; track item.id) {
                <button class="button share-action export-interactive export-glow" appPointerGlow type="button" [class.secondary]="item.id!=='link'"
                  [attr.data-action]="item.id" [attr.data-feedback]="action()?.kind===item.id?action()?.phase:null"
                  [attr.aria-busy]="action()?.kind===item.id&&actionPending()"
                  [disabled]="actionPending()||(item.id==='link'&&!linkAllowed())" (click)="activate(item.id)">
                  <app-ui-icon [name]="action()?.kind===item.id&&action()?.phase==='success'?'check':item.icon" />
                  <span>{{ i18n.t(actionLabel(item.id)) }}</span>
                </button>
              }
            </div>
            @if (!linkAllowed()) { <p class="muted share-note">{{ i18n.t('share.tooLong') }}</p> }
            @else if (longLink()) { <p class="muted share-note">{{ i18n.t('share.longLink') }}</p> }
          } @else if (!shareError()) { <p class="muted" role="status">{{ i18n.t('share.preparing') }}</p> }
          @if (shareError()) { <p class="alert" role="alert">{{ i18n.t('share.error') }}</p> }
          <details class="share-advanced">
            <summary class="export-interactive export-glow" appPointerGlow><app-ui-icon name="code" />{{ i18n.t('share.advanced') }}</summary>
            <textarea id="profile-export-code" [attr.aria-label]="i18n.t('share.compactLabel')" readonly class="code-box" [value]="shareCode()"></textarea>
          </details>
          <p class="share-status" [class.quiet]="action()?.phase!=='error'" role="status" aria-live="polite">
            @if (copyStatus(); as status) { {{ i18n.t(status) }} }
          </p>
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
        <a class="back-link export-glow" appPointerGlow routerLink="/">{{ i18n.t('dashboard.backProfiles') }}</a>
        <section class="panel export-glow export-glow-panel" appPointerGlow><h1>{{ i18n.t('common.profileNotFound.title') }}</h1><p class="muted">{{ i18n.t('common.profileNotFound.description') }}</p></section>
      }
    </main>
  `,
  styles: [EXPORT_INTERACTION_STYLES,`
    .export-page.report-mode{max-width:70rem}
    .export-modes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.6rem;margin:1rem 0}
    .export-modes button{display:flex;align-items:center;gap:.65rem;text-align:left;padding:.8rem;border:1px solid var(--border-subtle);border-radius:.55rem;color:var(--text-primary);background:var(--surface-elevated);font:inherit}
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
    .share-action[data-feedback="success"] app-ui-icon{color:#e0ccff}
    .share-action[data-feedback="error"] app-ui-icon{color:#f3a5cf}
    .share-action span{min-width:0;overflow-wrap:anywhere}
    .share-note,.share-status{font-size:.83rem;color:var(--text-secondary)}
    .share-status{color:#f3a5cf}
    .share-status.quiet{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
    .share-advanced{border-top:1px solid var(--border-subtle);padding-top:.8rem}
    .share-advanced summary{cursor:pointer;color:#c5a5ff;font-weight:650;font-size:.88rem}
    .share-advanced summary app-ui-icon{margin-inline:.35rem}
    .code-box{display:block;width:100%;box-sizing:border-box;min-height:6rem;resize:vertical;margin-top:.7rem;padding:.75rem;border:1px solid var(--border-strong);border-radius:.5rem;background:var(--surface-elevated);color:var(--text-primary);font: .8rem/1.45 ui-monospace,SFMono-Regular,Consolas,monospace}
    .share-privacy{display:flex;align-items:flex-start;gap:.75rem}
    .share-privacy app-ui-icon{color:#ba9aff;font-size:1.2rem}
    .share-privacy div{display:grid;gap:.35rem}
    @media(max-width:600px){.export-modes,.share-actions{grid-template-columns:1fr}.share-action{justify-content:flex-start;padding-inline:.9rem}}
    @media(prefers-reduced-motion:reduce){.export-modes button{transition:none}}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileExportPageComponent {
  readonly i18n = inject(TranslationService);
  private readonly profileStore = inject(ProfileStore);
  private readonly document=inject(DOCUMENT);
  private readonly route = inject(ActivatedRoute);
  private readonly profileId = this.route.snapshot.paramMap.get('id') ?? '';

  readonly profile = computed(() => this.profileStore.findById(this.profileId));
  readonly mode=signal<'code'|'personal'|'comparison'>('code');
  readonly modes=[
    {id:'code',icon:'share',title:'report.code.title',description:'report.code.description'},
    {id:'personal',icon:'document',title:'report.personal.title',description:'report.personal.short'},
    {id:'comparison',icon:'compare',title:'report.comparison.title',description:'report.comparison.short'},
  ] as const;
  readonly actions=[{id:'link',icon:'link'},{id:'code',icon:'copy'},{id:'file',icon:'download'}] as const;
  readonly action=signal<ExportActionFeedback|null>(null);
  readonly actionPending=computed(()=>this.action()?.phase==='pending');
  readonly copyStatus = signal<TranslationKey | null>(null);
  readonly shareCode=signal('');
  readonly shareError=signal(false);
  readonly answerCount=computed(()=>Object.keys(this.profile()?.answers??{}).length);
  readonly shareUrl=computed(()=>this.shareCode()?sharedProfileUrl(this.document.baseURI,this.shareCode()):'');
  readonly longLink=computed(()=>this.shareUrl().length>SHARE_LINK_GUIDE_LENGTH);
  readonly linkAllowed=computed(()=>!!this.shareUrl()&&this.shareUrl().length<=SHARE_LINK_MAX_LENGTH);

  constructor(){
    effect(onCleanup=>{
      const profile=this.profile();
      let active=true;
      onCleanup(()=>{active=false;});
      this.shareCode.set('');this.shareError.set(false);this.action.set(null);this.copyStatus.set(null);
      if(profile)void Promise.resolve().then(()=>encodeSharedProfile(profile.id,toPortableProfile(profile,{includeSensitiveMetadata:true})))
        .then(value=>{if(active)this.shareCode.set(value);},()=>{if(active)this.shareError.set(true);});
    });
  }

  actionLabel(kind:ExportAction):TranslationKey{
    const action=this.action();
    if(action?.kind===kind){
      if(action.phase==='pending')return 'share.working';
      if(action.phase==='error')return 'share.retry';
      if(action.phase==='success')return kind==='link'?'share.linkDone':kind==='code'?'share.codeDone':'share.downloadDone';
    }
    return kind==='link'?'share.copyLink':kind==='code'?'share.copyCompact':'share.file';
  }

  activate(kind:ExportAction):void{
    if(this.actionPending())return;
    if(kind==='file')this.download();else void this.copy(kind);
  }

  private begin(kind:ExportAction):ExportActionFeedback{
    const action:ExportActionFeedback={kind,phase:'pending'};
    this.action.set(action);this.copyStatus.set(null);return action;
  }

  private finish(attempt:ExportActionFeedback,phase:'success'|'error',status:TranslationKey):void{
    if(this.action()!==attempt)return;
    this.action.set({kind:attempt.kind,phase});this.copyStatus.set(status);
  }

  private async copy(kind:'code'|'link'):Promise<void>{
    const text=kind==='link'?(this.linkAllowed()?this.shareUrl():''):this.shareCode();
    if(!text)return;
    const attempt=this.begin(kind);
    try{
      const clipboard=this.document.defaultView?.navigator.clipboard;
      if(!clipboard){this.finish(attempt,'error','export.clipboard.unavailable');return;}
      await clipboard.writeText(text);
      this.finish(attempt,'success',kind==='link'?'share.linkCopied':'export.clipboard.copied');
    }catch{this.finish(attempt,'error','export.clipboard.error');}
  }

  private download():void{
    if(!this.shareCode())return;
    const attempt=this.begin('file');
    let url:string|undefined;
    try{
      url=URL.createObjectURL(new Blob([this.shareCode()],{type:'text/plain;charset=utf-8'}));
      const link=this.document.createElement('a');link.href=url;link.download=profileShareFilename(this.profile()?.metadata.alias);
      this.document.body.append(link);try{link.click();}finally{link.remove();}
      this.finish(attempt,'success','share.downloadStarted');
    }catch{this.finish(attempt,'error','share.downloadError');}
    finally{if(url){const value=url;this.document.defaultView?.setTimeout(()=>URL.revokeObjectURL(value),1000);}}
  }
}
