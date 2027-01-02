import { Attendance } from './Attendance';
import React, { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { api } from '../../../../../packages/api-client';

type Lesson = { id:string; class:string; contract:string; starts:string; ends:string;
  revision:number; cancelled:boolean; room:string };
type Calendar = { timezone:string; lessons:Lesson[];
  contracts:{ id:string; user:{ username:string }; starts:string; ends:string }[];
  notices:{ id:string; action:string; created:string }[] };

export function Schedule({ path, rooms }: { path:string; rooms:{ id:string; name:string }[] }) {
  const [edit,setEdit] = useState<Lesson>();
  const query = useQuery({ queryKey:['schedule',path], queryFn:()=>api<Calendar>(path), gcTime:0, retry:false });
  const save = useMutation({ mutationFn:(body:object)=>api(path,body),
    onSuccess:async()=>{ setEdit(undefined); await query.refetch(); } });
  const data = query.data;
  if (query.isError) return <p role="alert">Không tải được lịch.</p>;
  if (!data) return <p>Đang tải lịch…</p>;
  const time = (s:string) => new Date(s).toLocaleString('vi-VN',{ timeZone:data.timezone });
  const label = (l:Lesson) => rooms.find(x=>x.id===l.class)?.name + ' · ' +
    data.contracts.find(x=>x.id===l.contract)?.user.username;
  return <fieldset className="stack" disabled={save.isPending}>
    <legend>Thời khóa biểu · {data.timezone}</legend>
    <form key={edit?.id || 'new'} className="stack" onSubmit={e=>{
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      const when = { token:crypto.randomUUID(), room:f.get('room'), local:f.get('local'),
        minutes:Number(f.get('minutes')), choice:f.get('choice') || undefined };
      save.mutate(edit ? { ...when, action:'move', id:edit.id, revision:edit.revision }
        : { ...when, action:'book', classId:f.get('class'), contract:f.get('contract'), weeks:Number(f.get('weeks')) });
    }}>
      {edit ? <b>Dời {label(edit)} · {time(edit.starts)}</b> : <>
        <label>Lớp <select name="class" required>{rooms.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
        <label>Giáo viên <select name="contract" required>{data.contracts.map(x=><option key={x.id} value={x.id}>
          {x.user.username} · {x.starts.slice(0,10)} – {x.ends.slice(0,10)}</option>)}</select></label>
        <label>Số tuần <input name="weeks" type="number" min="1" max="52" required defaultValue="1" /></label>
      </>}
      <label>Phòng <input name="room" required maxLength={60} defaultValue={edit?.room} /></label>
      <label>Giờ cơ sở <input name="local" type="datetime-local" required /></label>
      <label>Thời lượng (phút) <input name="minutes" type="number" min="5" max="480" required
        defaultValue={edit ? (+new Date(edit.ends)- +new Date(edit.starts))/60000 : 45} /></label>
      <label>Khi trùng giờ mùa hè <select name="choice"><option value="">Dừng để xác nhận</option>
        <option value="early">Chọn lần đầu</option><option value="late">Chọn lần sau</option></select></label>
      <button>{edit ? 'Dời một buổi' : 'Tạo lịch tuần'}</button>
      {edit && <button type="button" onClick={()=>setEdit(undefined)}>Quay lại</button>}
    </form>
    {save.isError && <p role="alert">Chưa lưu. Kiểm tra lịch trùng, kỳ học, hợp đồng và giờ mùa hè. Nếu giờ không tồn tại, hãy chọn giờ khác.</p>}
    {data.lessons.map(l=><article key={l.id} className="box">
      <b>{time(l.starts)} – {time(l.ends)}</b> · {label(l)} · Phòng {l.room}
      {l.cancelled ? ' · Đã hủy' : <>
        <button type="button" onClick={()=>setEdit(l)}>Dời</button>
        <button type="button" onClick={()=>{ if (confirm('Hủy buổi ' + time(l.starts) + '?'))
          save.mutate({ action:'cancel', id:l.id, revision:l.revision, token:crypto.randomUUID() }); }}>Hủy buổi</button>
      </>}
    </article>)}
    <Attendance path={path.replace(/schedule$/,'attendance')} lessons={data.lessons} zone={data.timezone} />
    <strong>Thông báo gần đây</strong>
    {data.notices.map(n=><div key={n.created+n.id}>{time(n.created)} · {n.action==='move'?'Dời':'Hủy'} buổi
      {' '}{rooms.find(x=>x.id===data.lessons.find(l=>l.id===n.id)?.class)?.name}</div>)}
  </fieldset>;
}
