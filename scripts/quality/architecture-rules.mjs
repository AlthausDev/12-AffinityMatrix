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
  if (!sourceLayer) return 'source must belong to a declared architectural layer';
  if (sourceLayer === 'bootstrap') {
    return isInternal && targetLayer !== 'app' ? 'bootstrap may only import presentation composition' : undefined;
  }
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

/** Target policy, measured separately until legacy edges are migrated. */
const compositionTargets = new Map([
  ['src/app/core/di/profile-repository.token.ts', new Set([
    'src/infrastructure/persistence/browser-profile-storage.ts',
    'src/infrastructure/persistence/local-storage-profile.repository.ts',
  ])],
  ['src/app/core/di/catalogue-provider.token.ts', new Set([
    'src/infrastructure/catalogue/static-catalogue.provider.ts',
  ])],
  ['src/app/core/di/profile-codec.token.ts', new Set([
    'src/infrastructure/serialization/versioned-profile-codec.ts',
  ])],
  ['src/app/core/di/profile-service.token.ts', new Set([
    'src/infrastructure/identity/crypto-id-generator.ts',
    'src/infrastructure/time/system-clock.ts',
  ])],
]);

export function targetDependencyViolation({ sourceLayer, targetLayer, isInternal, isTest, sourcePath, targetPath }) {
  if (!isInternal || isTest) return undefined;
  if (sourceLayer === 'app' && (targetLayer === 'domain' || targetLayer === 'infrastructure')) {
    // Only the reviewed composition edges are allowed, not an entire DI folder.
    if (targetLayer === 'infrastructure' && compositionTargets.get(sourcePath)?.has(targetPath)) return undefined;
    return 'presentation must consume application contracts; move adapter wiring into the composition root';
  }
  if (sourceLayer === 'infrastructure' && targetLayer === 'domain') {
    return 'adapter must use application-owned boundary contracts';
  }
  return undefined;
}

/** Exact resolved edges, not a count that permits swapping one violation for another. */
export function compareTargetDebt(actual, baseline) {
  const actualSet = new Set(actual);
  const baselineSet = new Set(baseline);
  return {
    added: [...actualSet].filter((edge) => !baselineSet.has(edge)).sort(),
    removed: [...baselineSet].filter((edge) => !actualSet.has(edge)).sort(),
  };
}
