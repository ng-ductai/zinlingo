import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../../../packages/api-client';
type Data={notices:{id:string;action:string;starts:string}[];history:{session:string;status:string;starts:string;name:string}[]};
export function MyAttendance({user,lang}:{user:string;lang:'vi'|'en'}) {
  const query=useQuery({queryKey:['attendance-me',user],queryFn:()=>api<Data>('attendance/me'),gcTime:0,refetchInterval:30000});
  const names:Record<string,string>=lang==='vi'?{PRESENT:'Có mặt',ABSENT:'Vắng',LATE:'Đi muộn',EXCUSED:'Nghỉ phép',mark:'Điểm danh đã cập nhật',excuse:'Đã duyệt nghỉ',redeem:'Đã đặt học bù'}:
    {PRESENT:'Present',ABSENT:'Absent',LATE:'Late',EXCUSED:'Excused',mark:'Attendance updated',excuse:'Leave approved',redeem:'Makeup reserved'};
  const data=query.data;
  if(!data || (!data.history.length && !data.notices.length)) return null;
  const date=(s:string)=>new Date(s).toLocaleString(lang==='vi'?'vi-VN':'en-US');
  return <section className="box stack">
    <h2>{lang==='vi'?'Chuyên cần':'Attendance'}</h2>
    {data.history.map(h=><p key={h.session}>{h.name} · {date(h.starts)} · {names[h.status]}</p>)}
    <h3>{lang==='vi'?'Thông báo':'Notifications'}</h3>
    {data.notices.map(n=><p key={n.id}>{names[n.action]} · {date(n.starts)}</p>)}
  </section>;
}
