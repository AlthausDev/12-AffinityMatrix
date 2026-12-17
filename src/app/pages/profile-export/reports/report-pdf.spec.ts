import type { ReportDocument } from './report-document';
import { buildReportPdfDefinition } from './report-pdf-layout';
import { renderReportPdf } from './report-pdf';

const report:ReportDocument={locale:'es',title:'Retrato personal',names:['Perfil personal'],privacy:'Documento privado',
  footer:'DesireSync · Lectura orientativa',metrics:[{label:'Respuestas',value:'707'}],sections:[
    {title:'Resumen',paragraphs:['Preferencias y orientación.'],table:{columns:['Categoría','Valor'],rows:[['Afecto e intimidad','78%']]}},
    {title:'Preferencias',preferenceTable:{columns:['Práctica','Contextos'],rows:Array.from({length:80},(_,i)=>({
      practice:'Práctica '+i,category:'Categoría',entries:[
        {preference:'favorite',label:'Me encanta',context:'Compartirlo',sex:{kind:'female',label:'Mujer'},site:'Zona A'},
        {preference:'like',label:'Me gusta',context:'Otra opción',sex:{kind:'male',label:'Hombre'}},
      ],
    }))}},
  ]};

describe('PDF report generation',()=>{
  it('projects both table types with all preference lines and semantic colors',()=>{
    const definition=buildReportPdfDefinition(report),serialized=JSON.stringify(definition);
    expect(definition.pageSize).toBe('A4');
    expect(serialized).toContain('Práctica 79');
    expect(serialized).toContain('Me encanta');
    expect(serialized).toContain('Me gusta');
    expect(serialized).toContain('#922f68');
    expect(serialized).toContain('#185b9a');
    expect(serialized).toContain('Zona A');
    expect(serialized).toContain('78%');
  });
  it('generates a real multi-page PDF locally using bundled fonts',async()=>{
    const bytes=await renderReportPdf(report);
    const decoded=new TextDecoder().decode(bytes);
    expect(decoded.startsWith('%PDF-')).toBe(true);
    expect(decoded).toContain('%%EOF');
    expect(decoded.match(/\/Type\s*\/Page\b/g)!.length).toBeGreaterThan(1);
    expect(decoded).not.toContain('/OpenAction');
  },30000);
  it('embeds the local direction glyphs in a comparison PDF',async()=>{
    const comparison:ReportDocument={...report,names:['Luna','Orión'],sections:[{
      title:'Afinidades',matches:{columns:['Práctica','Roles'],rows:[{
        practice:'Ejemplo',category:'Categoría',directions:['Luna → Orión','Luna ↔ Orión · Boca','∥ Por separado'],notes:[],
      }]},
    }]};
    const definition=JSON.stringify(buildReportPdfDefinition(comparison));
    for(const symbol of ['→','↔','∥'])expect(definition).toContain('"text":"'+symbol+'","font":"DSRelations"');
    const decoded=new TextDecoder().decode(await renderReportPdf(comparison));
    expect(decoded).toContain('+DSRelations-Regular');
    expect(decoded).toContain('%%EOF');
  },30000);
});
