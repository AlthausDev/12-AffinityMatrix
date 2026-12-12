import { DomainValidationError, ValidationIssue } from './validation-contract';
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
});
