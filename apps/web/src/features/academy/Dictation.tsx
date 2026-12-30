import { usePreferences } from '../settings/Preferences';
import { Lookup } from '../study/ContextCards';
import React, { useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { api } from '../../../../../packages/api-client';
import type { Lesson } from '../../../../../packages/contracts/academy';
import { tokens, type Grade } from '../../../../../packages/contracts/dictation';
import { dictation } from '../../../../../packages/i18n/dictation';
import { gloss } from '../../../../../packages/i18n/english-glosses';
import { Button as B } from '../../../../../packages/ui';
type Props = {
  stop: () => void;
  user: string;
  lang: 'vi' | 'en';
  lessons: Lesson[];
  speak: (s: string, repeat?: boolean) => void;
};
const palette = [
  '#245488',
  '#186346',
  '#854610',
  '#664099',
  '#8a354a',
  '#005a69',
  '#754424',
  '#503595',
  '#225460',
  '#634452',
];
function useBookmarks(user: string) {
  const key = 'zinlingo:hard:' + encodeURIComponent(user || 'guest');
  const [temporary, warn] = useState(false);
  const [saved, set] = useState<string[]>(() => {
    try {
      const a = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(a)) return a.filter((k) => typeof k === 'string');
    } catch {}
    return [];
  });
  function toggle(id: string) {
    const next = saved.includes(id) ? saved.filter((k) => k !== id) : [...saved, id];
    set(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      warn(true);
    }
  }
  return { saved, toggle, temporary };
}
export function Dictation({ user, lang, lessons, speak, stop }: Props) {
  const { prefs, settings } = usePreferences();
  const t = dictation[lang],
    { saved, toggle, temporary } = useBookmarks(user);
  const [only, filter] = useState(false),
    [selected, select] = useState(''),
    [modeChoice, change] = useState<number>(),
    [colorChoice, paint] = useState<boolean>();
  const frozen = (key: 'difficulty' | 'colors') => settings.data?.locked.includes(key);
  const color = frozen('colors') ? prefs.colors : (colorChoice ?? prefs.colors);
  const mode = frozen('difficulty') ? prefs.difficulty : (modeChoice ?? prefs.difficulty);
  const [drafts, save] = useState<Record<string, string[]>>({});
  const lines = lessons
    .flatMap((l) =>
      (l.segments ?? []).map((s, index) => ({
        ...s,
        index,
        edition: l.edition,
        id: l.edition + '#' + index,
        title: l.level + ' · ' + (lang === 'vi' ? l.vi : l.title),
      }))
    )
    .filter((s) => s.edition && tokens(s.en).length && (!only || saved.includes(s.id)));
  const pos = Math.max(
      0,
      lines.findIndex((s) => s.id === selected)
    ),
    line = lines[pos];
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const grade = useMutation({
    mutationFn: (body: { edition: string; index: number; answer: string }) =>
      api<Grade>('grading/attempts', body),
  });
  useEffect(() => () => stop(), [line?.id]);
  const reset = () => {
    grade.reset();
  };
  const go = (i: number) => {
    select(lines[i].id);
    reset();
  };
  const header = (
    <div className="row spread">
      <h2>{t.title}</h2>
      <B
        aria-pressed={only}
        onClick={() => {
          filter(!only);
          select('');
          reset();
        }}
      >
        {only ? t.all : '★ ' + t.saved}
      </B>
    </div>
  );
  if (!line)
    return (
      <section className="box">
        {header}
        <p>{t.empty}</p>
      </section>
    );
  const words = tokens(line.en),
    answer = drafts[line.id] ?? [],
    marked = saved.includes(line.id);
  function write(next: string[]) {
    save((prev) => ({ ...prev, [line.id]: next }));
    reset();
  }
  function focus(i: number) {
    refs.current[i]?.focus();
  }
  const count = Math.max(words.length, answer.length);
  const result = grade.data;
  function submit() {
    const text = answer.join(' ').trim();
    if (text && line.edition && !grade.isPending)
      grade.mutate({ edition: line.edition, index: line.index, answer: text });
  }
  return (
    <section className="box dictation">
      {header}
      <div className="row spread">
        <select
          aria-label={t.line}
          value={line.id}
          onChange={(e) => {
            select(e.target.value);
            reset();
          }}
        >
          {lines.map((l, i) => (
            <option key={l.id} value={l.id}>
              {i + 1} · {l.title} {saved.includes(l.id) ? '★' : ''}
            </option>
          ))}
        </select>
        <B
          aria-pressed={marked}
          onClick={() => {
            toggle(line.id);
            if (only) reset();
          }}
        >
          {marked ? '★' : '☆'} {t.mark}
        </B>
      </div>
      {temporary && <small>{t.local}</small>}
      <div className="dt-stage">
        <small>
          {t.line} {pos + 1} / {lines.length}
        </small>
        <progress max={lines.length} value={pos + 1} aria-label={t.line} />
        <B primary onClick={() => speak(line.en, true)}>
          ▷ {t.play}
        </B>
        <div className="row" role="group" aria-label={t.mode}>
          {t.modes.map((m, i) => (
            <B
              key={i}
              disabled={frozen('difficulty')}
              aria-pressed={mode === i}
              onClick={() => {
                change(i);
                reset();
              }}
            >
              {m}
            </B>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          {mode === 3 ? (
            <textarea
              aria-label={t.answer}
              placeholder={t.answer}
              rows={3}
              autoCapitalize="off"
              spellCheck={false}
              maxLength={600}
              value={answer.join(' ')}
              onChange={(e) => write(e.target.value.split(/\s/))}
            />
          ) : (
            <div className="dt-slots">
              {Array.from({ length: count }, (_, i) => (
                <input
                  key={line.id + i}
                  ref={(el) => {
                    refs.current[i] = el;
                  }}
                  aria-label={t.word + ' ' + (i + 1)}
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  maxLength={200}
                  style={{
                    width:
                      (mode < 2 ? Math.max(4, (words[i]?.length ?? 4) + 2) : 9) + 'ch',
                  }}
                  placeholder={mode === 0 ? words[i]?.[0] : ''}
                  value={answer[i] ?? ''}
                  onChange={(e) => {
                    const next = [...answer],
                      v = e.target.value;
                    if (/\s/.test(v) && !(e.nativeEvent as InputEvent).isComposing) {
                      const parts = v.trimStart().split(/\s+/);
                      parts.forEach((x, k) => {
                        if (x || !k) next[i + k] = x;
                      });
                      write(next);
                      requestAnimationFrame(() =>
                        focus(Math.min(count - 1, i + parts.length - 1))
                      );
                    } else {
                      next[i] = v;
                      write(next);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                    if (e.key === ' ') {
                      e.preventDefault();
                      focus(i + 1);
                    }
                    if (e.key === 'Backspace' && !answer[i] && i) {
                      e.preventDefault();
                      focus(i - 1);
                    }
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      submit();
                    }
                  }}
                />
              ))}
              <B
                type="button"
                aria-label={t.add}
                disabled={count >= words.length + 20}
                onClick={() => {
                  const next = [...answer];
                  next[count] = '';
                  write(next);
                  requestAnimationFrame(() => focus(count));
                }}
              >
                +
              </B>
            </div>
          )}
          <div className="row">
            <B
              type="button"
              onClick={() => {
                write([]);
                focus(0);
              }}
            >
              {t.again}
            </B>
            <B
              primary
              type="submit"
              disabled={
                !answer.join('').trim() ||
                grade.isPending ||
                answer.join(' ').length > 600
              }
            >
              {t.check}
            </B>
          </div>
        </form>
        {grade.isError && <p role="alert">{t.error}</p>}
        {result && (
          <div aria-live="polite">
            <h3>
              {t.score} · {result.accuracy}%
            </h3>
            <p>{line.en}</p>
            <p>{line.vi}</p>
            <B
              disabled={frozen('colors')}
              aria-pressed={color}
              onClick={() => paint(!color)}
            >
              {t.colors}
            </B>
            <div className="dt-slots">
              {result.corrections.map(({ kind, expected, typed }, i) => {
                const info = gloss(expected, line.en);
                return (
                  <div className="dt-token" key={i}>
                    <small>{t[kind]}</small>
                    {(kind === 'extra' || kind === 'replace') && <del>{typed}</del>}
                    {expected && (
                      <>
                        <strong
                          style={
                            color && info
                              ? { background: palette[info[0]], color: 'white' }
                              : undefined
                          }
                        >
                          {expected}
                        </strong>
                        {info ? (
                          <>
                            <small>{t.pos[info[0]]}</small>
                            {prefs.ipa && <span>/{info[1]}/</span>}
                            <span lang="vi">{info[2]}</span>
                            <Lookup
                              key={line.id + expected}
                              user={user}
                              lang={lang}
                              source={{
                                edition: line.edition!,
                                segment: line.index,
                                word: expected,
                              }}
                              meaning={info[2]}
                              example={line.en}
                            />
                          </>
                        ) : (
                          <small>{t.unknown}</small>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
      <div className="row spread">
        <B disabled={!pos} onClick={() => go(pos - 1)}>
          ← {t.prev}
        </B>
        <B disabled={pos === lines.length - 1} onClick={() => go(pos + 1)}>
          {t.next} →
        </B>
      </div>
    </section>
  );
}
