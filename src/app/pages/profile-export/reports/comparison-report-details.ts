import type { ComparisonOverview } from '../../../../application/comparison/comparison-overview';
import type { ComparisonDifference, DiscoveryPractice } from '../../../../application/comparison/comparison-discovery';
import { curiosityCopy, differenceCopy, directionCopy, groupDirections, siteLabel } from '../../profile-comparison/comparison-direction-copy';
import { label, type ReportContext } from './report-context';
import type { ReportMatchTable, ReportOptions, ReportSection } from './report-document';

type ContextRow = ComparisonDifference | Pick<DiscoveryPractice,'directions'|'matchContexts'>;

/** Group only identical contexts. Opposite directions at different sites are not reciprocal. */
function directionLines(context:ReportContext,row:ContextRow,left:string,right:string):string[] {
  const {i18n}=context;
  return groupDirections(row.matchContexts??[],'directions' in row?row.directions:[]).map(({direction,sites})=>{
    const prefix=direction==='mutual'?'↔ ':direction==='parallel'?'∥ ':'';
    const text=directionCopy(i18n,direction==='bidirectional'?['left-to-right','right-to-left']:[direction],left,right);
    return prefix+text+(sites.length?' · '+sites.map(site=>siteLabel(i18n,site)).join(', '):'');
  });
}

export function comparisonDetailSections(context:ReportContext,result:ComparisonOverview,left:string,right:string,options:ReportOptions):ReportSection[] {
  const {i18n}=context;
  const t=(es:string,en:string)=>label(context,es,en);
  const practice=(row:ContextRow & {practiceId:string;categoryId:string})=>({
    practice:context.practice(row.practiceId),category:context.category(row.categoryId),
    directions:directionLines(context,row,left,right),
  });
  const practiceHeading=t('Práctica','Practice');
  const intensityHeading=t('Intensidad','Intensity');
  const sections:ReportSection[]=[];
  const append=(title:string,matches:ReportMatchTable,description?:string)=>{
    if(!matches.rows.length)return;
    const paragraphs:string[]=[];
    if(!sections.length){
      paragraphs.push(t('→ indica quién toma la iniciativa o muestra interés y hacia quién. ↔ señala reciprocidad y ∥ un interés que cada uno disfruta por separado.',
        '→ points from the person acting or showing interest to the other person. ↔ indicates reciprocity and ∥ a shared interest enjoyed separately.'));
    }
    if(description)paragraphs.push(description);
    sections.push({title:title+' ('+matches.rows.length+')',matches,paragraphs});
  };

  // Each source already groups all matching interactions by practice within its section.
  if(options.details){
    append(i18n.t('comparison.affinity.title'),{
      columns:[practiceHeading,t('Roles y matices','Roles and nuances'),intensityHeading],
      rows:result.practiceAffinity.practices.map(row=>({...practice(row),intensity:row.percentage,
        notes:[row.partial?i18n.t('comparison.affinity.partial'):'',row.conditional?i18n.t('comparison.affinity.conditionTag'):'',
          row.exploratory?i18n.t('comparison.affinity.exploreTag'):''].filter(Boolean)})),
    });
    append(i18n.t('comparison.discovery.title'),{
      columns:[practiceHeading,t('Curiosidad y roles','Curiosity and roles'),intensityHeading],
      rows:result.discovery.opportunities.map(row=>({...practice(row),intensity:row.percentage,
        notes:[curiosityCopy(i18n,row,left,right),...(row.partial?[i18n.t('comparison.affinity.partial')]:[])]})),
    },t('Estas curiosidades ya cuentan entre vuestras afinidades. Aquí se detallan los roles y las zonas que os intrigan.',
      'These curiosities already count towards your shared interests. Here are the roles and areas that intrigue you.'));
  }
  if(options.differences){
    for(const kind of ['different-interest','boundary'] as const){
      const boundary=kind==='boundary';
      append(i18n.t(boundary?'comparison.differences.groupBoundaries':'comparison.differences.groupMismatch'),{
        columns:[practiceHeading,boundary?t('Quién marcó el límite y en qué contexto','Who set the boundary and in which context'):
          t('Interés y contexto','Interest and context')],
        rows:result.discovery.differences.filter(row=>row.kind===kind).map(row=>({...practice(row),
          notes:[differenceCopy(i18n,row,left,right),...(row.partial?[i18n.t('comparison.differences.partial')]:[])]})),
      });
    }
  }
  return sections;
}
