import type { ReportDocument, ReportPreferenceLine, ReportPreferenceTable, ReportSection, ReportTable } from './report-document';

type Margin=readonly [number,number,number,number];
interface PdfText {
  readonly text:string|readonly PdfText[];
  readonly color?:string;
  readonly background?:string;
  readonly bold?:boolean;
  readonly fontSize?:number;
  readonly margin?:Margin;
  readonly fillColor?:string;
  readonly alignment?:'left'|'right'|'center';
}
interface PdfStack {readonly stack:readonly PdfNode[];readonly margin?:Margin;readonly unbreakable?:boolean;}
interface PdfColumns {readonly columns:readonly PdfNode[];readonly columnGap?:number;readonly margin?:Margin;}
interface PdfTable {
  readonly table:{
    readonly headerRows:number;
    readonly widths:readonly (string|number)[];
    readonly body:readonly (readonly PdfNode[])[];
    readonly dontBreakRows?:boolean;
  };
  readonly layout:'lightHorizontalLines';
  readonly margin?:Margin;
}
type PdfNode=PdfText|PdfStack|PdfColumns|PdfTable;
export interface PdfDefinition {
  readonly pageSize:'A4';
  readonly pageMargins:Margin;
  readonly info:{readonly title:string;readonly author:string};
  readonly defaultStyle:{readonly font:'Roboto';readonly color:string;readonly fontSize:number;readonly lineHeight:number};
  readonly content:readonly PdfNode[];
  readonly footer:(page:number,pages:number)=>PdfNode;
}

const ink='#23324a',muted='#596579',violet='#694785';
const heading=(text:string):PdfText=>({text,color:violet,bold:true,fontSize:13,margin:[0,14,0,6]});
const paragraph=(text:string):PdfText=>({text,margin:[0,0,0,5]});
const headerCell=(text:string):PdfText=>({text,bold:true,color:'#543973',fillColor:'#eee9f4',fontSize:9});
function grid(columns:readonly string[],rows:readonly (readonly PdfNode[])[],widths:readonly (string|number)[]):PdfTable{
  return {table:{headerRows:1,widths,body:[columns.map(headerCell),...rows]},layout:'lightHorizontalLines',margin:[0,3,0,8]};
}
function genericTable(table:ReportTable):PdfTable{
  return grid(table.columns,table.rows.map(row=>row.map((text,index)=>({text,bold:index===0,fontSize:9.2,margin:[0,2,0,2]}))),table.columns.map(()=>'*'));
}
function preferenceLine(line:ReportPreferenceLine):PdfText{
  const favorite=line.preference==='favorite';
  const tokens:PdfText[]=[
    {text:line.label,bold:true,color:favorite?'#8a376f':'#51419a',background:favorite?'#f2e3f5':'#e8e7f8'},
    {text:'  '+line.context},
  ];
  if(line.sex)tokens.push({text:' · '},{text:line.sex.label,bold:true,
    color:line.sex.kind==='female'?'#922f68':'#185b9a',
    background:line.sex.kind==='female'?'#f9e4f0':'#e1effc'});
  if(line.site)tokens.push({text:' · '+line.site});
  return {text:tokens,fontSize:9.2,margin:[0,1,0,2]};
}
function preferenceTable(table:ReportPreferenceTable):PdfTable{
  return grid(table.columns,table.rows.map(row=>[
    {stack:[{text:row.practice,bold:true,fontSize:9.5},{text:row.category,color:muted,fontSize:8.4,margin:[0,2,0,0]}],margin:[0,3,0,3]},
    {stack:row.entries.map(preferenceLine),margin:[0,2,0,2]},
  ]),['34%','*']);
}
function sectionNodes(section:ReportSection):PdfNode[]{
  const nodes:PdfNode[]=[heading(section.title),...(section.paragraphs??[]).map(paragraph)];
  if(section.table?.rows.length)nodes.push(genericTable(section.table));
  if(section.preferenceTable?.rows.length)nodes.push(preferenceTable(section.preferenceTable));
  return nodes;
}

/** Render the same disclosure-filtered model as the preview, never raw profile data.
 * pdfmake lays out text and tables on A4 and repeats table headers across pages. */
export function buildReportPdfDefinition(report:ReportDocument):PdfDefinition{
  return {
    pageSize:'A4',pageMargins:[42,42,42,42],
    info:{title:report.title,author:'DesireSync'},
    defaultStyle:{font:'Roboto',color:ink,fontSize:10,lineHeight:1.16},
    content:[
      {text:'DESIRESYNC',color:violet,bold:true,fontSize:10,margin:[0,0,0,7]},
      {text:report.title,color:ink,bold:true,fontSize:25,margin:[0,0,0,5]},
      {text:report.subtitle,color:violet,bold:true,fontSize:13,margin:[0,0,0,7]},
      {text:report.privacy,color:muted,fontSize:9,margin:[0,0,0,12]},
      {columns:report.metrics.map(metric=>({stack:[{text:metric.value,color:violet,bold:true,fontSize:19},{text:metric.label,color:muted,fontSize:8.5}]})),columnGap:9,margin:[0,0,0,7]},
      ...report.sections.flatMap(sectionNodes),
      {text:report.footer,color:muted,fontSize:8.3,margin:[0,14,0,0]},
    ],
    footer:(page,pages)=>({text:'DesireSync  ·  '+page+' / '+pages,color:muted,fontSize:8,alignment:'right',margin:[42,12,42,0]}),
  };
}
