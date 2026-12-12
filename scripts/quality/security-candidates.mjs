import ts from 'typescript';

const domNames = new Set(['innerHTML', 'outerHTML', 'insertAdjacentHTML', 'srcdoc', 'parseFromString', 'createContextualFragment']);
const executionNames = new Set(['eval', 'Function', 'setHTMLUnsafe']);
const templatePattern = /\[(?:attr\.)?(?:innerHTML|outerHTML|srcdoc)\]|\b(?:srcdoc)\s*=/giu;

/** Candidate inventory only: no taint analysis, reachability or vulnerability verdict. */
export function inspectSecurityCandidates(source) {
  const candidates = [];
  function record(node, kind, name) {
    const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
    candidates.push({ line, kind, name });
  }
  function inspectName(node, name) {
    if (domNames.has(name)) record(node, 'html-sink', name);
    if (name.startsWith('bypassSecurityTrust')) record(node, 'sanitizer-bypass', name);
    if (executionNames.has(name)) record(node, 'dynamic-code', name);
  }
  function visit(node) {
    if (ts.isPropertyAccessExpression(node)) inspectName(node, node.name.text);
    if (ts.isElementAccessExpression(node) && ts.isStringLiteralLike(node.argumentExpression)) {
      inspectName(node, node.argumentExpression.text);
    }
    if ((ts.isCallExpression(node) || ts.isNewExpression(node)) && ts.isIdentifier(node.expression)) {
      if (executionNames.has(node.expression.text)) record(node, 'dynamic-code', node.expression.text);
    }
    if (ts.isPropertyAssignment(node) && node.name.getText(source).replace(/['"]/gu, '') === 'template'
      && ts.isStringLiteralLike(node.initializer)) {
      for (const match of node.initializer.text.matchAll(templatePattern)) record(node.initializer, 'template-html', match[0]);
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  return candidates;
}
