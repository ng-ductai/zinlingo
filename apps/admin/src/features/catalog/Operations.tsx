import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../../../packages/api-client';
import {
  plans,
  type Controls,
  type AuditEntry,
} from '../../../../../packages/contracts/controls';
import { Button } from '../../../../../packages/ui';

function Editor({ initial }: { initial: Controls }) {
  const [draft, set] = useState(initial);
  const client = useQueryClient();
  const save = useMutation({
    mutationFn: () => api<Controls>('admin/controls', draft, 'PUT'),
    onSuccess: (data) => {
      client.setQueryData(['controls'], data);
      void client.invalidateQueries({ queryKey: ['configAudit'] });
    },
  });
  const dirty = JSON.stringify(initial) !== JSON.stringify(draft);
  return (
    <fieldset className="box stack" disabled={save.isPending}>
      <legend>Phạm vi toàn hệ thống · Phiên bản {initial.version}</legend>
      <strong>Tính năng công khai</strong>
      {(['media', 'dictation'] as const).map((key) => (
        <label key={key}>
          <input
            type="checkbox"
            checked={draft[key]}
            onChange={(e) => set({ ...draft, [key]: e.target.checked })}
          />{' '}
          {key === 'media' ? 'Zinlingo Media' : 'Chấm bài nghe từng câu'}
        </label>
      ))}
      <strong>Thẻ ôn theo ngữ cảnh</strong>
      <small>
        Chọn gói được phép lưu và ôn thẻ. Bỏ chọn tất cả để tạm dừng. Dữ liệu đã học được
        giữ nguyên.
      </small>
      <div className="row">
        {plans.map((plan) => (
          <label key={plan}>
            <input
              type="checkbox"
              checked={draft.cards.includes(plan)}
              onChange={(e) =>
                set({
                  ...draft,
                  cards: e.target.checked
                    ? [...draft.cards, plan]
                    : draft.cards.filter((p) => p !== plan),
                })
              }
            />{' '}
            {plan}
          </label>
        ))}
      </div>
      <strong>Thông báo trên trang học</strong>
      {(['vi', 'en'] as const).map((key) => (
        <label key={key}>
          {key === 'vi' ? 'Tiếng Việt' : 'English'}
          <textarea
            style={{ width: '100%' }}
            maxLength={250}
            value={draft[key]}
            onChange={(e) => set({ ...draft, [key]: e.target.value })}
          />
        </label>
      ))}
      <label>
        Email hỗ trợ công khai
        <input
          type="email"
          maxLength={160}
          value={draft.support}
          onChange={(e) => set({ ...draft, support: e.target.value })}
        />
      </label>
      <small>Để trống để ẩn. Chỉ nhập thông tin công khai.</small>
      <div className="row">
        <Button primary disabled={!dirty} onClick={() => save.mutate()}>
          {save.isPending ? 'Đang lưu…' : 'Lưu cấu hình'}
        </Button>
        <Button
          disabled={!dirty}
          onClick={() => {
            set(initial);
            save.reset();
          }}
        >
          Hủy thay đổi
        </Button>
      </div>
      {save.error && (
        <aside role="alert">
          {save.error.message === '409'
            ? 'Cấu hình đã thay đổi ở phiên khác. Tải lại trước khi chỉnh sửa.'
            : 'Không lưu được. Kiểm tra email và quyền quản trị.'}
          <Button onClick={() => location.reload()}>Tải lại</Button>
        </aside>
      )}
    </fieldset>
  );
}
function History() {
  const [filter, choose] = useState(''),
    [pages, move] = useState<number[]>([]);
  const cursor = pages.at(-1);
  const params = new URLSearchParams();
  if (filter) params.set('action', filter);
  if (cursor) params.set('before', String(cursor));
  const log = useQuery({
    queryKey: ['configAudit', filter, cursor],
    queryFn: () =>
      api<{ items: AuditEntry[]; next: number | null }>('admin/audit?' + params),
  });
  return (
    <section className="box stack">
      <div className="row spread">
        <h3>Nhật ký cấu hình</h3>
        <select
          aria-label="Lọc nhật ký"
          value={filter}
          onChange={(e) => {
            choose(e.target.value);
            move([]);
          }}
        >
          <option value="">Tất cả</option>
          <option value="access">Phân quyền</option>
          <option value="controls">Tính năng và thông báo</option>
          <option value="settings">Mặc định và khóa</option>
        </select>
        <Button
          onClick={() => {
            move([]);
            void log.refetch();
          }}
        >
          Làm mới
        </Button>
      </div>
      {log.isError
        ? 'Không tải được nhật ký.'
        : log.isPending
          ? 'Đang tải…'
          : !log.data.items.length
            ? 'Chưa có thay đổi.'
            : log.data.items.map((entry) => (
                <details key={entry.id}>
                  <summary style={{ cursor: 'pointer' }}>
                    #{entry.id} ·{' '}
                    {entry.action === 'access'
                      ? 'Phân quyền'
                      : entry.action === 'controls'
                        ? 'Tính năng và thông báo'
                        : 'Mặc định và khóa'}{' '}
                    · {new Date(entry.createdAt).toLocaleString('vi-VN')}
                  </summary>
                  <p>Người thực hiện · {entry.actorId}</p>
                  {Object.keys(entry.after)
                    .filter(
                      (k) =>
                        entry.action === 'access' ||
                        JSON.stringify(entry.before[k]) !== JSON.stringify(entry.after[k])
                    )
                    .map((k) => (
                      <p key={k} style={{ overflowWrap: 'anywhere' }}>
                        <b>{k}</b> {JSON.stringify(entry.before[k])} →{' '}
                        {JSON.stringify(entry.after[k])}
                      </p>
                    ))}
                </details>
              ))}
      <div className="row">
        <Button disabled={!pages.length} onClick={() => move(pages.slice(0, -1))}>
          Mới hơn
        </Button>
        <Button
          disabled={!log.data?.next}
          onClick={() => log.data?.next && move([...pages, log.data.next])}
        >
          Cũ hơn
        </Button>
      </div>
    </section>
  );
}
export function Operations() {
  const query = useQuery({
    queryKey: ['controls'],
    queryFn: () => api<Controls>('admin/controls'),
    refetchOnWindowFocus: false,
  });
  return (
    <details>
      <summary style={{ padding: 16, cursor: 'pointer', fontWeight: 700 }}>
        Quản trị tính năng · Thông báo · Nhật ký
      </summary>
      {query.data ? (
        <Editor key={query.data.version} initial={query.data} />
      ) : query.isError ? (
        <Button onClick={() => void query.refetch()}>Thử tải lại cấu hình</Button>
      ) : (
        'Đang tải…'
      )}
      <History />
    </details>
  );
}
