import { Schedule } from './Schedule';
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../../../packages/api-client';

type Person = { user: { username: string } };
type Course = { title: string; revision: number };
type Room = { id: string; name: string; syllabus: Course; capacity: number;
  opensAt: string; closesAt: string; seats: Person[]; waiting: Person[] };
type Dashboard = { courses: (Course & { id: string })[]; rooms: Room[] };
type Save = (body: object) => void;

function Roster({ room, save }: { room: Room; save: Save }) {
  const change = (action: string, username: string) => save({ action, room: room.id, username });
  return <article className="box stack">
    <h4>{room.name} · {room.syllabus.title} v{room.syllabus.revision}</h4>
    <small>{new Date(room.opensAt).toLocaleString('vi-VN')} – {new Date(room.closesAt).toLocaleString('vi-VN')}</small>
    <progress value={room.seats.length} max={room.capacity} />
    <b>{room.seats.length}/{room.capacity} chỗ · {room.waiting.length} đang chờ</b>
    <form onSubmit={e => {
      e.preventDefault();
      change('reserve', String(new FormData(e.currentTarget).get('username')));
    }}>
      <label>Tài khoản học viên <input name="username" required /></label>
      <button>Ghi danh hoặc xếp hàng</button>
    </form>
    {room.waiting.length > 0 && room.seats.length < room.capacity &&
      <button type="button" onClick={() => change('reserve',room.waiting[0].user.username)}>
        Nhận người chờ đầu tiên · {room.waiting[0].user.username}
      </button>}
    {[...room.seats, ...room.waiting].map(({user},i) => <div className="row spread" key={user.username}>
      {i < room.seats.length ? 'Đã nhận' : 'Chờ ' + (i-room.seats.length+1)} · {user.username}
      <button type="button" onClick={() => {
        if (window.confirm('Rút tên ' + user.username + ' khỏi ' + room.name + '?')) change('remove', user.username);
      }}>Rút tên</button>
    </div>)}
  </article>;
}

export function Terms({ org, branch }: { org: string; branch: string }) {
  const [open, setOpen] = useState(false);
  const path = 'campus/' + org + '/' + branch + '/terms';
  const client = useQueryClient();
  const query = useQuery({ queryKey: ['terms', org, branch], enabled: open, gcTime: 0,
    retry: false, queryFn: () => api<Dashboard>(path) });
  const save = useMutation({ mutationFn: (body: object) => api(path, body),
    onSuccess: async () => { await client.invalidateQueries(); } });
  const data = query.data;
  return <details className="box" onToggle={e => setOpen(e.currentTarget.open)}>
    <summary>Đào tạo · Lớp theo kỳ</summary>
    {query.isError && <p role="alert">Không tải được danh sách lớp.</p>}
    {open && data && <fieldset className="stack" disabled={save.isPending}>
      <legend>{data.rooms.length} lớp · {data.rooms.reduce((n,r) => n+r.seats.length,0)} lượt ghi danh · {data.rooms.reduce((n,r) => n+r.waiting.length,0)} lượt chờ</legend>
      <form className="stack" onSubmit={e => {
        e.preventDefault();
        const form = e.currentTarget;
        const f = new FormData(form);
        const course = data.courses.find(c => c.id === f.get('course'));
        if (!course) return;
        save.mutate({ action: 'open', name: f.get('name'), capacity: Number(f.get('capacity')),
          course: course.id, revision: course.revision, start: new Date(String(f.get('start'))).toISOString(),
          end: new Date(String(f.get('end'))).toISOString() }, { onSuccess: () => form.reset() });
      }}>
        <label>Tên lớp <input required name="name" maxLength={80} /></label>
        <label>Giáo trình <select required name="course"><option value="">Chọn khóa học</option>
          {data.courses.map(c => <option key={c.id} value={c.id}>{c.title} v{c.revision}</option>)}
        </select></label>
        <label>Sĩ số tối đa <input required type="number" name="capacity" min="1" max="10000" /></label>
        <label>Bắt đầu (giờ máy) <input required type="datetime-local" name="start" /></label>
        <label>Kết thúc (giờ máy) <input required type="datetime-local" name="end" /></label>
        <button>Mở lớp</button>
      </form>
      {save.isError && <p role="alert">Kiểm tra thời hạn, tên lớp, tài khoản và phiên bản giáo trình.</p>}
      <Schedule key={path} path={'campus/' + org + '/' + branch + '/schedule'} rooms={data.rooms} />
      {data.rooms.map(room => <Roster key={room.id} room={room} save={save.mutate} />)}
    </fieldset>}
  </details>;
}
