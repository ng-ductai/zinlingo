"""Generate deterministic import data and scope notes. Run from repository root."""
import csv, io, sys
from pathlib import Path
root=Path('docs/jira')
def write(file,text):
 path=Path(file)
 if '--check' in sys.argv:
  assert path.read_bytes()==text.encode(),str(path)
 else:
  path.parent.mkdir(exist_ok=True,parents=True)
  path.write_text(text)
def export(file,cols,records):
 stream=io.StringIO(newline='')
 writer=csv.writer(stream,lineterminator='\n')
 writer.writerow(cols)
 writer.writerows(records)
 write(root/file,'\ufeff'+stream.getvalue())
rows=[];details=[];index={};batches={};epics=[];sprints=[];stories=[];modules=[];matrix=[]
paths=dict(architect='docs/adr',qa='tests/integration',database='packages/database/prisma',admin='apps/admin/src/features',frontend='apps/web/src/features',worker='apps/worker',devops='infrastructure',backend='apps/api/src/modules',billing='apps/api/src/modules/billing')
def add(kind,parent,title,body,owner,points,deps):
 i=61000+len(rows)+1
 ref='B'+str(i)
 label='lingo-v'+v.replace('.','-')
 code='feature/issue-'+str(i)+'-'+module
 meta=f'''Tham chiếu {ref} · Zinlingo V{v} · {sprint} · {owner}
Phụ thuộc nghiệp vụ {deps or 'Không có'}
Vùng mã {paths[owner]}
Giao diện liên quan {api}
Dữ liệu {db}
Nhánh dự kiến {code}
Điểm ước tính {points or 'tính ở cấp Story hoặc Task'}'''
 desc=body+'\n\n'+meta+'\n\nHoàn tất khi có bằng chứng kiểm thử gắn với revision, đã rà soát quyền và cập nhật tài liệu ảnh hưởng.'
 row=[i,parent,kind,title,desc,priority,label,points]
 rows.append(row);batches.setdefault(batch,[]).append(row)
 details.append([ref,module,v,sprint,owner,points,priority,deps,code,api,db,title])
 return i
lines=(root/'plan.txt').read_text().splitlines()[1:]
for n in range(0,len(lines),5):
 v,module,title,persona,agent,api,db,before,priority=lines[n].split('|')
 assert module not in index
 deps=', '.join('B'+str(index[m]) for m in before.split(',') if m!='-')
 sprint='S%02d'%(1+n//5)
 batch='06-ui-v62' if v=='6.2' else '01-pilot' if n==0 else '02-core' if v=='6.1' else '03-learning' if v.startswith(('7.0','7.1','7.2','7.3','7.4')) else '04-media' if v.startswith('7.') else '05-expansion'
 scenarios=[s.split('|') for s in lines[n+1:n+5]]
 epic=add('Epic','',title,'Mục tiêu cho '+persona.lower()+'\n'+'\n'.join('- '+s[2] for s in scenarios),'architect','',deps)
 index[module]=epic
 epics.append(f'| B{epic} | {title} | V{v} | {deps or "—"} |')
 matrix.append(f'| {title} | V{v} | '+', '.join(x[0] for x in scenarios)+' |')
 notes=[f'# {title} · B{epic}',f'V{v} · {agent} · {paths[agent]} · {api} · {db}',f'Phụ thuộc {deps or "—"}']
 total=0
 for j,(name,tech,ac,edge) in enumerate(scenarios):
  pts=([3,5,3,5] if agent in ('frontend','admin') else [5,5,8,3] if agent in ('worker','backend','billing','database') else [3,3,5,2])[j]
  total+=pts
  story=f'Với vai trò {persona.lower()}, tôi cần {name.lower()} để hoàn thành mục tiêu “{title}”.'
  body=f'{story}\n\nYêu cầu kỹ thuật\n{tech}.\n\nTiêu chí nghiệm thu\n{ac}.\n\nCa cần kiểm tra thêm\n{edge}.'
  sid=add('Task' if agent in ('devops','qa','database') else 'Story',epic,name,body,agent,pts,deps)
  notes.append(f'## B{sid} · {name}\n\n{body}')
  add('Subtask',sid,'Kiểm thử · '+name,f'Thiết lập dữ liệu thử cho “{name}”.\n1. {tech}.\n2. Xác minh kết quả sau khi tải lại. {ac}.\n3. {edge}. Đối chiếu quy tắc của B{sid}, ghi nhận sai lệch và kiểm tra dữ liệu của tài khoản khác không đổi.\n4. Đính kèm kết quả đã ẩn thông tin cá nhân.','qa','','B'+str(sid))
 sprints.append(f'| {sprint} | V{v} | B{epic} · {title} | {total} | {scenarios[-1][2]} |')
 stories.extend(notes)
 write('docs/agents/modules/'+module+'.md','\n\n'.join(notes)+'\n')
 modules.append(f'- [{title}](../agents/modules/{module}.md) · {agent}')
header=['Work item ID','Parent','Work type','Summary','Description','Priority','Labels','Story point estimate']
export('backlog.csv',header,rows)
for b,items in batches.items(): export('import/'+b+'.csv',header,items)
export('planning.csv',['Reference','Domain','Version','Sprint suggestion','Agent role','Points','Priority','Depends on','Branch proposal','Interface','Storage','Summary'],details)
mapping='release release delivery identity identity identity hub hub hub curriculum dictation studio library library library library vocab reading reading tutor tutor tutor payments payments payments alerts rewards community operations operations privacy mobile mobile mobile'.split()
assert len(mapping)==34
old=[]
for r in csv.DictReader((root/'legacy/backlog-79.csv').open(encoding='utf-8-sig')):
 k=r['Work type']
 if k=='Epic': m=mapping[0]
 elif k!='Sub-task':m=mapping.pop(0)
 old.append([r['Work item ID'],r['Summary'],m,'B'+str(index[m])])
export('legacy/crosswalk.csv',['Old ID','Old summary','Target domain','Primary epic'],old)
assert not mapping and len(old)==79
write(root/'epics.md','# Phạm vi và thứ tự phụ thuộc\n\n| ID | Epic | Đợt | Cần trước |\n|---|---|---|---|\n'+'\n'.join(epics)+'\n')
write(root/'sprint-plan.md','# Các nhóm sprint đề xuất\n\nMỗi dòng là một nhóm dự kiến cho hai tuần, không phải cam kết lịch. Chia nhỏ hoặc gộp sau khi đo tốc độ đội. Tính điểm ở cấp Story và Task, bao gồm QA. Ưu tiên kiểm tra phần đã có trước khi lập trình lại. Không tính điểm vào năng lực sprint cho công việc đã nghiệm thu.\n\n| Nhóm | Phiên bản | Phạm vi | SP | Demo cuối kỳ |\n|---|---|---|---|---|\n'+'\n'.join(sprints)+'\n')
write('docs/product/user-stories.md','\n\n'.join(stories)+'\n')
write('docs/product/feature-matrix.md','# Phạm vi mục tiêu\n\n| Epic | Phiên bản | Công việc |\n|---|---|---|\n'+'\n'.join(matrix)+'\n')
write('docs/v6.1/agent-index.md','# Chọn một phạm vi trước khi đọc mã\n\n'+'\n'.join(modules)+'\n')
print(len(rows), {k:len(x) for k,x in batches.items()})
