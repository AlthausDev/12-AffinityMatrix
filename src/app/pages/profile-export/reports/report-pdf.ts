import type { ReportDocument } from './report-document';
import { buildReportPdfDefinition } from './report-pdf-layout';
import { REPORT_SYMBOLS_TTF } from './report-symbols';

async function loadPdfEngine(){
  const [{default:engine},{default:fonts}]=await Promise.all([
    import('pdfmake/build/pdfmake'),
    import('pdfmake/build/vfs_fonts'),
  ]);
  engine.addVirtualFileSystem({...fonts,'DSRelations.ttf':REPORT_SYMBOLS_TTF});
  engine.addFonts({DSRelations:{normal:'DSRelations.ttf'}});
  return engine;
}

let enginePromise:ReturnType<typeof loadPdfEngine>|undefined;

/** Lazy, offline generation using the bundled font VFS; no external URLs or HTML input. */
export async function renderReportPdf(report:ReportDocument):Promise<Uint8Array<ArrayBuffer>>{
  enginePromise??=loadPdfEngine().catch(error=>{enginePromise=undefined;throw error;});
  const engine=await enginePromise;
  const bytes=await engine.createPdf(buildReportPdfDefinition(report)).getBuffer();
  return Uint8Array.from(bytes);
}
