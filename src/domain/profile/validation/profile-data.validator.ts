import { ValidationIssue } from '../../shared/validation/validation-contract';
import { Validator } from '../../shared/validation/validator';
import { ProfileMetadata } from '../models/profile-metadata';
import { profileMetadataValidator } from './profile-metadata.validator';
import { ProfileAnswers } from '../models/profile-answer';
import { profileAnswersValidator } from './profile-answers.validator';
import { ProfileDataShape } from '../models/profile';
import { PhysicalPreferences } from '../models/physical-preferences';
import { physicalPreferencesValidator } from './physical-preferences.validator';

/**
 * Template for local and portable profile representations.
 * The envelope and common data are checked in a stable order; subclasses
 * describe only their schema and representation-specific invariants.
 */
export abstract class ProfileDataValidator<T extends ProfileDataShape> extends Validator<T> {
  protected abstract readonly allowedKeys: readonly string[];
  protected abstract readonly invalidObjectMessage: string;

  constructor(
    private readonly metadataValidator: Validator<ProfileMetadata> = profileMetadataValidator,
    private readonly answersValidator: Validator<ProfileAnswers> = profileAnswersValidator,
    private readonly physicalValidator: Validator<PhysicalPreferences | undefined> = physicalPreferencesValidator,
  ) {
    super();
  }

  override validate(value: unknown): readonly ValidationIssue[] {
    if (!this.isRecord(value)) {
      return [{ path: '', message: this.invalidObjectMessage }];
    }

    return [
      ...this.validateAllowedKeys(value, this.allowedKeys),
      ...this.validateProfileData(value),
      ...this.validateRepresentation(value),
    ];
  }

  protected abstract validateRepresentation(value: Record<string, unknown>): readonly ValidationIssue[];

  private validateProfileData(value: Record<string, unknown>): readonly ValidationIssue[] {
    return [
      ...this.metadataValidator.validate(value['metadata']),
      ...this.answersValidator.validate(value['answers']),
      ...this.physicalValidator.validate(value['physicalPreferences']),
    ];
  }
}
