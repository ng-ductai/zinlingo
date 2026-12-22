"""Record numeric usage from an actual model response, never prompt contents."""
import argparse, json, os, re
from agent import local, roles
parser=argparse.ArgumentParser()
parser.add_argument('role',choices=roles)
parser.add_argument('model')
parser.add_argument('input',type=int)
parser.add_argument('output',type=int)
parser.add_argument('--langfuse',action='store_true')
args=parser.parse_args()
if min(args.input,args.output)<0 or not re.fullmatch(r'[\w./:-]{1,100}',args.model):
    parser.error('Invalid counts or model identifier')
local.mkdir(exist_ok=True)
with (local/'usage.jsonl').open('a') as log:
    print(json.dumps(vars(args)),file=log)
if args.langfuse:
    for var in ['LANGFUSE_PUBLIC_KEY','LANGFUSE_SECRET_KEY','LANGFUSE_BASE_URL']:
        if not os.getenv(var):
            parser.error('Missing '+var)
    from langfuse import get_client
    client=get_client()
    with client.start_as_current_observation(as_type='generation',name=args.role,model=args.model) as obs:
        obs.update(usage_details={'input':args.input,'output':args.output})
    client.flush()
