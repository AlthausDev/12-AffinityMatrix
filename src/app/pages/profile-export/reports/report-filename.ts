import type { ReportDocument } from './report-document';

function filenamePart(value:string):string {
  const clean=value.normalize('NFC').replace(/[<>:"/\\|?*\u0000-\u001f\u007f]/g,'-').trim();
  // Reserve independent space for each name, including multi-byte characters.
  const encoder=new TextEncoder();
  let bytes=0,part='';
  for(const char of clean){
    bytes+=encoder.encode(char).length;
    if(bytes>96)break;
    part+=char;
  }
  return part.replace(/[. ]+$/g,'')||'-';
}

export function reportFilename(report:ReportDocument):string{
  return 'DesireSync - '+filenamePart(report.title)+' - '+report.names.map(filenamePart).join(' · ')+'.pdf';
}
