import { dictation } from '../i18n/dictation';
import React from 'react';
import { settingsText } from '../i18n/settings';
import { keys, options, type Preferences, type Key } from '../settings';
import type { useSettings } from '../settings/useSettings';
import { Button } from './index';
export function SettingsPanel({
  state,
  admin = false,
  lang = 'vi',
}: {
  state: ReturnType<typeof useSettings>;
  admin?: boolean;
  lang?: 'vi' | 'en';
}) {
  const t = settingsText[lang],
    { data, save, pending, saved, error, reload } = state;
  const label = (v: string | number | boolean) =>
    typeof v === 'boolean'
      ? v
        ? t.yes
        : t.no
      : v === 'system' || v === 'light' || v === 'dark'
        ? t[v]
        : String(v);
  return (
    <section className="stack box">
      <h2>{admin ? t.admin : t.title}</h2>
      <small>{admin ? t.policy : t.note}</small>
      <div role="status">
        {error ? (
          <>
            {t.error} <Button onClick={reload}>{t.reload}</Button>
          </>
        ) : pending ? (
          t.pending
        ) : saved ? (
          t.saved
        ) : (
          ''
        )}
      </div>
      {data && (
        <fieldset
          disabled={pending || error}
          style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}
          className="stack"
        >
          {keys.map((k) => {
            const locked = data.locked.includes(k);
            const display = (v: string | number | boolean) =>
              k === 'difficulty'
                ? dictation[lang].modes[Number(v)]
                : k === 'rate'
                  ? String(v) + '×'
                  : label(v);
            const override = data.values[k] !== undefined;
            const change = (key: Key, raw: string) => {
              const values: Partial<Preferences> = { ...data.values };
              if (!raw) delete values[key];
              else Object.assign(values, { [key]: JSON.parse(raw) });
              save(values);
            };
            return (
              <div className="row spread" key={k}>
                <label htmlFor={'pref-' + k}>{t[k]}</label>
                <div className="row">
                  <select
                    id={'pref-' + k}
                    disabled={locked && !admin}
                    value={override || locked ? JSON.stringify(data.effective[k]) : ''}
                    onChange={(e) => change(k, e.target.value)}
                  >
                    <option value="">
                      {t.inherit}
                      {override ? '' : ' · ' + display(data.effective[k])}
                    </option>
                    {options[k].map((v) => (
                      <option key={String(v)} value={JSON.stringify(v)}>
                        {display(v)}
                      </option>
                    ))}
                  </select>
                  {admin ? (
                    <label>
                      <input
                        type="checkbox"
                        aria-label={t.lock + ' ' + t[k]}
                        checked={locked}
                        onChange={() =>
                          save(
                            data.values,
                            locked
                              ? data.locked.filter((x) => x !== k)
                              : [...data.locked, k]
                          )
                        }
                      />
                      {t.lock}
                    </label>
                  ) : locked ? (
                    <small>{t.locked}</small>
                  ) : null}
                </div>
              </div>
            );
          })}
          <Button onClick={() => save({}, admin ? data.locked : [])}>{t.reset}</Button>
        </fieldset>
      )}
    </section>
  );
}
