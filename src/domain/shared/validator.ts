// Compatibility entry point for existing consumers. Implementations live in focused modules.
export { Validator } from './validation/validator';
export { DomainValidationError } from './validation/domain-validation.error';
export type { ValidationIssue, ValidationResult } from './validation/validation-result';
export { isRecord, isUnknownArray } from './utils/structural-type';
export { validateAllowedKeys } from './validation/schema-key.validation';
export { prefixValidationIssues } from './validation/issue-path';
