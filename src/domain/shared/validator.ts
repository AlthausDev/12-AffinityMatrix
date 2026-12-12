export interface ValidationIssue {
  readonly path: string;
  readonly message: string;
}

export class DomainValidationError extends Error {
  constructor(
    message: string,
    readonly issues: readonly ValidationIssue[],
  ) {
    super(message);
    this.name = 'DomainValidationError';
  }
}

/** Successful inspection carries a validated value; failure carries ordered issues. */
export type ValidationResult<T> =
  | { readonly valid: true; readonly value: T }
  | { readonly valid: false; readonly issues: readonly ValidationIssue[] };

export abstract class Validator<T> {
  abstract validate(value: unknown): readonly ValidationIssue[];

  isValid(value: unknown): value is T {
    return this.validate(value).length === 0;
  }

  inspect(value: unknown): ValidationResult<T> {
    const issues: readonly ValidationIssue[] = this.validate(value);
    if (issues.length > 0) return { valid: false, issues };

    // The concrete validator establishes this type at the trust boundary.
    return { valid: true, value: value as T };
  }

  assert(value: unknown, message: string = 'Domain validation failed.'): T {
    const result: ValidationResult<T> = this.inspect(value);
    if (!result.valid) throw new DomainValidationError(message, result.issues);
    return result.value;
  }

  protected isRecord(value: unknown): value is Record<string, unknown> {
    return isRecord(value);
  }

  protected validateAllowedKeys(
    value: Record<string, unknown>,
    allowedKeys: readonly string[],
    path: string = '',
  ): ValidationIssue[] {
    return validateAllowedKeys(value, allowedKeys, path);
  }
}

/** Structural check for an object-shaped input at a validation boundary. */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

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

/** Array.isArray narrows to any[]; this boundary preserves unknown element types. */
export function isUnknownArray(value: unknown): value is readonly unknown[] {
  return Array.isArray(value);
}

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
