import { isOneOf } from './literal-value';

describe('isOneOf', () => {
  it('accepts only exact members of the declared literal vocabulary', () => {
    const allowed = ['one', 'two'] as const;
    expect(isOneOf('one', allowed)).toBe(true);
    expect(isOneOf('One', allowed)).toBe(false);
    expect(isOneOf(1, allowed)).toBe(false);
    expect(isOneOf(undefined, allowed)).toBe(false);
    expect(isOneOf({}, allowed)).toBe(false);
    expect(isOneOf(1, [1, 2] as const)).toBe(true);
    expect(isOneOf(true, [true] as const)).toBe(true);
    expect(isOneOf('one', [])).toBe(false);
  });
});
