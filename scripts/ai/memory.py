"""Small, reproducible checkout state. Do not persist prompts or source."""
import json
import subprocess
from pathlib import Path

LIMIT = 6000


def state():
    release = json.loads(Path('packages/config/releases.json').read_text(encoding='utf8'))[0]
    title = '# Zinlingo v' + release['version']
    if Path('docs/project/status.md').read_text(encoding='utf8').splitlines()[0] != title:
        raise ValueError('Update docs/project/status.md for this version')
    return dict(version=release['version'], issues=release.get('issues', []))


def handoff(base=None):
    def git(*args):
        return subprocess.check_output(['git', *args], text=True, encoding='utf8').strip()

    head = git('rev-parse', 'HEAD')
    parent = git('rev-parse', '--verify', '--end-of-options', (base or 'HEAD^') + '^{commit}')
    paths = git('diff', '--name-only', parent, head, '--').splitlines()
    return dict(**state(), head=head, base=parent, committed_paths=paths,
                dirty=bool(git('status', '--porcelain')),
                tests='Check CI at head SHA', next_step='Verify Jira scope and outstanding risks')


def select(files, encode, budget=LIMIT):
    if not 0 < budget <= LIMIT:
        raise ValueError('Budget must be between 1 and 6000')
    tokens, skipped = [], []
    for path in dict.fromkeys(files):
        part = encode(path)
        if len(tokens) + len(part) <= budget:
            tokens.extend(part)
        else:
            skipped.append(str(path))
    return tokens, skipped
