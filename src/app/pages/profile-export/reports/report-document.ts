/** Deliberately small presentation contract: no profiles, answer keys or free-text notes. */
export interface ReportMetric { readonly label:string; readonly value:string; }
export interface ReportTable { readonly columns:readonly string[]; readonly rows:readonly (readonly string[])[]; }
export interface ReportPreferenceLine {
  readonly preference:'favorite'|'like';
  readonly label:string;
  readonly context:string;
  readonly sex?:{readonly kind:'male'|'female';readonly label:string};
  readonly site?:string;
}
export interface ReportPreferenceTable {
  readonly columns:readonly [string,string];
  readonly rows:readonly {readonly practice:string;readonly category:string;readonly entries:readonly ReportPreferenceLine[]}[];
}
export interface ReportSection {
  readonly title:string;
  readonly paragraphs?:readonly string[];
  readonly table?:ReportTable;
  readonly preferenceTable?:ReportPreferenceTable;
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
