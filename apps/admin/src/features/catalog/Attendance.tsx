import React, { useState } from 'react';
import { useMutation,useQuery } from '@tanstack/react-query';
import { api } from '../../../../../packages/api-client';
type Session={id:string;class:string;starts:string;cancelled:boolean};
type Detail={closed:boolean;roster:{userId:string;username:string}[];
  records:{student:string;status:string;revision:number}[];
  passes:{student:string;expires:string;used:string|null}[];
  summary:{status:string;count:number}[];
  history:{payload:{action:string;student?:string;reason?:string};result:unknown;created:string}[]};
const labels:Record<string,string>={PRESENT:'Có mặt',ABSENT:'Vắng',LATE:'Đi muộn',EXCUSED:'Nghỉ phép'};
export function Attendance({path,lessons,zone}:{path:string;lessons:Session[];zone:string}) {
  const [session,setSession]=useState('');
  const selected=lessons.find(x=>x.id===session && !x.cancelled);
  const query=useQuery({queryKey:['attendance',path,session],enabled:!!selected,
    queryFn:()=>api<Detail>(path+'/'+session),retry:false,gcTime:0});
  const save=useMutation({mutationFn:(body:object)=>api(path,{token:crypto.randomUUID(),...body}),
    onSettled:()=>query.refetch()});
  const d=query.data;
  const time=(s:string)=>new Date(s).toLocaleString('vi-VN',{timeZone:zone});
  return <section className="box stack">
    <h4>Điểm danh và học bù</h4>
    <label>Buổi học <select value={session} onChange={e=>setSession(e.target.value)}>
      <option value="">Chọn buổi</option>{lessons.filter(l=>!l.cancelled).map(l=><option key={l.id} value={l.id}>{time(l.starts)}</option>)}
    </select></label>
    {query.isError && <p role="alert">Không tải được điểm danh.</p>}
    {d && selected && <fieldset className="stack" disabled={save.isPending || d.closed}>
      <legend>{d.closed?'Đã chốt kỳ':'Điểm danh'}</legend>
      <p>{d.summary.map(s=>labels[s.status]+': '+s.count).join(' · ')}</p>
      {d.roster.map(person=>{
        const row=d.records.find(r=>r.student===person.userId);
        const pass=d.passes.find(r=>r.student===person.userId);
        const input={session,student:person.userId,revision:row?.revision??0};
        return <article key={person.userId} className="box stack">
          <strong>{person.username} · {row?labels[row.status]:'Chưa điểm danh'}</strong>
          {row?.status!=='EXCUSED' && <form key={row?.revision??0} onSubmit={e=>{
            e.preventDefault(); const f=new FormData(e.currentTarget);
            save.mutate({...input,action:'mark',status:f.get('status'),reason:f.get('reason')||undefined});
          }}>
            <select name="status" defaultValue={row?.status??'PRESENT'}>{['PRESENT','ABSENT','LATE'].map(s=><option key={s} value={s}>{labels[s]}</option>)}</select>
            {row && <input name="reason" required maxLength={300} placeholder="Lý do sửa" />}
            <button>Lưu</button>
          </form>}
          {row?.status==='ABSENT' && <form onSubmit={e=>{
            e.preventDefault();const f=new FormData(e.currentTarget);
            save.mutate({...input,action:'excuse',reason:f.get('reason'),expires:new Date(String(f.get('expires'))).toISOString()});
          }}>
            <input name="reason" required maxLength={300} placeholder="Lý do nghỉ" />
            <label>Học bù đến (giờ máy) <input required name="expires" type="datetime-local" /></label>
            <button>Duyệt nghỉ</button>
          </form>}
          {pass && (pass.used?<small>Đã dùng suất học bù</small>:<form onSubmit={e=>{
            e.preventDefault();const f=new FormData(e.currentTarget);
            save.mutate({session,student:person.userId,action:'redeem',target:f.get('target')});
          }}>
            <select name="target" required>{lessons.filter(l=>!l.cancelled && l.id!==session && l.starts>selected.starts).map(l=><option value={l.id} key={l.id}>{time(l.starts)}</option>)}</select>
            <button>Đặt suất học bù</button>
          </form>)}
        </article>;
      })}
      <button type="button" onClick={()=>{if(confirm('Chốt kỳ và khóa sửa điểm danh?'))save.mutate({action:'close',classId:selected.class})}}>Chốt kỳ</button>
    </fieldset>}
    {save.isError && <p role="alert">Không lưu được. Kiểm tra quyền, phiên bản, thời hạn và sức chứa.</p>}
    {d && <details><summary>Lịch sử thay đổi</summary>{d.history.map((h,i)=><p key={i}>{time(h.created)} · {h.payload.action} · {h.payload.reason??''} · {JSON.stringify(h.result)}</p>)}</details>}
  </section>;
}
