import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button, Modal } from '../../../../../packages/ui';
import { api } from '../../../../../packages/api-client';
import { identity } from '../../../../../packages/i18n/identity';
import type {
  IdentityStatus,
  IdentityAction,
} from '../../../../../packages/contracts/identity';
type Props = { lang: 'vi' | 'en' };
export function AccountActions({
  lang,
  profile = false,
  forgot,
}: { profile?: boolean; forgot?: () => void } & Props) {
  const t = identity[lang];
  const [msg, set] = React.useState('');
  const { data, refetch } = useQuery({
    queryKey: ['identity', profile],
    queryFn: () =>
      api<Partial<IdentityStatus>>('identity/' + (profile ? 'status' : 'providers')),
    gcTime: 0,
    retry: false,
  });
  async function google() {
    try {
      const { url } = await api<{ url: string }>('identity/google/start', {});
      sessionStorage.setItem(
        'zin-google',
        JSON.stringify({
          state: new URL(url).searchParams.get('state'),
          mode: profile ? 'link' : 'login',
        })
      );
      location.assign(url);
    } catch {
      set(t.fail);
    }
  }
  return (
    <>
      {profile &&
        (data?.verifiedEmail ? (
          <p>{data.verifiedEmail}</p>
        ) : data?.mailEnabled ? (
          <form
            className="stack"
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              set(t.wait);
              try {
                await api('identity/verify', Object.fromEntries(new FormData(form)));
                form.reset();
                set(t.sent);
              } catch {
                set(t.fail);
              }
            }}
          >
            <label>
              {t.email}
              <input name="email" type="email" required autoComplete="email" />
            </label>
            <label>
              {t.pass}
              <input
                type="password"
                autoComplete="current-password"
                required
                name="password"
              />
            </label>
            <Button disabled={msg === t.wait} type="submit">
              {t.verify}
            </Button>
          </form>
        ) : data ? (
          <p>{t.off}</p>
        ) : null)}
      {profile && data && (
        <>
          <p>
            {t.sessions} · {data.sessions}
          </p>
          {(data.sessions ?? 0) > 1 && (
            <Button
              onClick={async () => {
                try {
                  await api('identity/revoke-others', {});
                  await refetch();
                } catch {
                  set(t.fail);
                }
              }}
            >
              {t.revoke}
            </Button>
          )}
        </>
      )}
      {forgot && data?.mailEnabled && <Button onClick={forgot}>{t.forgot}</Button>}
      {data?.googleLinked ? (
        <p>{t.linked}</p>
      ) : (
        data?.googleEnabled &&
        (!profile || data.verifiedEmail) && (
          <Button onClick={google}>{profile ? t.link : t.google}</Button>
        )
      )}
      <small role="status">{msg}</small>
    </>
  );
}
export function Recovery({
  lang,
  close,
  forgot,
}: { close: () => void; forgot: boolean } & Props) {
  const t = identity[lang];
  const [action, choose] = React.useState<IdentityAction | 'google' | null>(null);
  const [msg, set] = React.useState('');
  const token = React.useRef('');
  React.useEffect(() => {
    const hash = new URLSearchParams(location.hash.slice(1));
    for (const op of ['verify', 'reset'] as const)
      if (hash.has(op)) {
        token.current = hash.get(op)!;
        choose(op);
        history.replaceState(null, '', location.pathname);
        return;
      }
    const q = new URLSearchParams(location.search);
    const value = sessionStorage.getItem('zin-google');
    if (!value || !q.has('state')) return;
    sessionStorage.removeItem('zin-google');
    history.replaceState(null, '', location.pathname);
    choose('google');
    const { state, mode } = JSON.parse(value);
    if (q.get('state') !== state || !q.get('code') || !['login', 'link'].includes(mode)) {
      set(t.fail);
      return;
    }
    set(t.wait);
    void api('identity/google/' + mode, { state, code: q.get('code') })
      .then(() => location.reload())
      .catch(() => set(t.fail));
  }, []);
  if (!action && !forgot) return null;
  const title = action === 'google' ? t.google : action ? t[action] : t.recover;
  return (
    <Modal
      label={lang === 'vi' ? 'Đóng' : 'Close'}
      close={() => {
        if (msg === t.done) {
          location.reload();
          return;
        }
        choose(null);
        set('');
        token.current = '';
        close();
      }}
    >
      <form
        className="stack"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const body = Object.fromEntries(new FormData(form));
          set(t.wait);
          try {
            if (action)
              await api('identity/confirm', {
                ...body,
                token: token.current,
                purpose: action,
              });
            else await api('identity/recovery', body);
            form.reset();
            set(action ? t.done : t.sent);
            if (action === 'reset') token.current = '';
          } catch {
            set(t.fail);
          }
        }}
      >
        <h2>{title}</h2>
        {msg !== t.done && msg !== t.sent && action !== 'google' && (
          <>
            {!action && (
              <label>
                {t.email}
                <input type="email" name="email" required autoComplete="email" />
              </label>
            )}
            {action === 'reset' && (
              <label>
                {t.next}
                <input
                  type="password"
                  required
                  name="password"
                  minLength={10}
                  maxLength={128}
                  autoComplete="new-password"
                />
              </label>
            )}
            <Button primary disabled={msg === t.wait} type="submit">
              {title}
            </Button>
          </>
        )}
        <p role="status">{msg}</p>
      </form>
    </Modal>
  );
}
