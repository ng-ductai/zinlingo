import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { run, notes } from './release.mjs';
const command = (cmd, ...args) => execFileSync(cmd, args, { encoding: 'utf8' }).trim();
const repo = 'ng-ductai/zinlingo';
const gh = (...args) => command('gh', ...args, '--repo', repo);
run(['check']);
const [row] = JSON.parse(readFileSync('packages/config/releases.json', 'utf8'));
const tag = 'v' + row.version;
const sha = command('git', 'rev-parse', 'HEAD');
if (
  command('git', 'status', '--porcelain') ||
  sha !== command('gh', 'api', 'repos/' + repo + '/commits/main', '--jq', '.sha')
)
  throw Error('Expected clean current main');
const checks = JSON.parse(
  gh(
    'run',
    'list',
    '--commit',
    sha,
    '--branch',
    'main',
    '--event',
    'push',
    '--json',
    'name,conclusion'
  )
);
for (const name of ['Agent checks', 'Zinlingo CI']) {
  if (checks.find((c) => c.name === name)?.conclusion !== 'success')
    throw Error('Missing green workflow: ' + name);
}
if (
  command(
    'git',
    'ls-remote',
    '--tags',
    'https://github.com/' + repo + '.git',
    'refs/tags/' + tag
  )
)
  throw Error('Tag exists');
console.log(tag, sha, notes(row));
if (process.argv[2] === '--publish') {
  console.log(
    gh(
      'release',
      'create',
      tag,
      '--target',
      sha,
      '--title',
      'Zinlingo ' + tag + ' · ' + row.title,
      '--notes',
      notes(row),
      '--generate-notes'
    )
  );
}
