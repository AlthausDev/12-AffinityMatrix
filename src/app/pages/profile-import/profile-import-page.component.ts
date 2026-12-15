import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PortableProfile } from '../../../application/profile/portability/portable-profile';
import { answerChanges, inspectProfileTransfer, type ProfileTransfer, type TransferInspection } from '../../../application/profile/portability/profile-transfer';
import { decodeSharedProfile } from '../../shared/portability/profile-share';
import { Sex, SexualOrientation } from '../../../domain/profile/models/profile-metadata';
import { ProfileStore } from '../../core/state/profile.store';
import { PROFILE_CODE_CODEC } from '../../core/di/profile-codec.token';
import { TranslationService } from '../../i18n/translation.service';
import { TranslationKey } from '../../i18n/ui/es-ui.translations';
import { BrandMarkComponent } from '../../shared/ui/brand-mark.component';

@Component({
  selector: 'app-profile-import-page',
  imports: [RouterLink, BrandMarkComponent],
  template: `
    <main class="page narrow-page profile-entry-page">
      <a class="back-link profile-entry-back" routerLink="/">{{ i18n.t('import.backProfiles') }}</a>

      <header class="page-header profile-entry-header">
        <p class="eyebrow">{{ i18n.t('import.eyebrow') }}</p>
        <div class="subpage-title-row">
          <app-brand-mark />
          <h1>{{ i18n.t('import.title') }}</h1>
        </div>
        <p class="muted">{{ i18n.t('import.description') }}</p>
      </header>

      @if (!fromLink()) {
      <section class="profile-entry-panel form-grid">
        <label class="field">
          <span>{{ i18n.t('import.codeLabel') }}</span>
          <textarea
            id="profile-import-code"
            class="profile-entry-code-box"
            [placeholder]="i18n.t('import.codePlaceholder')"
            [value]="code()"
            [attr.aria-invalid]="codeError() ? 'true' : null"
            [attr.aria-describedby]="codeError() ? 'profile-import-code-error' : null"
            (input)="updateCode($event)"
          ></textarea>
        </label>

        @if (codeError(); as errorKey) {
          <p id="profile-import-code-error" class="alert profile-entry-alert" role="alert">{{ i18n.t(errorKey) }}</p>
        }

        <div class="form-actions">
          <input #profileFile type="file" accept=".dsy,.txt,.desiresync,text/plain" hidden (change)="openFile($event)"/>
          <button class="button secondary" type="button" [disabled]="busy()" (click)="profileFile.click()">{{ i18n.t('share.openFile') }}</button>
          <button class="button" type="button" [disabled]="!code().trim() || busy()" (click)="inspectCode()">
            {{ i18n.t('import.inspect') }}
          </button>
        </div>
      </section>
      } @else {
        @if (busy()) { <p role="status">{{ i18n.t('share.preparing') }}</p> }
        @if (codeError(); as error) { <p class="alert" role="alert">{{ i18n.t(error) }}</p> }
        <button class="button secondary" type="button" (click)="manual()">{{ i18n.t('share.manual') }}</button>
      }

      @if (preview(); as portable) {
        <section
          class="profile-entry-panel profile-entry-preview"
          aria-labelledby="import-preview-title"
          aria-live="polite"
        >
          <div>
            <p class="eyebrow">{{ i18n.t('import.validProfile') }}</p>
            <h2 id="import-preview-title">{{ portable.metadata.alias || i18n.t('common.untitledProfile') }}</h2>
            <p class="muted">{{ answerSummary(portable) }}</p>
          </div>

          <dl class="status-list">
            <div>
              <dt>{{ i18n.t('import.sex') }}</dt>
              <dd>{{ sexLabel(portable.metadata.sex) }}</dd>
            </div>
            <div>
              <dt>{{ i18n.t('import.orientation') }}</dt>
              <dd>{{ orientationLabel(portable.metadata.orientation) }}</dd>
            </div>
            <div>
              <dt>{{ i18n.t('import.localSettings') }}</dt>
              <dd>{{ i18n.t(inspection()?.kind==='update'?'share.keepSettings':'import.localSettingsReset') }}</dd>
            </div>
          </dl>

          @if (inspection(); as state) {
            <div class="share-import-status" [attr.data-state]="state.kind">
              <strong>{{ i18n.t(state.kind==='same'?'share.exists':state.kind==='update'?'share.changed':'share.new') }}</strong>
              @if (state.kind==='update') {
                <p>{{ i18n.t('share.updateWarning') }}</p>
                <p>{{ i18n.t('share.changeCounts',{old:countAnswers(state.existing.answers),next:countAnswers(portable.answers)}) }}</p>
                @if (changes(); as delta) {
                  <div class="share-changes">
                    <span><strong>+{{ delta.added }}</strong> {{ i18n.t('share.added') }}</span>
                    <span><strong>{{ delta.changed }}</strong> {{ i18n.t('share.modified') }}</span>
                    <span><strong>−{{ delta.removed }}</strong> {{ i18n.t('share.removed') }}</span>
                  </div>
                }
              } @else if (state.kind==='same') { <p>{{ i18n.t('share.existsDescription') }}</p> }
              @else { <p>{{ i18n.t('share.newDescription') }}</p> }
            </div>
            <div class="form-actions import-actions">
              <a class="button secondary" routerLink="/">{{ i18n.t('share.cancel') }}</a>
              @if (state.kind==='same') {
                <a class="button" [routerLink]="['/profiles',state.existing.id]">{{ i18n.t('share.viewExisting') }}</a>
              } @else {
                <button class="button" type="button" [disabled]="profileStore.saving()||busy()" (click)="saveProfile()">
                  {{ i18n.t(state.kind==='update'?'share.update':'share.add') }}
                </button>
              }
            </div>
          }
        </section>
      }
    </main>
  `,
  styles:`
    .share-import-status{padding:.85rem 1rem;border-inline-start:3px solid #83e3c2;background:color-mix(in srgb,#83e3c2 7%,transparent);border-radius:.35rem}
    .share-import-status[data-state="update"]{border-color:#ebc479;background:color-mix(in srgb,#ebc479 7%,transparent)}
    .share-import-status p{margin:.35rem 0 0}
    .share-changes{display:flex;flex-wrap:wrap;gap:.5rem 1rem;margin-top:.7rem;font-size:.85rem}
    .share-changes strong{font-variant-numeric:tabular-nums;color:#83e3c2}
    .share-changes span:nth-child(2) strong{color:#ebc479}
    .share-changes span:last-child strong{color:#f18bb5}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileImportPageComponent {
  readonly profileStore = inject(ProfileStore);
  readonly i18n = inject(TranslationService);
  private readonly codec = inject(PROFILE_CODE_CODEC);
  private readonly router = inject(Router);
  private readonly route=inject(ActivatedRoute);
  private readonly location=inject(Location);
  readonly fromLink=signal(false);
  readonly busy=signal(false);
  readonly inspection=signal<TransferInspection|null>(null);
  private transfer:ProfileTransfer|null=null;
  private generation=0;

  readonly code = signal('');
  readonly preview = signal<PortableProfile | null>(null);
  readonly changes=computed(()=>{
    const state=this.inspection(),portable=this.preview();
    return state?.kind==='update'&&portable?answerChanges(state.existing.answers,portable.answers):null;
  });
  readonly codeError = signal<TranslationKey | null>(null);

  constructor(){
    const fragment=this.route.snapshot.fragment;
    if(fragment?.startsWith('share=')){
      this.fromLink.set(true);
      this.code.set(fragment.slice(6));
      this.location.replaceState('/profiles/import');
      void this.inspectCode();
    }
  }

  manual():void{this.fromLink.set(false);this.code.set('');this.clearPreview();}
  countAnswers(answers:object):number{return Object.keys(answers).length;}
  private clearPreview():void{
    this.generation++;this.preview.set(null);this.inspection.set(null);this.transfer=null;this.codeError.set(null);this.busy.set(false);
  }
  updateCode(event:Event):void{this.code.set((event.target as HTMLTextAreaElement).value);this.clearPreview();}
  async openFile(event:Event):Promise<void>{
    const file=(event.target as HTMLInputElement).files?.[0];
    if(!file)return;
    this.clearPreview();
    const generation=this.generation;
    try{
      if(file.size>702048)throw new Error('File too large.');
      const text=await file.text();
      if(generation!==this.generation)return;
      this.code.set(text);await this.inspectCode();
    }catch{if(generation===this.generation)this.codeError.set('import.error.read');}
  }
  async inspectCode():Promise<void>{
    this.clearPreview();
    const generation=this.generation;
    this.busy.set(true);
    try{
      const transfer=await decodeSharedProfile(this.code(),this.codec);
      await this.profileStore.initialize();
      if(generation!==this.generation)return;
      if(this.profileStore.error())throw new Error('Storage unavailable.');
      this.transfer=transfer;
      this.inspection.set(inspectProfileTransfer(this.profileStore.profiles(),transfer));
      this.preview.set(transfer.portable);
      if(this.fromLink())this.code.set('');
    }catch{if(generation===this.generation)this.codeError.set('import.error.read');}
    finally{if(generation===this.generation)this.busy.set(false);}
  }
  async saveProfile():Promise<void>{
    const transfer=this.transfer,state=this.inspection();
    if(!transfer||!state||state.kind==='same')return;
    const saved=await this.profileStore.acceptTransfer(transfer,state.kind==='update'?{id:state.existing.id,revision:state.existing.revision}:undefined);
    if(saved){await this.router.navigate(['/profiles',saved.id]);return;}
    this.codeError.set('import.error.save');
  }

  answerSummary(portable: PortableProfile): string {
    const count = Object.keys(portable.answers).length;
    return this.i18n.plural(count, 'import.answerCount.one', 'import.answerCount.other', {
      version: portable.catalogueVersion,
    });
  }

  sexLabel(sex: Sex | undefined): string {
    if (!sex) return this.i18n.t('common.notShared');
    return this.i18n.t(sex === 'male' ? 'profileEditor.sex.male' : 'profileEditor.sex.female');
  }

  orientationLabel(orientation: SexualOrientation | undefined): string {
    if (!orientation) return this.i18n.t('common.notShared');
    if (orientation === 'heterosexual') return this.i18n.t('profileEditor.orientation.heterosexual');
    if (orientation === 'homosexual') return this.i18n.t('profileEditor.orientation.homosexual');
    return this.i18n.t('profileEditor.orientation.bisexual');
  }
}
