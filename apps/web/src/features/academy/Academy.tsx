import { Homework } from './Homework';
import { usePreferences } from '../settings/Preferences';
import { Dictation } from './Dictation';
import { dictation } from '../../../../../packages/i18n/dictation';
import { Courses } from './Courses';
import React, { useState } from 'react';
import { useAcademy } from './useAcademy';
import { levels, Lesson, Run } from '../../../../../packages/contracts/academy';
import { academy } from '../../../../../packages/i18n/academy';
import { api } from '../../../../../packages/api-client';
import { Button as B } from '../../../../../packages/ui';
const colors = ['#087654', '#04787b', '#27639b', '#634892', '#93572b', '#a13955'];
type Props = {
  focus?: string;
  clear?: () => void;
  user: string;
  lang: 'vi' | 'en';
  login: () => void;
  speak: (s: string, repeat?: boolean) => void;
  stop: () => void;
};
export function Academy({ user, lang, login, speak, stop, focus, clear }: Props) {
  const { config } = usePreferences();
  const [missing, setMissing] = useState(false);
  const a = useAcademy(user),
    t = academy[lang],
    { current: c, profile: p } = a;
  React.useEffect(() => {
    if (focus && user && a.book.data && a.catalog.data && !a.catalog.isFetching) {
      const l = a.catalog.data.lessons.find((x) => x.id === focus);
      setMissing(!l);
      if (l) a.start(l);
      clear?.();
    }
  }, [focus, user, a.book.data, a.catalog.data, a.catalog.isFetching]);
  const [test, quiz] = useState<string[] | null>(null),
    [result, suggest] = useState(''),
    [pick, choose] = useState('');
  const [status, message] = useState('');
  if (a.catalog.isError || a.book.isError || a.error)
    return (
      <div role="alert">
        {t.error} <B onClick={() => location.reload()}>{t.refresh}</B>
      </div>
    );
  if (!a.catalog.data || a.book.isLoading) return <p>{t.loading}</p>;
  const { lessons, test: questions } = a.catalog.data;
  const title = (l: Lesson) => (lang === 'vi' ? l.vi : l.title);
  const label = (l: Lesson) =>
    a.pending(l) ? t.resume : a.progress(l) === 3 ? t.again : t.learn;
  const open = (l: Lesson) => (user ? a.start(l) : login());
  const back = () => {
    a.set(undefined);
    window.speechSynthesis?.cancel();
  };
  function row(l: Lesson) {
    const prev = a.past(l),
      steps = a.progress(l);
    return (
      <article className="ac-row" key={l.id}>
        <b>{l.id}</b>
        <div>
          <strong>{title(l)}</strong>
          <p>{l.phrase}</p>
          <progress value={steps} max={3} />
          <small>
            {' '}
            {steps}/3 {steps === 3 ? '✓' : ''}
          </small>
        </div>
        <small>
          {prev.length > 0 && (
            <>
              {t.best} {Math.max(...prev.map((x) => x.score))}/3
            </>
          )}
        </small>
        <B primary={steps !== 3} onClick={() => open(l)}>
          {label(l)} →
        </B>
      </article>
    );
  }
  function summary(r: Run) {
    return (
      <div className="ac-summary">
        {r.answers.map((m, i) => (
          <p key={i}>
            <strong>
              {t.step[i]} · {m.correct ? '✓' : '✗'}
            </strong>
            <br />
            {m.answer}
            {!m.correct && <> → {m.expected}</>}
            <br />
            <B
              onClick={() =>
                a.set({
                  practice: r,
                  lesson: r.snapshot || lessons.find((l) => l.id === r.lesson)!,
                  id: crypto.randomUUID(),
                  started: Date.now(),
                  index: i,
                })
              }
            >
              {t.again} · {t.step[i]}
            </B>
          </p>
        ))}
      </div>
    );
  }
  function settings() {
    const question = test && questions[test.length];
    return (
      <div className="box ac-form">
        <h2>{t.profile}</h2>
        <p>{t.intro}</p>
        {test && question ? (
          <>
            <small>{test.length + 1}/6</small>
            <h2>{question.gap}</h2>
            <div className="row">
              {question.words.map((w) => (
                <B
                  key={w}
                  onClick={() => {
                    const answers = [...test, w];
                    if (answers.length < 6) quiz(answers);
                    else
                      a.run(async () => {
                        const x = await api<{ level: string; score: number }>(
                          'academy/placement',
                          answers
                        );
                        choose(x.level);
                        suggest(x.score + '/6 · ' + x.level);
                        quiz(null);
                      });
                  }}
                >
                  {w}
                </B>
              ))}
            </div>
            <B onClick={() => quiz(null)}>{t.back}</B>
          </>
        ) : (
          <>
            <B onClick={() => quiz([])}>{t.test} →</B> <strong>{result}</strong>
            <p>{t.hint}</p>
            <form
              className="stack"
              onSubmit={(e) => {
                e.preventDefault();
                const d = new FormData(e.currentTarget);
                a.save({
                  name: String(d.get('name')),
                  level: pick || p?.level || 'A1',
                  goal: String(d.get('goal')),
                  minutes: Number(d.get('minutes')),
                });
              }}
            >
              <label>
                {t.name}
                <input
                  name="name"
                  required
                  maxLength={50}
                  defaultValue={p?.name || user}
                />
              </label>
              <label>
                {t.level}{' '}
                <select
                  value={pick || p?.level || 'A1'}
                  onChange={(e) => choose(e.target.value)}
                >
                  {levels.map((l, i) => (
                    <option key={l} value={l}>
                      {l} · {t.levels[i]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t.goal}{' '}
                <select name="goal" defaultValue={p?.goal || 'daily'}>
                  {(['daily', 'work', 'exam'] as const).map((g) => (
                    <option key={g} value={g}>
                      {t[g]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t.minutes}
                <input
                  name="minutes"
                  type="number"
                  required
                  min={5}
                  max={120}
                  defaultValue={p?.minutes || 15}
                />
              </label>
              <B type="submit" primary>
                {t.save}
              </B>
            </form>
            <details>
              <summary>{t.pass}</summary>
              <form
                className="stack"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const f = e.currentTarget;
                  const body = Object.fromEntries(new FormData(f));
                  message('');
                  await a.run(async () => {
                    try {
                      await api('password', body);
                      f.reset();
                      message(t.saved);
                    } catch {
                      message(t.issue);
                    }
                  });
                }}
              >
                <label>
                  {t.old}
                  <input
                    type="password"
                    name="current"
                    required
                    autoComplete="current-password"
                  />
                </label>
                <label>
                  {t.new}
                  <input
                    type="password"
                    name="next"
                    minLength={10}
                    maxLength={128}
                    required
                    autoComplete="new-password"
                  />
                </label>
                <B type="submit">{t.pass}</B>
                <p role="status">{status}</p>
              </form>
            </details>
          </>
        )}
      </div>
    );
  }
  if (c) {
    const l = c.lesson,
      i = c.index,
      f = c.feedback,
      m = f?.answers[i];
    return (
      <fieldset disabled={a.busy} className="box ac-exercise" key={c.id + i}>
        <div className="row spread">
          <B onClick={back}>← {t.back}</B>
          <strong>
            {l.id} · {title(l)}
          </strong>
        </div>
        {c.practice && (
          <p>
            {lang === 'vi'
              ? 'Ôn riêng · không thay đổi điểm'
              : 'Practice only · scores unchanged'}
          </p>
        )}
        <progress value={i + Number(!!f)} max={3} />
        <small>
          {i + 1}/3 · {t.step[i]}
        </small>
        <h2>{i === 0 ? l.phrase : i === 1 ? l.gap : t.step[i]}</h2>
        {m && f ? (
          <div aria-live="polite">
            <p>{m.correct ? '✓ ' + t.right : t.correct + ' · ' + m.expected}</p>
            {c.practice ? (
              <B primary onClick={back}>
                {t.back}
              </B>
            ) : i === 2 ? (
              <>
                <h2>
                  {t.done} · {f.score}/3
                </h2>
                {summary(f)}
                <B primary onClick={back}>
                  {t.back}
                </B>{' '}
                <B onClick={() => a.start(l, c.courseId)}>{t.again}</B>
              </>
            ) : (
              <B
                primary
                onClick={() =>
                  a.set({ ...c, started: Date.now(), index: i + 1, feedback: undefined })
                }
              >
                {t.next} →
              </B>
            )}
          </div>
        ) : i < 2 ? (
          <div className="stack">
            {(i === 0 ? l.options : l.words).map((w) => (
              <B key={w} onClick={() => a.submit(w)}>
                {w}
              </B>
            ))}
          </div>
        ) : (
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              a.submit(String(new FormData(e.currentTarget).get('text')));
            }}
          >
            <B onClick={() => speak(l.audio)}>▷ {t.play}</B>
            <details>
              <summary>{t.show}</summary>
              {l.audio}
            </details>
            <label>
              {t.answer}
              <input name="text" autoComplete="off" maxLength={250} required />
            </label>
            <B type="submit" primary>
              {t.check}
            </B>
          </form>
        )}
      </fieldset>
    );
  }
  const selected = lessons.filter((l) => !a.level || l.level === a.level);
  const found = selected.filter((l) =>
    [l.vi, l.title, l.phrase].join(' ').toLowerCase().includes(a.q.trim().toLowerCase())
  );
  const unfinished = a.runs.find((r) => r.steps < 3);
  const rec =
    unfinished?.snapshot ||
    lessons.find((l) => l.id === unfinished?.lesson) ||
    lessons.find((l) => l.level === p?.level && a.progress(l) < 3);
  return (
    <fieldset disabled={a.busy} className="academy">
      {missing && <p role="status">{{vi: 'Bài này đã được gỡ. Hãy chọn bài khác.', en: 'Lesson unavailable. Choose another lesson.'}[lang]}</p>}
      <div className="row ac-tabs">
        {config?.dictation && (
          <B aria-pressed={a.view === 'dictation'} onClick={() => a.show('dictation')}>
            {dictation[lang].title}
          </B>
        )}
        {(['path', 'free', 'history', 'profile'] as const).map((k) => (
          <B
            key={k}
            aria-pressed={a.view === k}
            className={a.view === k ? 'active' : ''}
            onClick={() => {
              if (!user && ['history', 'profile'].includes(k)) return login();
              a.show(k);
              a.select('');
              a.search('');
            }}
          >
            {t[k]}
          </B>
        ))}
      </div>
      {config?.dictation && a.view === 'dictation' ? (
        <Dictation
          stop={stop}
          key={user}
          user={user}
          lessons={lessons}
          lang={lang}
          speak={speak}
        />
      ) : a.view === 'profile' ? (
        settings()
      ) : a.view === 'history' ? (
        <section className="box">
          <h2>{t.history}</h2>
          {!a.runs.length && <p>{t.empty}</p>}
          {a.runs.map((r) => {
            const l = r.snapshot || lessons.find((x) => x.id === r.lesson)!;
            return (
              <div className="ac-log" key={r.id}>
                <div className="row spread">
                  <strong>
                    {l.id} · {title(l)} · {r.score}/{r.steps}
                  </strong>
                  <small>
                    {new Date(r.updatedAt).toLocaleString(
                      lang === 'vi' ? 'vi-VN' : 'en-GB',
                      { timeZone: 'Asia/Ho_Chi_Minh' }
                    )}{' '}
                    · {r.steps === 3 ? t.done : t.resume}
                  </small>
                  <B
                    disabled={!a.pending(l) && !lessons.some((x) => x.id === l.id)}
                    onClick={() => open(lessons.find((x) => x.id === l.id) || l)}
                  >
                    {a.pending(l) ? t.resume : t.again}
                  </B>
                </div>
                <details>
                  <summary>{t.answer}</summary>
                  {summary(r)}
                </details>
              </div>
            );
          })}
        </section>
      ) : a.view === 'free' ? (
        <section className="box">
          <div className="row">
            <select
              aria-label={t.level}
              value={a.level}
              onChange={(e) => a.select(e.target.value)}
            >
              <option value="">{t.all}</option>
              {levels.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
            <input
              style={{ flex: 1 }}
              aria-label={t.search}
              placeholder={t.search}
              value={a.q}
              onChange={(e) => a.search(e.target.value)}
            />
          </div>
          {found.length ? found.map(row) : <p>{t.none}</p>}
        </section>
      ) : a.level ? (
        <section className="box">
          <B onClick={() => a.select('')}>← {t.path}</B>
          <h2>
            {a.level} · {t.titles[levels.findIndex((x) => x === a.level)]}
          </h2>
          {selected.map(row)}
        </section>
      ) : (
        <>
          <div className="ac-hero">
            <div>
              <small>{p ? p.name + ' · ' + p.minutes + ' ' + t.day : t.path}</small>
              <h2>{rec ? rec.level + ' · ' + title(rec) : p ? t.done : t.intro}</h2>
              <span>
                {lessons.filter((l) => a.progress(l) === 3).length}/{lessons.length}{' '}
                {t.completed}
              </span>
            </div>
            {!user ? (
              <B onClick={login}>{t.login}</B>
            ) : !p ? (
              <B onClick={() => a.show('profile')}>{t.profile} →</B>
            ) : rec ? (
              <B onClick={() => open(rec)}>{label(rec)} →</B>
            ) : (
              <B onClick={() => a.show('history')}>{t.history}</B>
            )}
          </div>
          {user && (
            <Homework
              user={user}
              lang={lang}
              lessons={lessons}
              runs={a.runs}
              start={a.start}
            />
          )}
          {user && <Courses user={user} lang={lang} lessons={lessons} start={a.start} />}
          <div className="ac-levels">
            {levels.map((level, i) => {
              const list = lessons.filter((l) => l.level === level),
                pct = !list.length
                  ? 0
                  : Math.round(
                      (100 * list.reduce((s, l) => s + a.progress(l), 0)) /
                        (3 * list.length)
                    );
              return (
                <B
                  key={level}
                  className="ac-card"
                  style={{ '--tone': colors[i] } as React.CSSProperties}
                  onClick={() => a.select(level)}
                >
                  <span className="row spread">
                    <b>{level}</b>
                    <small>{p?.level === level ? '★ ' + t.recommend : t.levels[i]}</small>
                  </span>
                  <strong>{t.titles[i]}</strong>
                  <span className="ac-desc">{list.map(title).join(' · ')}</span>
                  <span className="row spread">
                    <small>
                      {list.filter((l) => a.progress(l) === 3).length}/{list.length}{' '}
                      {t.lessons}
                    </small>
                    {pct}%
                  </span>
                  <progress max={100} value={pct} />
                  <span>{pct === 100 ? t.again : pct ? t.resume : t.learn} →</span>
                </B>
              );
            })}
          </div>
        </>
      )}
    </fieldset>
  );
}
