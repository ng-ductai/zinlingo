import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../../../packages/api-client';

type RecordSet = {
  students: { id: string; lead: { name: string }; account?: { username: string } }[];
  rooms: { id: string; name: string }[];
  contracts: { id: string; user: { username: string }; duty: string; starts: string; ends: string;
    slots: { id: string; classroomId: string; day: string }[] }[];
  history: { id: string; action: string; at: string; detail: Record<string,string> }[];
};
const historyLabels: Record<string,string> = { open: 'Mở lớp', reserve: 'Đăng ký', remove: 'Rút tên' };
const labels: Record<string,string> = {
  link: 'Liên kết', pause: 'Bảo lưu', transfer: 'Chuyển lớp', contract: 'Hợp đồng', assign: 'Phân công',
};
function Records({ data, save }: { data: RecordSet; save: (body: object) => void }) {
  const [action, choose] = useState('link');
  const rooms = data.rooms.map(x => <option key={x.id} value={x.id}>{x.name}</option>);
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body: Record<string, unknown> = Object.fromEntries(new FormData(event.currentTarget));
    if (action === 'transfer') {
      if (body.room === body.target || !window.confirm('Duyệt chuyển lớp và ngừng chỗ học cũ?')) return;
      body.approved = true;
    }
    if (action === 'pause') body.until = body.until ? new Date(String(body.until)).toISOString() : null;
    save({ action, ...body });
  }
  return <>
    <p>{data.students.length} học viên · {data.contracts.length} hợp đồng</p>
    <label>Thao tác <select value={action} onChange={e => choose(e.target.value)}>
      {Object.entries(labels).map(([id,label]) => <option key={id} value={id}>{label}</option>)}
    </select></label>
    <form className="stack" key={action} onSubmit={submit}>
      {['link','pause','transfer'].includes(action) && <label>Học viên <select name="student" required>
        <option value="">Chọn hồ sơ CRM</option>
        {data.students.filter(x => Boolean(x.account) === (action !== 'link')).map(x =>
          <option value={x.id} key={x.id}>{x.lead.name} · {x.account?.username || x.id.slice(-8)}</option>)}
      </select></label>}
      {['link','contract'].includes(action) && <label>Tên tài khoản <input required name="username" /></label>}
      {['pause','transfer','assign'].includes(action) && <label>Lớp <select required name="room">{rooms}</select></label>}
      {action === 'pause' && <label>Bảo lưu đến (giờ máy, để trống để học lại)
        <input type="datetime-local" name="until" /></label>}
      {action === 'transfer' && <>
        <label>Lớp mới <select name="target" required><option value="">Chọn lớp khác</option>{rooms}</select></label>
        <label>Lý do <input required maxLength={120} name="reason" /></label>
      </>}
      {action === 'contract' && <>
        <label>Nhiệm vụ <select name="duty"><option value="TEACHER">Giáo viên</option><option value="ASSISTANT">Trợ giảng</option></select></label>
        <label>Từ ngày <input required name="starts" type="date" /></label>
        <label>Đến ngày <input required name="ends" type="date" /></label>
      </>}
      {action === 'assign' && <>
        <label>Hợp đồng <select required name="contract">{data.contracts.map(c =>
          <option value={c.id} key={c.id}>{c.user.username} · {c.duty} · {c.starts.slice(0,10)} – {c.ends.slice(0,10)}</option>)}</select></label>
        <label>Ngày dạy <input required name="day" type="date" /></label>
      </>}
      <button>{labels[action]}</button>
    </form>
    <h3>Lịch phân công</h3>
    {data.contracts.flatMap(c => c.slots.map(s => <p key={s.id}>
      {s.day.slice(0,10)} · {c.user.username} · {c.duty} · {data.rooms.find(x => x.id === s.classroomId)?.name}
    </p>))}
    <details><summary>50 thao tác gần nhất</summary>
      {data.history.map(h => <p key={h.id}>{new Date(h.at).toLocaleString('vi-VN')} · {labels[h.action] || historyLabels[h.action]} ·
        {h.detail.username || data.students.find(s => s.id === h.detail.student)?.lead.name}
        {' '}{h.detail.reason || h.detail.day || h.detail.until}</p>)}
    </details>
  </>;
}

export function People({ org, branch }: { org: string; branch: string }) {
  const [open, show] = useState(false);
  const client = useQueryClient();
  const path = 'campus/' + org + '/' + branch + '/people';
  const result = useQuery({ queryKey: ['people',org,branch], enabled: open, gcTime: 0,
    retry: false, queryFn: () => api<RecordSet>(path) });
  const save = useMutation({ mutationFn: (body: object) => api(path,body),
    onSuccess: async () => { await client.invalidateQueries(); } });
  return <details className="box" onToggle={e => show(e.currentTarget.open)}>
    <summary>Hồ sơ học viên và phân công giảng dạy</summary>
    {open && <fieldset disabled={save.isPending} className="stack">
      {save.isError && <p role="alert">Kiểm tra quyền, hợp đồng, thời hạn và lớp hiện tại.</p>}
      {save.isSuccess && <p role="status">Đã lưu thay đổi.</p>}
      {result.isError ? <p role="alert">Không tải được hồ sơ.</p> :
        result.data && <Records data={result.data} save={save.mutate} />}
    </fieldset>}
  </details>;
}
