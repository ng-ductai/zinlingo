import json, tomllib
from pathlib import Path
from agent import roles, key, local, mcp
for role,path in roles.items():
    assert Path(path).is_dir() and Path('.agents/roles',role+'.md').is_file()
for skill in Path('.agents/skills').glob('*'):
    assert 'name: '+skill.name in (skill/'SKILL.md').read_text()
for client in ('codex','cursor','vscode','claude'):
    mcp(client)
    if client=='codex':
        servers=tomllib.loads((local/'codex.toml').read_text())['mcp_servers']
        assert 'getJiraIssue' in servers['atlassian']['enabled_tools']
    else:
        servers=next(iter(json.loads((local/(client+'.json')).read_text()).values()))
    assert set(servers)=={'lingo','atlassian','serena','context7','thinking','playwright'}
assert key('LNG-1')=='LNG-1'
try:
    key('../LNG-1')
    raise AssertionError()
except ValueError:
    pass
print('Agent configuration OK')
