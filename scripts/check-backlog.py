import csv
from pathlib import Path
from collections import Counter

root=Path('docs/jira')
def read(p):
    with p.open(encoding='utf-8-sig',newline='') as f:
        return list(csv.DictReader(f))
def verify(rows):
    parents={'Epic':{None},'Story':{'Epic'},'Task':{'Epic'},'Subtask':{'Story','Task'}}
    seen={'':None}
    for r in rows:
        i,k=r['Work item ID'],r['Work type']
        assert i.isdigit() and i not in seen and seen[r['Parent']] in parents[k], i
        assert all(r[n].strip() for n in ['Summary','Description','Labels','Priority'])
        assert len(r['Summary'])<=255 and len(r['Description'])<=32000
        assert r['Story point estimate'] in (['2','3','5','8'] if k in ['Task','Story'] else [''])
        seen[i]=k
rows=read(root/'backlog.csv')
verify(rows)
parts=[]
for file in sorted((root/'import').glob('*.csv')):
    batch=read(file)
    verify(batch)
    parts.extend(batch)
assert parts==rows and len(rows)==360
refs=set()
for item,row in zip(read(root/'planning.csv'),rows,strict=True):
    assert item['Reference']=='B'+row['Work item ID']
    assert all(d in refs for d in item['Depends on'].split(', ') if d)
    refs.add(item['Reference'])
assert len(read(root/'legacy/crosswalk.csv'))==79
print(Counter(r['Work type'] for r in rows))
