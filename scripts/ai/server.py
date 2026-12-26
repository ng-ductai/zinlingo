"""Local read-only MCP tools for one Zinlingo checkout."""
from pathlib import Path
import re, subprocess, sys
from mcp.server.fastmcp import FastMCP
from agent import roles

root = Path(__file__).resolve().parents[2]
server = FastMCP('lingo')

@server.tool()
def symbol_graph(symbol: str) -> str:
    """Find callers and related symbols in the last local Graphify snapshot."""
    if not re.fullmatch(r'[A-Za-z_][A-Za-z0-9_.]{0,95}',symbol):
        raise ValueError('Expected a symbol name')
    return subprocess.check_output([str(Path(sys.executable).with_name('graphify')),
        'query',symbol,'--graph','.ai-local/index/graphify-out/graph.json',
        '--budget','900'],cwd=root,text=True,timeout=30)[:6000]

@server.tool()
def role_packet(role: str) -> str:
    """Return source and instructions within a 6000-token input budget."""
    if role not in roles:
        raise ValueError('Unknown role')
    return subprocess.check_output([sys.executable,'scripts/ai/agent.py','context',role],
        cwd=root,text=True,timeout=60)

if __name__=='__main__':
    server.run(transport='stdio')
