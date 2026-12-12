import { isRecord } from '../utils/type.utils';
import { validateAllowedKeys } from './validation.utils';
import { DomainValidationError, ValidationIssue, ValidationResult } from './validation-contract';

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
