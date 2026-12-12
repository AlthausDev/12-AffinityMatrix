import { isStableId, STABLE_ID_MAX_LENGTH } from './stable-id';

describe('Stable identifier contract', () => {
  it('accepts the declared length and character vocabulary', () => {
    expect(isStableId('a')).toBe(true);
    expect(isStableId('a.b_c-1')).toBe(true);
    expect(isStableId('a'.repeat(STABLE_ID_MAX_LENGTH))).toBe(true);
    expect(isStableId('a'.repeat(STABLE_ID_MAX_LENGTH + 1))).toBe(false);
  });

  it('rejects empty identifiers, delimiters, uppercase and whitespace', () => {
    for (const value of ['', '-a', 'A', 'a::b', 'a b', 'a\n', null, 1]) {
      expect(isStableId(value)).toBe(false);
    }
  });
});
