import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, input, linkedSignal, signal, ViewEncapsulation } from '@angular/core';
import { buildPreferenceDistribution, buildRoleProfile } from '../../../../application/profile/analysis/profile-analysis';
import { CatalogueStore } from '../../../core/state/catalogue.store';
import { ProfileStore } from '../../../core/state/profile.store';
import { UiPreferencesService } from '../../../core/state/ui-preferences.service';
import { QUESTIONNAIRE_SERVICE } from '../../../core/di/questionnaire-service.token';
import { SEMANTIC_ANALYSIS_SERVICE } from '../../../core/di/semantic-analysis-service.token';
import { COMPARISON_SERVICE } from '../../../core/di/comparison-service.token';
import { CatalogueTextService } from '../../../i18n/catalogue/catalogue-text.service';
import { TranslationService } from '../../../i18n/translation.service';
import { EXPORT_INTERACTION_STYLES } from '../export-interaction.styles';
import { UiIconComponent } from '../../../shared/ui/ui-icon.component';
import { PointerGlowDirective } from '../../../shared/ui/pointer-glow.directive';
import { siteLabel } from '../../profile-comparison/comparison-direction-copy';
import { buildPersonalReport } from './report-projection';
import { buildComparisonReport } from './comparison-report';
import { DEFAULT_REPORT_OPTIONS } from './report-document';
import { REPORT_PAPER_CSS, renderReportFragment } from './report-html';
import { reportFilename } from './report-filename';

@Component({
  selector:'app-report-builder',
  imports:[UiIconComponent,PointerGlowDirective],
  changeDetection:ChangeDetectionStrategy.OnPush,
  encapsulation:ViewEncapsulation.None,
  template:`
    <section class="panel report-options export-glow export-glow-panel" appPointerGlow>
      <h2>{{ i18n.t(mode()==='personal'?'report.personal.title':'report.comparison.title') }}</h2>
      @if (profile().metadata.alias?.trim(); as alias) {
        <p class="report-owner">{{ alias }}</p>
      } @else {
        <label class="field"><span>{{ i18n.t('report.ownerName') }}</span>
          <input #owner type="text" required maxlength="80" autocomplete="off" [disabled]="downloading()"
            [value]="ownerName()" (input)="ownerName.set(owner.value); resetFeedback()" />
        </label>
      }
      @if (mode()==='comparison') {
        <label class="field"><span>{{ i18n.t('comparison.compareWith') }}</span>
          <select [disabled]="downloading()" [value]="partnerId()" (change)="choosePartner($event)">
            <option value="">{{ i18n.t('report.selectPartner') }}</option>
            @for (partner of partners(); track partner.id) { <option [value]="partner.id">{{ partner.metadata.alias?.trim() || i18n.t('common.untitledProfile') }}</option> }
          </select>
        </label>
        @if (selected() && !selected()?.metadata.alias?.trim()) {
          <label class="field"><span>{{ i18n.t('report.partnerName') }}</span>
            <input #other type="text" required maxlength="80" autocomplete="off" [disabled]="downloading()"
              [value]="partnerName()" (input)="partnerName.set(other.value); resetFeedback()" />
          </label>
        }
        @if (!partners().length) { <p class="muted">{{ i18n.t('comparison.noSecond.description') }}</p> }
      }
      <div class="report-options-grid">
        <label class="check-field export-glow" appPointerGlow><input type="checkbox" [disabled]="downloading()" [checked]="options().details" (change)="toggle('details',$event)"/><span><strong>{{ i18n.t(mode()==='personal'?'report.details':'report.matches') }}</strong><small>{{ i18n.t(mode()==='personal'?'report.details.personal':'report.details.comparison') }}</small></span></label>
        @if (mode()==='comparison') {
          <label class="check-field export-glow" appPointerGlow><input type="checkbox" [disabled]="downloading()" [checked]="options().differences" (change)="toggle('differences',$event)"/><span><strong>{{ i18n.t('report.differences') }}</strong></span></label>
        }
      </div>
      <p class="report-local-note">{{ i18n.t('report.privacy') }}</p>
      <div class="form-actions report-actions">
        <button type="button" class="button export-interactive export-glow" appPointerGlow [attr.data-feedback]="downloading()?'pending':feedback()?'success':failure()?'error':null" [attr.aria-busy]="downloading()" [disabled]="!report()||downloading()" (click)="download()"><app-ui-icon [name]="feedback()?'check':'download'" />{{ i18n.t(downloading()?'report.pdfPreparing':feedback()?'share.downloadDone':'report.pdf') }}</button>
      </div>
      @if (failure()) { <p class="alert" role="alert">{{ i18n.t('report.error') }}</p> }
      <p class="report-feedback quiet" role="status" aria-live="polite">
        @if (feedback()) { {{ i18n.t('report.downloadStarted') }} }
      </p>
    </section>
    @if (catalogue.error()) { <p class="alert">{{ i18n.t('common.questionnaire.unavailable.description') }}</p> }
    @else if (catalogue.loading()) { <p class="muted">{{ i18n.t('dashboard.status.catalogueLoading') }}</p> }
    @if (report()) {
      <section class="report-preview">
        <button type="button" class="report-preview-label export-interactive export-glow" appPointerGlow
          [attr.aria-expanded]="previewOpen()" (click)="togglePreview()">
          <app-ui-icon name="document" />
          <span><strong>{{ i18n.t('report.preview') }}</strong><small>{{ i18n.t('report.previewHint') }}</small></span>
          <span class="report-preview-arrow" aria-hidden="true">{{ previewOpen()?'▴':'▾' }}</span>
        </button>
        @if (previewOpen()) { <article class="ds-report-paper" [innerHTML]="preview()"></article> }
      </section>
    }
  `,
  styleUrl:'./report-comparison.css',
  styles:[REPORT_PAPER_CSS,EXPORT_INTERACTION_STYLES,`
    app-report-builder{display:grid;gap:1rem;min-width:0}
    app-report-builder .report-options{display:grid;gap:1rem}
    app-report-builder .report-owner{font-weight:650;color:#d4beff;overflow-wrap:anywhere}
    app-report-builder .report-options-grid{display:grid;gap:.6rem}
    app-report-builder .report-local-note{border-inline-start:2px solid #ba9aff;padding-inline-start:.75rem;color:var(--text-secondary);font-size:.88rem;margin:0}
    app-report-builder .report-actions{display:flex;flex-wrap:wrap;gap:.6rem}
    app-report-builder .report-actions button{display:inline-flex;align-items:center;justify-content:center;gap:.5rem}
    app-report-builder .report-feedback{margin:0;color:var(--text-secondary);font-size:.83rem}
    app-report-builder .report-feedback.quiet{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
    app-report-builder .report-options h2,app-report-builder .report-options p{margin-block:0}
    app-report-builder .report-preview{display:grid;gap:1.75rem;margin-top:1rem}
    app-report-builder .report-preview-label{display:flex;align-items:center;gap:.8rem;text-align:left;width:100%;padding:1rem;border:1px solid var(--border-subtle);border-radius:.7rem;background:var(--surface-elevated);color:var(--text-primary);font:inherit}
    app-report-builder .report-preview-label app-ui-icon{color:#c5a5ff;font-size:1.3rem}
    app-report-builder .report-preview-label span:not(.report-preview-arrow){display:grid;gap:.3rem}
    app-report-builder .report-preview-label small{font-size:.8rem;color:var(--text-secondary)}
    app-report-builder .report-preview-arrow{margin-inline-start:auto;color:#c5a5ff}
    app-report-builder .report-preview .ds-report-paper{width:100%;margin-bottom:1.5rem}
  `],
})
export class ReportBuilderComponent {
  readonly profile=input.required<NonNullable<ReturnType<ProfileStore['findById']>>>();
  readonly mode=input.required<'personal'|'comparison'>();
  readonly i18n=inject(TranslationService);
  readonly catalogue=inject(CatalogueStore);
  private readonly profiles=inject(ProfileStore);
  private readonly ui=inject(UiPreferencesService);
  private readonly questionnaire=inject(QUESTIONNAIRE_SERVICE);
  private readonly semantic=inject(SEMANTIC_ANALYSIS_SERVICE);
  private readonly comparison=inject(COMPARISON_SERVICE);
  private readonly text=inject(CatalogueTextService);
  private readonly document=inject(DOCUMENT);
  readonly partnerId=signal('');
  readonly options=signal(DEFAULT_REPORT_OPTIONS);
  readonly failure=signal(false);
  readonly feedback=signal<boolean>(false);
  readonly downloading=signal(false);
  readonly previewOpen=signal(false);
  readonly partners=computed(()=>this.profiles.profiles().filter(p=>p.id!==this.profile().id));
  readonly selected=computed(()=>this.partners().find(p=>p.id===this.partnerId()));
  // Temporary report names stay local and expire when the corresponding profile changes.
  readonly ownerName=linkedSignal({source:()=>this.profile().id,computation:()=>''});
  readonly partnerName=linkedSignal({source:()=>this.selected()?.id,computation:()=>''});
  private readonly context={
    i18n:this.i18n,
    category:(id:string)=>{const entry=this.catalogue.snapshot()?.catalogue.categories.find(c=>c.id===id);return entry?this.text.categoryLabel(entry):id;},
    practice:(id:string)=>{const entry=this.catalogue.snapshot()?.catalogue.practices.find(p=>p.id===id);return entry?this.text.practiceLabel(entry):id;},
  };
  private readonly comparisonResult=computed(()=>{
    const snapshot=this.catalogue.snapshot(),partner=this.selected();
    return snapshot&&partner?this.comparison.compareOverview(snapshot,this.profile(),partner):undefined;
  });
  private readonly personalData=computed(()=>{
    const snapshot=this.catalogue.snapshot();
    if(!snapshot)return undefined;
    const profile=this.profile();
    return {categories:this.questionnaire.getCategorySummaries(snapshot,profile,false,this.ui.hiddenCategoryIds(profile.id)).filter(row=>row.total>0),
      preferences:buildPreferenceDistribution(profile),roles:buildRoleProfile(profile,snapshot.catalogue.practices),
      dimensions:this.semantic.analyze(profile).dimensions??[]};
  });
  readonly report=computed(()=>{
    const snapshot=this.catalogue.snapshot();
    if(!snapshot)return undefined;
    const profile=this.profile(),options=this.options();
    const alias=profile.metadata.alias?.trim()||this.ownerName().trim();
    if(!alias)return undefined;
    if(this.mode()==='comparison'){
      const partner=this.selected(),result=this.comparisonResult();
      const other=partner?.metadata.alias?.trim()||this.partnerName().trim();
      if(!partner||!result||!other)return undefined;
      return buildComparisonReport(this.context,result,[alias,other],options);
    }
    const data=this.personalData();
    if(!data)return undefined;
    const categories=data.categories;
    const detailRows=options.details?categories.flatMap(category=>
      (this.questionnaire.getCategory(snapshot,profile,category.category.id)?.practices??[]).flatMap(entry=>
        entry.roles.filter(role=>!role.filtered&&role.answer).map(role=>{
          const scope=role.scope;
          return {practiceId:entry.practice.id,categoryId:category.category.id,
            practice:this.text.practiceLabel(entry.practice,profile.metadata.sex),
            context:this.text.roleLabel(entry.practice.id,role.role),preference:role.answer!.preference,
            ...(scope?.counterpartSex?{sex:scope.counterpartSex}:{}),
            ...(scope?.targetSite?{site:siteLabel(this.i18n,scope.targetSite)}:{})};
        }))) : [];
    return buildPersonalReport(this.context,{
      alias,...data,detailRows,
    },options);
  });
  readonly preview=computed(()=>{const report=this.report();return report?renderReportFragment(report):'';});
  private destroyed=false;
  constructor(){inject(DestroyRef).onDestroy(()=>{this.destroyed=true;});void this.catalogue.initialize();}
  resetFeedback():void { this.failure.set(false);this.feedback.set(false); }
  togglePreview():void { this.previewOpen.update(open=>!open); }
  choosePartner(event:Event):void {
    this.partnerId.set((event.target as HTMLSelectElement).value);
    this.options.set(DEFAULT_REPORT_OPTIONS);
    this.resetFeedback();
  }
  toggle(key:keyof typeof DEFAULT_REPORT_OPTIONS,event:Event):void {
    this.options.update(options=>({...options,[key]:(event.target as HTMLInputElement).checked}));
    this.resetFeedback();
  }
  async download():Promise<void> {
    const report=this.report(),window=this.document.defaultView;
    if(!report||!window||this.downloading())return;
    this.resetFeedback();this.downloading.set(true);
    let url:string|undefined;
    try{
      const {renderReportPdf}=await import('./report-pdf');
      const bytes=await renderReportPdf(report);
      // Do not download stale content if the user left or changed the report while generating.
      if(this.report()!==report||this.destroyed)return;
      url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
      const link=this.document.createElement('a');
      link.href=url;link.download=reportFilename(report);
      this.document.body.append(link);
      try{link.click();}finally{link.remove();}
      this.feedback.set(true);
    }catch{this.failure.set(true);}
    finally{this.downloading.set(false);if(url){const value=url;window.setTimeout(()=>URL.revokeObjectURL(value),1000);}}
  }
}
