import React, { useEffect, useState } from 'react';
import { newer } from '../config/newer';
import { version } from '../config/version';
import releases from '../config/releases.json';
const copy = {
  vi: {
    history: 'Lịch sử phiên bản',
    refresh: 'Tải lại trang',
    message: 'Có bản mới. Hãy lưu công việc trước khi tải lại.',
  },
  en: {
    history: 'Version history',
    refresh: 'Reload page',
    message: 'An update is available. Save your work before reloading.',
  },
};
export function BuildInfo({
  lang = 'vi',
  admin = false,
}: {
  lang?: 'vi' | 'en';
  admin?: boolean;
}) {
  const [update, setUpdate] = useState('');
  const t = copy[lang];
  useEffect(() => {
    const controller = new AbortController();
    let checking = false;
    async function check() {
      if (checking || document.hidden) return;
      checking = true;
      try {
        const response = await fetch('/version.json', {
          cache: 'no-store',
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]),
        });
        if (!response.ok) return;
        const result = await response.json();
        if (!controller.signal.aborted)
          setUpdate(newer(result.version, version) ? result.version : '');
      } catch {
        /* A failed probe must never interrupt a lesson. */
      } finally {
        checking = false;
      }
    }
    void check();
    const timer = setInterval(check, 300000);
    document.addEventListener('visibilitychange', check);
    return () => {
      controller.abort();
      clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, []);
  return (
    <footer style={{ padding: '20px 5%', textAlign: 'center', color: 'var(--muted)' }}>
      <small>
        Zinlingo {admin ? 'Admin ' : ''}v{version}
      </small>
      {admin && (
        <details>
          <summary style={{ cursor: 'pointer' }}>{t.history}</summary>
          {releases.map((row, i) => (
            <p key={row.version}>
              {i === 0 ? (
                'v' + row.version
              ) : (
                <a
                  href={
                    'https://github.com/ng-ductai/zinlingo/releases/tag/v' + row.version
                  }
                >
                  v{row.version}
                </a>
              )}{' '}
              · {row.title}
            </p>
          ))}
          <a href="https://github.com/ng-ductai/zinlingo/releases">GitHub Releases</a>
        </details>
      )}
      {update && (
        <aside role="status">
          v{update} · {t.message}{' '}
          <button type="button" onClick={() => window.location.reload()}>
            {t.refresh}
          </button>
        </aside>
      )}
    </footer>
  );
}
