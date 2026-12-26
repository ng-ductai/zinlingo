import asyncio,sys
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

async def check():
    params=StdioServerParameters(command=sys.executable,args=['scripts/ai/server.py'])
    async with stdio_client(params) as (reader,writer):
        async with ClientSession(reader,writer) as client:
            await client.initialize()
            for tool,args,expected in [('symbol_graph',{'symbol':'BillingService'},'BillingService'),('role_packet',{'role':'billing'},'Zinlingo engineering guide')]:
                result=await client.call_tool(tool,args)
                assert not result.isError and expected in result.content[0].text, str(result.content[0])[:160]
                print(tool,'OK')
asyncio.run(check())
