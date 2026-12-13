import assert from 'node:assert/strict';
import { test } from 'node:test';
import ts from 'typescript';
import { inspectSource } from './source-metrics.mjs';
import { moduleReferences, inspectModuleReferences, cycleGroups } from './dependency-graph.mjs';
import { dependencyViolation, targetDependencyViolation, compareTargetDebt } from './architecture-rules.mjs';
import { inspectSecurityCandidates } from './security-candidates.mjs';

const source = (text) => ts.createSourceFile('fixture.ts', text, ts.ScriptTarget.Latest, true);

test('AST metrics separate nested functions and exclude comment/string false positives', () => {
  const result = inspectSource(source(`
    // any if
    const literal = 'any';
    function outer(value: any): number {
      if (value && value.ok) return 1;
      const inner = () => value ? 1 : 0;
      return inner();
    }
    const assertion = literal as string;
    const constant = 'x' as const;
    const required = assertion!;
  `));
  assert.equal(result.explicitAny, 1);
  assert.equal(result.typeAssertions, 1);
  assert.equal(result.nonNullAssertions, 1);
  assert.deepEqual(result.functions.map(({ name, decisions }) => [name, decisions]), [['outer', 2], ['inner', 1]]);
});

test('references include side effects, re-exports, import types and literal lazy imports', () => {
  const result = moduleReferences(source(`
    import './side';
    import type { A } from './types';
    export { B } from './other';
    type C = import('./dynamic-type').C;
    const route = () => import('./lazy');
    const ignored = "import('./fake')";
  `));
  assert.deepEqual(result, ['./dynamic-type', './lazy', './other', './side', './types']);
});

test('dependency cycles return deterministic strongly connected groups including self edges', () => {
  const graph = new Map([
    ['a', new Set(['b'])],
    ['b', new Set(['a', 'c'])],
    ['c', new Set(['d'])],
    ['d', new Set(['c'])],
    ['e', new Set(['e'])],
    ['f', new Set(['a', 'external'])],
  ]);
  assert.deepEqual(cycleGroups(graph), [['a', 'b'], ['c', 'd'], ['e']]);
});

test('domain and application only depend on authorized layers and no production external frameworks', () => {
  const check = (sourceLayer, targetLayer, specifier, isInternal = true, isTest = false) =>
    dependencyViolation({ sourceLayer, targetLayer, specifier, isInternal, isTest });
  assert.equal(check('application', 'domain', '../domain/model'), undefined);
  assert.match(check('domain', 'application', '../application/service'), /cannot depend/);
  assert.match(check('domain', 'app', '@alias/page'), /cannot depend/);
  assert.match(check('application', undefined, '@angular/core', false), /external module/);
  assert.match(check('domain', undefined, '../unlayered'), /unlayered/);
  assert.equal(check('domain', undefined, 'vitest', false, true), undefined);
  assert.match(check('domain', undefined, 'vitest', false), /external module/);
  assert.equal(check('infrastructure', 'application', '../application/port'), undefined);
  assert.equal(check('app', 'infrastructure', '../infrastructure/adapter'), undefined);
});

test('security inventory recognizes literal HTML sinks and bypasses without calling them vulnerabilities', () => {
  const result = inspectSecurityCandidates(source(`
    element.innerHTML = value;
    element['outerHTML'] = value;
    sanitizer.bypassSecurityTrustHtml(value);
    eval(value);
    const component = { template: '<div [innerHTML]="value"></div>' };
    // element.innerHTML = value
    const ordinary = 'element.innerHTML';
  `));
  assert.deepEqual(result.map(({ kind }) => kind), ['html-sink', 'html-sink', 'sanitizer-bypass', 'dynamic-code', 'template-html']);
});


test('target architecture records skipped layers without weakening the existing gate', () => {
  const check = (sourceLayer, targetLayer, isTest = false) => targetDependencyViolation({
    sourceLayer, targetLayer, isInternal: true, sourcePath: 'src/fixture.ts', isTest,
  });
  assert.match(check('app', 'domain'), /presentation/);
  assert.match(check('app', 'infrastructure'), /composition root/);
  assert.match(check('infrastructure', 'domain'), /application-owned/);
  assert.equal(check('app', 'application'), undefined);
  assert.equal(check('application', 'domain'), undefined);
  assert.equal(check('infrastructure', 'application'), undefined);
  assert.equal(check('app', 'domain', true), undefined);
});


test('architecture debt ratchet rejects new edges even if their total count does not increase', () => {
  assert.deepEqual(compareTargetDebt(['a -> b', 'c -> d'], ['a -> b', 'e -> f']), {
    added: ['c -> d'], removed: ['e -> f'],
  });
  assert.deepEqual(compareTargetDebt(['a -> b'], ['a -> b']), { added: [], removed: [] });
});

test('architecture inspection identifies computed imports instead of silently omitting them', () => {
  const result = inspectModuleReferences(source("const name = './hidden';\nimport(name);\nimport('./visible');\nimport(`./template`);"));
  assert.deepEqual(result.specifiers, ['./template', './visible']);
  assert.deepEqual(result.computedImports, [2]);
});

test('bootstrap is narrowly scoped and unlayered files are not implicitly trusted', () => {
  const check = (sourceLayer, targetLayer) => dependencyViolation({
    sourceLayer, targetLayer, specifier: './fixture', isInternal: true, isTest: false,
  });
  assert.equal(check('bootstrap', 'app'), undefined);
  assert.match(check('bootstrap', 'domain'), /bootstrap/);
  assert.match(check('bootstrap', 'infrastructure'), /bootstrap/);
  assert.match(check(undefined, 'app'), /declared architectural layer/);
});

test('only reviewed persistence composition edges bypass the target-layer debt inventory', () => {
  const edge = {
    sourceLayer: 'app', targetLayer: 'infrastructure', isInternal: true, isTest: false,
    sourcePath: 'src/app/core/di/profile-repository.token.ts',
    targetPath: 'src/infrastructure/persistence/browser-profile-storage.ts',
  };
  assert.equal(targetDependencyViolation(edge), undefined);
  assert.equal(targetDependencyViolation({
    ...edge, targetPath: 'src/infrastructure/persistence/local-storage-profile.repository.ts',
  }), undefined);
  assert.match(targetDependencyViolation({ ...edge, sourcePath: 'src/app/pages/profile.ts' }), /composition root/);
  assert.match(targetDependencyViolation({
    ...edge, targetPath: 'src/infrastructure/serialization/versioned-profile-codec.ts',
  }), /composition root/);
  assert.match(targetDependencyViolation({ ...edge, targetLayer: 'domain' }), /presentation/);
});

test('other composition factories only wire their own reviewed adapters', () => {
  const edge = {
    sourceLayer: 'app', targetLayer: 'infrastructure', isInternal: true, isTest: false,
    sourcePath: 'src/app/core/di/catalogue-provider.token.ts',
    targetPath: 'src/infrastructure/catalogue/static-catalogue.provider.ts',
  };
  assert.equal(targetDependencyViolation(edge), undefined);
  assert.match(targetDependencyViolation({ ...edge, sourcePath: 'src/app/core/di/profile-codec.token.ts' }), /composition root/);
  assert.equal(targetDependencyViolation({
    ...edge, sourcePath: 'src/app/core/di/profile-service.token.ts',
    targetPath: 'src/infrastructure/time/system-clock.ts',
  }), undefined);
  assert.match(targetDependencyViolation({ ...edge, sourcePath: 'src/app/core/di/unreviewed.token.ts' }), /composition root/);
});
