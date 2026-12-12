import { ValidationIssue } from './validation-result';

export class DomainValidationError extends Error {
  constructor(
    message: string,
    readonly issues: readonly ValidationIssue[],
  ) {
    super(message);
    this.name = 'DomainValidationError';
  }
}
