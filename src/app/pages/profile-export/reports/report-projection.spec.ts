import { TestBed } from '@angular/core/testing';
import type { ComparisonOverview } from '../../../../application/comparison/comparison-overview';
import { TranslationService } from '../../../i18n/translation.service';
import { LOCALE_STORAGE_KEY } from '../../../i18n/locale';
import { buildComparisonReport, buildPersonalReport } from './report-projection';
import { DEFAULT_REPORT_OPTIONS } from './report-document';
import { renderReportFragment } from './report-html';

const result:ComparisonOverview={
  compatibilityPercentage:78,answeredInteractionCount:6,scoredInteractionCount:5,comparablePracticeCount:3,scoredPracticeCount:3,
  comparableCategoryCount:1,totalCategoryCount:1,commonGroundCount:3,boundaryCount:1,discussionCount:1,
  contextIssues:{leftSexMissing:false,rightSexMissing:false},sharedPractices:[],interestDetails:{},
  practiceAffinity:{practices:[{practiceId:'named-match',categoryId:'affection-intimacy',percentage:78,
    conditional:false,exploratory:false,directions:['right-to-left'],partial:true,matchContexts:[{direction:'right-to-left',targetSite:'body'}]}],physicalInterestCount:0},
  discovery:{opportunities:[{practiceId:'named-curiosity',categoryId:'affection-intimacy',percentage:50,bothCurious:false,curiousSide:'right',directions:['right-to-left']}],
    opportunityCount:1,differences:[{practiceId:'named-limit',categoryId:'affection-intimacy',kind:'boundary',interactionCount:1,boundarySide:'left'}],
    intensityBands:[],categoryScores:{'affection-intimacy':78}},
  categoryEvidence:[],categoryMap:[{categoryId:'affection-intimacy',band:'aligned',compatibility:78,intensity:78,scoredPracticeCount:3,sharedPracticeCount:1}],
  alignedCategoryScores:{},sharedActivityIdeas:[],sharedThemes:[],categories:[{categoryId:'affection-intimacy',band:'aligned'}],limitedCategoryCount:0,
};
describe('report disclosure projection',()=>{
  let context:{i18n:TranslationService;category:(id:string)=>string;practice:(id:string)=>string};
  beforeEach(()=>{
    const i18n=TestBed.inject(TranslationService);
    i18n.setLocale('es');
    context={i18n,category:id=>id,practice:id=>id};
  });
  afterEach(()=>{window.localStorage.removeItem(LOCALE_STORAGE_KEY);});
  it('omits aliases, specific preferences and limit names by default',()=>{
    const report=buildComparisonReport(context,result,['Private A','Private B'],DEFAULT_REPORT_OPTIONS);
    const html=renderReportFragment(report);
    for(const secret of ['Private A','Private B','named-match','named-curiosity','named-limit'])expect(html).not.toContain(secret);
    expect(html).toContain('78%');
  });
  it('only includes explicitly selected detail and preserves direction and partial matches',()=>{
    const report=buildComparisonReport(context,result,['Private A','Private B'],{aliases:true,details:true,differences:false});
    const html=renderReportFragment(report);
    expect(html).toContain('Private B → Private A');
    expect(html).toContain('named-match');
    expect(html).toContain('named-curiosity');
    expect(html).toContain('Afinidad parcial');
    expect(html).not.toContain('named-limit');
  });
  it('can include differences independently of positive detail and aliases',()=>{
    const html=renderReportFragment(buildComparisonReport(context,result,['Private A','Private B'],{aliases:false,details:false,differences:true}));
    expect(html).toContain('named-limit');
    expect(html).toContain('Límite de Primer perfil');
    expect(html).not.toContain('Private A');
    expect(html).not.toContain('named-match');
  });
  it('keeps personal detail rows out of a summary-only document',()=>{
    const input={alias:'Private A',categories:[],preferences:[],roles:[],dimensions:[],detailRows:[{practiceId:'private',categoryId:'category',practice:'Private practice',context:'role',preference:'like' as const}]};
    const summary=renderReportFragment(buildPersonalReport(context,input,DEFAULT_REPORT_OPTIONS));
    expect(summary).not.toContain('Private practice');
    expect(summary).not.toContain('Private A');
    const detailed=renderReportFragment(buildPersonalReport(context,input,{aliases:true,details:true,differences:false}));
    expect(detailed).toContain('Private practice');
    expect(detailed).toContain('Private A');
  });
});

describe('compact document selection',()=>{
  let context:{i18n:TranslationService;category:(id:string)=>string;practice:(id:string)=>string};
  beforeEach(()=>{const i18n=TestBed.inject(TranslationService);i18n.setLocale('es');context={i18n,category:id=>id,practice:id=>id};});
  afterEach(()=>window.localStorage.removeItem(LOCALE_STORAGE_KEY));
  it('includes every positively rated practice and excludes every other preference',()=>{
    const detailRows=Array.from({length:707},(_,i)=>({practiceId:'p'+Math.floor(i/3),categoryId:'category'+Math.floor(i/3)%9,
      practice:'Practice '+Math.floor(i/3),context:'Context '+i,preference:i%2?'favorite' as const:'like' as const}));
    const input={alias:'Private A',categories:[],preferences:[],roles:[],dimensions:[],detailRows:[
      {practiceId:'negative',categoryId:'category',practice:'Not interested fixture',context:'role',preference:'not-interested' as const},
      {practiceId:'boundary',categoryId:'category',practice:'Boundary fixture',context:'role',preference:'boundary' as const},
      {practiceId:'curious',categoryId:'category',practice:'Curiosity fixture',context:'role',preference:'curious' as const},
      {practiceId:'depends',categoryId:'category',practice:'Depends fixture',context:'role',preference:'depends' as const},...detailRows]};
    const report=buildPersonalReport(context,input,{aliases:false,details:true,differences:false});
    const section=report.sections.find(row=>row.title==='Preferencias que destacan')!;
    expect(section.preferenceTable!.rows).toHaveLength(236);
    expect(section.preferenceTable!.rows.flatMap(row=>row.entries)).toHaveLength(707);
    const html=renderReportFragment(report);
    expect(html).not.toContain('Not interested fixture');
    expect(html).not.toContain('Boundary fixture');
    expect(html).not.toContain('Curiosity fixture');
    expect(html).not.toContain('Depends fixture');
    expect(html).toContain('236 en total');
    expect(html.match(/<li class="report-preference-line">/g)).toHaveLength(707);
  });
  it('keeps sex and zone attached to each positive context and orders favorites first',()=>{
    const common={practiceId:'fixture',categoryId:'category',practice:'Fixture',context:'Context'};
    const input={alias:'',categories:[],preferences:[],roles:[],dimensions:[],detailRows:[
      {...common,preference:'like' as const,sex:'male' as const,site:'Zona A'},
      {...common,preference:'favorite' as const,sex:'female' as const,site:'Zona B'},
      {...common,preference:'favorite' as const,sex:'male' as const,site:'Zona C'},
      {...common,preference:'favorite' as const},
      {...common,preference:'boundary' as const,context:'Excluded context'},
    ]};
    const report=buildPersonalReport(context,input,{aliases:false,details:true,differences:false});
    const rows=report.sections.find(section=>section.preferenceTable)?.preferenceTable?.rows;
    expect(rows).toHaveLength(1);
    expect(rows![0]!.entries.map(entry=>[entry.label,entry.sex?.kind,entry.site])).toEqual([
      ['Me encanta',undefined,undefined],['Me encanta','male','Zona C'],
      ['Me encanta','female','Zona B'],['Me gusta','male','Zona A'],
    ]);
    const html=renderReportFragment(report);
    expect(html).toContain('report-sex-female">Mujer');
    expect(html).toContain('report-sex-male">Hombre');
    expect(html).not.toContain('Excluded context');
  });
  it('bounds named comparison details while preserving full counts and excludes mutual disinterest',()=>{
    const affinities=Array.from({length:100},(_,i)=>({...result.practiceAffinity.practices[0]!,practiceId:'match'+i,categoryId:'category'+i%5}));
    const differences=[...result.discovery.differences,{practiceId:'mutual-disinterest',categoryId:'category',kind:'both-uninterested' as const,interactionCount:1}];
    const report=buildComparisonReport(context,{...result,practiceAffinity:{...result.practiceAffinity,practices:affinities},
      discovery:{...result.discovery,differences}},['A','B'],{aliases:false,details:true,differences:true});
    const section=report.sections.find(row=>row.table?.rows.length===24)!;
    expect(section.table!.rows).toHaveLength(24);
    expect(report.metrics.some(metric=>metric.value==='100')).toBe(true);
    expect(renderReportFragment(report)).not.toContain('mutual-disinterest');
    expect(renderReportFragment(report)).toContain('Selección de 24 de 100');
  });
});
