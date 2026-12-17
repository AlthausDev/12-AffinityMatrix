import type { ComparisonOverview } from '../../../../application/comparison/comparison-overview';
import type { ComparisonDifference, DiscoveryPractice } from '../../../../application/comparison/comparison-discovery';
import { comparisonAlias, curiosityCopy, differenceCopy, directionCopy, groupDirections, siteLabel, type DisplayDirection } from '../../profile-comparison/comparison-direction-copy';
import { label, type ReportContext } from './report-context';
import type { ReportMatchTable, ReportOptions, ReportSection } from './report-document';
import { diverseSelection, REPORT_DETAIL_LIMITS } from './report-selection';

function selectionNote(context:ReportContext,shown:number,total:number):string[] {
  return shown===total?[]:[label(context,
    `Selección de ${shown} de ${total} prácticas de distintas categorías. Puedes consultar el resto en el comparador.`,
    `Showing ${shown} of ${total} practices across categories. See the comparison page for the rest.`)];
}

// Spell out directions in both views. The PDF's bundled Roboto lacks arrow glyphs.
function roleText(context:ReportContext,direction:DisplayDirection,first:string,second:string):string {
  switch(direction){
    case 'bidirectional':return label(context,'En ambos sentidos','Both ways');
    case 'left-to-right':return label(context,`De ${first} a ${second}`,`From ${first} to ${second}`);
    case 'right-to-left':return label(context,`De ${second} a ${first}`,`From ${second} to ${first}`);
    default:return directionCopy(context.i18n,[direction],first,second);
  }
}

export function comparisonDetailSections(context:ReportContext,result:ComparisonOverview,left:string,right:string,options:ReportOptions):ReportSection[] {
  const {i18n}=context;
  const t=(es:string,en:string)=>label(context,es,en);
  const alias=(side:'left'|'right')=>comparisonAlias(i18n,left,right,side);
  const directionLines=(row:ComparisonDifference|Pick<DiscoveryPractice,'directions'|'matchContexts'>)=>
    groupDirections(row.matchContexts??[],'directions' in row?row.directions:[]).map(group=>{
      const text=roleText(context,group.direction,alias('left'),alias('right'));
      return group.sites.length?text+' · '+group.sites.map(site=>siteLabel(i18n,site)).join(', '):text;
    });
  const practice=(row:{practiceId:string;categoryId:string})=>({
    practice:context.practice(row.practiceId),category:context.category(row.categoryId),
  });
  const practiceHeading=t('Práctica','Practice');
  const intensityHeading=t('Intensidad','Intensity');
  const sections:ReportSection[]=[];
  if(options.details){
    const affinities=result.practiceAffinity.practices;
    const selected=diverseSelection(affinities,REPORT_DETAIL_LIMITS.affinities);
    if(selected.length){
      const matches:ReportMatchTable={
        columns:[practiceHeading,t('Roles y matices','Roles and nuances'),intensityHeading],
        rows:selected.map(row=>({...practice(row),intensity:row.percentage,directions:directionLines(row),
          notes:[row.partial?i18n.t('comparison.affinity.partial'):'',row.conditional?i18n.t('comparison.affinity.conditionTag'):'',
            row.exploratory?i18n.t('comparison.affinity.exploreTag'):''].filter(Boolean)})),
      };
      sections.push({title:i18n.t('comparison.affinity.title'),matches,
        paragraphs:[...selectionNote(context,selected.length,affinities.length),
          t('Cuando hay una dirección, aparece primero quien toma la iniciativa, observa o muestra interés por la otra persona.',
            'When roles have a direction, the person acting, observing or showing interest in the other person comes first.')]});
    }
    const opportunities=result.discovery.opportunities;
    const discoveries=diverseSelection(opportunities,REPORT_DETAIL_LIMITS.curiosities);
    if(discoveries.length){
      sections.push({title:i18n.t('comparison.discovery.title'),
        paragraphs:[...selectionNote(context,discoveries.length,opportunities.length),
          t('Estas curiosidades forman parte de las afinidades. ¿Qué os gustaría saber del otro antes de dar un paso más?',
            'These curiosities are part of your shared interests. What would you like to ask each other before going any further?')],
        matches:{columns:[practiceHeading,t('Curiosidad y roles','Curiosity and roles'),intensityHeading],
          rows:discoveries.map(row=>({...practice(row),directions:directionLines(row),intensity:row.percentage,
            notes:[curiosityCopy(i18n,row,left,right),...(row.partial?[i18n.t('comparison.affinity.partial')]:[])]}))}});
    }
  }
  if(options.differences){
    for(const kind of ['different-interest','boundary'] as const){
      const rows=result.discovery.differences.filter(row=>row.kind===kind);
      if(!rows.length)continue;
      const boundary=kind==='boundary';
      const selected=diverseSelection(rows,boundary?REPORT_DETAIL_LIMITS.boundaries:REPORT_DETAIL_LIMITS.differences);
      sections.push({title:i18n.t(boundary?'comparison.differences.groupBoundaries':'comparison.differences.groupMismatch'),
        paragraphs:selectionNote(context,selected.length,rows.length),
        matches:{columns:[practiceHeading,boundary?t('Quién marcó el límite y en qué contexto','Who set the boundary and in which context'):
          t('Interés y contexto','Interest and context')],rows:selected.map(row=>({...practice(row),
          directions:directionLines(row),notes:[differenceCopy(i18n,row,left,right),...(row.partial?[i18n.t('comparison.differences.partial')]:[])]}))}});
    }
  }
  return sections;
}
