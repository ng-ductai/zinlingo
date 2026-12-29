import React from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import type { Pathway } from '../../../../../packages/contracts/course';
import type { Lesson } from '../../../../../packages/contracts/academy';
import { courseText } from '../../../../../packages/i18n/courses';
import { api } from '../../../../../packages/api-client';
import { Button } from '../../../../../packages/ui';
export function Courses({
  user,
  lang,
  lessons,
  start,
}: {
  user: string;
  lang: 'vi' | 'en';
  lessons: Lesson[];
  start: (l: Lesson, id: string) => void;
}) {
  const t = courseText[lang];
  const paths = useQuery({
    queryKey: ['courses', user],
    queryFn: () => api<Pathway[]>('courses'),
    gcTime: 0,
  });
  const join = useMutation({
    mutationFn: (c: Pathway) =>
      api('courses/enroll', { courseId: c.id, revision: c.revision }),
    onSuccess: async () => {
      await paths.refetch();
    },
  });
  const filter = new URLSearchParams(location.search).get('course');
  const list = paths.data?.filter((c) => !filter || filter === c.locale + '/' + c.slug);
  if (paths.isError) return <p role="alert">{t.error}</p>;
  if (!list || (!list.length && !filter)) return null;
  return (
    <section className="box">
      <h2>{t.heading}</h2>
      {filter && <a href="?course=">{t.all}</a>}
      {!list.length && <p>{t.unavailable}</p>}
      {join.isError && <p role="alert">{t.error}</p>}
      {list.map((c) => (
        <article key={c.id}>
          <h3>
            <a href={'?course=' + c.locale + '/' + c.slug}>
              {c.title} · {c.locale}
            </a>
          </h3>
          {!c.total ? (
            <p>{t.empty}</p>
          ) : !c.enrolled ? (
            <Button disabled={join.isPending} onClick={() => join.mutate(c)}>
              {t.join}
            </Button>
          ) : (
            <>
              <progress aria-label={c.title} value={c.completed.length} max={c.total} />{' '}
              {c.completed.length}/{c.total}
              {c.chapters.map((ch, i) => (
                <div key={i}>
                  <h4>
                    {i + 1}. {ch.title}
                  </h4>
                  {ch.lessons.map((s) => {
                    const l = lessons.find((x) => x.id === s.key);
                    return (
                      <div className="ac-row" key={s.key}>
                        <b>{s.key}</b>
                        <span>{l ? (lang === 'vi' ? l.vi : l.title) : t.missing}</span>
                        {c.locked.includes(s.key) ? (
                          <small>
                            {t.locked} ·{' '}
                            {s.requires
                              .filter((k) => !c.completed.includes(k))
                              .join(', ')}
                          </small>
                        ) : (
                          l && (
                            <Button onClick={() => start(l, c.id)}>
                              {c.completed.includes(s.key) ? '✓ ' + t.retry : t.learn}
                            </Button>
                          )
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </>
          )}
        </article>
      ))}
    </section>
  );
}
