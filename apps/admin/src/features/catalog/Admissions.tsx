import React, { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { api } from '../../../../../packages/api-client';

type Lead = {
  id: string; name: string; contact: string; source: string; reference: string;
  version: number; advisor?: string; appointment?: string; student?: { id: string };
};

export function Admissions({ org, branch }: { org: string; branch: string }) {
  const [open, show] = useState(false);
  const path = 'campus/' + org + '/' + branch + '/leads';
  const list = useQuery({ queryKey: ['admissions', org, branch], enabled: open,
    gcTime: 0, retry: false, queryFn: () => api<Lead[]>(path) });
  const save = useMutation({
    mutationFn: (body: object) => api(path, body),
    onSuccess: async () => { await list.refetch(); },
  });
  return <details className="box" onToggle={e => show(e.currentTarget.open)}>
    <summary>Tuyển sinh · CRM</summary>
    {open && <fieldset disabled={save.isPending} className="stack">
      <legend>Tiếp nhận khách hàng</legend>
      <form className="stack" onSubmit={e => {
        e.preventDefault();
        const form = e.currentTarget;
        save.mutate({ ...Object.fromEntries(new FormData(form)), action: 'receive', consent: true },
          { onSuccess: () => form.reset() });
      }}>
        <label>Họ tên <input name="name" required maxLength={120} /></label>
        <label>Email hoặc điện thoại <input name="contact" required maxLength={120} /></label>
        <label>Nguồn <input name="source" required maxLength={120} /></label>
        <label>Mã tại nguồn <input name="reference" required maxLength={120} /></label>
        <label><input type="checkbox" required /> Khách đã đồng ý để trung tâm liên hệ</label>
        <button>Tiếp nhận</button>
      </form>
      {save.isError && <p role="alert">Không lưu được. Kiểm tra mã nguồn, quyền và lịch hẹn rồi tải lại.</p>}
      <button type="button" onClick={() => list.refetch()}>Tải lại danh sách</button>
      <h3>100 hồ sơ gần nhất</h3>
      {list.isError ? <p role="alert">Không tải được danh sách.</p> :
        list.data?.map(row => <article className="box stack" key={row.id + ':' + row.version}>
          <strong>{row.name} · {row.contact}</strong>
          <small>{row.source} / {row.reference}</small>
          {row.student ? <p>Đã chuyển thành học viên</p> : <>
            {row.appointment && <p>{row.advisor} · {new Date(row.appointment).toLocaleString('vi-VN')}</p>}
            <form className="stack" onSubmit={e => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              save.mutate({ action: 'schedule', id: row.id, version: row.version,
                advisor: data.get('advisor'), appointment: new Date(String(data.get('time'))).toISOString() });
            }}>
              <label>Tài khoản tư vấn <input name="advisor" required defaultValue={row.advisor} /></label>
              <label>Kiểm tra đầu vào (giờ máy) <input name="time" type="datetime-local" required /></label>
              <button>Lưu lịch hẹn</button>
            </form>
            <button type="button" onClick={() => {
              if (window.confirm('Chuyển ' + row.name + ' thành học viên?'))
                save.mutate({ action: 'convert', id: row.id });
            }}>Chuyển thành học viên</button>
          </>}
        </article>)}
    </fieldset>}
  </details>;
}
