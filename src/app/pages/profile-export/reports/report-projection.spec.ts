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
    const input={alias:'Private A',categories:[],preferences:[],roles:[],dimensions:[],detailRows:[['Private practice','role','preference']]};
    const summary=renderReportFragment(buildPersonalReport(context,input,DEFAULT_REPORT_OPTIONS));
    expect(summary).not.toContain('Private practice');
    expect(summary).not.toContain('Private A');
    const detailed=renderReportFragment(buildPersonalReport(context,input,{aliases:true,details:true,differences:false}));
    expect(detailed).toContain('Private practice');
    expect(detailed).toContain('Private A');
  });
});
