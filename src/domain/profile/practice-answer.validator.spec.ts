import { PracticeAnswerValidator } from './practice-answer.validator';

const validator = new PracticeAnswerValidator();
const answer = { practiceId: 'practice', roleId: 'role', preference: 'like' };

describe('PracticeAnswerValidator', () => {
  it('validates a standalone answer without requiring its collection key', () => {
    expect(validator.inspect(answer)).toEqual({ valid: true, value: answer });
  });

  it('checks a supplied collection key without changing the answer', () => {
    expect(validator.validate(answer, 'answers.practice::other', 'practice::other')).toEqual([
      { path: 'answers.practice::other', message: 'Answer key must match practiceId, roleId, and answer scope.' },
    ]);
    expect(validator.validate(answer, 'answers.practice::role', 'practice::role')).toEqual([]);
  });

  it('retains the key mismatch after an invalid scope and before detail errors', () => {
    expect(validator.validate({ ...answer, scope: { targetSite: 'invalid' }, details: { dependsOn: '' } }, 'entry', 'other::role')).toEqual([
      { path: 'entry.scope.targetSite', message: 'Target site uses an unsupported value.' },
      { path: 'entry', message: 'Answer key must match practiceId, roleId, and answer scope.' },
      { path: 'entry.details.dependsOn', message: 'A dependency note only applies to a depends answer.' },
      { path: 'entry.details.dependsOn', message: 'Dependency note must be non-empty when provided.' },
    ]);
  });
});
