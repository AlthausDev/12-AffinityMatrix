import type { PreferenceDistributionEntry, RoleProfileEntry } from '../../../../application/profile/analysis/profile-analysis';
import type { QuestionnaireCategorySummary } from '../../../../application/questionnaire/questionnaire-view';
import { summarizeQuestionnaireProgress } from '../../../../application/questionnaire/questionnaire-progress';
import type { DimensionResult } from '../../../../application/profile/analysis/vector-statistics';
import { footer, label, language, pct, privacy, type ReportContext } from './report-context';
import { dimensionLabel, dimensionScoreLabel, dimensionReading, dimensionEvidenceNote, selectDimensionHighlights, orderDimensionsBySimilarity } from '../../profile-dashboard/analysis/semantic-presentation';
import type { ReportDocument, ReportOptions, ReportSection } from './report-document';
import { summarizePersonalDetails, type PersonalDetail } from './report-selection';

interface PersonalReportInput {
  readonly alias:string;
  readonly categories:readonly QuestionnaireCategorySummary[];
  readonly preferences:readonly PreferenceDistributionEntry[];
  readonly roles:readonly RoleProfileEntry[];
  readonly dimensions:readonly DimensionResult[];
  readonly detailRows:readonly PersonalDetail[];
}
const table=(title:string,columns:readonly string[],rows:readonly (readonly string[])[],paragraphs?:readonly string[]):ReportSection=>
  ({title,table:{columns,rows},...(paragraphs?{paragraphs}:{})});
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
    names:[input.alias.trim()||context.i18n.t('common.untitledProfile')],
    privacy:privacy(context),footer:footer(context),
    metrics:[{label:t('Respuestas guardadas','Saved answers'),value:String(answered)},
      {label:t('Prácticas visibles respondidas','Visible practices answered'),value:progress.answered+'/'+progress.total},
      {label:t('Respuestas positivas','Positive answers'),value:String(positive)},
      {label:t('Límites expresados','Expressed boundaries'),value:String(boundaries)}],sections};
}
