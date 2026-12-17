/** Narrow browser integration for pdfmake 0.3.16, which ships without declarations. */
declare module 'pdfmake/build/pdfmake' {
  const pdfMake:{
    addVirtualFileSystem(fonts:Record<string,string>):void;
    addFonts(fonts:Record<string,{normal:string}>):void;
    createPdf(definition:import('./report-pdf-layout').PdfDefinition):{getBuffer():Promise<Uint8Array>};
  };
  export default pdfMake;
}
declare module 'pdfmake/build/vfs_fonts' {
  const fonts:Record<string,string>;
  export default fonts;
}
