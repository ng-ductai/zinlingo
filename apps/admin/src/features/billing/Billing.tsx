import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { Catalog, Purchase } from '../../../../../packages/contracts';
import { api } from '../../../../../packages/api-client';
import { Button } from '../../../../../packages/ui';
export function Billing() {
  const [msg, set] = useState(''),
    [busy, wait] = useState(false);
  const catalog = useQuery({
    queryKey: ['plans'],
    queryFn: () => api<Catalog>('billing/plans'),
  });
  const orders = useQuery({
    queryKey: ['orders'],
    queryFn: () =>
      api<(Purchase & { user: { username: string } })[]>('admin/billing/orders'),
  });
  async function change(path: string, body: unknown, method = 'POST') {
    wait(true);
    set('');
    try {
      await api('admin/billing/' + path, body, method);
      await Promise.all([orders.refetch(), catalog.refetch()]);
      set('Đã cập nhật.');
    } catch {
      set('Thao tác bị từ chối. Kiểm tra quyền, hạn đơn 30 phút và gói đang dùng.');
    } finally {
      wait(false);
    }
  }
  return (
    <details className="box">
      <summary>Gói học · Hạn mức và đơn mô phỏng</summary>
      <p>
        Để trống hạn mức nếu không giới hạn. Thay đổi áp dụng ngay cho cả học viên đang
        dùng gói.
      </p>
      {catalog.data?.plans.map((plan) => (
        <form
          className="row"
          key={plan.code}
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const n = (k: string) => (form.get(k) === '' ? null : Number(form.get(k)));
            void change(
              'plans/' + plan.code,
              { reviewLimit: n('review'), speakLimit: n('speak') },
              'PUT'
            );
          }}
        >
          <b>{plan.title}</b>
          <label>
            Ôn thẻ/ngày
            <input
              name="review"
              type="number"
              min="0"
              max="100000"
              defaultValue={plan.reviewLimit ?? ''}
            />
          </label>
          <label>
            Luyện nói/ngày
            <input
              name="speak"
              type="number"
              min="0"
              max="100000"
              defaultValue={plan.speakLimit ?? ''}
            />
          </label>
          <Button type="submit" disabled={busy}>
            Lưu hạn mức
          </Button>
        </form>
      ))}
      <h2>100 đơn gần nhất · không thu tiền</h2>
      <Button onClick={() => orders.refetch()}>Làm mới</Button>
      {!catalog.data?.sandbox && <p>Thanh toán mô phỏng đang tắt.</p>}
      {(orders.isError || catalog.isError) && <aside>Không tải được dữ liệu.</aside>}
      {msg && <aside role="status">{msg}</aside>}
      {orders.data?.map((o) => (
        <div key={o.id} className="box row spread">
          <span>
            {o.user.username} · {o.planCode} · {o.months} tháng ·{' '}
            {o.amount.toLocaleString('vi-VN')} ₫<br />
            <small>
              {o.id} · {o.state}
            </small>
          </span>
          {(o.state === 'PENDING'
            ? ['PAID', 'FAILED']
            : o.state === 'PAID'
            ? ['REFUNDED']
            : []
          ).map((state) => (
            <Button
              key={state}
              disabled={busy || !catalog.data?.sandbox}
              onClick={() => {
                if (confirm('Mô phỏng ' + state + ' cho đơn ' + o.id + '?'))
                  void change('orders/' + o.id, {
                    state,
                    amount: o.amount,
                    currency: o.currency,
                  });
              }}
            >
              {state === 'PAID'
                ? 'Duyệt thử'
                : state === 'FAILED'
                ? 'Từ chối'
                : 'Hoàn tiền thử'}
            </Button>
          ))}
        </div>
      ))}
    </details>
  );
}
