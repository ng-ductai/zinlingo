import csv
from collections import Counter
parents={'Epic':{None},'Story':{'Epic'},'Task':{'Epic'},'Sub-task':{'Story','Task'}}
seen={'':None}
with open('docs/jira/backlog.csv',encoding='utf-8-sig',newline='') as f:
 for r in csv.DictReader(f):
    i,k=r['Work item ID'],r['Work type']
    assert i.isdigit() and i not in seen and seen[r['Parent']] in parents[k], i
    assert all(r[n].strip() for n in ['Summary','Description','Labels','Priority'])
    seen[i]=k
del seen['']
assert set(seen.values())==set(parents)
print(Counter(seen.values()))
