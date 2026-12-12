import { ValidationIssue } from './validation-result';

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
