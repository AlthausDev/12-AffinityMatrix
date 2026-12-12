import { ValidationIssue } from './validation-contract';

export function validateAllowedKeys(
  value: Record<string, unknown>,
  allowedKeys: readonly string[],
  path: string = '',
): ValidationIssue[] {
  const allowed: ReadonlySet<string> = new Set(allowedKeys);
  return Object.keys(value)
    .filter((key: string): boolean => !allowed.has(key))
    .map((key: string): ValidationIssue => ({
      path: path ? `${path}.${key}` : key,
      message: 'Property is not part of this schema version.',
    }));
}

/** Attach a nested validator's issues to the containing representation. */
export function prefixValidationIssues(
  prefix: string,
  issues: readonly ValidationIssue[],
): ValidationIssue[] {
  return issues.map((issue: ValidationIssue): ValidationIssue => ({
    ...issue,
    path: prefix && issue.path ? `${prefix}.${issue.path}` : prefix || issue.path,
  }));
}
