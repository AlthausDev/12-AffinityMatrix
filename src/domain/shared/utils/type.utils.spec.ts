import { isIntegerInRange, isNonBlankString, isOneOf, isRecord, isUnknownArray } from './type.utils';

describe('Structural type guards', () => {
  it('distinguishes objects from arrays and scalar values', () => {
    expect(isRecord({})).toBe(true);
    expect(isRecord([])).toBe(false);
    expect(isRecord(null)).toBe(false);
    expect(isRecord('value')).toBe(false);
    expect(isUnknownArray([null, 'value'])).toBe(true);
    expect(isUnknownArray({})).toBe(false);
  });
});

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

describe('Scalar type guards', () => {
  it('checks non-blank strings without normalizing their content', () => {
    expect(isNonBlankString(' x ')).toBe(true);
    expect(isNonBlankString(' \t\n')).toBe(false);
    expect(isNonBlankString(0)).toBe(false);
    expect(isNonBlankString(null)).toBe(false);
  });
  it('checks inclusive integer bounds without coercion or safe-integer restrictions', () => {
    expect(isIntegerInRange(0, 0, 10)).toBe(true);
    expect(isIntegerInRange(10, 0, 10)).toBe(true);
    for (const value of [-1, 11, 0.5, '5', NaN, Infinity, null]) {
      expect(isIntegerInRange(value, 0, 10)).toBe(false);
    }
    expect(isIntegerInRange(1, 1)).toBe(true);
    expect(isIntegerInRange(2 ** 53, 1)).toBe(true);
  });
});
