import { ValidationIssue } from '../../shared/validation/validation-contract';
import { prefixValidationIssues } from '../../shared/validation/validation.utils';
import { Validator } from '../../shared/validation/validator';
import { isCatalogueVersion, CatalogueVersion } from './catalogue-version';
import { PracticeCatalogue } from './catalogue';
import { practiceCatalogueValidator } from '../validation/practice-catalogue.validator';

const SNAPSHOT_KEYS = ['version', 'catalogue'] as const;

export interface CatalogueSnapshot {
  readonly version: CatalogueVersion;
  readonly catalogue: PracticeCatalogue;
}

export class CatalogueSnapshotValidator extends Validator<CatalogueSnapshot> {
  constructor(private readonly catalogueValidator: Validator<PracticeCatalogue> = practiceCatalogueValidator) {
    super();
  }

  override validate(value: unknown): readonly ValidationIssue[] {
    if (!this.isRecord(value)) {
      return [{ path: '', message: 'Catalogue snapshot must be an object.' }];
    }

    const issues = this.validateAllowedKeys(value, SNAPSHOT_KEYS);
    if (!isCatalogueVersion(value['version'])) {
      issues.push({ path: 'version', message: 'Catalogue version must be a positive integer.' });
    }

    issues.push(...prefixValidationIssues('catalogue', this.catalogueValidator.validate(value['catalogue'])));

    return issues;
  }
}

export const catalogueSnapshotValidator = new CatalogueSnapshotValidator();
