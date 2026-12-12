/** Structural check for an object-shaped input at a validation boundary. */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Array.isArray narrows to any[]; this boundary preserves unknown element types. */
export function isUnknownArray(value: unknown): value is readonly unknown[] {
  return Array.isArray(value);
}
