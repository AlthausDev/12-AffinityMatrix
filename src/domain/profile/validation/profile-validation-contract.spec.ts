import { createProfile } from '../models/profile';
import { ProfileValidator } from './profile.validator';
import { ValidationIssue } from '../../shared/validation/validation-contract';

const validator = new ProfileValidator();
const base = createProfile({ id: 'synthetic', now: '2026-12-12T00:00:00.000Z' });

describe('Profile validation contract characterization', () => {
  it('preserves ordered issues for malformed metadata and answers', () => {
    const issues: readonly ValidationIssue[] = validator.validate({
      ...base,
      metadata: { extra: true, alias: ' ', sex: 1, orientation: 'invalid' },
      answers: {
        'synthetic::role': {
          practiceId: 'synthetic', roleId: 'role', preference: 'like',
          scope: { counterpartSex: 'invalid', extra: true },
          details: { context: false, desiredFrequency: 'invalid', initiative: 'invalid', dependsOn: '', refinements: ['valid', 'valid', '?'] },
        },
      },
    });
    expect(issues).toEqual([
      { path: 'metadata.extra', message: 'Property is not part of this schema version.' },
      { path: 'metadata.alias', message: 'Alias must be a non-empty string when provided.' },
      { path: 'metadata.sex', message: 'Sex uses an unsupported value.' },
      { path: 'metadata.orientation', message: 'Orientation uses an unsupported value.' },
      { path: 'answers.synthetic::role.scope.extra', message: 'Property is not part of this schema version.' },
      { path: 'answers.synthetic::role.scope.counterpartSex', message: 'Counterpart sex uses an unsupported value.' },
      { path: 'answers.synthetic::role.details.context', message: 'Experience context uses an unsupported value.' },
      { path: 'answers.synthetic::role.details.desiredFrequency', message: 'Desired frequency uses an unsupported value.' },
      { path: 'answers.synthetic::role.details.initiative', message: 'Initiative preference uses an unsupported value.' },
      { path: 'answers.synthetic::role.details.dependsOn', message: 'A dependency note only applies to a depends answer.' },
      { path: 'answers.synthetic::role.details.dependsOn', message: 'Dependency note must be non-empty when provided.' },
      { path: 'answers.synthetic::role.details.refinements.1', message: 'Refinement ids must be unique.' },
      { path: 'answers.synthetic::role.details.refinements.2', message: 'Refinement id must be a stable lowercase identifier.' },
    ]);
  });

  it('preserves the empty scope and empty details distinction', () => {
    const candidate = {
      ...base, answers: {
        'synthetic::role': { practiceId: 'synthetic', roleId: 'role', preference: 'boundary', scope: {}, details: {} },
      },
    };
    expect(validator.validate(candidate)).toEqual([
      { path: 'answers.synthetic::role.scope', message: 'Answer scope cannot be empty.' },
    ]);
    expect(validator.validate({
      ...base, answers: { 'synthetic::role': { practiceId: 'synthetic', roleId: 'role', preference: 'boundary', details: {} } },
    })).toEqual([]);
  });

  it('preserves canonical key mismatch even when scope is invalid', () => {
    expect(validator.validate({
      ...base, answers: {
        'synthetic::other': { practiceId: 'synthetic', roleId: 'role', preference: 'like', scope: { targetSite: 'invalid' } },
      },
    })).toEqual([
      { path: 'answers.synthetic::other.scope.targetSite', message: 'Target site uses an unsupported value.' },
      { path: 'answers.synthetic::other', message: 'Answer key must match practiceId, roleId, and answer scope.' },
    ]);
  });

  it('rejects oversized collections and notes at established limits', () => {
    const answers: Record<string, unknown> = Object.fromEntries(
      Array.from({ length: 10_001 }, (_, index) => [String(index), null]),
    );
    expect(validator.validate({ ...base, answers })).toEqual([
      { path: 'answers', message: 'A profile cannot contain more than 10000 answers.' },
    ]);
    expect(validator.validate({
      ...base, answers: { 'synthetic::role': {
        practiceId: 'synthetic', roleId: 'role', preference: 'depends',
        details: { dependsOn: 'x'.repeat(501), refinements: Array.from({ length: 33 }, (_, i) => 'r' + i) },
      } },
    })).toEqual([
      { path: 'answers.synthetic::role.details.dependsOn', message: 'Dependency note cannot exceed 500 characters.' },
      { path: 'answers.synthetic::role.details.refinements', message: 'An answer cannot contain more than 32 refinements.' },
    ]);
  });
});
