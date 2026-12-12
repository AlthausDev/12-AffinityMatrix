import { isRecord, isUnknownArray } from './structural-type';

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
