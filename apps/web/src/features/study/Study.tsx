'use client';
import { AccountActions, Recovery } from './Identity';
import { identity } from '../../../../../packages/i18n/identity';
import { BuildInfo } from '../../../../../packages/ui/BuildInfo';
import { usePreferences } from '../settings/Preferences';
import { SettingsPanel } from '../../../../../packages/ui/SettingsPanel';
import { ContextCards } from './ContextCards';
import { Welcome, Explore } from './Home';
import { Media } from '../media/Media';
import { Academy } from '../academy/Academy';
import React from 'react';
import { Plans } from '../plans/Plans';
import { Button, Logo, Modal } from '../../../../../packages/ui';
import { api } from '../../../../../packages/api-client';
import {
  dayKey,
  schedule,
  normalize,
  shuffle,
} from '../../../../../packages/utils/study';
import type { Word, Profile, Mode } from '../../../../../packages/contracts';
import { useStudySession } from './useStudySession';
const tabs = ['today', 'review', 'course', 'dictionary', 'plans', 'media'];
const modes: Mode[] = ['review', 'dictation', 'speak', 'quiz'];
const icons = [
  'M3 7h15v13H3z M6 3h15v13 M7 12h7 M7 15h4',
  'M3 15v-4a9 9 0 0118 0v4 M3 12h4v8H5a2 2 0 01-2-2z M21 12h-4v8h2a2 2 0 002-2z',
  'M9 5a3 3 0 016 0v6a3 3 0 01-6 0z M5 10a7 7 0 0014 0 M12 17v5 M9 22h6',
  'M14 2L4 14h7l-1 8 10-12h-7z',
];
export function Study() {
  const { config: runtime, cards } = usePreferences();
  const [config, setConfig] = React.useState(false);
  const [focus, selectLesson] = React.useState('');
  const {
    t,
    client,
    prefs,
    settings,
    stop,
    change,
    me,
    bank,
    words,
    p,
    tab,
    setTab,
    topic,
    setTopic,
    q,
    search,
    panel,
    open,
    busy,
    error,
    warn,
    queue,
    i,
    score,
    answer,
    input,
    reveal,
    show,
    choices,
    offset,
    rotate,
    now,
    card,
    due,
    saved,
    fresh,
    today,
    day,
    streak,
    x,
    featured,
    filtered,
    speak,
    close,
    start,
    advance,
    run,
    submit,
    toggle,
  } = useStudySession();
  function info(w: Word) {
    return (
      <>
        <h2 className="big">{w.en}</h2>
        {prefs.ipa && <p>/{w.ipa}/</p>}
        <strong>{w.vi}</strong>
        <p>{w.example}</p>
        <div className="row">
          <Button onClick={() => speak(w.en)}>▷ {t('listen')}</Button>
          <Button onClick={() => speak(w.example)}>▷ Aa</Button>
          <Button disabled={busy} onClick={() => toggle(w)}>
            {card(w)?.saved ? '★ ' + t('saved') : '☆ ' + t('save')}
          </Button>
        </div>
      </>
    );
  }
  function skills(items: Word[]) {
    return (
      <div className="grid4">
        {modes.map((m, j) => (
          <Button className="box tile" key={m} onClick={() => start(m, items)}>
            <i>
              <svg
                aria-hidden="true"
                width="25"
                height="25"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinejoin="round"
                strokeLinecap="round"
              >
                <path d={icons[j]} />
              </svg>
            </i>
            {t(j === 0 ? 'flash' : m)}
            <small>
              {Math.min(items.length, j ? 10 : 15)} {t('cards')}　→
            </small>
          </Button>
        ))}
      </div>
    );
  }
  const courses = (
    <div className="grid4">
      {[0, 1, 2, 3].map((n) => {
        const all = words.filter((w) => w.topic === n),
          count = all.filter((w) => card(w)?.due).length;
        return (
          <Button
            className="box tile"
            key={n}
            onClick={() => {
              setTab(2);
              setTopic(n);
              search('');
            }}
          >
            <small>
              0{n + 1}　/　{count} · {all.length}
            </small>
            {t('t' + n)}
            <progress value={count} max={all.length || 1} />
          </Button>
        );
      })}
    </div>
  );
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [tab, topic]);
  React.useEffect(() => {
    const params = new URLSearchParams(location.search);
    const lesson = params.get('lesson');
    if (lesson && /^[A-Za-z0-9-]{2,48}$/.test(lesson)) {
      go(2, lesson);

    } else if (params.has('course')) {
      setTab(2);
      setTopic(-1);
    }
  }, []);
  React.useEffect(() => {
    if (focus && !me.data && !me.isLoading && new URLSearchParams(location.search).has('lesson')) open('login');
  }, [focus, me.data, me.isLoading]);
  const disabled = (k: keyof typeof prefs) =>
    !!me.data && (!settings.data || settings.pending || settings.data.locked.includes(k));
  const [forgot, setForgot] = React.useState(false);
  const vi = prefs.language === 'vi';
  function go(n: number, id = '') {
    selectLesson(id);
    setTab(n);
    setTopic(-1);
    search('');
  }
  function practice() {
    const pool = [...due, ...shuffle(fresh)];
    start('review', pool.length ? pool : words, 15);
  }
  if (me.isPending || bank.isPending)
    return (
      <main role="status" className="placeholder">
        {t('loading')}
      </main>
    );
  return (
    <>
      <header>
        <section className="row">
          <Logo />
          <nav>
            {tabs.map((key, n) =>
              n === 5 && !runtime?.media ? null : (
                <Button
                  key={key}
                  className={tab === n ? 'active' : ''}
                  onClick={() => {
                    selectLesson('');
                    setTab(n);
                    setTopic(-1);
                    search('');
                  }}
                >
                  {!n && !me.data ? (vi ? 'Trang chủ' : 'Home') : t(key)}
                </Button>
              )
            )}
          </nav>
          <div className="row tools">
            <Button
              aria-pressed={prefs.ipa}
              className={prefs.ipa ? 'active' : ''}
              disabled={disabled('ipa')}
              onClick={() => change({ ipa: !prefs.ipa })}
            >
              IPA
            </Button>
            <select
              aria-label="Accent"
              value={prefs.voice}
              disabled={disabled('voice')}
              onChange={(e) => change({ voice: e.target.value as typeof prefs.voice })}
            >
              <option value="en-US">US</option>
              <option value="en-GB">UK</option>
              <option value="en-AU">AU</option>
            </select>
            <Button
              disabled={disabled('language')}
              onClick={() => change({ language: prefs.language === 'vi' ? 'en' : 'vi' })}
            >
              {prefs.language.toUpperCase()}
            </Button>
            <Button
              aria-label="Theme"
              disabled={disabled('theme')}
              onClick={() =>
                change({
                  theme:
                    prefs.theme === 'system'
                      ? 'dark'
                      : prefs.theme === 'dark'
                        ? 'light'
                        : 'system',
                })
              }
            >
              {prefs.theme === 'dark' ? '☾' : prefs.theme === 'light' ? '☀' : '◐'}
            </Button>
            {me.data && (
              <Button onClick={() => setConfig(true)}>
                {vi ? 'Cài đặt' : 'Settings'}
              </Button>
            )}
            <Button primary onClick={() => open(me.data ? 'profile' : 'login')}>
              {me.data?.username || t('login')}
            </Button>
          </div>
        </section>
      </header>
      {config && me.data && (
        <Modal
          close={() => setConfig(false)}
          label={vi ? 'Đóng cài đặt' : 'Close settings'}
        >
          <SettingsPanel state={settings} lang={prefs.language} />
        </Modal>
      )}
      {!config && me.data && settings.error && (
        <aside role="alert">
          <Button onClick={settings.reload}>
            {vi ? 'Tải lại cài đặt' : 'Reload settings'}
          </Button>
        </aside>
      )}
      <main>
        {runtime && (runtime[prefs.language] || runtime.support) && (
          <aside style={{ overflowWrap: 'anywhere' }}>
            {runtime[prefs.language]}{' '}
            {runtime.support && (
              <a href={'mailto:' + runtime.support}>
                {vi ? 'Liên hệ hỗ trợ' : 'Contact support'}
              </a>
            )}
          </aside>
        )}
        {(bank.isError || me.isError) && (
          <aside>
            {me.data ? t('error') : t('fallback')}{' '}
            <Button onClick={() => location.reload()}>{t('retry')}</Button>
          </aside>
        )}
        {tab !== 0 && (
          <div className="row spread">
            <h1>{topic >= 0 ? t('t' + topic) : t(tabs[tab])}</h1>
            <strong>
              🔥 {streak} {t('streak')}
            </strong>
          </div>
        )}
        {tab === 5 && !runtime?.media ? (
          <p>{vi ? 'Media tạm dừng' : 'Media unavailable'}</p>
        ) : tab === 5 ? (
          <Media
            lang={prefs.language}
            speak={speak}
            learn={(k) => {
              go(2, k);
              const url = new URL(location.href);
              url.searchParams.set('lesson', k);
              history.replaceState(history.state, '', url);
              if (!me.data) open('login');
            }}
          />
        ) : tab === 4 ? (
          <Plans user={me.data?.username || ''} login={() => open('login')} />
        ) : tab === 0 ? (
          <>
            <Welcome
              lang={prefs.language}
              user={me.data?.username || ''}
              go={(id) => go(2, id)}
              register={() => open('register')}
              start={practice}
              label={t('start')}
              streak={streak}
              due={due.length}
            />
            {!me.data && (
              <>
                <h2>{t('skills')}</h2>
                {skills(words)}
                <h2>{t('topics')}</h2>
                {courses}
              </>
            )}
            <section className="hero">
              <div className="box goal">
                <small>{t('goal')}</small>
                <h2>{t('title')}</h2>
                <p>
                  {Math.floor((today?.seconds || 0) / 60)}/{p.profileData?.minutes || 30}{' '}
                  {t('minute')} · {today?.count || 0}/15 {t('cards')}
                </p>
                <progress
                  value={today?.seconds || 0}
                  max={(p.profileData?.minutes || 30) * 60}
                />
                <Button
                  primary
                  onClick={() => {
                    const n = Math.max(1, 15 - ((today?.count || 0) % 15));
                    const pool = [...due, ...shuffle(fresh)];
                    start('review', pool.length ? pool.slice(0, n) : words, n);
                  }}
                >
                  {vi ? 'Luyện thêm' : 'Practice more'} →
                </Button>
                <Button onClick={() => start('review', due)}>
                  {t('due')} ({due.length})
                </Button>
              </div>
              <div className="box">
                <div className="row spread">
                  <small>{t('featured')}</small>
                  <select
                    aria-label={t('auto')}
                    value={prefs.interval}
                    disabled={disabled('interval')}
                    onChange={(e) =>
                      change({ interval: +e.target.value as typeof prefs.interval })
                    }
                  >
                    {[15, 30, 60, 120].map((n) => (
                      <option value={n} key={n}>
                        {n} {t('minute')}
                      </option>
                    ))}
                  </select>
                </div>
                {featured ? (
                  <>
                    <h2 className="big">{featured.en}</h2>
                    {prefs.ipa && <p>/{featured.ipa}/</p>}
                    <b>{featured.vi}</b>
                    <p>{featured.example}</p>
                    <div className="row">
                      <Button onClick={() => speak(featured.en)}>▷ {t('listen')}</Button>
                      <Button onClick={() => start('detail', [featured])}>
                        {t('details')}
                      </Button>
                      <Button aria-label={t('change')} onClick={() => rotate(offset + 1)}>
                        ↻
                      </Button>
                    </div>
                  </>
                ) : (
                  t('empty')
                )}
              </div>
            </section>
            {me.data && (
              <>
                {' '}
                <h2>{t('skills')}</h2>
                {skills(words)}
                <h2>{t('topics')}</h2>
                {courses}
              </>
            )}{' '}
            <h2>{t('week')}</h2>
            <div className="box week">
              {[6, 5, 4, 3, 2, 1, 0].map((n) => (
                <div key={n}>
                  {day(n)}
                  <div style={{ height: 3 + Math.min(100, day(n) * 5) }} />
                  <small>{dayKey(n, now).slice(5)}</small>
                </div>
              ))}
            </div>
            {!me.data && <Explore vi={vi} go={go} register={() => open('register')} />}
          </>
        ) : tab === 2 && topic < 0 ? (
          <Academy
            stop={stop}
            focus={focus}
            clear={() => {
              selectLesson('');
              const url = new URL(location.href);
              url.searchParams.delete('lesson');
              history.replaceState(history.state, '', url);
            }}
            key={me.data?.username || 'guest'}
            user={me.data?.username || ''}
            lang={prefs.language}
            login={() => open('login')}
            speak={speak}
          />
        ) : (
          <>
            {tab === 1 && cards && me.data?.username && (
              <ContextCards
                key={me.data.username}
                user={me.data.username}
                lang={prefs.language}
              />
            )}
            {tab === 1 ? (
              <div className="row">
                <Button primary onClick={() => start('review', due)}>
                  {t('due')} ({due.length})
                </Button>
                <Button onClick={() => start('review', saved)}>
                  {t('saved')} ({saved.length})
                </Button>
              </div>
            ) : topic >= 0 ? (
              skills(filtered)
            ) : (
              <input
                placeholder={t('search')}
                value={q}
                onChange={(e) => search(e.target.value)}
              />
            )}
            <section className="stack">
              {!filtered.length && t('empty')}
              {filtered.map((w) => (
                <Button
                  className="row spread"
                  key={w.id}
                  onClick={() => start('detail', [w])}
                >
                  {w.en}
                  <span>
                    {w.vi} {card(w)?.saved ? '★' : ''}
                  </span>
                </Button>
              ))}
            </section>
          </>
        )}
        {!panel && error && <aside role="alert">{error}</aside>}
      </main>
      <BuildInfo lang={prefs.language} />
      <Recovery lang={prefs.language} forgot={forgot} close={() => setForgot(false)} />
      {panel && (
        <Modal close={close} label={t('close')}>
          <fieldset disabled={busy}>
            {panel === 'profile' ? (
              <>
                <h2>{p.username}</h2>
                <AccountActions lang={prefs.language} profile />
                <Button
                  onClick={() => {
                    open(null);
                    setTab(2);
                    setTopic(-1);
                  }}
                >
                  {t('course')}
                </Button>
                <Button
                  onClick={() =>
                    run(async () => {
                      await api('logout', {});
                      client.setQueryData(['me'], null);
                      open(null);
                    })
                  }
                >
                  {t('logout')}
                </Button>
              </>
            ) : panel === 'login' || panel === 'register' ? (
              <form
                className="stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  const data = Object.fromEntries(new FormData(e.currentTarget));
                  void run(async () => {
                    client.setQueryData(['me'], await api<Profile>(panel, data));
                    await bank.refetch();
                    if (panel === 'register') {
                      setTab(2);
                      setTopic(-1);
                    }
                    open(null);
                  });
                }}
              >
                <h2>{t(panel)}</h2>
                <label>
                  {panel === 'login' ? identity[prefs.language].login : t('username')}
                  <input name="username" autoComplete="username" required />
                </label>
                <label>
                  {t('password')}
                  <input
                    name="password"
                    type="password"
                    minLength={10}
                    maxLength={128}
                    autoComplete={panel === 'login' ? 'current-password' : 'new-password'}
                    required
                  />
                </label>
                <p>
                  {t('rules')} {t('guest')}
                </p>
                <Button primary type="submit">
                  {t(panel)}
                </Button>
                {panel === 'login' && (
                  <AccountActions
                    lang={prefs.language}
                    forgot={() => {
                      open(null);
                      setForgot(true);
                    }}
                  />
                )}
                <Button
                  onClick={() => {
                    warn('');
                    open(panel === 'login' ? 'register' : 'login');
                  }}
                >
                  {t(panel === 'login' ? 'register' : 'login')}
                </Button>
              </form>
            ) : panel === 'empty' ? (
              <h2>{t('empty')}</h2>
            ) : panel === 'done' ? (
              <>
                <h2>{t('finish')}</h2>
                <p>
                  {queue.length} {t('cards')}{' '}
                  {answer ? ' · ' + score + '/' + queue.length + ' ' + t('correct') : ''}
                </p>
                <Button primary onClick={close}>
                  {t('close')}
                </Button>
              </>
            ) : panel === 'detail' ? (
              info(x)
            ) : (
              <>
                <small>
                  {t(panel === 'review' ? 'flash' : panel)} · {i + 1}/{queue.length}
                </small>
                {panel === 'review' ? (
                  reveal ? (
                    <>
                      {info(x)}
                      <div className="row ratings">
                        {[0, 1, 2, 3].map((r) => (
                          <Button key={r} onClick={() => submit(r)}>
                            {t('r' + r)}
                            {!me.data && (
                              <small>
                                {r
                                  ? schedule(card(x)?.days || 0, r).days + ' ' + t('day')
                                  : '10 ' + t('minute')}
                              </small>
                            )}
                          </Button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <>
                      <h2 className="big">{x.en}</h2>
                      {prefs.ipa && <p>/{x.ipa}/</p>}
                      <Button onClick={() => speak(x.en)}>▷ {t('listen')}</Button>{' '}
                      <Button primary onClick={() => show(true)}>
                        {t('flip')}
                      </Button>
                    </>
                  )
                ) : panel === 'speak' ? (
                  <>
                    <h2>{t('repeat')}</h2>
                    {info(x)}
                    <Button primary onClick={() => submit()}>
                      {t('next')} →
                    </Button>
                  </>
                ) : reveal ? (
                  <>
                    <h2>
                      {t(
                        (
                          panel === 'quiz'
                            ? answer === x.vi
                            : normalize(answer) === normalize(x.example)
                        )
                          ? 'correct'
                          : 'wrong'
                      )}
                    </h2>
                    <p>{answer}</p>
                    {info(x)}
                    <Button primary onClick={advance}>
                      {t('next')} →
                    </Button>
                  </>
                ) : panel === 'quiz' ? (
                  <div className="stack">
                    <h2>{x.en}</h2>
                    {choices.map((w) => (
                      <Button
                        key={w.id}
                        onClick={() => {
                          input(w.vi);
                          submit(undefined, w.vi === x.vi);
                        }}
                      >
                        {w.vi}
                      </Button>
                    ))}
                  </div>
                ) : (
                  <form
                    className="stack"
                    onSubmit={(e) => {
                      e.preventDefault();
                      submit(undefined, normalize(answer) === normalize(x.example));
                    }}
                  >
                    <h2>{t('type')}</h2>
                    <Button onClick={() => speak(x.example)}>▷ {t('listen')}</Button>
                    <input
                      autoComplete="off"
                      required
                      value={answer}
                      placeholder={t('answer')}
                      onChange={(e) => input(e.target.value)}
                    />
                    <Button primary type="submit">
                      {t('check')}
                    </Button>
                  </form>
                )}
              </>
            )}
          </fieldset>
          {error && <aside role="alert">{error}</aside>}
        </Modal>
      )}
    </>
  );
}
