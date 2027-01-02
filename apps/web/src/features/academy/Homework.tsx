import { MyAttendance } from './MyAttendance';
import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../../../packages/api-client';
import type { Room } from '../../../../../packages/contracts/classrooms';
import type { Lesson, Run } from '../../../../../packages/contracts/academy';
import { Button } from '../../../../../packages/ui';
import { classroomText } from '../../../../../packages/i18n/classrooms';
function useHomework(user: string) {
  const client = useQueryClient();
  const queryKey = ['homework', user];
  const rooms = useQuery({
    queryKey,
    queryFn: () => api<Room[]>('classrooms'),
    gcTime: 0,
  });
  const save = useMutation({
    mutationFn: (input: { classroomId: string; editionId: string }) =>
      api('classrooms', { action: 'submit', ...input }),
    onSettled: () => client.invalidateQueries({ queryKey }),
  });
  return { rooms, save };
}
export function Homework({
  user,
  lang,
  lessons,
  runs,
  start,
}: {
  user: string;
  lang: 'vi' | 'en';
  lessons: Lesson[];
  runs: Run[];
  start: (l: Lesson) => void;
}) {
  const t = classroomText[lang];
  const { rooms, save } = useHomework(user);
  const enrolled = rooms.data?.filter((r) => r.student);
  if (rooms.isError) return <p role="alert">{t.error}</p>;
  if (!enrolled?.length) return <MyAttendance user={user} lang={lang} />;
  return (
    <section className="box stack">
      <MyAttendance user={user} lang={lang} />
      <h2>{t.title}</h2>
      <p>{t.hint}</p>
      {save.isError && <p role="alert">{t.error}</p>}
      {enrolled.map((r) => (
        <article key={r.id}>
          <h3>
            {r.branch} · {r.name}
          </h3>
          {r.syllabus && <Syllabus data={r.syllabus} lessons={lessons} lang={lang} start={start} />}
          {!r.work.length && <p>{t.empty}</p>}
          {r.work.map((w) => {
            const lesson = lessons.find((l) => l.edition === w.editionId);
            const best = Math.max(
              -1,
              ...runs
                .filter((x) => x.steps === 3 && x.snapshot?.edition === w.editionId)
                .map((x) => x.score)
            );
            const result = r.roster[0]?.results.find((s) => s.editionId === w.editionId);
            return (
              <div key={w.editionId} className="row spread">
                <strong>
                  {lesson ? (lang === 'vi' ? lesson.vi : lesson.title) : w.lesson}
                </strong>
                {result && (
                  <span role="status">
                    {t.sent} · {result.score}/3
                  </span>
                )}
                {lesson && w.active ? (
                  <Button onClick={() => start(lesson)}>{t.learn}</Button>
                ) : (
                  <span>{t.closed}</span>
                )}
                {best > (result?.score ?? -1) && (
                  <button
                    disabled={save.isPending}
                    onClick={() =>
                      save.mutate({ classroomId: r.id, editionId: w.editionId })
                    }
                  >
                    {t.submit} · {best}/3
                  </button>
                )}
              </div>
            );
          })}
        </article>
      ))}
    </section>
  );
}

function Syllabus({ data, lessons, lang, start }: {
  data: NonNullable<Room['syllabus']>; lessons: Lesson[]; lang: 'vi' | 'en'; start: (l: Lesson) => void;
}) {
  return <details>
    <summary>{data.title} · v{data.revision}</summary>
    {data.chapters.map((chapter, i) => <section key={i}>
      <h4>{chapter.title}</h4>
      {chapter.lessons.map(step => {
        const lesson = lessons.find(l => l.id === step.key);
        return lesson && <Button key={step.key} onClick={() => start(lesson)}>
          {lang === 'vi' ? lesson.vi : lesson.title}
        </Button>;
      })}
    </section>)}
  </details>;
}
