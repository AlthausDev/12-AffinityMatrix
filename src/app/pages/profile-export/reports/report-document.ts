/** Deliberately small presentation contract: no profiles, answer keys or free-text notes. */
export interface ReportMetric { readonly label:string; readonly value:string; }
export interface ReportTable {
  readonly columns:readonly string[];
  readonly rows:readonly (readonly string[])[];
  readonly variant?:'categories';
}
export interface ReportSegment {
  readonly kind:'common'|'discuss'|'unshared'|'boundaries';
  readonly label:string;
  readonly count:number;
  readonly share:number;
}
export interface ReportMatchTable {
  readonly columns:readonly [string,string] | readonly [string,string,string];
  readonly rows:readonly {
    readonly practice:string;
    readonly category:string;
    readonly directions:readonly string[];
    readonly notes:readonly string[];
    readonly intensity?:number;
  }[];
}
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
  readonly distribution?:readonly ReportSegment[];
  readonly matches?:ReportMatchTable;
}
export interface ReportDocument {
  readonly locale:'es'|'en';
  readonly title:string;
  readonly names:readonly [string] | readonly [string,string];
  readonly privacy:string;
  readonly metrics:readonly ReportMetric[];
  readonly sections:readonly ReportSection[];
  readonly footer:string;
}
export interface ReportOptions {
  readonly details:boolean;
  readonly differences:boolean;
}
export const DEFAULT_REPORT_OPTIONS:ReportOptions={details:false,differences:false};
