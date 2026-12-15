import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal, ViewEncapsulation } from '@angular/core';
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
import { buildPersonalReport, buildComparisonReport, preferenceLabel } from './report-projection';
import { DEFAULT_REPORT_OPTIONS } from './report-document';
import { REPORT_PAPER_CSS, renderReportFragment, renderReportHtml } from './report-html';

@Component({
  selector:'app-report-builder',
  imports:[UiIconComponent,PointerGlowDirective],
  changeDetection:ChangeDetectionStrategy.OnPush,
  encapsulation:ViewEncapsulation.None,
  template:`
    <section class="panel report-options export-glow export-glow-panel" appPointerGlow>
      <h2>{{ i18n.t(mode()==='personal'?'report.personal.title':'report.comparison.title') }}</h2>
      <p class="muted">{{ i18n.t('report.description') }}</p>
      @if (mode()==='comparison') {
        <label class="field"><span>{{ i18n.t('comparison.compareWith') }}</span>
          <select [value]="partnerId()" (change)="choosePartner($event)">
            <option value="">{{ i18n.t('report.selectPartner') }}</option>
            @for (partner of partners(); track partner.id) { <option [value]="partner.id">{{ partner.metadata.alias || i18n.t('common.untitledProfile') }}</option> }
          </select>
        </label>
        @if (!partners().length) { <p class="muted">{{ i18n.t('comparison.noSecond.description') }}</p> }
      }
      <div class="report-options-grid">
        <label class="check-field export-glow" appPointerGlow><input type="checkbox" [checked]="options().aliases" (change)="toggle('aliases',$event)"/><span><strong>{{ i18n.t('report.aliases') }}</strong></span></label>
        <label class="check-field export-glow" appPointerGlow><input type="checkbox" [checked]="options().details" (change)="toggle('details',$event)"/><span><strong>{{ i18n.t('report.details') }}</strong><small>{{ i18n.t(mode()==='personal'?'report.details.personal':'report.details.comparison') }}</small></span></label>
        @if (mode()==='comparison') {
          <label class="check-field export-glow" appPointerGlow><input type="checkbox" [checked]="options().differences" (change)="toggle('differences',$event)"/><span><strong>{{ i18n.t('report.differences') }}</strong></span></label>
        }
      </div>
      <p class="report-local-note">{{ i18n.t('report.privacy') }}</p>
      <div class="form-actions report-actions">
        <button type="button" class="button secondary export-interactive export-glow" appPointerGlow [attr.data-feedback]="feedback()==='download'?'success':null" [disabled]="!report()" (click)="download()"><app-ui-icon [name]="feedback()==='download'?'check':'download'" />{{ i18n.t(feedback()==='download'?'share.downloadDone':'report.html') }}</button>
        <button type="button" class="button export-interactive export-glow" appPointerGlow [disabled]="!report()" (click)="print()"><app-ui-icon name="printer" />{{ i18n.t('report.print') }}</button>
      </div>
      <p class="muted">{{ i18n.t('report.printHint') }}</p>
      @if (failure()) { <p class="alert" role="alert">{{ i18n.t('report.error') }}</p> }
      <p class="report-feedback" [class.quiet]="feedback()!=='print'" role="status" aria-live="polite">
        @if (feedback(); as status) { {{ i18n.t(status==='download'?'share.downloadStarted':'report.printRequested') }} }
      </p>
    </section>
    @if (catalogue.error()) { <p class="alert">{{ i18n.t('common.questionnaire.unavailable.description') }}</p> }
    @else if (catalogue.loading()) { <p class="muted">{{ i18n.t('dashboard.status.catalogueLoading') }}</p> }
    @if (report()) {
      <div class="report-preview-label"><h2>{{ i18n.t('report.preview') }}</h2><span>{{ i18n.t('report.previewHint') }}</span></div>
      <article class="ds-report-paper" [innerHTML]="preview()"></article>
    }
  `,
  styles:[REPORT_PAPER_CSS,EXPORT_INTERACTION_STYLES,`
    app-report-builder{display:grid;gap:1rem;min-width:0}
    app-report-builder .report-options{display:grid;gap:1rem}
    app-report-builder .report-options-grid{display:grid;gap:.6rem}
    app-report-builder .report-local-note{border-inline-start:2px solid #ba9aff;padding-inline-start:.75rem;color:var(--text-secondary);font-size:.88rem;margin:0}
    app-report-builder .report-actions{display:flex;flex-wrap:wrap;gap:.6rem}
    app-report-builder .report-actions button{display:inline-flex;align-items:center;justify-content:center;gap:.5rem}
    app-report-builder .report-feedback{margin:0;color:var(--text-secondary);font-size:.83rem}
    app-report-builder .report-feedback.quiet{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
    app-report-builder .report-preview-label{display:flex;align-items:baseline;justify-content:space-between;gap:.5rem;flex-wrap:wrap}
    app-report-builder .report-preview-label h2{margin:0;font-size:1.05rem}
    app-report-builder .report-preview-label span{font-size:.78rem;color:var(--text-secondary)}
    @media print{
      html:has(.export-page app-report-builder .ds-report-paper),body:has(.export-page app-report-builder .ds-report-paper){background:white!important;color:#182234!important;overflow:visible!important}
      body:has(.export-page app-report-builder .ds-report-paper)::before,body:has(.export-page app-report-builder .ds-report-paper)::after{display:none!important}
      body:has(.export-page app-report-builder .ds-report-paper) app-root>:not(app-profile-export-page){display:none!important}
      .export-page:has(.ds-report-paper){width:auto!important;max-width:none!important;margin:0!important;padding:0!important;overflow:visible!important}
      .export-page:has(.ds-report-paper)>:not(app-report-builder),app-report-builder>:not(.ds-report-paper){display:none!important}
      .export-page app-report-builder{display:block!important}
    }
    @page{size:A4;margin:16mm}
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
  readonly feedback=signal<'download'|'print'|null>(null);
  readonly partners=computed(()=>this.profiles.profiles().filter(p=>p.id!==this.profile().id));
  private readonly selected=computed(()=>this.partners().find(p=>p.id===this.partnerId()));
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
    if(this.mode()==='comparison'){
      const partner=this.selected(),result=this.comparisonResult();
      if(!partner||!result)return undefined;
      return buildComparisonReport(this.context,result,[profile.metadata.alias??'',partner.metadata.alias??''],options);
    }
    const data=this.personalData();
    if(!data)return undefined;
    const categories=data.categories;
    const detailRows=options.details?categories.flatMap(category=>
      (this.questionnaire.getCategory(snapshot,profile,category.category.id)?.practices??[]).flatMap(entry=>
        entry.roles.filter(role=>!role.filtered&&role.answer).map(role=>{
          const scope=role.scope;
          const context=[this.text.roleLabel(entry.practice.id,role.role),
            scope?.counterpartSex?this.i18n.t(scope.counterpartSex==='male'?'profileEditor.sex.male':'profileEditor.sex.female'):'',
            scope?.targetSite?siteLabel(this.i18n,scope.targetSite):''].filter(Boolean).join(' · ');
          return [this.text.practiceLabel(entry.practice,profile.metadata.sex),context,preferenceLabel(this.context,role.answer!.preference)];
        }))) : [];
    return buildPersonalReport(this.context,{
      alias:profile.metadata.alias??'',...data,detailRows,
    },options);
  });
  readonly preview=computed(()=>{const report=this.report();return report?renderReportFragment(report):'';});
  constructor(){void this.catalogue.initialize();}
  choosePartner(event:Event):void {
    this.partnerId.set((event.target as HTMLSelectElement).value);
    this.options.set(DEFAULT_REPORT_OPTIONS);
    this.failure.set(false);this.feedback.set(null);
  }
  toggle(key:keyof typeof DEFAULT_REPORT_OPTIONS,event:Event):void {
    this.options.update(options=>({...options,[key]:(event.target as HTMLInputElement).checked}));
    this.failure.set(false);this.feedback.set(null);
  }
  download():void {
    const report=this.report(),window=this.document.defaultView;
    if(!report||!window)return;
    this.failure.set(false);this.feedback.set(null);
    let url:string|undefined;
    try{
      url=URL.createObjectURL(new Blob([renderReportHtml(report)],{type:'text/html;charset=utf-8'}));
      const link=this.document.createElement('a');
      link.href=url;link.download=this.mode()==='personal'?'desiresync-personal.html':'desiresync-comparison.html';
      this.document.body.append(link);
      try{link.click();}finally{link.remove();}
      this.feedback.set('download');
    }catch{this.failure.set(true);}
    finally{if(url){const value=url;window.setTimeout(()=>URL.revokeObjectURL(value),1000);}}
  }
  print():void {
    const window=this.document.defaultView;
    if(!this.report()||!window)return;
    this.failure.set(false);this.feedback.set(null);
    try{window.print();this.feedback.set('print');}catch{this.failure.set(true);}
  }
}
