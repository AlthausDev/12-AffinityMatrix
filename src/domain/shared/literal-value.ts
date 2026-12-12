/** Validate an unknown value against a finite literal vocabulary without asserting its type. */
export function isOneOf<T extends string | number | boolean>(
  value: unknown,
  allowed: readonly T[],
): value is T {
  return allowed.some((candidate: T): boolean => candidate === value);
}
