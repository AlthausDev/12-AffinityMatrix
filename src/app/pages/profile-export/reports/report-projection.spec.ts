import { TestBed } from '@angular/core/testing';
import type { ComparisonOverview } from '../../../../application/comparison/comparison-overview';
import { TranslationService } from '../../../i18n/translation.service';
import { LOCALE_STORAGE_KEY } from '../../../i18n/locale';
import { buildPersonalReport } from './report-projection';
import { buildComparisonReport } from './comparison-report';
import { buildReportPdfDefinition } from './report-pdf-layout';
import { reportFilename } from './report-filename';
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
  it('includes both aliases by default while keeping practices and boundaries optional',()=>{
    const report=buildComparisonReport(context,result,['Private A','Private B'],DEFAULT_REPORT_OPTIONS);
    const html=renderReportFragment(report);
    expect(html).toContain('Private A · Private B');
    expect(reportFilename(report)).toContain('Private A · Private B');
    expect(JSON.stringify(buildReportPdfDefinition(report))).toContain('Private A · Private B');
    for(const secret of ['named-match','named-curiosity','named-limit'])expect(html).not.toContain(secret);
    expect(html).toContain('78%');
  });
  it('only includes explicitly selected detail and preserves direction and partial matches',()=>{
    const report=buildComparisonReport(context,result,['Private A','Private B'],{details:true,differences:false});
    const html=renderReportFragment(report);
    expect(html).toContain('Private B → Private A');
    expect(html).toContain('named-match');
    expect(html).toContain('named-curiosity');
    expect(html).toContain('Afinidad parcial');
    expect(html).not.toContain('named-limit');
  });
  it('can include differences independently of positive detail',()=>{
    const html=renderReportFragment(buildComparisonReport(context,result,['Private A','Private B'],{details:false,differences:true}));
    expect(html).toContain('named-limit');
    expect(html).toContain('Límite de Private A');
    expect(html).not.toContain('named-match');
  });
  it('distinguishes identical aliases and escapes both directions and qualifiers',()=>{
    const report=buildComparisonReport(context,result,[' <Ada> ','<Ada>'],{details:true,differences:true});
    const html=renderReportFragment(report);
    expect(html).toContain('&lt;Ada&gt; (Segundo perfil) → &lt;Ada&gt; (Primer perfil)');
    expect(html).toContain('Límite de &lt;Ada&gt; (Primer perfil)');
    expect(html).not.toContain('<Ada>');
    expect(report.names).toEqual(['<Ada> (Primer perfil)','<Ada> (Segundo perfil)']);
  });
  it('uses the same four groups, denominators and shared practice counts as the comparator',()=>{
    const report=buildComparisonReport(context,result,['A','B'],DEFAULT_REPORT_OPTIONS);
    const groups=report.sections.find(section=>section.distribution)?.distribution;
    expect(groups?.map(row=>row.count)).toEqual([2,1,2,1]);
    expect(groups?.reduce((total,row)=>total+row.share,0)).toBeCloseTo(100);
    expect(report.sections.find(section=>section.table?.variant==='categories')?.table?.rows[0])
      .toEqual(['affection-intimacy','78%','78%','1 / 3']);
    const pdf=JSON.stringify(buildReportPdfDefinition(report));
    expect(pdf).toContain('"canvas"');
    expect(pdf).not.toContain('named-match');
  });
  it('keeps role and site pairs separate and labels a partial match in English',()=>{
    context.i18n.setLocale('en');
    const practice={...result.practiceAffinity.practices[0]!,matchContexts:[
      {direction:'left-to-right',targetSite:'body'},{direction:'right-to-left',targetSite:'mouth'},
    ] as const};
    const report=buildComparisonReport(context,{...result,practiceAffinity:{practices:[practice],physicalInterestCount:0}},
      ['Elena','Adrian'],{details:true,differences:false});
    const first=report.sections.find(section=>section.matches)?.matches?.rows[0];
    expect(first?.directions).toHaveLength(2);
    expect(first?.directions[0]).toContain('Elena → Adrian');
    expect(first?.directions[1]).toContain('Adrian → Elena');
    expect(first?.notes).toContain(context.i18n.t('comparison.affinity.partial'));
    expect(first?.intensity).toBe(78);
    expect(first?.directions.join(' ')).not.toContain('↔');
  });
  it('counts shared physical interests separately from shared practices and intensity',()=>{
    const physical={...result.categoryMap[0]!,categoryId:'body-fetishes',sharedPracticeCount:0,intensity:null};
    const report=buildComparisonReport(context,{...result,categoryMap:[physical],
      practiceAffinity:{practices:[],physicalInterestCount:2}},['Ada','Sol'],DEFAULT_REPORT_OPTIONS);
    expect(report.metrics[1]?.value).toBe('0');
    const categories=report.sections.find(section=>section.table?.variant==='categories');
    expect(categories?.table?.rows[0]).toEqual(['body-fetishes','78%','—','2 / 3']);
    expect(categories?.paragraphs?.join(' ')).toContain('Los gustos físicos se cuentan aparte');
  });
  it('keeps reciprocal roles, scope and boundary labels readable in both outputs',()=>{
    const practice={...result.practiceAffinity.practices[0]!,matchContexts:[
      {direction:'left-to-right',targetSite:'body'},{direction:'right-to-left',targetSite:'body'},
    ] as const};
    const report=buildComparisonReport(context,{...result,practiceAffinity:{practices:[practice],physicalInterestCount:0}},
      ['Elena','Adrián'],{details:true,differences:true});
    const html=renderReportFragment(report);
    expect(html).toContain('Elena ↔ Adrián · '+context.i18n.t('questionnaireRole.targetSite.body'));
    expect(html).toContain('Adrián → Elena');
    expect(html).toContain('Límite de Elena');
    const pdf=JSON.stringify(buildReportPdfDefinition(report));
    expect(pdf).toContain('Límite de Elena');
    expect(pdf).toContain('Adrián · '+context.i18n.t('questionnaireRole.targetSite.body'));
    expect(pdf).toContain('"font":"DSRelations"');
  });
  it('preserves mutual and parallel contexts without inventing a direction for complementary roles',()=>{
    const match={...result.practiceAffinity.practices[0]!,matchContexts:[
      {direction:'parallel'},{direction:'mutual'},{direction:'complementary'},
    ] as const};
    const report=buildComparisonReport(context,{...result,practiceAffinity:{practices:[match],physicalInterestCount:0}},
      ['Elena','Adrián'],{details:true,differences:false});
    expect(report.sections.find(section=>section.matches)?.matches?.rows[0]?.directions)
      .toEqual(['↔ Mutuo','∥ Por separado','Roles complementarios']);
  });
  it('omits empty charts and distinguishes missing data from boundary-only results',()=>{
    const empty={...result,answeredInteractionCount:0,scoredInteractionCount:0,scoredPracticeCount:0,
      compatibilityPercentage:null,commonGroundCount:0,boundaryCount:0,discussionCount:0,categoryMap:[],
      practiceAffinity:{practices:[],physicalInterestCount:0},discovery:{...result.discovery,opportunities:[],opportunityCount:0,differences:[]}};
    const summary=buildComparisonReport(context,empty,['A','B'],DEFAULT_REPORT_OPTIONS);
    expect(summary.sections.some(section=>section.distribution||section.table)).toBe(false);
    expect(summary.metrics[0]?.value).toBe('—');
    const boundaries=buildComparisonReport(context,{...empty,answeredInteractionCount:2,boundaryCount:2},['A','B'],DEFAULT_REPORT_OPTIONS);
    expect(boundaries.sections[0]?.paragraphs).toContain(context.i18n.t('comparison.categoryOnlyBoundaries'));
    expect(boundaries.sections[1]?.distribution?.[3]?.share).toBe(100);
    expect(renderReportFragment(boundaries)).not.toContain('NaN');
  });
  it('keeps personal detail rows out of a summary-only document',()=>{
    const input={alias:'Private A',categories:[],preferences:[],roles:[],dimensions:[],detailRows:[{practiceId:'private',categoryId:'category',practice:'Private practice',context:'role',preference:'like' as const}]};
    const summary=renderReportFragment(buildPersonalReport(context,input,DEFAULT_REPORT_OPTIONS));
    expect(summary).not.toContain('Private practice');
    expect(summary).toContain('Private A');
    const detailed=renderReportFragment(buildPersonalReport(context,input,{details:true,differences:false}));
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
    const report=buildPersonalReport(context,input,{details:true,differences:false});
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
    const report=buildPersonalReport(context,input,{details:true,differences:false});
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
  it('keeps every practice and its original order in each enabled section, excluding mutual disinterest',()=>{
    const affinities=Array.from({length:100},(_,i)=>({...result.practiceAffinity.practices[0]!,practiceId:'match'+i,categoryId:'category'+i%5}));
    const opportunities=Array.from({length:50},(_,i)=>({...result.discovery.opportunities[0]!,practiceId:'curiosity'+i}));
    const limits=Array.from({length:45},(_,i)=>({...result.discovery.differences[0]!,practiceId:'limit'+i}));
    const interests=Array.from({length:40},(_,i)=>({practiceId:'difference'+i,categoryId:'category',kind:'different-interest' as const,interactionCount:1}));
    const differences=[...limits,...interests,{practiceId:'mutual-disinterest',categoryId:'category',kind:'both-uninterested' as const,interactionCount:1}];
    const report=buildComparisonReport(context,{...result,practiceAffinity:{...result.practiceAffinity,practices:affinities},
      discovery:{...result.discovery,opportunities,opportunityCount:opportunities.length,differences}},['A','B'],{details:true,differences:true});
    const tables=report.sections.flatMap(section=>section.matches?[section.matches]:[]);
    expect(tables.map(table=>table.rows.map(row=>row.practice))).toEqual(
      [affinities,opportunities,interests,limits].map(group=>group.map(row=>row.practiceId)));
    const html=renderReportFragment(report);
    const pdf=JSON.stringify(buildReportPdfDefinition(report));
    for(const output of [html,pdf]){
      expect(output).not.toContain('mutual-disinterest');
      expect(output).not.toContain('Selección de');
      for(const last of ['match99','curiosity49','difference39','limit44'])expect(output).toContain(last);
    }
  });
});
