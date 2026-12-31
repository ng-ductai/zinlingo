import { BuildInfo } from '../../../../../packages/ui/BuildInfo';
import { Access, type AccessView } from './Access';
import { Operations } from './Operations';
import { Defaults } from './Defaults';
import { Courses } from '../studio/Courses';
import { Studio } from '../studio/Studio';
import { Billing } from '../billing/Billing';
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../../../packages/api-client/index';
import { Button, Logo } from '../../../../../packages/ui';
import type { Word } from '../../../../../packages/contracts';
import { vi } from '../../../../../packages/i18n';
const blank: Word = {
  id: '',
  en: '',
  vi: '',
  ipa: '',
  example: '',
  active: true,
  topic: 0,
};
export function Admin() {
  const [word, edit] = useState(blank),
    [q, search] = useState(''),
    [error, notice] = useState(''),
    [job, setJob] = useState('');
  const access = useQuery({
    queryKey: ['access'],
    queryFn: () => api<AccessView>('access/summary'),
    retry: false,
  });
  const overview = useQuery({
    enabled: !!access.data?.admin,
    queryKey: ['admin'],
    queryFn: () => api<{ users: number; total: number; words: Word[] }>('admin/overview'),
  });
  const status = useQuery({
    queryKey: ['job', job],
    queryFn: () => api<{ state: string; key: string }>('admin/export/' + job),
    enabled: !!job && !!overview.data,
    refetchInterval: (r) =>
      r.state.error || ['completed', 'failed'].includes(r.state.data?.state || '')
        ? false
        : 2000,
  });
  async function perform(fn: () => Promise<unknown>) {
    notice('');
    try {
      await fn();
      if ((await access.refetch()).data?.admin) await overview.refetch();
    } catch {
      notice('Thao tác thất bại. Kiểm tra quyền quản trị, dữ liệu hoặc kết nối.');
    }
  }
  const data = access.data?.admin ? overview.data : undefined;
  return (
    <>
      <header>
        <section className="row spread">
          <Logo />
          Quản trị nội dung
          {access.data && (
            <Button
              onClick={() =>
                perform(async () => {
                  await api('logout', {});
                  location.reload();
                })
              }
            >
              Đăng xuất
            </Button>
          )}
        </section>
      </header>
      <main>
        {error && <aside role="alert">{error}</aside>}
        {access.isPending || (access.data?.admin && overview.isPending) ? (
          'Đang tải…'
        ) : access.data && !access.data.admin ? (
          <Access view={access.data} />
        ) : !data ? (
          <form
            className="box stack"
            onSubmit={(e) => {
              e.preventDefault();
              const creds = Object.fromEntries(new FormData(e.currentTarget));
              void perform(async () => {
                await api('login', creds);
              });
            }}
          >
            <h1>Đăng nhập quản trị</h1>
            <label>
              Tài khoản
              <input name="username" required />
            </label>
            <label>
              Mật khẩu
              <input name="password" type="password" required />
            </label>
            <Button primary type="submit">
              Đăng nhập
            </Button>
          </form>
        ) : (
          <>
            <div className="row spread">
              <h1>Kho từ vựng</h1>
              <Button
                onClick={() =>
                  perform(async () =>
                    setJob((await api<{ id: string }>('admin/export', {})).id)
                  )
                }
              >
                Xuất JSON sang MinIO
              </Button>
            </div>
            <p>
              {data.users} tài khoản · {data.total} lượt luyện · {data.words.length} từ
            </p>
            <details>
              <summary style={{ cursor: 'pointer', padding: 16, fontWeight: 700 }}>
                Zinlingo Studio · Học liệu và Media
              </summary>
              <Courses />
              <Studio />
            </details>
            {access.data && <Access view={access.data} />}
            <Defaults />
            <Operations />
            <Billing />
            {job && (
              <aside>
                #{job} ·{' '}
                {status.isError
                  ? 'Không đọc được trạng thái'
                  : status.data?.state || 'Đang chờ'}{' '}
                {status.data?.key}
              </aside>
            )}
            <div className="split">
              <form
                className="box stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  void perform(async () => {
                    await api(
                      'admin/words' + (word.id ? '/' + word.id : ''),
                      word,
                      word.id ? 'PUT' : 'POST'
                    );
                    edit(blank);
                    notice('Đã lưu.');
                  });
                }}
              >
                <div className="row spread">
                  <b>{word.id ? 'Sửa từ' : 'Thêm từ'}</b>
                  <Button onClick={() => edit(blank)}>Tạo mới</Button>
                </div>
                {(['en', 'vi', 'ipa', 'example'] as const).map((k, i) => (
                  <label key={k}>
                    {['Tiếng Anh', 'Nghĩa tiếng Việt', 'Phiên âm IPA', 'Ví dụ'][i]}
                    <input
                      required={k !== 'ipa'}
                      value={word[k]}
                      onChange={(e) => edit({ ...word, [k]: e.target.value })}
                    />
                  </label>
                ))}
                <select
                  aria-label="Chủ đề"
                  value={word.topic}
                  onChange={(e) => edit({ ...word, topic: +e.target.value })}
                >
                  {[vi.t0, vi.t1, vi.t2, vi.t3].map((label, i) => (
                    <option key={i} value={i}>
                      {label}
                    </option>
                  ))}
                </select>
                <label>
                  <input
                    type="checkbox"
                    checked={word.active}
                    onChange={(e) => edit({ ...word, active: e.target.checked })}
                  />{' '}
                  Hiển thị cho học viên
                </label>
                <Button primary type="submit">
                  Lưu từ
                </Button>
              </form>
              <div className="stack">
                <input
                  placeholder="Tìm từ…"
                  value={q}
                  onChange={(e) => search(e.target.value)}
                />
                {data.words
                  .filter((w) =>
                    (w.en + ' ' + w.vi).toLowerCase().includes(q.toLowerCase())
                  )
                  .map((w) => (
                    <Button className="row spread" key={w.id} onClick={() => edit(w)}>
                      {w.en} {!w.active && '· Ẩn'}
                      <span>{w.vi}</span>
                    </Button>
                  ))}
              </div>
            </div>
          </>
        )}
      </main>
      <BuildInfo admin />
    </>
  );
}
