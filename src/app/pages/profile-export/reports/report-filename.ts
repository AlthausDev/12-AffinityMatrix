import type { ReportDocument } from './report-document';

/** Use only content disclosed in the document, never a hidden profile alias. */
export function reportFilename(report:ReportDocument):string{
  const safe=(report.title+' - '+report.subtitle).normalize('NFC').replace(/[<>:"/\\|?*\u0000-\u001f\u007f]/g,'-').trim().slice(0,100).replace(/[. ]+$/g,'');
  return 'DesireSync - '+(safe||'Report')+'.pdf';
}
