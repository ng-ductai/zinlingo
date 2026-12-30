// Run with the workspace TypeScript compiler or the isolated CI compiler.
const ts = require('typescript');
const { execFileSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
const base = git('rev-parse', '--verify', '--end-of-options', process.argv[2] + '^{commit}').trim();
const paths = git('diff', '--no-renames', '--diff-filter=AM', '--name-only', '-z', base, 'HEAD', '--', 'apps', 'packages')
  .split('\0').filter(p => /\.tsx?$/.test(p));
const branches = new Set(['IfStatement', 'ConditionalExpression', 'ForStatement', 'ForOfStatement',
  'ForInStatement', 'WhileStatement', 'DoStatement', 'CaseClause', 'CatchClause'].map(k => ts.SyntaxKind[k]));

function scores(file, source) {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
  const result = new Map();
  function visit(node, scope, current) {
    if (ts.isClassDeclaration(node)) scope += '/' + node.name?.text;
    if (ts.isFunctionLike(node) && node.body) {
      scope += '/' + (node.name?.getText() || node.parent.name?.getText() || 'callback');
      current = { value: 1 };
    }
    if (current && branches.has(node.kind)) current.value++;
    ts.forEachChild(node, child => visit(child, scope, current));
    if (current) result.set(scope, Math.max(result.get(scope) || 0, current.value));
  }
  visit(tree, '', null);
  return result;
}

for (const file of paths) {
  const prior = git('ls-tree', base, '--', file) ? git('show', base + ':' + file) : '';
  const before = scores(file, prior);
  const source = readFileSync(file, 'utf8');
  for (const [name, score] of scores(file, source)) {
    if (score > Math.max(15, before.get(name) || 0)) {
      console.error(file, name, 'branch score', score);
      process.exitCode = 1;
    }
  }
}
