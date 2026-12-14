/** Deliberately small presentation contract: no profiles, answer keys or free-text notes. */
export interface ReportMetric { readonly label:string; readonly value:string; }
export interface ReportTable { readonly columns:readonly string[]; readonly rows:readonly (readonly string[])[]; }
export interface ReportSection {
  readonly title:string;
  readonly paragraphs?:readonly string[];
  readonly table?:ReportTable;
}
export interface ReportDocument {
  readonly locale:'es'|'en';
  readonly title:string;
  readonly subtitle:string;
  readonly privacy:string;
  readonly metrics:readonly ReportMetric[];
  readonly sections:readonly ReportSection[];
  readonly footer:string;
}
export interface ReportOptions {
  readonly aliases:boolean;
  readonly details:boolean;
  readonly differences:boolean;
}
export const DEFAULT_REPORT_OPTIONS:ReportOptions={aliases:false,details:false,differences:false};
