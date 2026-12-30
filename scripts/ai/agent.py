"""Run from repository root. No model call or remote issue write."""
import json, os, re, subprocess as sp, sys, shutil
from pathlib import Path
from memory import handoff, select, LIMIT
import hashlib

def git(*args):
    return sp.check_output(['git',*args],text=True).strip()

roles = {
 'orchestrator':'docs/project', 'architect':'docs/adr', 'frontend':'apps/web',
 'admin':'apps/admin','backend':'apps/api','database':'packages/database',
 'billing':'apps/api/src/modules/billing','devops':'infrastructure',
 'qa':'tests','reviewer':'.github','worker':'apps/worker'}
local=Path('.ai-local')
os.environ.setdefault('TIKTOKEN_CACHE_DIR',str(local.absolute()/'tokenizer'))
def key(value):
    if not re.fullmatch('[A-Z][A-Z0-9_]*-[1-9][0-9]*',value):
        raise ValueError('Expected Jira key like ENG-42')
    return value

def prepare(issue,role):
    name=key(issue)+'-'+role
    branch='task/'+name
    dest=Path.cwd().parent/(Path.cwd().name+'-'+name)
    sp.run(['git','worktree','add','-b',branch,str(dest),'HEAD'],check=True)
    dst=dest/local
    dst.mkdir(exist_ok=True)
    (dst/'task.md').write_text(f'# {issue} / {role}\nScope: {roles[role]}\nBase: {git("rev-parse","HEAD")}\n'+Path('.agents/templates/task.md').read_text())
    print(dest)

def sources():
    return [Path(p) for p in git('ls-files','--','apps','packages').splitlines()
            if p.endswith(('.ts','.tsx','.mjs','.cjs')) and Path(p).is_file() and not Path(p).is_symlink()]

def graph():
    root=local/'index'
    root.mkdir(parents=True,exist_ok=True)
    paths=set(sources())
    stamp=local/'graph.sha256'
    digest=hashlib.sha256()
    for path in sorted(paths):
        digest.update(path.as_posix().encode()+b'\0'+hashlib.sha256(path.read_bytes()).digest())
    if (root/'graphify-out/graph.json').is_file() and stamp.exists() and stamp.read_text()==digest.hexdigest():
        return
    stamp.unlink(missing_ok=True)
    for folder in ['apps','packages']:
        for p in (root/folder).rglob('*'):
            if p.is_file() and p.relative_to(root) not in paths:
                p.unlink()
    for p in paths:
        out=root/p
        out.parent.mkdir(parents=True,exist_ok=True)
        if not out.exists() or out.read_bytes()!=p.read_bytes():
            shutil.copyfile(p,out)
    sp.run(['graphify','update','.','--force'],cwd=root,check=True)
    stamp.write_text(digest.hexdigest())

def context(role,bench):
    import tiktoken
    enc=tiktoken.get_encoding('o200k_base')
    paths=sources()
    base=Path(roles[role])
    files=[Path('AGENTS.md'),Path('.agents/roles/'+role+'.md'),Path('docs/project/status.md')]
    files+=[d/'AGENTS.md' for d in [*reversed(base.parents),base] if d!=Path('.') and (d/'AGENTS.md').exists()]
    selected=[p for p in paths if base in p.parents]
    if not selected:
        selected=[Path(p) for p in git('ls-files','--',str(base)).splitlines() if p.endswith(('.md','.yml','.yaml','.mjs'))]
    def encode(p):
        return enc.encode_ordinary(f'\n--- {p} ---\n'+p.read_text(encoding="utf8"))
    budget=int(os.getenv('ZIN_CONTEXT_TOKENS', LIMIT))
    tokens, skipped=select(files+selected, encode, budget)
    for path in skipped:
        print('Skipped',path,file=sys.stderr)
    if bench:
        print(json.dumps(dict(role=role,encoding='o200k_base',source_only=sum(len(encode(p)) for p in paths),packet=len(tokens),budget=budget,skipped=len(skipped))))
    else:
        print(enc.decode(tokens),end='')

def mcp(client, profile="full"):
    servers={'lingo':{'command':sys.executable,'args':[str(Path.cwd()/'scripts/ai/server.py')]},
             'atlassian':{'type':'http','url':'https://mcp.atlassian.com/v2/mcp'},
             'context7':{'type':'http','url':'https://mcp.context7.com/mcp'},
             'serena':{'command':'uvx','args':['--from','git+https://github.com/oraios/serena','serena','start-mcp-server','--project',str(Path.cwd())]},
             'playwright':{'command':'npx','args':['-y','@playwright/mcp','--isolated']},
             'thinking':{'command':'npx','args':['-y','@modelcontextprotocol/server-sequential-thinking']}}
    profiles={'local':['lingo'], 'jira':['lingo','atlassian'], 'full':list(servers)}
    if profile not in profiles:
        raise ValueError('Choose local, jira or full')
    servers={name:servers[name] for name in profiles[profile]}
    local.mkdir(exist_ok=True)
    if client=='codex':
        text=''
        for name,config in servers.items():
            text+=f'[mcp_servers.{name}]\n'
            for k,v in config.items():
                if k!='type':
                    text+=k+' = '+json.dumps(v)+'\n'
            if name=='atlassian':
                text+='enabled_tools = ["getAccessibleAtlassianResources","getJiraIssue","searchJiraIssuesUsingJql"]\n'
            text+='\n'
        (local/'codex.toml').write_text(text)
    elif client in ('cursor','claude','vscode'):
        if client=='cursor':
            for config in servers.values():
                config.pop('type',None)
        (local/(client+'.json')).write_text(json.dumps({'servers' if client=='vscode' else 'mcpServers':servers},indent=2))
    else:
        raise ValueError(client)

if __name__=='__main__':
    cmd,*args=sys.argv[1:]
    if cmd in ('plan','context','bench'):
        if not args or any(r not in roles for r in args) or len(set(args))!=len(args):
            sys.exit('Choose unique roles: '+', '.join(roles))
        if cmd=='plan':
            for a in args:
                for b in args:
                    if Path(roles[a]) in Path(roles[b]).parents:
                        sys.exit('Overlapping scopes: '+a+' and '+b)
            for role in args:
                prepare(os.environ['ISSUE'],role)
        else:
            for role in args:
                context(role,cmd=='bench')
    elif cmd=='handoff':
        report=json.dumps(handoff(*args),indent=2)
        local.mkdir(exist_ok=True)
        (local/'handoff.json').write_text(report,encoding='utf8')
        print(report)
    elif cmd=='graph': graph()
    elif cmd=='mcp': mcp(*args)
    elif cmd=='review':
        base=git('rev-parse','--verify','--end-of-options',args[0]+'^{commit}')
        for options in (['--check'],['--stat']):
            sp.run(['git','diff',*options,base,'--'],check=True)
        for command in [['node','scripts/boundaries.mjs'],['node','--test',*map(str,Path('tests/unit').glob('*.test.mjs'))]]:
            sp.run(command,check=True)
    else: sys.exit('plan | context | bench | handoff | graph | mcp | review')
