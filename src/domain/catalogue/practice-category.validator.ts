import { isStableId } from '../shared/stable-id';
import { ValidationIssue, Validator } from '../shared/validator';
import { PracticeCategory } from './practice';
import { validateCatalogueDescription, validateCatalogueLabel } from './catalogue-text.validation';

const CATEGORY_KEYS = ['id', 'label', 'description', 'order'] as const;

export class PracticeCategoryValidator extends Validator<PracticeCategory> {
  override validate(value: unknown): readonly ValidationIssue[] {
    if (!this.isRecord(value)) return [{ path: '', message: 'Category must be an object.' }];
    const issues = this.validateAllowedKeys(value, CATEGORY_KEYS);
    this.validateStableId(value['id'], 'id', 'Category', issues);
    issues.push(...validateCatalogueLabel(value['label'], 'label'));
    issues.push(...validateCatalogueDescription(value['description'], 'description'));
    const order = value['order'];
    if (typeof order !== 'number' || !Number.isInteger(order) || order < 0) {
      issues.push({ path: 'order', message: 'Category order must be a non-negative integer.' });
    }
    return issues;
  }

  private validateStableId(value: unknown, path: string, subject: string, issues: ValidationIssue[]): void {
    if (!isStableId(value)) issues.push({ path, message: `${subject} id must be a stable lowercase identifier.` });
  }
}

export const practiceCategoryValidator = new PracticeCategoryValidator();
