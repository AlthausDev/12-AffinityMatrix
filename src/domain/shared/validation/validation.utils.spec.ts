import { ValidationIssue } from './validation-contract';
import { prefixValidationIssues, validateAllowedKeys } from './validation.utils';

describe('Schema key validation', () => {
  it('reports only unknown own keys in their original order', () => {
    expect(validateAllowedKeys({ allowed: 1, first: 2, second: 3 }, ['allowed'], 'parent')).toEqual([
      { path: 'parent.first', message: 'Property is not part of this schema version.' },
      { path: 'parent.second', message: 'Property is not part of this schema version.' },
    ]);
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
it('does not introduce a leading separator when the prefix is empty', () => {
  expect(prefixValidationIssues('', [{ path: 'field', message: 'Invalid' }])).toEqual([{ path: 'field', message: 'Invalid' }]);
});
