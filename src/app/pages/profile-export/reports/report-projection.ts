import type { ComparisonOverview } from '../../../../application/comparison/comparison-overview';
import type { ComparisonDifference, DiscoveryPractice } from '../../../../application/comparison/comparison-discovery';
import type { PreferenceDistributionEntry, RoleProfileEntry } from '../../../../application/profile/analysis/profile-analysis';
import type { QuestionnaireCategorySummary } from '../../../../application/questionnaire/questionnaire-view';
import { summarizeQuestionnaireProgress } from '../../../../application/questionnaire/questionnaire-progress';
import type { DimensionResult } from '../../../../application/profile/analysis/vector-statistics';
import type { TranslationService } from '../../../i18n/translation.service';
import { dimensionLabel, dimensionScoreLabel, dimensionReading, dimensionEvidenceNote, selectDimensionHighlights, orderDimensionsBySimilarity } from '../../profile-dashboard/analysis/semantic-presentation';
import { comparisonNarrative } from '../../profile-comparison/comparison-narrative';
import { comparisonAlias, contextCopy, directionCopy } from '../../profile-comparison/comparison-direction-copy';
import type { ReportDocument, ReportOptions, ReportSection } from './report-document';
import { diverseSelection, summarizePersonalDetails, REPORT_DETAIL_LIMITS, type PersonalDetail } from './report-selection';

interface ReportContext {
  readonly i18n:TranslationService;
  readonly category:(id:string)=>string;
  readonly practice:(id:string)=>string;
}
interface PersonalReportInput {
  readonly alias:string;
  readonly categories:readonly QuestionnaireCategorySummary[];
  readonly preferences:readonly PreferenceDistributionEntry[];
  readonly roles:readonly RoleProfileEntry[];
  readonly dimensions:readonly DimensionResult[];
  readonly detailRows:readonly PersonalDetail[];
}
const pct=(value:number|null):string=>value===null?'—':value+'%';
const language=(context:ReportContext)=>context.i18n.locale();
const label=(context:ReportContext,es:string,en:string)=>language(context)==='es'?es:en;
const table=(title:string,columns:readonly string[],rows:readonly (readonly string[])[],paragraphs?:readonly string[]):ReportSection=>
  ({title,table:{columns,rows},...(paragraphs?{paragraphs}:{})});
function selectionNote(context:ReportContext,shown:number,total:number):string {
  return label(context,shown===total?`Se muestran las ${total} prácticas de este grupo.`:`Selección de ${shown} de ${total} prácticas, con variedad de categorías. El resto puede consultarse en DesireSync.`,
    shown===total?`All ${total} practices in this group are shown.`:`A selection of ${shown} of ${total} practices across different categories. The rest can be viewed in DesireSync.`);
}
function privacy(context:ReportContext):string {
  return label(context,'Documento privado · generado localmente. Contiene información íntima; compártelo solo con quien corresponda.',
    'Private document · generated locally. Contains intimate information; share it only with the intended recipient.');
}
function footer(context:ReportContext):string {
  return label(context,'DesireSync · Lectura orientativa de las respuestas disponibles, no una valoración de la persona ni un acuerdo sobre prácticas.',
    'DesireSync · An indicative reading of available answers, not an assessment of a person or agreement to any activity.');
}
export function preferenceLabel(context:ReportContext,preference:PreferenceDistributionEntry['preference']):string {
  return context.i18n.t(preference==='not-interested'?'preference.notInterested':
    preference==='favorite'?'preference.favorite':preference==='like'?'preference.like':
    preference==='depends'?'preference.depends':preference==='curious'?'preference.curious':'preference.boundary');
}
export function buildPersonalReport(context:ReportContext,input:PersonalReportInput,options:ReportOptions):ReportDocument {
  const t=(es:string,en:string)=>label(context,es,en);
  const progress=summarizeQuestionnaireProgress(input.categories);
  const answered=input.preferences.reduce((sum,row)=>sum+row.count,0);
  const positive=input.preferences.filter(row=>row.preference==='favorite'||row.preference==='like').reduce((sum,row)=>sum+row.count,0);
  const boundaries=input.preferences.find(row=>row.preference==='boundary')?.count??0;
  const spanish=language(context)==='es';
  const sections:ReportSection[]=[
    {title:t('Tu mapa personal','Your personal map'),paragraphs:[answered
      ? t('Este retrato reúne tus respuestas actuales. Los intereses positivos, las curiosidades y los límites tienen un espacio propio; lo que todavía no has respondido no define tus gustos.',
        'This portrait brings together your current answers. Positive interests, curiosities and boundaries have their own place; what you have not answered does not define your tastes.')
      : t('Todavía no hay respuestas guardadas. El informe irá tomando forma a medida que completes tu perfil.','There are no saved answers yet. Your report will take shape as you complete your profile.')]},
    table(t('Cómo has respondido','How you answered'),[t('Preferencia','Preference'),t('Respuestas','Answers'),t('Proporción','Share')],
      input.preferences.map(row=>[preferenceLabel(context,row.preference),String(row.count),answered?pct(row.percentage):'—']),
      [t('Incluye las respuestas guardadas, también las que puedan quedar fuera de la vista actual.','Includes saved answers, including those outside the current view.')]),
    table(t('Roles y preferencias','Roles and preferences'),[t('Rol','Role'),t('Afinidad','Affinity'),t('Roles respondidos','Answered roles')],
      input.roles.map(row=>[context.i18n.t(row.perspective==='active'?'dashboard.roleProfile.active':row.perspective==='receptive'?'dashboard.roleProfile.receptive':'dashboard.roleProfile.neutral'),
        row.answerCount?pct(row.affinityPercentage):'—',String(row.answerCount)])),
  ];
  const dimensions=orderDimensionsBySimilarity(selectDimensionHighlights(input.dimensions));
  if(dimensions.length) sections.push(table(t('Los matices de tus gustos','The nuances of your tastes'),[t('Dimensión','Dimension'),t('Resultado','Result'),t('Lectura','Reading')],
    dimensions.map(row=>[dimensionLabel(row,spanish),dimensionScoreLabel(row,spanish),
      [dimensionReading(row,spanish),dimensionEvidenceNote(row,spanish)].filter(Boolean).join(' · ')])));
  if(options.details){
    const ranked=summarizePersonalDetails(input.detailRows);
    if(ranked.length){
      sections.push({
        title:t('Preferencias que destacan','Preferences that stand out'),
        paragraphs:[t(`Todas las prácticas visibles con «Me encanta» o «Me gusta»: ${ranked.length} en total.`,
          `All visible practices marked “Love it” or “Like it”: ${ranked.length} in total.`),
          t('Se muestran únicamente los contextos con esas respuestas. El resto de preferencias y límites no se enumera; su ausencia no implica aceptación. No se exportan notas privadas.',
            'Only contexts with those answers are shown. Other preferences and boundaries are not listed; their absence does not imply acceptance. Private notes are not exported.')],
        preferenceTable:{
          columns:[t('Práctica','Practice'),t('Preferencias y contextos','Preferences and contexts')],
          rows:ranked.map(row=>({practice:row.practice,category:context.category(row.categoryId),
            entries:row.entries.map(entry=>({
              preference:entry.preference==='favorite'?'favorite':'like',
              label:entry.preference==='favorite'?t('Me encanta','Love it'):t('Me gusta','Like it'),
              context:entry.context,
              ...(entry.sex?{sex:{kind:entry.sex,label:context.i18n.t(entry.sex==='male'?'profileEditor.sex.male':'profileEditor.sex.female')}}:{}),
              ...(entry.site?{site:entry.site}:{}),
            }))})),
        },
      });
    }else sections.push({title:t('Preferencias que destacan','Preferences that stand out'),paragraphs:[
      t('Todavía no hay prácticas visibles marcadas con «Me encanta» o «Me gusta».','No visible practices are marked “Love it” or “Like it” yet.')]});
  }
  return {locale:language(context),title:t('Retrato personal','Personal portrait'),
    subtitle:options.aliases&&input.alias.trim()?input.alias.trim():t('Perfil personal','Personal profile'),
    privacy:privacy(context),footer:footer(context),
    metrics:[{label:t('Respuestas guardadas','Saved answers'),value:String(answered)},
      {label:t('Prácticas visibles respondidas','Visible practices answered'),value:progress.answered+'/'+progress.total},
      {label:t('Respuestas positivas','Positive answers'),value:String(positive)},
      {label:t('Límites expresados','Expressed boundaries'),value:String(boundaries)}],sections};
}
function differenceLabel(context:ReportContext,row:ComparisonDifference,left:string,right:string):string {
  const i18n=context.i18n;
  const alias=(side:'left'|'right')=>comparisonAlias(i18n,left,right,side);
  if(row.kind==='boundary') return row.boundarySide==='both'?i18n.t('comparison.differences.boundaryBoth'):
    row.boundarySide?i18n.t('comparison.differences.boundaryProfile',{profile:alias(row.boundarySide)}):i18n.t('comparison.differences.boundary');
  return row.greaterInterest==='left'||row.greaterInterest==='right'?i18n.t('comparison.differences.greater',{profile:alias(row.greaterInterest)}):
    i18n.t(row.greaterInterest==='mixed'?'comparison.differences.mixed':'comparison.differences.equal');
}
function curiosityLabel(context:ReportContext,row:DiscoveryPractice,left:string,right:string):string {
  const i18n=context.i18n;
  return row.bothCurious?i18n.t('comparison.discovery.both'):row.curiousSide==='both'?i18n.t('comparison.discovery.bothDifferent'):
    i18n.t('comparison.discovery.curiousProfile',{profile:comparisonAlias(i18n,left,right,row.curiousSide)});
}
export function buildComparisonReport(context:ReportContext,result:ComparisonOverview,aliases:readonly [string,string],options:ReportOptions):ReportDocument {
  const i18n=context.i18n;
  const t=(es:string,en:string)=>label(context,es,en);
  const left=options.aliases?aliases[0]:'',right=options.aliases?aliases[1]:'';
  const directions=(row:Pick<DiscoveryPractice,'directions'|'matchContexts'>)=>row.matchContexts?.length
    ?contextCopy(i18n,row.matchContexts,left,right):directionCopy(i18n,row.directions,left,right);
  const spanish=language(context)==='es';
  const count=result.practiceAffinity.practices.length;
  const categoryRows=[...result.categoryMap].sort((a,b)=>b.compatibility-a.compatibility||a.categoryId.localeCompare(b.categoryId));
  const summary=result.compatibilityPercentage===null
    ?t('Todavía no hay suficientes respuestas comparables.','There are not yet enough comparable answers.')
    :count?t('Hay intereses positivos en común, junto a los matices que forman parte de vuestras respuestas. El resultado refleja únicamente lo que se ha podido comparar.',
      'There are positive shared interests, alongside the nuances in your answers. The result reflects only what could be compared.')
    :t('Coincidir no siempre significa compartir un interés positivo. Por ahora no aparecen afinidades concretas que destacar.','Agreement does not always mean positive shared interest. There are no specific matches to highlight for now.');
  const issue=result.contextIssues;
  const warning=issue.leftSexMissing&&issue.rightSexMissing?i18n.t('comparison.missingSex.both'):issue.leftSexMissing?i18n.t('comparison.missingSex.left'):issue.rightSexMissing?i18n.t('comparison.missingSex.right'):'';
  const sections:ReportSection[]=[
    {title:i18n.t('comparison.overview.title'),paragraphs:[...(options.details?comparisonNarrative(result,context,spanish):[summary]),...(warning?[warning]:[])]},
    table(i18n.t('comparison.chart.title'),[t('Resultado','Result'),t('Interacciones','Interactions')],[
      [i18n.t('comparison.chart.common'),String(result.commonGroundCount-result.discussionCount)],
      [i18n.t('comparison.chart.discuss'),String(result.discussionCount)],
      [i18n.t('comparison.chart.unshared'),String(result.answeredInteractionCount-result.commonGroundCount-result.boundaryCount)],
      [i18n.t('comparison.chart.boundaries'),String(result.boundaryCount)],
    ]),
    table(i18n.t('comparison.categories.title'),[t('Categoría','Category'),t('Compatibilidad','Compatibility'),t('Interés compartido','Shared interest'),t('Prácticas comparadas','Compared practices')],
      categoryRows.map(row=>[context.category(row.categoryId),pct(row.compatibility),pct(row.intensity),String(row.scoredPracticeCount)]),
      [t('Las categorías sin suficiente evidencia no se clasifican. Un guion indica que no existe una intensidad positiva calculable.','Categories without sufficient evidence are not classified. A dash means no positive intensity can be calculated.')]),
  ];
  if(options.details){
    const affinities=[...result.practiceAffinity.practices].sort((a,b)=>b.percentage-a.percentage||a.practiceId.localeCompare(b.practiceId));
    const selected=diverseSelection(affinities,REPORT_DETAIL_LIMITS.affinities);
    if(selected.length)sections.push(table(i18n.t('comparison.affinity.title'),[t('Práctica y categoría','Practice and category'),t('Dirección y matices','Direction and nuances'),t('Intensidad','Intensity')],
      selected.map(row=>[context.practice(row.practiceId)+' · '+context.category(row.categoryId),
        [directions(row),row.partial?i18n.t('comparison.affinity.partial'):'',row.conditional?i18n.t('comparison.affinity.conditionTag'):'',
          row.exploratory?i18n.t('comparison.affinity.exploreTag'):''].filter(Boolean).join(' · '),pct(row.percentage)]),
      [selectionNote(context,selected.length,affinities.length)]));
    const opportunities=result.discovery.opportunities;
    const discoveries=diverseSelection(opportunities,REPORT_DETAIL_LIMITS.curiosities);
    if(discoveries.length)sections.push(table(i18n.t('comparison.discovery.title'),[t('Práctica y categoría','Practice and category'),t('Curiosidad y dirección','Curiosity and direction'),t('Intensidad','Intensity')],
      discoveries.map(row=>[context.practice(row.practiceId)+' · '+context.category(row.categoryId),
        [curiosityLabel(context,row,left,right),directions(row),row.partial?i18n.t('comparison.affinity.partial'):''].filter(Boolean).join(' · '),pct(row.percentage)]),
      [selectionNote(context,discoveries.length,opportunities.length),i18n.t('comparison.discovery.description')]));
  }
  if(options.differences){
    for(const kind of ['boundary','different-interest'] as const){
      const rows=result.discovery.differences.filter(row=>row.kind===kind);
      if(!rows.length)continue;
      const selected=diverseSelection(rows,kind==='boundary'?REPORT_DETAIL_LIMITS.boundaries:REPORT_DETAIL_LIMITS.differences);
      sections.push(table(i18n.t(kind==='boundary'?'comparison.differences.groupBoundaries':'comparison.differences.groupMismatch'),
        [t('Práctica y categoría','Practice and category'),t('Diferencia','Difference'),t('Dirección','Direction')],
        selected.map(row=>[context.practice(row.practiceId)+' · '+context.category(row.categoryId),differenceLabel(context,row,left,right),
          [row.matchContexts?.length?contextCopy(i18n,row.matchContexts,left,right):'',row.partial?i18n.t('comparison.differences.partial'):''].filter(Boolean).join(' · ')]),
        [selectionNote(context,selected.length,rows.length),...(kind==='boundary'?[t('Este resumen no es un listado completo de límites ni sustituye las respuestas originales.','This summary is not a complete list of boundaries and does not replace the original answers.')]:[])]));
    }
  }
  sections.push({title:i18n.t('comparison.nav.method'),paragraphs:[i18n.t('comparison.explanation'),i18n.t('comparison.affinity.formula'),
    t('Este informe no incluye notas privadas, respuestas originales, metadatos de sexo u orientación ni puntuaciones individuales del comparador.','This report excludes private notes, original answers, sex or orientation metadata and individual comparison scores.')]});
  return {locale:language(context),title:t('Vuestra sintonía','Your connection'),
    subtitle:comparisonAlias(i18n,left,right,'left')+' · '+comparisonAlias(i18n,left,right,'right'),
    privacy:privacy(context),footer:footer(context),metrics:[
      {label:i18n.t('comparison.overview.score'),value:pct(result.compatibilityPercentage)},
      {label:i18n.t('comparison.hero.matches'),value:String(count)},
      {label:i18n.t('comparison.quick.discoveryCount'),value:String(result.discovery.opportunityCount)},
      {label:i18n.t('comparison.quick.coverage'),value:result.comparableCategoryCount+'/'+result.totalCategoryCount}],sections};
}
