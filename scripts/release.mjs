import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
const file = 'packages/config/releases.json';
const read = (p) => readFileSync(p, 'utf8');
const json = (x) => JSON.stringify(x, null, 2) + '\n';
const valid = (v) =>
  typeof v === 'string' && /^(0|[1-9]\d{0,7})(\.(0|[1-9]\d{0,7})){2}$/.test(v);
export function next(v, kind) {
  const index = ['major', 'minor', 'patch'].indexOf(kind);
  if (!valid(v) || index < 0) throw Error('Invalid stable version or bump');
  const result = v
    .split('.')
    .map((s, i) => (i < index ? s : i === index ? Number(s) + 1 : 0))
    .join('.');
  if (!valid(result)) throw Error('Version overflow');
  return result;
}
export function infer(text) {
  return /BREAKING CHANGE:|\b\w+(\([^)]*\))?!:/.test(text)
    ? 'major'
    : /\bfeat(\([^)]*\))?:/.test(text)
      ? 'minor'
      : 'patch';
}
export function notes(row) {
  const jira = 'https://ngductai.atlassian.net';
  return [
    row.title,
    row.jira
      ? '[Jira Release](' +
        jira +
        '/projects/LINGO/versions/' +
        row.jira +
        '/tab/release-report-all-issues)'
      : '',
    ...(row.issues || []).map((key) => '[' + key + '](' + jira + '/browse/' + key + ')'),
  ]
    .filter(Boolean)
    .join(' · ');
}
export function render(rows) {
  const { version } = rows[0];
  for (const [i, row] of rows.entries()) {
    if (
      !valid(row.version) ||
      !row.title ||
      /[\r\n<>]/.test(row.title) ||
      row.issues?.some((k) => !/^LINGO-\d+$/.test(k)) ||
      (row.jira !== undefined && (!Number.isSafeInteger(row.jira) || row.jira <= 0))
    )
      throw Error('Invalid release entry');
    if (i && row.version.localeCompare(rows[i - 1].version, 'en', { numeric: true }) >= 0)
      throw Error('Versions must descend');
  }
  const result = new Map([[file, json(rows)]]);
  result.set(
    'CHANGELOG.md',
    '# Zinlingo\n\n' +
      rows
        .map(
          (row) =>
            '## [v' +
            row.version +
            '](https://github.com/ng-ductai/zinlingo/releases/tag/v' +
            row.version +
            ')\n\n' +
            notes(row)
        )
        .join('\n\n') +
      '\n'
  );
  for (const app of ['web', 'admin'])
    result.set('apps/' + app + '/public/version.json', json({ version }));
  for (const base of ['', 'apps/web/', 'apps/admin/', 'apps/api/', 'apps/worker/']) {
    const path = base + 'package.json';
    const pkg = JSON.parse(read(path));
    pkg.version = version;
    result.set(path, json(pkg));
  }
  const chart = 'infrastructure/helm/lingo/';
  for (const [name, keys] of [
    ['Chart.yaml', ['version', 'appVersion']],
    ['values.yaml', ['tag']],
  ]) {
    const path = chart + name;
    let content = read(path);
    for (const key of keys) {
      const re = new RegExp('^' + key + ': .*$', 'gm');
      if (content.match(re)?.length !== 1) throw Error('Missing or duplicate ' + key);
      content = content.replace(re, key + ': ' + JSON.stringify(version));
    }
    result.set(path, content);
  }
  return result;
}
export function run([op, kind, title, jira, ...issues]) {
  const rows = JSON.parse(read(file));
  if (op === 'prepare') {
    if (!title || !jira || !issues.length)
      throw Error('prepare auto|major|minor|patch title jiraVersionId LINGO-123 ...');
    const base = rows[0].version;
    if (kind === 'auto') {
      const log = execFileSync(
        'git',
        ['log', '--no-merges', '--format=%s%n%b', 'v' + base + '..HEAD'],
        { encoding: 'utf8' }
      );
      if (!log.trim()) throw Error('No changes since last tag');
      kind = infer(log);
      issues = [...new Set([...issues, ...(log.match(/LINGO-\d+/g) || [])])];
    }
    rows.unshift({ version: next(base, kind), title, jira: Number(jira), issues });
  } else if (op === 'notes') return console.log(notes(rows[0]));
  else if (op !== 'check') throw Error('Use prepare, notes or check');
  const outputs = render(rows);
  for (const [path, content] of outputs) {
    if (op === 'check') {
      if (read(path) !== content) throw Error('Version drift: ' + path);
    } else writeFileSync(path, content);
  }
  console.log('Zinlingo v' + rows[0].version);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  run(process.argv.slice(2));
