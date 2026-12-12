/** Plain data records, including dictionaries with a null prototype. */
export function isRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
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

/** Array of present elements; array traversal must not silently skip missing entries. */
export function isDenseArray(value: unknown): value is readonly unknown[] {
  if (!isUnknownArray(value)) return false;
  for (let index = 0; index < value.length; index += 1) {
    if (!Object.hasOwn(value, index)) return false;
  }
  return true;
}
