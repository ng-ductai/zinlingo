import React from 'react';
import { profiles } from '../../../../../packages/i18n/profiles';

type Props = {
  record: { id: string; version: number; name: string; timezone: string; suspended?: boolean };
  busy: boolean;
  save: (body: object) => void;
};

export function Profile({ record, busy, save }: Props) {
  const t = profiles[/^en(-|$)/i.test(document.documentElement.lang) ? 'en' : 'vi'];
  const { id, version, suspended } = record;
  const kind = suspended === undefined ? 'organization' : 'branch';
  return (
    <div className="stack">
      {!suspended && (
        <form key={version} className="row" onSubmit={event => {
          event.preventDefault();
          const fields = new FormData(event.currentTarget);
          save({ kind, id, version, name: fields.get('name'), timezone: fields.get('timezone') });
        }}>
          <label>{t[kind]}<input name="name" defaultValue={record.name} required maxLength={80} /></label>
          <label>{t.zone}<input name="timezone" defaultValue={record.timezone} required maxLength={80} /></label>
          <button disabled={busy}>{t.save}</button>
        </form>
      )}
      {suspended !== undefined && (
        <button disabled={busy} onClick={() => {
          if (suspended || window.confirm(t.confirm + record.name + '?'))
            save({ kind: 'status', id, version, suspended: !suspended });
        }}>{suspended ? t.resume : t.pause}</button>
      )}
    </div>
  );
}
