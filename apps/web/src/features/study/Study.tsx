'use client';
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
const icons = ['▤', '♫', '◉', 'ϟ'];
export function Study() {
  const [focus, selectLesson] = React.useState('');
  const {
    t,
    client,
    prefs,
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
                  selectLesson('');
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
              onClick={() => change({ language: prefs.language === 'vi' ? 'en' : 'vi' })}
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
              {prefs.theme === 'dark' ? '☾' : prefs.theme === 'light' ? '☀' : '◐'}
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
        {tab === 5 ? (
          <Media
            lang={prefs.language}
            speak={speak}
            learn={(k) => {
              selectLesson(k);
              setTab(2);
              setTopic(-1);
              if (!me.data) open('login');
            }}
          />
        ) : tab === 4 ? (
          <Plans user={me.data?.username || ''} login={() => open('login')} />
        ) : tab === 0 ? (
          <>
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
          <Academy
            focus={focus}
            clear={() => selectLesson('')}
            key={me.data?.username || 'guest'}
            user={me.data?.username || ''}
            lang={prefs.language}
            login={() => open('login')}
            speak={speak}
          />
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
