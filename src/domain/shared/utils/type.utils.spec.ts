import { isOneOf, isRecord, isUnknownArray } from './type.utils';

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
