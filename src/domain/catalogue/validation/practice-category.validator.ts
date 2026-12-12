import { isIntegerInRange } from '../../shared/utils/type.utils';
import { isStableId } from '../../shared/stable-id';
import { ValidationIssue } from '../../shared/validation/validation-contract';
import { Validator } from '../../shared/validation/validator';
import { PracticeCategory } from '../models/practice';
import { validateCatalogueDescription, validateCatalogueLabel } from './catalogue-text.validation';

const CATEGORY_KEYS = ['id', 'label', 'description', 'order'] as const;

export class PracticeCategoryValidator extends Validator<PracticeCategory> {
  override validate(value: unknown): readonly ValidationIssue[] {
    if (!this.isRecord(value)) return [{ path: '', message: 'Category must be an object.' }];
    const issues = this.validateAllowedKeys(value, CATEGORY_KEYS);
    if (!isStableId(value['id'])) issues.push({ path: 'id', message: 'Category id must be a stable lowercase identifier.' });
    issues.push(...validateCatalogueLabel(value['label'], 'label'));
    issues.push(...validateCatalogueDescription(value['description'], 'description'));
    const order = value['order'];
    if (!isIntegerInRange(order, 0)) {
      issues.push({ path: 'order', message: 'Category order must be a non-negative integer.' });
    }
    return issues;
  }
}

export const practiceCategoryValidator = new PracticeCategoryValidator();
