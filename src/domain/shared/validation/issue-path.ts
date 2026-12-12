import { ValidationIssue } from './validation-result';

/** Attach a nested validator's issues to the containing representation. */
export function prefixValidationIssues(
  prefix: string,
  issues: readonly ValidationIssue[],
): ValidationIssue[] {
  return issues.map((issue: ValidationIssue): ValidationIssue => ({
    ...issue,
    path: issue.path ? `${prefix}.${issue.path}` : prefix,
  }));
}
