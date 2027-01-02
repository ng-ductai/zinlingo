import { Terms } from './Terms';
import { People } from './People';
import { Admissions } from './Admissions';
import { Profile } from './Profile';
import { Directory } from './Directory';
import { Classrooms } from './Classrooms';
import React, { useState } from 'react';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../../../packages/api-client';
import { assignable, type AccessView } from '../../../../../packages/contracts/access';
export type { AccessView };
const labels: Record<string, string> = {
  ADMIN: 'Quản trị hệ thống',
  BRANCH_MANAGER: 'Quản lý chi nhánh',
  TEACHER: 'Giáo viên',
  STUDENT: 'Học viên',
};
export function Access({ view }: { view: AccessView }) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [org, setOrg] = useState('');
  const client = useQueryClient();
  const save = useMutation({
    mutationFn: ({ path, body }: { path: string; body: object }) =>
      api('access/' + path, body),
    onSettled: async () => {
      await client.invalidateQueries({ queryKey: ['access'] });
      await client.invalidateQueries({ queryKey: ['classrooms'] });
      await client.invalidateQueries({ queryKey: ['configAudit'] });
    },
  });
  const update = (body: object) => save.mutate({ path: 'profile', body });
  return (
    <section className="box stack">
      <h2>Phân quyền chi nhánh</h2>
      {view.admin && (
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            const fields = Object.fromEntries(new FormData(e.currentTarget));
            save.mutate({
              path: 'branches',
              body: org ? { ...fields, organizationId: org } : fields,
            });
          }}
        >
          <label>
            Tổ chức
            <select value={org} onChange={(e) => setOrg(e.target.value)}>
              <option value="">Tạo tổ chức mới</option>
              {view.organizations.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name} · {o.id.slice(0, 8)}
                </option>
              ))}
            </select>
          </label>
          {!org && (
            <label>
              Tên tổ chức
              <input required maxLength={80} name="organization" />
            </label>
          )}
          <label>
            Tên chi nhánh
            <input required maxLength={80} name="name" />
          </label>
          <button disabled={save.isPending}>Tạo chi nhánh</button>
        </form>
      )}
      {view.admin && view.organizations.map(o => (
        <details key={o.id}>
          <summary>{o.name} · {o.timezone}</summary>
          <Profile record={o} busy={save.isPending} save={update} />
        </details>
      ))}
      {!view.branches.length && <p>Chưa có chi nhánh trong phạm vi của bạn.</p>}
      {view.branches.map((b) => {
        const options = assignable(b.role);
        return (
          <details key={b.id} onToggle={event => {
            const open = event.currentTarget.open;
            setExpanded(prev => ({ ...prev, [b.id]: open }));
          }}>
            <summary>
              {b.organization} / {b.name} · {labels[b.role]}
            </summary>
            {view.admin && <Profile record={b} busy={save.isPending} save={update} />}
            {!b.suspended && <>
            {b.directory && <Directory branch={b} admin={view.admin} />}
            {!!options.length && (
              <form
                key={b.version}
                className="row"
                onSubmit={(e) => {
                  e.preventDefault();
                  const data = new FormData(e.currentTarget);
                  const role = data.get('role') || null;
                  if (
                    !role &&
                    !window.confirm(
                      'Thu hồi quyền của ' + data.get('username') + ' tại ' + b.name + '?'
                    )
                  )
                    return;
                  save.mutate({
                    path: 'roles',
                    body: {
                      branchId: b.id,
                      version: b.version,
                      username: data.get('username'),
                      role,
                    },
                  });
                }}
              >
                <label>
                  Tên đăng nhập
                  <input name="username" required maxLength={80} />
                </label>
                <label>
                  Vai trò
                  <select name="role" aria-label="Vai trò">
                    {options.map((o) => (
                      <option key={o} value={o}>
                        {labels[o]}
                      </option>
                    ))}
                    <option value="">Thu hồi quyền</option>
                  </select>
                </label>
                <button disabled={save.isPending}>Áp dụng</button>
              </form>
            )}
            {expanded[b.id] && <Roster branch={b} />}
            </>}
          </details>
        );
      })}
      {save.isError ? (
        <p role="alert">Không lưu được. Kiểm tra tài khoản, quyền và dữ liệu mới nhất.</p>
      ) : save.isSuccess ? (
        <p role="status">Đã lưu thay đổi.</p>
      ) : null}
    </section>
  );
}

type Branch = AccessView['branches'][number];
type Page = { members: Branch['members']; next: number | null };

function Roster({ branch }: { branch: Branch }) {
  const roster = useInfiniteQuery({
    queryKey: ['access', 'roster', branch.id, branch.version, branch.role],
    queryFn: ({ pageParam }) => api<Page>('access/roster', {
      branchId: branch.id, offset: pageParam,
    }),
    initialPageParam: 0,
    getNextPageParam: page => page.next,
    gcTime: 0,
    retry: false,
  });
  const members = roster.data?.pages.flatMap(page => page.members) ?? [];
  if (roster.isError) return <button onClick={() => roster.refetch()}>Tải lại danh sách</button>;
  if (roster.isPending) return <p role="status">Đang tải thành viên…</p>;
  return <>
    {members.map(m => <p key={m.username}>{m.username} · {labels[m.role]}</p>)}
    {roster.hasNextPage && (
      <button disabled={roster.isFetching} onClick={() => roster.fetchNextPage()}>
        Tải thêm thành viên
      </button>
    )}
    {branch.role === 'BRANCH_MANAGER' && branch.organizationId && <Admissions key={branch.id} org={branch.organizationId} branch={branch.id} />}
    {branch.role === 'BRANCH_MANAGER' && branch.organizationId && <People key={'people-' + branch.id} org={branch.organizationId} branch={branch.id} />}
    {branch.role === 'BRANCH_MANAGER' && branch.organizationId && <Terms org={branch.organizationId} branch={branch.id} />}
    {branch.role !== 'STUDENT' && <Classrooms branch={{ ...branch, members }} />}
  </>;
}
