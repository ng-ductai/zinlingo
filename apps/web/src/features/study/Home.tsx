import React, { useState } from 'react';
import { useAcademy } from '../academy/useAcademy';
import { Button as B, Modal } from '../../../../../packages/ui';
import { api } from '../../../../../packages/api-client';
import { academy } from '../../../../../packages/i18n/academy';

type Props = {
  lang: 'vi' | 'en';
  user: string;
  go: (id: string) => void;
  register: () => void;
  start: () => void;
  label: string;
  streak: number;
  due: number;
};
export function Welcome({ lang, user, go, register, start, label, streak, due }: Props) {
  const vi = lang === 'vi',
    a = useAcademy(user),
    t = academy[lang];
  const [answers, set] = useState<string[] | null>(null);
  const [result, show] = useState('');
  const questions = a.catalog.data?.test || [],
    question = answers && questions[answers.length];
  const lessons = a.catalog.data?.lessons || [];
  const done = lessons.filter((l) => a.progress(l) === 3).length;
  const run = a.runs.find((r) => r.steps < 3 && lessons.some((l) => l.id === r.lesson));
  const next =
    lessons.find((l) => l.id === run?.lesson) ||
    lessons.find((l) => l.level === a.profile?.level && a.progress(l) < 3) ||
    lessons.find((l) => a.progress(l) < 3);
  const error = a.catalog.isError || a.book.isError || a.error;
  if (user)
    return (
      <section className="dash">
        <div className="row spread">
          <h1>
            {vi ? 'Chào' : 'Hello'}, {user}!
          </h1>
          <b>
            🔥 {streak} {vi ? 'ngày liên tiếp' : 'day streak'}
          </b>
        </div>
        {error ? (
          <p role="alert">
            {t.error} <B onClick={() => location.reload()}>{t.refresh}</B>
          </p>
        ) : a.catalog.isLoading || a.book.isLoading ? (
          <p role="status">{t.loading}</p>
        ) : (
          <div className="stats">
            <div>
              <small>{run ? t.resume : vi ? 'Bài tiếp theo' : 'Up next'}</small>
              <h2>{next ? next.level + ' · ' + (vi ? next.vi : next.title) : t.path}</h2>
              <B primary onClick={() => go(next?.id || '')}>
                {run ? t.resume : t.learn} →
              </B>
            </div>
            <div>
              <small>{vi ? 'Bài đã hoàn thành' : 'Completed lessons'}</small>
              <h2>
                {done} / {lessons.length}
              </h2>
              <progress aria-label={t.path} value={done} max={lessons.length || 1} />
            </div>
            <div>
              <small>{vi ? 'Thẻ đến hạn' : 'Cards due'}</small>
              <h2>{due}</h2>
              <B onClick={start}>{label} →</B>
            </div>
          </div>
        )}
      </section>
    );
  return (
    <section className="intro">
      <div>
        <small>✦　{vi ? 'TIẾNG ANH' : 'ENGLISH'}　·　A1 – C2</small>
        <h1>
          {vi ? 'Học tự nhiên.' : 'Learn naturally.'}
          <br />
          <span>{vi ? 'Nói tự tin.' : 'Speak confidently.'}</span>
        </h1>
        <p>
          {vi
            ? 'Từ những từ đầu tiên đến hội thoại tự nhiên. Luyện nghe, nói và ôn từ mỗi ngày cùng Zinlingo.'
            : 'From first words to real conversations. Practice listening, speaking and vocabulary with Zinlingo every day.'}
        </p>
        <div className="row">
          <B primary onClick={start}>
            {label}　→
          </B>
          <B
            onClick={() => {
              show('');
              set([]);
            }}
          >
            {t.test}
          </B>
        </div>
      </div>
      <img alt="" src="/pip.webp" fetchPriority="high" />
      {answers && (
        <Modal close={() => set(null)} label={t.test}>
          <h2>{t.test}</h2>
          {error ? (
            <p role="alert">
              {t.error} <B onClick={() => location.reload()}>{t.refresh}</B>
            </p>
          ) : result ? (
            <>
              <h2 role="status">{result}</h2>
              <p>{t.hint}</p>
              <B
                primary
                onClick={() => {
                  set(null);
                  register();
                }}
              >
                {vi ? 'Tạo tài khoản' : 'Sign up'}
              </B>
            </>
          ) : question ? (
            <>
              <progress
                value={answers.length + 1}
                max={questions.length}
                aria-label={t.test}
              />
              <h2 aria-live="polite">
                {answers.length + 1}. {question.gap}
              </h2>
              <div className="row">
                {question.words.map((w) => (
                  <B
                    key={w}
                    disabled={a.busy}
                    onClick={() => {
                      const list = [...answers, w];
                      if (list.length < questions.length) set(list);
                      else
                        a.run(async () => {
                          const x = await api<{ score: number; level: string }>(
                            'academy/placement',
                            list
                          );
                          show(x.score + '/' + questions.length + ' · ' + x.level);
                        });
                    }}
                  >
                    {w}
                  </B>
                ))}
              </div>
            </>
          ) : (
            t.loading
          )}
        </Modal>
      )}
    </section>
  );
}

export function Explore({
  vi,
  go,
  register,
}: {
  vi: boolean;
  go: (n: number) => void;
  register: () => void;
}) {
  return (
    <footer>
      <div className="stats">
        {(vi
          ? ['Lộ trình A1 – C2', 'Podcast song ngữ', 'Các gói học']
          : ['A1 – C2 courses', 'Bilingual podcasts', 'Study plans']
        ).map((s, i) => (
          <B key={s} onClick={() => go([2, 5, 4][i])}>
            {s}　↗
          </B>
        ))}
      </div>
      <h2>{vi ? 'Câu hỏi thường gặp' : 'Frequently asked questions'}</h2>
      <details>
        <summary>{vi ? 'Tôi có thể học thử không?' : 'Can I try a lesson?'}</summary>
        {vi
          ? 'Có. Chọn một kỹ năng để luyện ngay hoặc làm bài kiểm tra sáu câu để chọn cấp độ.'
          : 'Choose a skill to practice or try the six-question level check.'}
      </details>
      <details>
        <summary>
          {vi ? 'Làm sao để tiếp tục bài đã học?' : 'How do I resume a lesson?'}
        </summary>
        {vi
          ? 'Đăng nhập trước khi học theo lộ trình. Mở trang hôm nay để tiếp tục bài dở hoặc xem lịch sử trong khóa học.'
          : 'Sign in before starting a course. Resume on Today or open your course history.'}
      </details>
      <B primary onClick={register}>
        {vi ? 'Tạo tài khoản miễn phí' : 'Create a free account'} →
      </B>
    </footer>
  );
}
