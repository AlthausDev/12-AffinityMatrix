import { ProfileDataValidator } from './profile-data.validator';
import { ProfileDataShape } from '../models/profile';
import { ValidationIssue } from '../../shared/validation/validation-contract';
import { Validator } from '../../shared/validation/validator';
import { ProfileMetadata } from '../models/profile-metadata';
import { ProfileAnswers } from '../models/profile-answer';

class MetadataStub extends Validator<ProfileMetadata> {
  override validate(_value: unknown): readonly ValidationIssue[] {
    return [{ path: 'metadata', message: 'Metadata policy' }];
  }
}

class AnswersStub extends Validator<ProfileAnswers> {
  override validate(_value: unknown): readonly ValidationIssue[] {
    return [{ path: 'answers', message: 'Answers policy' }];
  }
}

class TestRepresentationValidator extends ProfileDataValidator<ProfileDataShape> {
  protected override readonly allowedKeys: readonly string[] = ['metadata', 'answers', 'physicalPreferences'];
  protected override readonly invalidObjectMessage: string = 'Expected a representation.';

  protected override validateRepresentation(_value: Record<string, unknown>): readonly ValidationIssue[] {
    return [{ path: 'representation', message: 'Representation policy' }];
  }
}

describe('ProfileDataValidator template', () => {
  const validator = new TestRepresentationValidator(new MetadataStub(), new AnswersStub());

  it('applies the envelope, shared policies, physical preferences and representation rules in order', () => {
    expect(validator.validate({ extra: true, physicalPreferences: false })).toEqual([
      { path: 'extra', message: 'Property is not part of this schema version.' },
      { path: 'metadata', message: 'Metadata policy' },
      { path: 'answers', message: 'Answers policy' },
      { path: 'physicalPreferences', message: 'Physical preferences must be an object.' },
      { path: 'representation', message: 'Representation policy' },
    ]);
  });

  it('does not execute child rules for a non-object input', () => {
    expect(validator.validate(null)).toEqual([{ path: '', message: 'Expected a representation.' }]);
  });
});
