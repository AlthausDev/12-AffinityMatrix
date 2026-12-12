import ts from 'typescript';

/** Literal module references from syntax; includes type-only imports and lazy routes. */
export function inspectModuleReferences(source) {
  const references = new Set();
  const computedImports = [];
  function add(node) {
    if (node && ts.isStringLiteralLike(node)) references.add(node.text);
  }
  function visit(node) {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) add(node.moduleSpecifier);
    if (ts.isImportEqualsDeclaration(node) && ts.isExternalModuleReference(node.moduleReference)) {
      add(node.moduleReference.expression);
    }
    if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) add(node.argument.literal);
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      const specifier = node.arguments[0];
      if (specifier && ts.isStringLiteralLike(specifier)) add(specifier);
      else computedImports.push(source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1);
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  return { specifiers: [...references].sort(), computedImports };
}

export function moduleReferences(source) {
  return inspectModuleReferences(source).specifiers;
}

/** Tarjan strongly connected components; returns cycle groups, not individual cycle paths. */
export function cycleGroups(graph) {
  let index = 0;
  const indices = new Map();
  const low = new Map();
  const stack = [];
  const active = new Set();
  const groups = [];

  function connect(node) {
    indices.set(node, index);
    low.set(node, index++);
    stack.push(node);
    active.add(node);

    for (const target of graph.get(node) ?? []) {
      if (!graph.has(target)) continue;
      if (!indices.has(target)) {
        connect(target);
        low.set(node, Math.min(low.get(node), low.get(target)));
      } else if (active.has(target)) {
        low.set(node, Math.min(low.get(node), indices.get(target)));
      }
    }

    if (low.get(node) !== indices.get(node)) return;
    const group = [];
    let member;
    do {
      member = stack.pop();
      active.delete(member);
      group.push(member);
    } while (member !== node);

    if (group.length > 1 || graph.get(node)?.has(node)) groups.push(group.sort());
  }

  for (const node of graph.keys()) if (!indices.has(node)) connect(node);
  return groups.sort((a, b) => a[0].localeCompare(b[0]));
}
