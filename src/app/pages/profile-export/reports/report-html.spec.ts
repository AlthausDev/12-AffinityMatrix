import { escapeReportText, renderReportFragment, renderReportHtml, reportFilename } from './report-html';
import { DEFAULT_REPORT_OPTIONS, type ReportDocument } from './report-document';

const report:ReportDocument={locale:'es',title:'Informe <script>alert(1)</script>',subtitle:'A & B',
  privacy:'Privado',footer:'DesireSync',metrics:[{label:'Compatibilidad',value:'58%'}],
  sections:[{title:'Resumen',paragraphs:['<img src=x onerror=alert(1)>'],table:{columns:['Nombre','Resultado'],rows:[['"A"','<b>78%</b>']]}}]};
describe('local report serialization',()=>{
  it('escapes all user-controlled text and preserves accents and percentages',()=>{
    expect(escapeReportText('Á & < > " \'')).toBe('Á &amp; &lt; &gt; &quot; &#39;');
    const fragment=renderReportFragment(report);
    expect(fragment).not.toContain('<script>');
    expect(fragment).not.toContain('<img');
    expect(fragment).toContain('&lt;b&gt;78%&lt;/b&gt;');
    expect(fragment).toContain('58%');
  });
  it('uses the same fragment in the standalone file, without remote resources or scripts',()=>{
    const html=renderReportHtml(report);
    expect(html).toContain(renderReportFragment(report));
    expect(html).toContain('Content-Security-Policy');
    expect(html).toContain('default-src \'none\'');
    expect(html).not.toContain('https://');
    expect(html).not.toContain('<script');
  });
  it('defaults to omission of aliases, detailed interests and differences',()=>{
    expect(DEFAULT_REPORT_OPTIONS).toEqual({aliases:false,details:false,differences:false});
  });
});

it('uses only disclosed document names in the sanitized download filename',()=>{
  expect(reportFilename({...report,title:'Retrato personal',subtitle:'Perfil personal'})).toBe('DesireSync - Retrato personal - Perfil personal.html');
  expect(reportFilename({...report,title:'Retrato personal',subtitle:'A/B:C'})).toBe('DesireSync - Retrato personal - A-B-C.html');
});

it('renders structured preference lines with escaped text and fixed semantic classes',()=>{
  const detailed:ReportDocument={...report,sections:[{title:'Preferences',preferenceTable:{
    columns:['Practice','Contexts'],rows:[{practice:'Name <b>',category:'Category &',entries:[
      {preference:'favorite',label:'Me encanta',context:'<img src=x>',sex:{kind:'female',label:'Mujer'},site:'<site>'},
      {preference:'like',label:'Me gusta',context:'Role',sex:{kind:'male',label:'Hombre'}},
    ]}]}}]};
  const fragment=renderReportFragment(detailed);
  expect(fragment.match(/<li class="report-preference-line">/g)).toHaveLength(2);
  expect(fragment).toContain('report-preference-favorite">Me encanta');
  expect(fragment).toContain('report-preference-like">Me gusta');
  expect(fragment).toContain('report-sex-female">Mujer');
  expect(fragment).toContain('report-sex-male">Hombre');
  expect(fragment).toContain('&lt;site&gt;');
  expect(fragment).toContain('Name &lt;b&gt;');
  expect(fragment).not.toContain('<img');
  expect(renderReportHtml(detailed)).toContain(fragment);
});
