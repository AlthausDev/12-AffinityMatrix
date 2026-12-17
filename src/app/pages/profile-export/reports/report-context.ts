import type { TranslationService } from '../../../i18n/translation.service';

export interface ReportContext {
  readonly i18n:TranslationService;
  readonly category:(id:string)=>string;
  readonly practice:(id:string)=>string;
}
export const pct=(value:number|null):string=>value===null?'—':value+'%';
export const language=(context:ReportContext)=>context.i18n.locale();
export const label=(context:ReportContext,es:string,en:string)=>language(context)==='es'?es:en;
export function privacy(context:ReportContext):string {
  return label(context,'Documento privado · generado localmente. Contiene información íntima; compártelo solo con quien corresponda.',
    'Private document · generated locally. Contains intimate information; share it only with the intended recipient.');
}
export function footer(context:ReportContext):string {
  return label(context,'DesireSync · Lectura orientativa de las respuestas disponibles, no una valoración de la persona ni un acuerdo sobre prácticas.',
    'DesireSync · An indicative reading of available answers, not an assessment of a person or agreement to any activity.');
}
