import { isNonBlankString } from '../../shared/utils/type.utils';
import { ValidationIssue } from '../../shared/validation/validation-contract';

const LABEL_MAX_LENGTH = 160;
const DESCRIPTION_MAX_LENGTH = 1_000;

export function validateCatalogueLabel(value: unknown, path: string): readonly ValidationIssue[] {
  if (!isNonBlankString(value) || value.length > LABEL_MAX_LENGTH) {
    return [{ path, message: `Label must contain 1 to ${LABEL_MAX_LENGTH} characters.` }];
  }
  return [];
}

export function validateCatalogueDescription(value: unknown, path: string): readonly ValidationIssue[] {
  if (value !== undefined && (!isNonBlankString(value) || value.length > DESCRIPTION_MAX_LENGTH)) {
    return [{ path, message: `Description must contain 1 to ${DESCRIPTION_MAX_LENGTH} characters when provided.` }];
  }
  return [];
}
