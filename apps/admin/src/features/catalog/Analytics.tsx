import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '../../../../../packages/api-client';
import type { Report } from '../../../../../packages/contracts/analytics';
import './analytics.css';

const labels: Record<string, string> = {
  ok: '',
  none: 'Chưa nộp bài nào',
  stale: 'Ít nhất 7 ngày chưa có tiến triển',
};
const score = (n: number | null) =>
  n === null ? '—' : n.toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + '/3';
const time = (s: string | null) =>
  s ? new Date(s).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }) : '—';
async function download(r: Report) {
  const { default: write } = await import('write-excel-file/browser');
  const heading = (...names: string[]) =>
    names.map((value) => ({
      value,
      fontWeight: 'bold' as const,
      backgroundColor: '#047857',
      color: '#ffffff',
    }));
  const columns = (...widths: number[]) => widths.map((width) => ({ width }));
  const detail = r.students.flatMap((s) =>
    s.results.map((x) => [s.username, x.editionId, x.score, time(x.submittedAt)])
  );
  await write([
    {
      sheet: 'Tổng quan',
      columns: columns(34, 45),
      data: [
        heading('Zinlingo', r.name),
        ['Chi nhánh', r.branch],
        ['Giáo viên', r.teacher],
        ['Tạo lúc (giờ Việt Nam)', time(r.generatedAt)],
        ['Học viên', r.students.length],
        ['Bài đang hoạt động', r.work.length],
        ['Lượt đã nộp', r.submitted],
        ['Lượt cần nộp', r.total],
        ['Điểm trung bình trên 3', r.average],
        ...r.distribution.map((n, i) => ['Số lượt đạt ' + i + '/3', n]),
      ],
    },
    {
      sheet: 'Học viên',
      columns: columns(30, 14, 14, 18, 28, 42),
      data: [
        heading(
          'Học viên',
          'Đã nộp',
          'Còn lại',
          'Trung bình /3',
          'Cập nhật (giờ VN)',
          'Lưu ý'
        ),
        ...r.students.map((s) => [
          s.username,
          s.submitted,
          s.pending,
          s.avg,
          time(s.last),
          labels[s.flag],
        ]),
      ],
    },
    {
      sheet: 'Bài tập',
      columns: columns(26, 48),
      data: [
        heading('Bài học', 'Phiên bản'),
        ...r.work.map((w) => [w.lesson, w.editionId]),
      ],
    },
    {
      sheet: 'Điểm',
      columns: columns(30, 48, 14, 28),
      data: [heading('Học viên', 'Phiên bản', 'Điểm /3', 'Cập nhật (giờ VN)'), ...detail],
    },
  ]).toFile(
    'Zinlingo-' +
      r.name.replace(/[^\p{L}\d_-]/gu, '_') +
      '-' +
      r.generatedAt.slice(0, 10) +
      '.xlsx'
  );
}
function Dashboard({ id }: { id: string }) {
  const [alerts, filter] = useState(false);
  const load = () => api<Report>('classrooms/' + id + '/report');
  const query = useQuery({
    queryKey: ['classrooms', 'report', id],
    queryFn: load,
    gcTime: 0,
  });
  const file = useMutation({
    mutationFn: async () => {
      const fresh = await query.refetch({ throwOnError: true });
      if (fresh.data) await download(fresh.data);
    },
  });
  const r = query.data;
  if (query.isError)
    return <p role="alert">Không tải được báo cáo. Kiểm tra quyền và thử lại.</p>;
  if (!r) return <p role="status">Đang tổng hợp…</p>;
  const flagged = r.students.filter((s) => s.flag !== 'ok');
  const list = alerts ? flagged : r.students;
  return (
    <div className="insight stack">
      <div className="row spread">
        <small>{time(r.generatedAt)} · Giờ Việt Nam</small>
        <button disabled={file.isPending} onClick={() => file.mutate()}>
          {file.isPending ? 'Đang tạo…' : 'Xuất Excel cả lớp'}
        </button>
      </div>
      {file.isError && <p role="alert">Không thể tạo tệp Excel.</p>}
      <div className="metrics">
        <div>
          Đã nộp
          <strong>
            {r.total ? Math.round((100 * r.submitted) / r.total) + '%' : '—'}
          </strong>
          {r.submitted}/{r.total} lượt
        </div>
        <div>
          Điểm trung bình<strong>{score(r.average)}</strong>Chỉ bài đã nộp
        </div>
        <div>
          Cần theo dõi<strong>{flagged.length}</strong>trên {r.students.length} học viên
        </div>
      </div>
      {!r.total ? (
        <p>
          {r.students.length ? 'Chưa có bài đang hoạt động.' : 'Lớp chưa có học viên.'}
        </p>
      ) : (
        <>
          <h5>Phân bố điểm · số lượt nộp</h5>
          {r.distribution.map((n, i) => (
            <div className="bars" key={i}>
              <span>{i}/3</span>
              <progress
                aria-label={'Số bài đạt ' + i + ' điểm'}
                max={r.submitted || 1}
                value={n}
              />
              <b>{n}</b>
            </div>
          ))}
          <label>
            <input
              type="checkbox"
              checked={alerts}
              onChange={(e) => filter(e.target.checked)}
            />{' '}
            Chỉ hiện học viên cần theo dõi
          </label>
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  {['Học viên', 'Đã nộp', 'Điểm TB', 'Tiến triển gần nhất', 'Lưu ý'].map(
                    (h) => (
                      <th key={h}>{h}</th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {list.map((s) => (
                  <tr key={s.username}>
                    <th scope="row">{s.username}</th>
                    <td>
                      {s.submitted}/{r.work.length}
                    </td>
                    <td>{score(s.avg)}</td>
                    <td>{time(s.last)}</td>
                    <td>{labels[s.flag]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!list.length && <p>Không có học viên cần theo dõi.</p>}
          <small>
            Chỉ tính bài đang hoạt động. Theo dõi người còn bài chưa nộp và chưa từng nộp
            hoặc đã 7 ngày không nộp thêm hay tăng điểm.
          </small>
        </>
      )}
    </div>
  );
}
export function Analytics({ id }: { id: string }) {
  const [open, set] = useState(false);
  return (
    <div>
      <button aria-expanded={open} onClick={() => set(!open)}>
        {open ? 'Đóng báo cáo' : 'Báo cáo học tập'}
      </button>
      {open && <Dashboard id={id} />}
    </div>
  );
}
