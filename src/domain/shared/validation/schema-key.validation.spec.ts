import { validateAllowedKeys } from './schema-key.validation';

describe('Schema key validation', () => {
  it('reports only unknown own keys in their original order', () => {
    expect(validateAllowedKeys({ allowed: 1, first: 2, second: 3 }, ['allowed'], 'parent')).toEqual([
      { path: 'parent.first', message: 'Property is not part of this schema version.' },
      { path: 'parent.second', message: 'Property is not part of this schema version.' },
    ]);
  });
});
