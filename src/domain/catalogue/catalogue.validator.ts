import { isStableId } from '../shared/stable-id';
import { isUnknownArray, prefixValidationIssues, ValidationIssue, Validator } from '../shared/validator';
import { PracticeCatalogue } from './catalogue';
import { Practice, PracticeCategory } from './practice';
import { PracticeCategoryValidator } from './practice-category.validator';
import { PracticeValidator } from './practice.validator';

export { PracticeCategoryValidator, practiceCategoryValidator } from './practice-category.validator';
export { PracticeValidator, practiceValidator } from './practice.validator';

const CATALOGUE_KEYS = ['categories', 'practices'] as const;
const MAX_CATEGORIES = 200;
const MAX_PRACTICES = 10_000;

export class PracticeCatalogueValidator extends Validator<PracticeCatalogue> {
  constructor(
    private readonly categoryValidator: Validator<PracticeCategory> = new PracticeCategoryValidator(),
    private readonly practiceValidator: Validator<Practice> = new PracticeValidator(),
  ) { super(); }

  override validate(value: unknown): readonly ValidationIssue[] {
    if (!this.isRecord(value)) return [{ path: '', message: 'Catalogue must be an object.' }];
    const issues = this.validateAllowedKeys(value, CATALOGUE_KEYS);
    const categories = value['categories'];
    const practices = value['practices'];
    if (!isUnknownArray(categories) || categories.length > MAX_CATEGORIES) {
      issues.push({ path: 'categories', message: `Categories must be an array of at most ${MAX_CATEGORIES} items.` });
      return issues;
    }
    if (!isUnknownArray(practices) || practices.length > MAX_PRACTICES) {
      issues.push({ path: 'practices', message: `Practices must be an array of at most ${MAX_PRACTICES} items.` });
      return issues;
    }

    const categoryIds = new Set<string>();
    const categoryOrders = new Set<number>();
    categories.forEach((category, index) => {
      issues.push(...prefixValidationIssues(`categories.${index}`, this.categoryValidator.validate(category)));
      if (this.isRecord(category) && isStableId(category['id'])) {
        if (categoryIds.has(category['id'])) issues.push({ path: `categories.${index}.id`, message: 'Category ids must be unique.' });
        categoryIds.add(category['id']);
      }
      if (this.isRecord(category) && typeof category['order'] === 'number' && Number.isInteger(category['order'])) {
        const order: number = category['order'];
        if (categoryOrders.has(order)) issues.push({ path: `categories.${index}.order`, message: 'Category order values must be unique.' });
        categoryOrders.add(order);
      }
    });

    const practiceIds = new Set<string>();
    practices.forEach((practice, index) => {
      issues.push(...prefixValidationIssues(`practices.${index}`, this.practiceValidator.validate(practice)));
      if (!this.isRecord(practice)) return;
      const id = practice['id'];
      if (isStableId(id)) {
        if (practiceIds.has(id)) issues.push({ path: `practices.${index}.id`, message: 'Practice ids must be unique.' });
        practiceIds.add(id);
      }
      const categoryId = practice['categoryId'];
      if (isStableId(categoryId) && !categoryIds.has(categoryId)) {
        issues.push({ path: `practices.${index}.categoryId`, message: 'Practice must reference an existing category.' });
      }
    });
    return issues;
  }
}

export const practiceCatalogueValidator = new PracticeCatalogueValidator();
