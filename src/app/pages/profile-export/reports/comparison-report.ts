import { COMPARISON_OVERVIEW_POLICY, type ComparisonOverview } from '../../../../application/comparison/comparison-overview';
import { comparisonAlias } from '../../profile-comparison/comparison-direction-copy';
import { comparisonDistribution } from '../../profile-comparison/comparison-distribution';
import { comparisonDetailSections } from './comparison-report-details';
import { footer, label, language, pct, privacy, type ReportContext } from './report-context';
import type { ReportDocument, ReportOptions, ReportSection } from './report-document';

function overview(context:ReportContext,result:ComparisonOverview,details:boolean):ReportSection {
  const {i18n}=context;
  const t=(es:string,en:string)=>label(context,es,en);
  const paragraphs:string[]=[];
  const matches=result.practiceAffinity.practices;
  if(!result.answeredInteractionCount){
    paragraphs.push(i18n.t('comparison.overview.empty'));
  }else if(!result.scoredInteractionCount){
    paragraphs.push(i18n.t('comparison.categoryOnlyBoundaries'));
  }else if(result.scoredPracticeCount<COMPARISON_OVERVIEW_POLICY.categoryPracticeMinimum){
    paragraphs.push(i18n.t('comparison.overview.early'));
  }else if(!matches.length){
    paragraphs.push(result.practiceAffinity.physicalInterestCount
      ? t('Compartís algunos gustos físicos. Todavía no hay prácticas con interés común que destacar.',
          'You share some physical preferences. There are no shared practices to highlight yet.')
      : i18n.t('comparison.overview.noPositive'));
  }else{
    const strongest=result.discovery.intensityBands.find(row=>row.band==='high')?.count??0;
    const favorite=[...result.categoryMap].filter(row=>row.sharedPracticeCount>0)
      .sort((a,b)=>b.sharedPracticeCount-a.sharedPracticeCount||b.compatibility-a.compatibility)[0];
    const notes:string[]=[];
    if(favorite){
      const name=context.category(favorite.categoryId);
      const {sharedPracticeCount:shared,scoredPracticeCount:total}=favorite;
      notes.push(shared===total
        ? t(`En «${name}» os interesan a ambos las ${total} prácticas puntuadas.`,
            `In “${name}” you both like all ${total} scored practices.`)
        : t(`En «${name}» compartís interés por ${shared} de las ${total} prácticas puntuadas.`,
            `In “${name}” you share an interest in ${shared} of the ${total} scored practices.`));
    }
    if(strongest){
      notes.push(matches.length===1
        ? t(`Vuestra única coincidencia tiene una intensidad del ${matches[0]!.percentage} %.`,
            `Your one match has a shared intensity of ${matches[0]!.percentage}%.`)
        : t(`De las ${matches.length} coincidencias, ${strongest} ${strongest===1?'alcanza':'alcanzan'} una intensidad del 78 % o más.`,
            `Across all categories, ${strongest} of your ${matches.length} matches ${strongest===1?'reaches':'reach'} at least 78% shared intensity.`));
    }
    if(!notes.length)notes.push(t('Ya tenéis gustos en común. Merece la pena mirar en qué papeles y en qué circunstancias coincidís.',
      'You already share some interests. Take a closer look at the roles and circumstances where they overlap.'));
    paragraphs.push(notes.join(' '));
    if(details){
      const clear=matches.find(row=>row.percentage>=78&&!row.partial&&!row.conditional&&!row.exploratory);
      if(clear){
        const name=context.practice(clear.practiceId);
        paragraphs.push(t(`«${name}» destaca entre vuestros gustos. ¿Qué es lo que más os atrae de esa idea a cada uno?`,
          `“${name}” stands out among your shared interests. What appeals to each of you most about that idea?`));
      }
    }
  }
  const issue=result.contextIssues;
  if(issue.leftSexMissing||issue.rightSexMissing){
    paragraphs.push(i18n.t(issue.leftSexMissing&&issue.rightSexMissing?'comparison.missingSex.both':
      issue.leftSexMissing?'comparison.missingSex.left':'comparison.missingSex.right'));
  }
  return {title:i18n.t('comparison.quick.title'),paragraphs};
}

function responseMap(context:ReportContext,result:ComparisonOverview):ReportSection {
  const total=result.answeredInteractionCount;
  const scored=result.scoredInteractionCount;
  const practices=result.comparablePracticeCount;
  return {
    title:context.i18n.t('comparison.chart.title'),
    paragraphs:[label(context,`Interacciones comparables: ${total} · Puntuadas: ${scored} · Prácticas distintas: ${practices}`,
      `Comparable interactions: ${total} · Scored: ${scored} · Distinct practices: ${practices}`)],
    distribution:comparisonDistribution(result).map(row=>({
      kind:row.kind,label:context.i18n.t(row.key),count:row.count,share:100*row.count/total,
    })),
  };
}

function categories(context:ReportContext,result:ComparisonOverview):ReportSection {
  const t=(es:string,en:string)=>label(context,es,en);
  const ranked=[...result.categoryMap].sort((a,b)=>b.compatibility-a.compatibility||
    b.sharedPracticeCount-a.sharedPracticeCount||a.categoryId.localeCompare(b.categoryId));
  const minimum=COMPARISON_OVERVIEW_POLICY.categoryPracticeMinimum;
  const paragraphs=[t(`Solo se valoran categorías con al menos ${minimum} prácticas puntuadas. La intensidad recoge el interés en las prácticas compartidas.`,
    `Only categories with at least ${minimum} scored practices are rated. Intensity reflects interest in shared practices.`)];
  if(ranked.some(row=>row.categoryId==='body-fetishes')){
    paragraphs.push(t('Los gustos físicos se cuentan aparte, sin estimar la atracción entre vosotros ni sumarlos al total de prácticas compartidas.',
      'Physical preferences are counted separately. They do not measure attraction to each other or count towards the shared practice total.'));
  }
  return {
    title:context.i18n.t('comparison.categories.title'),
    paragraphs,
    table:{variant:'categories',columns:[t('Categoría','Category'),t('Compatibilidad','Compatibility'),
      t('Intensidad','Intensity'),t('En común / puntuadas','Shared / scored')],
      rows:ranked.map(row=>[context.category(row.categoryId),pct(row.compatibility),pct(row.intensity),
        (row.categoryId==='body-fetishes'?result.practiceAffinity.physicalInterestCount:row.sharedPracticeCount)+' / '+row.scoredPracticeCount])},
  };
}

export function buildComparisonReport(context:ReportContext,result:ComparisonOverview,aliases:readonly [string,string],options:ReportOptions):ReportDocument {
  const {i18n}=context;
  const left=aliases[0].trim(),right=aliases[1].trim();
  const sections=[overview(context,result,options.details)];
  if(result.answeredInteractionCount)sections.push(responseMap(context,result));
  if(result.categoryMap.length)sections.push(categories(context,result));
  sections.push(...comparisonDetailSections(context,result,left,right,options));
  if(result.scoredInteractionCount){
    sections.push({title:i18n.t('comparison.nav.method'),paragraphs:[label(context,
      'La compatibilidad también tiene en cuenta los desacuerdos y las prácticas que a ninguno le interesan. Los límites quedan fuera de la puntuación. Cada práctica puede tener varios roles o zonas, y cada combinación se compara por separado.',
      'Compatibility also accounts for differences and things neither of you likes. Boundaries are excluded from the score. Different roles and areas within the same practice are compared separately.'),
      ...(options.details?[label(context,
        'La intensidad de una práctica es la media del menor interés expresado en cada coincidencia. Una afinidad parcial solo se aplica a los roles o zonas que encajan.',
        'Practice intensity averages the lower interest level in each positive match. A partial match only applies to the roles or areas that align.')]:[])]});
  }
  return {locale:language(context),title:i18n.t('comparison.overview.title'),
    names:[comparisonAlias(i18n,left,right,'left'),comparisonAlias(i18n,left,right,'right')],
    privacy:privacy(context),footer:footer(context),metrics:[
      {label:i18n.t('comparison.overview.score'),value:pct(result.compatibilityPercentage)},
      {label:i18n.t('comparison.hero.matches'),value:String(result.practiceAffinity.practices.length)},
      {label:i18n.t('comparison.quick.discoveryCount'),value:String(result.discovery.opportunityCount)},
      {label:i18n.t('comparison.quick.coverage'),value:result.comparableCategoryCount+'/'+result.totalCategoryCount}],sections};
}
