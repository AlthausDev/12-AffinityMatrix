import ts from 'typescript';

/** Diagnostic decision count, not Sonar cognitive complexity or a quality gate. */
export function inspectSource(source) {
  const functions = [];
  let explicitAny = 0;
  let nonNullAssertions = 0;
  let typeAssertions = 0;

  function visit(node, current) {
    if (node.kind === ts.SyntaxKind.AnyKeyword) explicitAny++;
    if (ts.isNonNullExpression(node)) nonNullAssertions++;
    if (ts.isAsExpression(node) || ts.isTypeAssertionExpression(node)) {
      if (node.type.getText(source) !== 'const') typeAssertions++;
    }

    let scope = current;
    if (ts.isFunctionLike(node) && node.body) {
      const parent = node.parent;
      const name = node.name?.getText(source)
        ?? (ts.isVariableDeclaration(parent) || ts.isPropertyDeclaration(parent) || ts.isPropertyAssignment(parent)
          ? parent.name.getText(source) : '<anonymous>');
      const start = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
      const end = source.getLineAndCharacterOfPosition(node.getEnd()).line + 1;
      scope = { name, line: start, lines: end - start + 1, decisions: 0 };
      functions.push(scope);
    }
    if (scope && isDecision(node)) scope.decisions++;
    ts.forEachChild(node, (child) => visit(child, scope));
  }

  visit(source, undefined);
  const text = source.getFullText();
  return {
    lines: text.split(/\r?\n/u).length - Number(text.endsWith('\n')),
    explicitAny,
    nonNullAssertions,
    typeAssertions,
    functions,
  };
}

function isDecision(node) {
  if (ts.isIfStatement(node) || ts.isConditionalExpression(node)
    || ts.isForStatement(node) || ts.isForInStatement(node) || ts.isForOfStatement(node)
    || ts.isWhileStatement(node) || ts.isDoStatement(node)
    || ts.isCatchClause(node) || ts.isCaseClause(node)) return true;

  return ts.isBinaryExpression(node) && [
    ts.SyntaxKind.AmpersandAmpersandToken,
    ts.SyntaxKind.BarBarToken,
    ts.SyntaxKind.QuestionQuestionToken,
  ].includes(node.operatorToken.kind);
}
