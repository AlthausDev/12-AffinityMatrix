import { ValidationIssue, Validator } from '../shared/validator';
import { ProfileMetadata } from './profile-metadata';
import { profileMetadataValidator } from './profile-metadata.validator';
import { ProfileAnswers, profileAnswersValidator } from './profile-answers.validator';

export interface ProfileDataShape {
  readonly metadata: ProfileMetadata;
  readonly answers: ProfileAnswers;
}

/** Shared validation contract for local and portable profile representations. */
export abstract class ProfileDataValidator<T extends ProfileDataShape> extends Validator<T> {
  protected validateProfileData(value: Record<string, unknown>): ValidationIssue[] {
    return [...this.validateMetadata(value['metadata']), ...this.validateAnswers(value['answers'])];
  }

  protected validateMetadata(value: unknown): ValidationIssue[] {
    return profileMetadataValidator.validate(value);
  }

  protected validateAnswers(value: unknown): ValidationIssue[] {
    return profileAnswersValidator.validate(value);
  }
}
