import type { PreferenceDistributionEntry } from '../../../../application/profile/analysis/profile-analysis';

type Preference=PreferenceDistributionEntry['preference'];
export interface PersonalDetail {
  readonly practiceId:string;
  readonly categoryId:string;
  readonly practice:string;
  readonly context:string;
  readonly preference:Preference;
}
export interface PersonalPracticeDetail {
  readonly practiceId:string;
  readonly categoryId:string;
  readonly practice:string;
  readonly entries:readonly PersonalDetail[];
  readonly priority:number;
}
export const REPORT_DETAIL_LIMITS={personal:36,affinities:24,curiosities:12,boundaries:18,differences:12} as const;
const priorities:Readonly<Partial<Record<Preference,number>>>={favorite:4,like:3,curious:2,depends:1};

/** Select in ranked rounds, so one large category cannot crowd out the others. */
export function diverseSelection<T extends {readonly categoryId:string}>(ranked:readonly T[],limit:number):readonly T[]{
  const groups=new Map<string,T[]>();
  for(const item of ranked){
    const group=groups.get(item.categoryId)??[];
    group.push(item);groups.set(item.categoryId,group);
  }
  const selected:T[]=[];
  for(let round=0;selected.length<limit;round++){
    let found=false;
    for(const group of groups.values()){
      const entry=group[round];
      if(entry===undefined)continue;
      selected.push(entry);found=true;
      if(selected.length===limit)break;
    }
    if(!found)break;
  }
  return selected;
}

/** Ignore disinterest and explicit limits in the positive list. Keep the original
 * context attached to each preference and group repeated answers by practice. */
export function summarizePersonalDetails(details:readonly PersonalDetail[]):readonly PersonalPracticeDetail[]{
  const groups=new Map<string,PersonalDetail[]>();
  for(const detail of details){
    if(priorities[detail.preference]===undefined)continue;
    const entries=groups.get(detail.practiceId)??[];
    entries.push(detail);groups.set(detail.practiceId,entries);
  }
  return [...groups.values()].map(entries=>{
    const first=entries[0]!;
    return {practiceId:first.practiceId,categoryId:first.categoryId,practice:first.practice,
      entries:[...entries].sort((a,b)=>(priorities[b.preference]??0)-(priorities[a.preference]??0)),
      priority:Math.max(...entries.map(entry=>priorities[entry.preference]??0))};
  }).sort((a,b)=>b.priority-a.priority||a.practiceId.localeCompare(b.practiceId));
}
