import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../../../packages/api-client';
import { directoryPageSize, type AccessView, type DirectoryEntry } from '../../../../../packages/contracts/access';
import { directory } from '../../../../../packages/i18n/directory';

type Branch = AccessView['branches'][number];
export function Directory({ branch, admin }: { branch: Branch; admin: boolean }) {
  const language = typeof document === 'undefined' ? 'vi' : document.documentElement.lang;
  const t = directory[/^en(-|$)/i.test(language) ? 'en' : 'vi'];
  const client = useQueryClient();
  const [filter, setFilter] = useState({ search: '', status: '', offset: 0 });
  const [open, setOpen] = useState(false);
  const rows = useQuery({
    queryKey: ['directory', branch.id, branch.version, admin, branch.showStatus, filter],
    enabled: open,
    gcTime: 0,
    retry: false,
    queryFn: () => api<DirectoryEntry[]>('access/directory', {
      branchId: branch.id, search: filter.search, offset: filter.offset,
      ...(filter.status ? { locked: filter.status === 'locked' } : {}),
    }),
  });
  const change = useMutation({
    mutationFn: (body: object) => api('access/configure', {
      branchId: branch.id, version: branch.version, ...body,
    }),
    onSettled: async () => {
      await Promise.all(['access','directory','configAudit'].map(key =>
        client.invalidateQueries({ queryKey: [key] })));
    },
  });
  const busy = change.isPending;
  return <section className="stack">
    <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{t.title}</button>
    {open && <>
      <form className="row" onSubmit={event => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        setFilter({ search: String(fields.get('search') || ''), status: String(fields.get('status') || ''), offset: 0 });
      }}>
        <label>{t.user}<input name="search" maxLength={80}/></label>
        {branch.showStatus && <select name="status" aria-label={t.all}>
          <option value="">{t.all}</option><option value="active">{t.active}</option><option value="locked">{t.locked}</option>
        </select>}
        <button>{t.search}</button>
      </form>
      {(rows.isError || change.isError) && <aside role="alert">{t.error}</aside>}
      {rows.isSuccess && !rows.data.length && <p>{t.empty}</p>}
      {rows.data?.map(({username, role, locked, policyName}) =>
        <div className="row" key={username}>
          <strong>{username}</strong> {role} {locked === undefined ? '' : locked ? t.locked : t.active}
          {admin && <>
            <select aria-label={t.role + ' ' + username} disabled={busy} value={policyName ?? ''}
              onChange={e => change.mutate({ action:'grant', username, policyName:e.target.value || null })}>
              <option value="">{t.none}</option>
              {branch.policies?.map(p => <option key={p.name}>{p.name}</option>)}
            </select>
            <button disabled={busy} onClick={() => {
              if (window.confirm([locked ? t.unlock : t.lock, username, t.confirm].join(' ')))
                change.mutate({ action:'lock', username, locked:!locked });
            }}>{locked ? t.unlock : t.lock}</button>
          </>}
        </div>)}
      <div className="row">
        <button disabled={!filter.offset} onClick={() => setFilter({...filter, offset:filter.offset - directoryPageSize})}>{t.prev}</button>
        <button disabled={rows.data?.length !== directoryPageSize} onClick={() => setFilter({...filter, offset:filter.offset + directoryPageSize})}>{t.next}</button>
      </div>
      {admin && <>
        <form className="row" onSubmit={e => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          change.mutate({ action:'policy', name:data.get('name'), showStatus:data.has('status') });
        }}>
          <label>{t.role}<input name="name" required maxLength={80}/></label>
          <label><input type="checkbox" name="status"/>{t.status}</label>
          <button disabled={busy}>{t.save}</button>
        </form>
        {branch.policies?.map(p => <div className="row" key={p.name}>
          {p.name}
          <label><input type="checkbox" checked={p.showStatus} disabled={busy}
            onChange={() => change.mutate({action:'policy',name:p.name,showStatus:!p.showStatus})}/>{t.status}</label>
          <button disabled={busy} onClick={() => change.mutate({action:'policy',name:p.name,showStatus:null})}>{t.remove}</button>
        </div>)}
      </>}
    </>}
  </section>;
}
