import { relative, sep } from 'node:path';

const allowed = new Map([
  ['domain', new Set(['domain'])],
  ['application', new Set(['application', 'domain'])],
  ['infrastructure', new Set(['infrastructure', 'application', 'domain'])],
  ['app', new Set(['app', 'application', 'domain', 'infrastructure'])],
]);

export function layerOf(root, file) {
  const segments = relative(root, file).split(sep);
  return allowed.has(segments[0]) ? segments[0] : undefined;
}

/** Pure policy; resolution and traversal belong to the runner. */
export function dependencyViolation({ sourceLayer, targetLayer, specifier, isInternal, isTest }) {
  if (!sourceLayer) return undefined;
  if (isInternal) {
    return targetLayer && allowed.get(sourceLayer).has(targetLayer)
      ? undefined
      : `${sourceLayer} cannot depend on ${targetLayer ?? 'unlayered source'}`;
  }
  if (sourceLayer === 'domain' || sourceLayer === 'application') {
    if (isTest && specifier === 'vitest') return undefined;
    return `${sourceLayer} cannot depend on external module ${specifier}`;
  }
  return undefined;
}
