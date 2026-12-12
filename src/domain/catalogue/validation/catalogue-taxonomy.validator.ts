import { isStableId } from '../../shared/stable-id';
import { isDenseArray, isIntegerInRange, isRecord } from '../../shared/utils/type.utils';
import { ValidationIssue } from '../../shared/validation/validation-contract';
import { validateAllowedKeys } from '../../shared/validation/validation.utils';
import { validateCatalogueDescription, validateCatalogueLabel } from './catalogue-text.validation';

const SUBCATEGORY_KEYS = ['id', 'categoryId', 'label', 'description', 'order'] as const;

interface TaxonomyValidationResult {
  readonly issues: readonly ValidationIssue[];
  readonly categoriesBySubcategory: ReadonlyMap<string, string>;
}

/** Owns optional subcategory invariants and references within the catalogue aggregate. */
export class CatalogueTaxonomyValidator {
  validate(value: unknown, categoryIds: ReadonlySet<string>): TaxonomyValidationResult {
    const issues: ValidationIssue[] = [];
    const categoriesBySubcategory = new Map<string, string>();
    if (value === undefined) return { issues, categoriesBySubcategory };
    if (!isDenseArray(value)) {
      issues.push({ path: 'subcategories', message: 'Subcategories must be an array.' });
      return { issues, categoriesBySubcategory };
    }

    const seenIds = new Set<string>();
    const ordersByCategory = new Map<string, Set<number>>();
    value.forEach((subcategory, index) => {
      const path = `subcategories.${index}`;
      if (!isRecord(subcategory)) {
        issues.push({ path, message: 'Subcategory must be an object.' });
        return;
      }
      issues.push(...this.validateFields(subcategory, path));
      const id = subcategory['id'];
      const categoryId = subcategory['categoryId'];
      const order = subcategory['order'];
      if (isStableId(id)) {
        if (seenIds.has(id)) issues.push({ path: `${path}.id`, message: 'Subcategory ids must be unique.' });
        else if (isStableId(categoryId)) categoriesBySubcategory.set(id, categoryId);
        seenIds.add(id);
      }
      if (isStableId(categoryId)) {
        if (!categoryIds.has(categoryId)) {
          issues.push({ path: `${path}.categoryId`, message: 'Subcategory must reference an existing category.' });
        }
        if (isIntegerInRange(order, 0)) {
          const orders = ordersByCategory.get(categoryId) ?? new Set<number>();
          if (orders.has(order)) issues.push({ path: `${path}.order`, message: 'Subcategory order values must be unique within a category.' });
          orders.add(order);
          ordersByCategory.set(categoryId, orders);
        }
      }
    });
    return { issues, categoriesBySubcategory };
  }

  validatePracticeReference(
    practice: Record<string, unknown>,
    categoriesBySubcategory: ReadonlyMap<string, string>,
    path: string,
  ): readonly ValidationIssue[] {
    const id = practice['subcategoryId'];
    if (!isStableId(id)) return [];
    const category = categoriesBySubcategory.get(id);
    if (category === undefined) {
      return [{ path: `${path}.subcategoryId`, message: 'Practice must reference an existing subcategory.' }];
    }
    if (isStableId(practice['categoryId']) && category !== practice['categoryId']) {
      return [{ path: `${path}.subcategoryId`, message: 'Practice subcategory must belong to its category.' }];
    }
    return [];
  }

  private validateFields(value: Record<string, unknown>, path: string): readonly ValidationIssue[] {
    const issues = validateAllowedKeys(value, SUBCATEGORY_KEYS, path);
    if (!isStableId(value['id'])) issues.push({ path: `${path}.id`, message: 'Subcategory id must be a stable lowercase identifier.' });
    if (!isStableId(value['categoryId'])) issues.push({ path: `${path}.categoryId`, message: 'Category id must be a stable lowercase identifier.' });
    issues.push(...validateCatalogueLabel(value['label'], `${path}.label`));
    issues.push(...validateCatalogueDescription(value['description'], `${path}.description`));
    if (!isIntegerInRange(value['order'], 0)) issues.push({ path: `${path}.order`, message: 'Subcategory order must be a non-negative integer.' });
    return issues;
  }
}

export const catalogueTaxonomyValidator = new CatalogueTaxonomyValidator();
