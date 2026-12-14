import { categoryNarrative, comparisonNarrative } from './comparison-narrative';
import type { ComparisonOverview } from '../../../application/comparison/comparison-overview';
import type { PracticeAffinity } from '../../../application/comparison/comparison-practice-affinities';

const labels={category:(id:string)=>id,practice:(id:string)=>id};
const row=(categoryId:string,practiceId:string,percentage=100,extra:Partial<PracticeAffinity>={}):PracticeAffinity =>
  ({categoryId,practiceId,percentage,conditional:false,exploratory:false,directions:['mutual'],...extra});
const category=(categoryId:string,band:'aligned'|'mixed'|'distant',compatibility:number,sharedPracticeCount:number):ComparisonOverview['categoryMap'][number] =>
  ({categoryId,band,compatibility,intensity:sharedPracticeCount?78:null,scoredPracticeCount:6,sharedPracticeCount});
const result={
  compatibilityPercentage:58,scoredPracticeCount:24,boundaryCount:1,
  categoryMap:[category('affection-intimacy','aligned',90,1),category('clothing-appearance','mixed',69,2),category('places-settings','distant',20,1)],
  practiceAffinity:{practices:[row('affection-intimacy','bath'),row('clothing-appearance','boots',78),
    row('clothing-appearance','partial-example',100,{partial:true}),row('places-settings','distant-example')],physicalInterestCount:0},
  discovery:{opportunities:[],opportunityCount:0,differences:[],intensityBands:[],categoryScores:{}},
};
describe('evidence-led comparison narrative',()=>{
  it('links category and concrete strong match, names contrasting categories without disclosing distant practices',()=>{
    for(const es of [true,false]){
      const text=comparisonNarrative(result,labels,es).join(' ');
      expect(text).toContain('bath');expect(text).toContain('boots');expect(text).toContain('places-settings');
      expect(text).not.toContain('partial-example');expect(text).not.toContain('distant-example');
      expect(text).not.toContain('undefined');
    }
  });
  it('does not imply enthusiasm when agreement has no positive practice matches',()=>{
    const empty={...result,compatibilityPercentage:99,practiceAffinity:{practices:[],physicalInterestCount:0}};
    expect(comparisonNarrative(empty,labels,true).join(' ')).toContain('no aparecen gustos positivos');
    expect(comparisonNarrative(empty,labels,true).join(' ')).not.toContain('bath');
  });
  it('does not tell a detailed story from a sparse or absent sample',()=>{
    expect(comparisonNarrative({...result,scoredPracticeCount:1},labels,true)).toHaveLength(1);
    expect(comparisonNarrative({...result,compatibilityPercentage:null},labels,true)).toHaveLength(1);
  });
  it('gives each known category a distinct reading and keeps distant matches general',()=>{
    const a=categoryNarrative(category('toys','mixed',60,0),[],labels,true);
    const b=categoryNarrative(category('power','mixed',60,0),[],labels,true);
    expect(a).not.toBe(b);
    const distant=categoryNarrative(result.categoryMap[2]!,result.practiceAffinity.practices,labels,true);
    expect(distant).not.toContain('distant-example');expect(distant).toContain('coincidencias puntuales');
  });
  it('uses a strong example only in its own category and excludes partial evidence',()=>{
    const text=categoryNarrative(result.categoryMap[1]!,result.practiceAffinity.practices,labels,true);
    expect(text).toContain('boots');expect(text).not.toContain('bath');expect(text).not.toContain('partial-example');
  });
});


describe('long-form narrative chapters',()=>{
  it('develops a thematic narrative while keeping the examples anchored to the answers',()=>{
    const text=comparisonNarrative(result,labels,true);
    expect(text.length).toBeGreaterThanOrEqual(3);
    expect(text.join(' ')).toContain('lenguaje privado');
    expect(text.join(' ')).toContain('segunda mirada');
    expect(text.join(' ')).toContain('bifurcaciones');
    expect(text.join(' ').split(/\s+/).length).toBeGreaterThan(150);
  });
  it('distinguishes mutual curiosity from a compatible one-sided curiosity',()=>{
    const opportunity={practiceId:'example',categoryId:'clothing-appearance',percentage:50,bothCurious:true,curiousSide:'both' as const,directions:['mutual' as const]};
    const shared={...result,discovery:{...result.discovery,opportunities:[opportunity],opportunityCount:1}};
    const single={...shared,discovery:{...shared.discovery,opportunities:[{...opportunity,bothCurious:false,curiousSide:'left' as const}]}};
    expect(comparisonNarrative(shared,labels,true).join(' ')).toContain('despiertan interés en los dos');
    expect(comparisonNarrative(single,labels,true).join(' ')).not.toContain('despiertan interés en los dos');
  });
});
