import type { ReportMatchTable, ReportSegment, ReportDocument, ReportSection, ReportPreferenceTable, ReportPreferenceLine } from './report-document';

const HTML_ENTITIES:Readonly<Record<string,string>>={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
export function escapeReportText(value:string):string {
  return value.replace(/[&<>"']/g,char=>HTML_ENTITIES[char]!);
}
const e=escapeReportText;
function preferenceLine(line:ReportPreferenceLine):string {
  const preferenceClass=line.preference==='favorite'?'favorite':'like';
  const sex=line.sex?'<span class="report-sex report-sex-'+(line.sex.kind==='male'?'male':'female')+'">'+e(line.sex.label)+'</span>':'';
  return '<li class="report-preference-line"><span class="report-preference-chip report-preference-'+preferenceClass+'">'+e(line.label)
    +'</span><span class="report-role-context">'+e(line.context)+(sex?' <span class="report-context-separator">·</span> '+sex:'')
    +(line.site?' <span class="report-context-separator">·</span> '+e(line.site):'')+'</span></li>';
}
function preferenceTableHtml(table:ReportPreferenceTable):string {
  return '<table class="report-preferences"><thead><tr>'+table.columns.map(c=>'<th scope="col">'+e(c)+'</th>').join('')
    +'</tr></thead><tbody>'+table.rows.map(row=>'<tr><th scope="row"><span class="report-practice-name">'+e(row.practice)
      +'</span><span class="report-practice-category">'+e(row.category)+'</span></th><td><ul class="report-preference-lines">'
      +row.entries.map(preferenceLine).join('')+'</ul></td></tr>').join('')+'</tbody></table>';
}
function distributionHtml(rows:readonly ReportSegment[]):string {
  const segments=rows.filter(row=>row.count>0).map(row=>
    '<td class="report-part-'+row.kind+'" width="'+row.share+'%"></td>').join('');
  const key=rows.map(row=>'<li class="report-part-'+row.kind+'"><span>'+e(row.label)+'</span>'
    +'<strong>'+row.count+'</strong> <span>'+Math.round(row.share)+'%</span></li>').join('');
  return '<table class="report-stripe" aria-hidden="true"><tbody><tr>'+segments+'</tr></tbody></table>'
    +'<ul class="report-legend">'+key+'</ul>';
}

function matchTableHtml(table:ReportMatchTable):string {
  const header=table.columns.map(c=>'<th scope="col">'+e(c)+'</th>').join('');
  const rows=table.rows.map(row=>{
    const directions=row.directions.map(text=>'<span class="report-direction">'+e(text)+'</span>').join('');
    const notes=row.notes.map(text=>'<span class="report-qualifier">'+e(text)+'</span>').join('');
    const intensity=row.intensity===undefined?'':'<td class="report-intensity">'+row.intensity+'%</td>';
    return '<tr><th scope="row">'+e(row.practice)+'<span class="report-practice-category">'+e(row.category)+'</span></th>'
      +'<td>'+directions+notes+'</td>'+intensity+'</tr>';
  }).join('');
  return '<table class="report-matches"><thead><tr>'+header+'</tr></thead><tbody>'+rows+'</tbody></table>';
}

function sectionHtml(section:ReportSection):string {
  const paragraphs=(section.paragraphs??[]).map(p=>'<p>'+e(p)+'</p>').join('');
  const table=section.table;
  const tableClass=table?.variant==='categories'?' class="report-categories"':'';
  return '<section><h2>'+e(section.title)+'</h2>'+paragraphs
    +(section.distribution?.length?distributionHtml(section.distribution):'')
    +(table?.rows.length?'<table'+tableClass+'><thead><tr>'+table.columns.map(c=>'<th scope="col">'+e(c)+'</th>').join('')+'</tr></thead><tbody>'
      +table.rows.map(row=>'<tr>'+row.map((cell,index)=>index===0?'<th scope="row">'+e(cell)+'</th>':'<td>'
        +(table.variant==='categories'?'<span class="report-mobile-label">'+e(table.columns[index]??'')+'</span>':'')+e(cell)+'</td>').join('')+'</tr>').join('')
      +'</tbody></table>':'')
    +(section.matches?.rows.length?matchTableHtml(section.matches):'')
    +(section.preferenceTable?.rows.length?preferenceTableHtml(section.preferenceTable):'')+'</section>';
}
/** Escaped HTML preview of the same model consumed by the PDF renderer. */
export function renderReportFragment(report:ReportDocument):string {
  return '<header class="report-masthead"><p class="report-brand">DESIRESYNC <span>◆</span></p><h1>'+e(report.title)
    +'</h1><p class="report-subtitle">'+e(report.names.join(' · '))+'</p><p class="report-privacy">'+e(report.privacy)+'</p></header>'
    +'<div class="report-metrics">'+report.metrics.map(m=>'<div><strong>'+e(m.value)+'</strong><span>'+e(m.label)+'</span></div>').join('')+'</div>'
    +report.sections.map(sectionHtml).join('')+'<footer>'+e(report.footer)+'</footer>';
}
export const REPORT_PAPER_CSS=`
.ds-report-paper{box-sizing:border-box;color:#23324a;background:#fffdfb;font:15px/1.6 system-ui,sans-serif;max-width:60rem;margin:0 auto;padding:clamp(1rem,4vw,3rem);border-radius:.5rem;overflow-wrap:anywhere;color-scheme:light}
.ds-report-paper *{box-sizing:border-box}
.ds-report-paper .report-masthead{border-top:5px solid #6c4a91;padding-top:1rem}
.ds-report-paper .report-brand{color:#694785;letter-spacing:.18em;font-size:.75rem;font-weight:800;margin:0}
.ds-report-paper .report-brand span{color:#9e557a}
.ds-report-paper h1{font-size:clamp(1.65rem,4vw,2.4rem);line-height:1.15;color:#23324a;margin:.6rem 0}
.ds-report-paper .report-subtitle{color:#694785;font-weight:650;font-size:1.05rem}
.ds-report-paper .report-privacy{font-size:.8rem;color:#596579}
.ds-report-paper .report-metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.65rem 1rem;margin:1.4rem 0;border-block:1px solid #dcd7e4;padding:1rem 0}
.ds-report-paper .report-metrics div{display:grid;gap:.15rem;align-content:start}
.ds-report-paper .report-metrics strong{color:#694785;font-size:1.55rem;font-variant-numeric:tabular-nums;line-height:1.2}
.ds-report-paper .report-metrics span{font-size:.8rem;color:#596579}
.ds-report-paper section{margin:1.85rem 0}
.ds-report-paper h2{color:#694785;font-size:1.12rem;margin:0 0 .55rem;border-bottom:1px solid #e6e1ea;padding-bottom:.3rem;break-after:avoid}
.ds-report-paper p{margin:.5rem 0}
.ds-report-paper table{width:100%;border-collapse:collapse;font-size:.83rem;table-layout:fixed;margin:.65rem 0}
.ds-report-paper th,.ds-report-paper td{padding:.5rem .45rem;vertical-align:top;text-align:left;border-bottom:1px solid #e6e1ea;color:#23324a;overflow-wrap:anywhere;white-space:pre-line}
.ds-report-paper thead th{background:#eee9f4;color:#543973;font-weight:650}
.ds-report-paper tbody th{font-weight:600}
.ds-report-paper .report-preferences th:first-child{width:34%}
.ds-report-paper .report-practice-name,.ds-report-paper .report-practice-category{display:block}
.ds-report-paper .report-practice-category{color:#596579;font-size:.92em;font-weight:400;margin-top:.14rem}
.ds-report-paper .report-preference-lines{list-style:none;padding:0;margin:0;display:grid;gap:.24rem}
.ds-report-paper .report-preference-line{display:flex;align-items:baseline;gap:.5rem;line-height:1.45;break-inside:avoid}
.ds-report-paper .report-role-context{min-width:0;flex:1}
.ds-report-paper .report-preference-chip{flex:none;display:inline-block;font-size:.91em;font-weight:700;line-height:1.35;padding:.08rem .4rem;border-radius:.28rem;min-width:6.1em;text-align:center;white-space:nowrap}
.ds-report-paper .report-preference-favorite{background:#f2e3f5;color:#8a376f}
.ds-report-paper .report-preference-like{background:#e8e7f8;color:#51419a}
.ds-report-paper .report-sex{font-weight:700;white-space:nowrap;padding:.06rem .3rem;border-radius:.25rem}
.ds-report-paper .report-sex-female{color:#922f68;background:#f9e4f0}
.ds-report-paper .report-sex-male{color:#185b9a;background:#e1effc}
.ds-report-paper .report-context-separator{opacity:.55}
@media(max-width:520px){.ds-report-paper .report-preference-line{display:block}.ds-report-paper .report-preference-chip{min-width:0;margin-inline-end:.3rem}.ds-report-paper .report-preferences th:first-child{width:32%}}
.ds-report-paper footer{color:#596579;border-top:1px solid #dcd7e4;margin-top:1.8rem;padding-top:.7rem;font-size:.76rem}
@media(min-width:650px){.ds-report-paper .report-metrics{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media print{.ds-report-paper{max-width:none;padding:0;border-radius:0;font:10.5pt/1.45 system-ui,sans-serif;background:white;color:#182234}.ds-report-paper h1{font-size:23pt}.ds-report-paper h2{font-size:13pt}.ds-report-paper .report-metrics{grid-template-columns:repeat(4,minmax(0,1fr));break-inside:avoid}.ds-report-paper thead{display:table-header-group}.ds-report-paper tr{break-inside:avoid}.ds-report-paper p{orphans:3;widows:3}.ds-report-paper table{font-size:9pt}}
`;
