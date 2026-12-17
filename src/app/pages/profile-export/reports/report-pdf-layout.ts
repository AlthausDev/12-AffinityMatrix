import type { ReportMatchTable, ReportSegment, ReportDocument, ReportPreferenceLine, ReportPreferenceTable, ReportSection, ReportTable } from './report-document';

type Margin=readonly [number,number,number,number];
interface PdfText {
  readonly text:string|readonly PdfText[];
  readonly font?:'DSRelations';
  readonly color?:string;
  readonly background?:string;
  readonly bold?:boolean;
  readonly fontSize?:number;
  readonly margin?:Margin;
  readonly fillColor?:string;
  readonly headlineLevel?:number;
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
    readonly keepWithHeaderRows?:number;
  };
  readonly layout:'lightHorizontalLines';
  readonly margin?:Margin;
}
interface PdfStripe {
  readonly canvas:readonly {readonly type:'rect';readonly x:number;readonly y:number;readonly w:number;readonly h:number;readonly color:string}[];
  readonly margin:Margin;
}
type PdfNode=PdfText|PdfStack|PdfColumns|PdfTable|PdfStripe;
export interface PdfDefinition {
  readonly pageSize:'A4';
  readonly pageMargins:Margin;
  readonly info:{readonly title:string;readonly author:string};
  readonly defaultStyle:{readonly font:'Roboto';readonly color:string;readonly fontSize:number;readonly lineHeight:number};
  readonly content:readonly PdfNode[];
  readonly pageBreakBefore:(node:{headlineLevel?:number;startPosition:{verticalRatio:number}})=>boolean;
  readonly footer:(page:number,pages:number)=>PdfNode;
}

const ink='#23324a',muted='#596579',violet='#694785';
const heading=(text:string):PdfText=>({text,headlineLevel:2,color:violet,bold:true,fontSize:13,margin:[0,14,0,6]});
/** Switch typeface only for the symbols. Keep names and site labels in Roboto. */
function withSymbols(text:string):PdfText['text']{
  const parts=text.split(/([→↔∥])/u);
  if(parts.length===1)return text;
  return parts.map((part,index):PdfText=>index%2
    ? {text:part,font:'DSRelations',bold:false,color:violet,fontSize:10.5}
    : {text:part}).filter(run=>run.text!=='');
}
const paragraph=(text:string):PdfText=>({text:withSymbols(text),margin:[0,0,0,5]});
const headerCell=(text:string):PdfText=>({text,bold:true,color:'#543973',fillColor:'#eee9f4',fontSize:9});
function grid(columns:readonly string[],rows:readonly (readonly PdfNode[])[],widths:readonly (string|number)[],keepRows=false):PdfTable{
  return {table:{headerRows:1,keepWithHeaderRows:1,dontBreakRows:keepRows,widths,body:[columns.map(headerCell),...rows]},layout:'lightHorizontalLines',margin:[0,3,0,8]};
}
function genericTable(table:ReportTable):PdfTable{
  if(table.variant==='categories'){
    return grid(table.columns,table.rows.map(row=>row.map((text,index):PdfText=>({
      text,bold:index!==3,fontSize:9.2,margin:[0,2,0,2],alignment:index?'center':'left',
      color:index===1?violet:index===2?'#963961':ink,
    }))),['37%','22%','17%','*'],true);
  }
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
const segmentColors={common:'#6650a3',discuss:'#ad6624',unshared:'#6b7b95',boundaries:'#a93768'};
function distribution(rows:readonly ReportSegment[]):PdfStack{
  // A4 in points less the document's horizontal margins.
  const width=595.28-2*42;
  let x=0;
  const canvas=rows.filter(row=>row.count>0).map(row=>{
    const w=width*row.share/100;
    const rect={type:'rect' as const,x,y:0,w,h:8,color:segmentColors[row.kind]};
    x+=w;
    return rect;
  });
  const columns=rows.map((row):PdfStack=>({stack:[
    {text:row.label,color:ink,fontSize:9},
    {text:[{text:String(row.count),fontSize:12,bold:true,color:segmentColors[row.kind]},
      {text:'   '+Math.round(row.share)+'%',fontSize:9,color:muted}]},
  ]}));
  return {unbreakable:true,stack:[{canvas,margin:[0,3,0,7]},{columns,columnGap:7,margin:[0,0,0,5]}]};
}
function matchTable(table:ReportMatchTable):PdfTable{
  const rows=table.rows.map((row):PdfNode[]=>{
    const practice:PdfStack={stack:[{text:row.practice,bold:true,fontSize:9.5},
      {text:row.category,fontSize:8.4,color:muted,margin:[0,1,0,0]}],margin:[0,3,0,3]};
    const context:PdfStack={stack:[
      ...row.directions.map((text):PdfText=>({text:withSymbols(text),fontSize:9.2,bold:true,margin:[0,0,0,1]})),
      ...row.notes.map((text):PdfText=>({text,fontSize:8.8,color:'#633f85',background:'#f1ebf8',margin:[0,1,0,1]})),
    ],margin:[0,3,0,3]};
    if(row.intensity===undefined)return [practice,context];
    return [practice,context,{text:row.intensity+'%',color:violet,bold:true,fontSize:10,alignment:'right',margin:[0,3,0,3]}];
  });
  return grid(table.columns,rows,table.columns.length===3?['35%','*',60]:['38%','*'],true);
}
function sectionNodes(section:ReportSection):PdfNode[]{
  const nodes:PdfNode[]=[heading(section.title),...(section.paragraphs??[]).map(paragraph)];
  if(section.distribution?.length)nodes.push(distribution(section.distribution));
  if(section.matches?.rows.length)nodes.push(matchTable(section.matches));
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
      {text:report.names.join(' · '),color:violet,bold:true,fontSize:13,margin:[0,0,0,7]},
      {text:report.privacy,color:muted,fontSize:9,margin:[0,0,0,12]},
      {columns:report.metrics.map(metric=>({stack:[{text:metric.value,color:violet,bold:true,fontSize:19},{text:metric.label,color:muted,fontSize:8.5}]})),columnGap:9,margin:[0,0,0,7]},
      ...report.sections.flatMap(sectionNodes),
      {text:report.footer,color:muted,fontSize:8.3,margin:[0,14,0,0]},
    ],
    // Reserve room for the section introduction, column headings and first row.
    pageBreakBefore:node=>node.headlineLevel===2&&node.startPosition.verticalRatio>0.84,
    footer:(page,pages)=>({text:'DesireSync  ·  '+page+' / '+pages,color:muted,fontSize:8,alignment:'right',margin:[42,12,42,0]}),
  };
}
