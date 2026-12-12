import { DomainValidationError } from './domain-validation.error';
import { prefixValidationIssues } from './issue-path';
import { ValidationIssue } from './validation-result';
import { Validator } from './validator';

class StringValidator extends Validator<string> {
  calls: number = 0;

  override validate(value: unknown): readonly ValidationIssue[] {
    this.calls++;
    return typeof value === 'string' ? [] : [{ path: '', message: 'Expected a string.' }];
  }
}

describe('Validator contract', () => {
  it('inspects once, retaining a typed successful value or ordered issues', () => {
    const validator = new StringValidator();
    expect(validator.inspect('value')).toEqual({ valid: true, value: 'value' });
    expect(validator.inspect(42)).toEqual({ valid: false, issues: [{ path: '', message: 'Expected a string.' }] });
    expect(validator.calls).toBe(2);
  });

  it('asserts once and preserves errors', () => {
    const validator = new StringValidator();
    expect(validator.assert('value')).toBe('value');
    expect(() => validator.assert(null, 'Invalid input.')).toThrow(DomainValidationError);
    expect(validator.calls).toBe(2);
  });

  it('prefixes both root and nested paths without modifying the original issues', () => {
    const issues: readonly ValidationIssue[] = [
      { path: '', message: 'Root' }, { path: 'child', message: 'Nested' },
    ];
    expect(prefixValidationIssues('parent', issues)).toEqual([
      { path: 'parent', message: 'Root' }, { path: 'parent.child', message: 'Nested' },
    ]);
    expect(issues[0]?.path).toBe('');
  });
});
