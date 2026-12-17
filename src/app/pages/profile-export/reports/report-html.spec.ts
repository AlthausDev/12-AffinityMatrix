import { escapeReportText, renderReportFragment } from './report-html';
import { reportFilename } from './report-filename';
import { DEFAULT_REPORT_OPTIONS, type ReportDocument } from './report-document';

const report:ReportDocument={locale:'es',title:'Informe <script>alert(1)</script>',names:['A & B'],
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
  it('only allows switching named practices and differences',()=>{
    expect(DEFAULT_REPORT_OPTIONS).toEqual({details:false,differences:false});
  });
});

it('uses only disclosed document names in the sanitized download filename',()=>{
  expect(reportFilename({...report,title:'Retrato personal',names:['Perfil personal']})).toBe('DesireSync - Retrato personal - Perfil personal.pdf');
  expect(reportFilename({...report,title:'Retrato personal',names:['A/B:C']})).toBe('DesireSync - Retrato personal - A-B-C.pdf');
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
});

it('retains both names in the filename even when the first alias is long',()=>{
  const filename=reportFilename({...report,title:'Vuestra sintonía',names:['Á'.repeat(80),'Álvaro']});
  expect(filename).toContain('ÁÁÁ');
  expect(filename).toContain(' · Álvaro.pdf');
  expect(new TextEncoder().encode(filename).length).toBeLessThan(256);
});
