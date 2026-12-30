import { usePreferences } from '../settings/Preferences';
import React, { useEffect, useState, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '../../../../../packages/api-client/index';
import { shuffle, dayKey } from '../../../../../packages/utils/study';
import type { Word, Profile, Mode, Result } from '../../../../../packages/contracts';
import sample from '../../../../../packages/database/words.json';
import { useStudy } from './store';
const fallback = sample.map((x) => ({ ...x, id: x.en, active: true }));
type Panel = Mode | 'login' | 'register' | 'detail' | 'done' | 'empty' | 'profile' | null;
export function useStudySession() {
  const t = useTranslations(),
    client = useQueryClient();
  const { guest, record, save } = useStudy();
  const { prefs, settings, me, change } = usePreferences();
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
  const card = (x: Word) => p.cards.find((c) => c.wordId === (me.data ? x.id : x.en));
  const due = words.filter((x) => {
    const d = card(x)?.due;
    return d && Date.parse(d) <= now;
  });
  const saved = words.filter((x) => card(x)?.saved);
  const fresh = words.filter((x) => !card(x)?.due);
  const today = p.days.find((d) => d.day === dayKey(0, now));
  const day = (n: number) => p.days.find((d) => d.day === dayKey(n, now))?.count || 0;
  let streak = 0;
  const activeDay = (n: number) =>
    p.days.some((d) => d.day === dayKey(n, now) && (d.seconds > 0 || d.count > 0));
  for (let n = activeDay(0) ? 0 : 1; activeDay(n); n++) streak++;
  const x = queue[i];
  const featured =
    words[(Math.floor(now / 60000 / prefs.interval) * 17 + offset) % words.length];
  const filtered =
    tab === 1
      ? saved
      : words.filter(
          (w) =>
            (topic < 0 || topic === w.topic) &&
            (w.en + ' ' + w.vi).toLocaleLowerCase().includes(q.toLowerCase().trim())
        );
  const playback = useRef(0);
  const pause = useRef<number | undefined>(undefined);
  const stop = () => {
    playback.current++;
    window.clearTimeout(pause.current);
    window.speechSynthesis?.cancel();
  };
  useEffect(() => () => stop(), [me.data?.username]);
  function speak(text: string, repeat = false) {
    if (!window.speechSynthesis) {
      warn(t('voice'));
      return;
    }
    stop();
    const id = playback.current;
    let remaining = repeat ? prefs.repeats : 1;
    function play() {
      if (playback.current !== id) return;
      const u = new SpeechSynthesisUtterance(text);
      u.onend = () => {
        if (playback.current === id && --remaining > 0)
          pause.current = window.setTimeout(play, prefs.pause * 1000);
      };
      u.lang = prefs.voice;
      u.rate = prefs.rate;
      u.onerror = (e) => {
        if (!['interrupted', 'canceled'].includes(e.error)) warn(t('voice'));
      };
      window.speechSynthesis.speak(u);
    }
    play();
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
    options(shuffle([w, ...shuffle(words.filter((a) => a.vi !== w.vi)).slice(0, 3)]));
    if (mode === 'dictation') speak(w.example);
  }
  function start(mode: Panel, items = words, limit = mode === 'review' ? 15 : 10) {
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
    } catch (err) {
      warn(t((err as Error).message === '403' ? 'quota' : 'error'));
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
      if (me.data) client.setQueryData(['me'], await api<Profile>('results', r));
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
  return {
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
  };
}
