import ts from 'typescript';
import { readFile } from 'node:fs/promises';
import { resolve, relative, sep, isAbsolute } from 'node:path';
import process from 'node:process';
import { moduleReferences } from './quality/dependency-graph.mjs';
import { layerOf, dependencyViolation, targetDependencyViolation, compareTargetDebt } from './quality/architecture-rules.mjs';

const root = process.cwd();
const srcRoot = resolve(root, 'src');
const config = ts.readConfigFile(resolve(root, 'tsconfig.json'), ts.sys.readFile);
if (config.error) throw new Error(ts.flattenDiagnosticMessageText(config.error.messageText, '\n'));
const parsed = ts.parseJsonConfigFileContent(
  { ...config.config, include: ['src/**/*.ts'], exclude: [] }, ts.sys, root,
);
if (parsed.errors.length) throw new Error(parsed.errors.map((error) =>
  ts.flattenDiagnosticMessageText(error.messageText, '\n')).join('\n'));

const files = parsed.fileNames.map((file) => resolve(file)).sort();
const known = new Set(files);
const cache = ts.createModuleResolutionCache(root,
  (file) => ts.sys.useCaseSensitiveFileNames ? file : file.toLowerCase(), parsed.options);
const browserGlobalPattern = /\b(?:window|document|navigator|localStorage|sessionStorage|indexedDB)\b|\bcrypto\s*\./u;
const display = (file) => relative(root, file).split(sep).join('/');
const violations = [];
const targetViolations = [];
const targetEdges = new Set();

for (const file of files) {
  const sourceLayer = layerOf(srcRoot, file);
  if (!sourceLayer) continue;
  const content = await readFile(file, 'utf8');
  // Preserve the previous conservative browser-global check until a symbol-aware replacement is tested.
  if ((sourceLayer === 'domain' || sourceLayer === 'application') && browserGlobalPattern.test(content)) {
    violations.push(`${display(file)}: ${sourceLayer} must not access browser globals directly.`);
  }
  const source = ts.createSourceFile(file, content, ts.ScriptTarget.Latest, true);
  for (const specifier of moduleReferences(source)) {
    const result = ts.resolveModuleName(specifier, file, parsed.options, ts.sys, cache).resolvedModule;
    if (!result) {
      violations.push(`${display(file)}: unresolved module ${specifier}`);
      continue;
    }
    const target = resolve(result.resolvedFileName);
    const rel = relative(srcRoot, target);
    const isInternal = known.has(target) || (rel !== '..' && !rel.startsWith('..' + sep) && !isAbsolute(rel));
    const violation = dependencyViolation({
      sourceLayer, targetLayer: layerOf(srcRoot, target), specifier, isInternal,
      isTest: file.endsWith('.spec.ts'),
    });
    const targetViolation = targetDependencyViolation({
      sourceLayer, targetLayer: layerOf(srcRoot, target), isInternal,
      sourcePath: display(file), isTest: file.endsWith('.spec.ts'),
    });
    if (targetViolation) {
      const edge = `${display(file)} -> ${display(target)}`;
      targetEdges.add(edge);
      targetViolations.push(`${edge}: ${targetViolation}`);
    }
    if (violation) violations.push(`${display(file)} imports ${specifier}: ${violation}.`);
  }
}

console.log(`Target architecture migration inventory: ${targetViolations.length} resolved imports.`);
for (const edge of targetViolations.sort()) console.log(`TARGET-DEBT ${edge}`);

const baseline = JSON.parse(await readFile(resolve(root, 'scripts/quality/architecture-debt.json'), 'utf8'));
const debt = compareTargetDebt([...targetEdges], baseline);
for (const edge of debt.added) violations.push(`New forbidden target dependency: ${edge}`);
for (const edge of debt.removed) violations.push(`Remove resolved dependency from architecture-debt.json: ${edge}`);

if (violations.length) {
  console.error('Architecture boundary violations detected:\n' + violations.map((v) => '- ' + v).join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Architecture boundaries verified across ${files.length} TypeScript files (resolved AST imports).`);
}
