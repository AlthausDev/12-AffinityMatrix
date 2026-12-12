// Transitional entry point for existing adapter consumers. Use focused modules in the core.
export { Validator } from './validation/validator';
export { DomainValidationError } from './validation/validation-contract';
export type { ValidationIssue, ValidationResult } from './validation/validation-contract';
export { isRecord, isUnknownArray } from './utils/type.utils';
export { validateAllowedKeys, prefixValidationIssues } from './validation/validation.utils';
