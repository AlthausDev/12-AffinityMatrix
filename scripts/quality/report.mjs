import ts from 'typescript';
import { readFile } from 'node:fs/promises';
import { resolve, relative, sep } from 'node:path';
import { inspectSource } from './source-metrics.mjs';
import { inspectSecurityCandidates } from './security-candidates.mjs';
import { moduleReferences, cycleGroups } from './dependency-graph.mjs';

const root = process.cwd();
const config = ts.readConfigFile(resolve(root, 'tsconfig.json'), ts.sys.readFile);
if (config.error) throw new Error(ts.flattenDiagnosticMessageText(config.error.messageText, '\n'));
const parsed = ts.parseJsonConfigFileContent(
  { ...config.config, include: ['src/**/*.ts'], exclude: ['src/**/*.spec.ts', 'src/**/*.d.ts'] },
  ts.sys, root,
);
if (parsed.errors.length) {
  throw new Error(parsed.errors.map((error) => ts.flattenDiagnosticMessageText(error.messageText, '\n')).join('\n'));
}
const paths = parsed.fileNames.map((file) => resolve(file)).sort();
const known = new Set(paths);
const graph = new Map();
const incoming = new Map(paths.map((file) => [file, 0]));
const metrics = [];
const unresolved = [];
const securityCandidates = [];
const cache = ts.createModuleResolutionCache(root, (file) => ts.sys.useCaseSensitiveFileNames ? file : file.toLowerCase(), parsed.options);

const display = (file) => relative(root, file).split(sep).join('/');
for (const file of paths) {
  const source = ts.createSourceFile(file, await readFile(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const stats = inspectSource(source);
  securityCandidates.push(...inspectSecurityCandidates(source).map((candidate) => ({ file: display(file), ...candidate })));
  const dependencies = new Set();
  for (const specifier of moduleReferences(source)) {
    const result = ts.resolveModuleName(specifier, file, parsed.options, ts.sys, cache).resolvedModule;
    if (!result) {
      unresolved.push({ file: display(file), specifier });
      continue;
    }
    const target = resolve(result.resolvedFileName);
    if (known.has(target)) dependencies.add(target);
  }
  graph.set(file, dependencies);
  for (const target of dependencies) incoming.set(target, incoming.get(target) + 1);
  metrics.push({ file, ...stats, outgoing: dependencies.size });
}

const sum = (key) => metrics.reduce((total, entry) => total + entry[key], 0);
const functions = metrics.flatMap((entry) => entry.functions.map((fn) => ({ file: display(entry.file), ...fn })));
const groups = cycleGroups(graph).map((group) => group.map(display));
const largest = [...metrics].sort((a, b) => b.lines - a.lines).slice(0, 10)
  .map(({ file, lines }) => ({ file: display(file), lines }));
const decisionHotspots = [...functions].sort((a, b) => b.decisions - a.decisions || b.lines - a.lines).slice(0, 10);
const couplingHotspots = metrics.map(({ file, outgoing }) => ({
  file: display(file), incoming: incoming.get(file), outgoing,
})).sort((a, b) => b.incoming + b.outgoing - a.incoming - a.outgoing).slice(0, 10);

const report = {
  typescript: ts.version,
  scope: 'src/**/*.ts excluding specs and declaration files; includes catalogue data and inline templates',
  files: paths.length,
  physicalLines: sum('lines'),
  functions: functions.length,
  explicitAny: sum('explicitAny'),
  nonNullAssertions: sum('nonNullAssertions'),
  typeAssertionsExcludingConst: sum('typeAssertions'),
  internalModuleEdges: sum('outgoing'),
  cycleGroups: groups,
  unresolvedModuleReferences: unresolved,
  securityCandidates,
  largestFiles: largest,
  decisionHotspots,
  couplingHotspots,
};
console.log(JSON.stringify(report, null, 2));
