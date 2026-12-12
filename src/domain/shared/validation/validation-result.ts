export interface ValidationIssue {
  readonly path: string;
  readonly message: string;
}

/** Successful inspection carries a validated value; failure carries ordered issues. */
export type ValidationResult<T> =
  | { readonly valid: true; readonly value: T }
  | { readonly valid: false; readonly issues: readonly ValidationIssue[] };
