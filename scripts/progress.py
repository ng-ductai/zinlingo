"""Convert a local Jira export into anonymous module counts (stdout)."""
import csv
import json
import re
import sys
from collections import defaultdict
from datetime import date

groups = defaultdict(lambda: dict(total=0, done=0, blocked=0))
seen = set()
with open(sys.argv[1], encoding='utf-8-sig', newline='') as source:
    for row in csv.DictReader(source):
        if row['Loại'] not in ('Story', 'Task') or row['Phạm vi'] == 'Mẫu':
            continue
        scope, module = row['Phạm vi'], row['Nhãn module']
        if scope not in ('Production', 'MVP', 'Future') or not re.fullmatch('[a-z0-9-]{1,60}', module):
            raise ValueError('Invalid classification')
        if not row['Jira'] or row['Jira'] in seen:
            raise ValueError('Missing or duplicate issue key')
        seen.add(row['Jira'])
        group = groups[scope, module]
        group['total'] += 1
        group['done'] += row['Trạng thái'] == 'Done'
        group['blocked'] += row['Trạng thái'] == 'Blocked'
if not groups:
    raise ValueError('No work items')
print(json.dumps(dict(date=date.fromisoformat(sys.argv[2]).isoformat(), groups=[
    dict(scope=s, module=m, **counts) for (s, m), counts in sorted(groups.items())
]), indent=2))
