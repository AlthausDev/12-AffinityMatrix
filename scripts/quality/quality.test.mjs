import assert from 'node:assert/strict';
import { test } from 'node:test';
import ts from 'typescript';
import { inspectSource } from './source-metrics.mjs';
import { moduleReferences, cycleGroups } from './dependency-graph.mjs';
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
