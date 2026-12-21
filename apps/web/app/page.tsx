'use client';
import React, { useEffect, useState, useRef } from 'react';
import { NextIntlClientProvider, useTranslations } from 'next-intl';
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { vi, en } from '../../../packages/i18n';
import { Button, Logo, Modal } from '../../../packages/ui';
import { api } from '../../../packages/config/api';
import {
  normalize,
  shuffle,
  dayKey,
  schedule,
} from '../../../packages/utils/study';
import type { Word, Profile, Mode, Result } from '../../../packages/types';
import sample from '../../../packages/database/words.json';
import { useStudy } from './store';
const fallback = sample.map((x) => ({ ...x, id: x.en, active: true }));
const tabs = ['today', 'review', 'course', 'dictionary'];
const modes: Mode[] = ['review', 'dictation', 'speak', 'quiz'];
const icons = ['▤', '♫', '◉', 'ϟ'];
type Panel =
  | Mode
  | 'login'
  | 'register'
  | 'detail'
  | 'done'
  | 'empty'
  | 'profile'
  | null;
export default function Home() {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: false, refetchOnWindowFocus: false },
        },
      })
  );
  const { language, theme } = useStudy((s) => s.prefs);
  const [ready, set] = useState(false);
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dataset.theme = theme;
    set(true);
  }, [language, theme]);
  if (!ready)
    return (
      <main>
        <Logo />
      </main>
    );
  return (
    <QueryClientProvider client={client}>
      <NextIntlClientProvider
        locale={language}
        timeZone="Asia/Ho_Chi_Minh"
        messages={language === 'vi' ? vi : en}
      >
        <Study />
      </NextIntlClientProvider>
    </QueryClientProvider>
  );
}
function Study() {
  const t = useTranslations(),
    client = useQueryClient();
  const { prefs, change, guest, record, save } = useStudy();
  const me = useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      try {
        return await api<Profile>('me');
      } catch (e) {
        if ((e as Error).message === '401') return null;
        throw e;
      }
    },
  });
  const bank = useQuery({
    queryKey: ['words'],
    queryFn: () => api<Word[]>('words'),
  });
  const words: Word[] = bank.data ?? (me.data ? [] : fallback);
  const p: Profile = me.data || guest;
  const [tab, setTab] = useState(0),
    [topic, setTopic] = useState(-1),
    [q, search] = useState('');
  const [panel, open] = useState<Panel>(null),
    [busy, wait] = useState(false),
    [error, warn] = useState('');
  const [queue, setQueue] = useState<Word[]>([]),
    [i, index] = useState(0),
    [score, points] = useState(0);
  const [answer, input] = useState(''),
    [reveal, show] = useState(false),
    [choices, options] = useState<Word[]>([]);
  const [offset, rotate] = useState(0),
    [now, clock] = useState(Date.now);
  const started = useRef(0);
  useEffect(() => {
    const timer = setInterval(() => clock(Date.now()), 15000);
    return () => clearInterval(timer);
  }, []);
  const card = (x: Word) =>
    p.cards.find((c) => c.wordId === (me.data ? x.id : x.en));
  const due = words.filter((x) => {
    const d = card(x)?.due;
    return d && Date.parse(d) <= now;
  });
  const saved = words.filter((x) => card(x)?.saved);
  const fresh = words.filter((x) => !card(x)?.due);
  const today = p.days.find((d) => d.day === dayKey(0, now));
  const day = (n: number) =>
    p.days.find((d) => d.day === dayKey(n, now))?.count || 0;
  let streak = 0;
  for (let n = day(0) ? 0 : 1; day(n); n++) streak++;
  const x = queue[i];
  const featured =
    words[
      (Math.floor(now / 60000 / prefs.interval) * 17 + offset) % words.length
    ];
  const filtered =
    tab === 1
      ? saved
      : words.filter(
          (w) =>
            (topic < 0 || topic === w.topic) &&
            (w.en + ' ' + w.vi)
              .toLocaleLowerCase()
              .includes(q.toLowerCase().trim())
        );
  const stop = () => window.speechSynthesis?.cancel();
  function speak(text: string) {
    if (!window.speechSynthesis) {
      warn(t('voice'));
      return;
    }
    stop();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = prefs.voice;
    u.rate = 0.85;
    u.onerror = (e) => {
      if (!['interrupted', 'canceled'].includes(e.error)) warn(t('voice'));
    };
    window.speechSynthesis.speak(u);
  }
  function close() {
    if (!busy) {
      open(null);
      stop();
      warn('');
      clock(Date.now());
    }
  }
  function prepare(w: Word, n: number, mode: Panel) {
    stop();
    started.current = Date.now();
    index(n);
    show(false);
    input('');
    warn('');
    options(
      shuffle([w, ...shuffle(words.filter((a) => a.vi !== w.vi)).slice(0, 3)])
    );
    if (mode === 'dictation') speak(w.example);
  }
  function start(
    mode: Panel,
    items = words,
    limit = mode === 'review' ? 15 : 10
  ) {
    const pack = shuffle(items).slice(0, limit);
    if (!pack.length) {
      open('empty');
      return;
    }
    setQueue(pack);
    points(0);
    open(mode);
    prepare(pack[0], 0, mode);
  }
  function advance() {
    if (i + 1 === queue.length) {
      stop();
      open('done');
    } else prepare(queue[i + 1], i + 1, panel);
  }
  async function run(action: () => Promise<void>) {
    wait(true);
    warn('');
    try {
      await action();
    } catch {
      warn(t('error'));
    } finally {
      wait(false);
    }
  }
  function submit(rating?: number, correct?: boolean) {
    const r: Result = {
      wordId: me.data ? x.id : x.en,
      mode: panel as Mode,
      rating,
      correct,
      seconds: Math.min(300, Math.round((Date.now() - started.current) / 1000)),
    };
    void run(async () => {
      if (me.data)
        client.setQueryData(['me'], await api<Profile>('results', r));
      else record(r);
      if (correct !== undefined) {
        if (correct) points(score + 1);
        show(true);
      } else advance();
    });
  }
  function toggle(w: Word) {
    const saved = !card(w)?.saved;
    void run(async () => {
      if (me.data)
        client.setQueryData(
          ['me'],
          await api<Profile>('saved/' + w.id, { saved }, 'PUT')
        );
      else save(w.en, saved);
    });
  }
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
            <i>{icons[j]}</i>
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
  if (me.isPending || bank.isPending) return <main>{t('loading')}</main>;
  return (
    <>
      <header>
        <section className="row">
          <Logo />
          <nav>
            {tabs.map((key, n) => (
              <Button
                key={key}
                className={tab === n ? 'active' : ''}
                onClick={() => {
                  setTab(n);
                  setTopic(-1);
                  search('');
                }}
              >
                {t(key)}
              </Button>
            ))}
          </nav>
          <div className="row tools">
            <Button
              aria-pressed={prefs.ipa}
              className={prefs.ipa ? 'active' : ''}
              onClick={() => change({ ipa: !prefs.ipa })}
            >
              IPA
            </Button>
            <select
              aria-label="Accent"
              value={prefs.voice}
              onChange={(e) => change({ voice: e.target.value })}
            >
              <option value="en-US">US</option>
              <option value="en-GB">UK</option>
            </select>
            <Button
              onClick={() =>
                change({ language: prefs.language === 'vi' ? 'en' : 'vi' })
              }
            >
              {prefs.language.toUpperCase()}
            </Button>
            <Button
              aria-label="Theme"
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
              {prefs.theme === 'dark'
                ? '☾'
                : prefs.theme === 'light'
                ? '☀'
                : '◐'}
            </Button>
            <Button primary onClick={() => open(me.data ? 'profile' : 'login')}>
              {me.data?.username || t('login')}
            </Button>
          </div>
        </section>
      </header>
      <main>
        {(bank.isError || me.isError) && (
          <aside>
            {me.data ? t('error') : t('fallback')}{' '}
            <Button onClick={() => location.reload()}>{t('retry')}</Button>
          </aside>
        )}
        <div className="row spread">
          <h1>{topic >= 0 ? t('t' + topic) : t(tabs[tab])}</h1>
          <strong>
            🔥 {streak} {t('streak')}
          </strong>
        </div>
        {tab === 0 ? (
          <>
            <section className="hero">
              <div className="box goal">
                <small>{t('goal')}</small>
                <h2>{t('title')}</h2>
                <p>
                  {Math.floor((today?.seconds || 0) / 60)}/30 {t('minute')} ·{' '}
                  {today?.count || 0}/15 {t('cards')}
                </p>
                <progress value={today?.seconds || 0} max="1800" />
                <Button
                  primary
                  onClick={() => {
                    const n = Math.max(1, 15 - ((today?.count || 0) % 15));
                    const pool = [...due, ...shuffle(fresh)];
                    start('review', pool.length ? pool.slice(0, n) : words, n);
                  }}
                >
                  ▶　{t('start')}　→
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
                    onChange={(e) => change({ interval: +e.target.value })}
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
                      <Button onClick={() => speak(featured.en)}>
                        ▷ {t('listen')}
                      </Button>
                      <Button onClick={() => start('detail', [featured])}>
                        {t('details')}
                      </Button>
                      <Button
                        aria-label={t('change')}
                        onClick={() => rotate(offset + 1)}
                      >
                        ↻
                      </Button>
                    </div>
                  </>
                ) : (
                  t('empty')
                )}
              </div>
            </section>
            <h2>{t('skills')}</h2>
            {skills(words)}
            <h2>{t('topics')}</h2>
            {courses}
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
          </>
        ) : tab === 2 && topic < 0 ? (
          courses
        ) : (
          <>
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
      {panel && (
        <Modal close={close} label={t('close')}>
          <fieldset disabled={busy}>
            {panel === 'profile' ? (
              <>
                <h2>{p.username}</h2>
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
                  const data = Object.fromEntries(
                    new FormData(e.currentTarget)
                  );
                  void run(async () => {
                    client.setQueryData(
                      ['me'],
                      await api<Profile>(panel, data)
                    );
                    await bank.refetch();
                    open(null);
                  });
                }}
              >
                <h2>{t(panel)}</h2>
                <label>
                  {t('username')}
                  <input name="username" autoComplete="username" required />
                </label>
                <label>
                  {t('password')}
                  <input
                    name="password"
                    type="password"
                    minLength={10}
                    maxLength={128}
                    autoComplete={
                      panel === 'login' ? 'current-password' : 'new-password'
                    }
                    required
                  />
                </label>
                <p>
                  {t('rules')} {t('guest')}
                </p>
                <Button primary type="submit">
                  {t(panel)}
                </Button>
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
                  {answer
                    ? ' · ' + score + '/' + queue.length + ' ' + t('correct')
                    : ''}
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
                  {t(panel === 'review' ? 'flash' : panel)} · {i + 1}/
                  {queue.length}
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
                                  ? schedule(card(x)?.days || 0, r).days +
                                    ' ' +
                                    t('day')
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
                      <Button onClick={() => speak(x.en)}>
                        ▷ {t('listen')}
                      </Button>{' '}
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
                      submit(
                        undefined,
                        normalize(answer) === normalize(x.example)
                      );
                    }}
                  >
                    <h2>{t('type')}</h2>
                    <Button onClick={() => speak(x.example)}>
                      ▷ {t('listen')}
                    </Button>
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
