/** Structural check for an object-shaped input at a validation boundary. */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Array.isArray narrows to any[]; this boundary preserves unknown element types. */
export function isUnknownArray(value: unknown): value is readonly unknown[] {
  return Array.isArray(value);
}

/** Validate an unknown value against a finite literal vocabulary without asserting its type. */
export function isOneOf<T extends string | number | boolean>(
  value: unknown,
  allowed: readonly T[],
): value is T {
  return allowed.some((candidate: T): boolean => candidate === value);
}

/** Non-blank string without imposing any feature-specific length or format. */
export function isNonBlankString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/** Integer bounds are inclusive; callers own the permitted domain range. */
export function isIntegerInRange(value: unknown, min: number, max: number = Infinity): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}
