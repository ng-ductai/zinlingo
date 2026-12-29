import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../../../packages/api-client';
import type {
  Catalog,
  RecordBook,
  Run,
  Lesson,
  Learner,
} from '../../../../../packages/contracts/academy';
export function useAcademy(user: string) {
  const client = useQueryClient();
  const catalog = useQuery({
    queryKey: ['academy'],
    queryFn: () => api<Catalog>('academy'),
  });
  const book = useQuery({
    queryKey: ['book', user],
    queryFn: () => api<RecordBook>('academy/me'),
    enabled: !!user,
    gcTime: 0,
  });
  const [busy, setBusy] = useState(false),
    [error, fail] = useState(false);
  const [view, show] = useState('path'),
    [level, select] = useState(''),
    [q, search] = useState('');
  const [current, set] = useState<{
    lesson: Lesson;
    courseId?: string;
    id: string;
    index: number;
    feedback?: Run;
    started: number;
    practice?: Run;
  }>();
  const runs = book.data?.runs || [],
    profile = book.data?.profile;
  const past = (l: Lesson) => runs.filter((r) => r.lesson === l.id);
  const progress = (l: Lesson) => Math.max(0, ...past(l).map((r) => r.steps));
  const pending = (l: Lesson) => past(l).find((r) => !r.courseId && r.steps < 3);
  function start(lesson: Lesson, courseId?: string) {
    const old = past(lesson).find(
      (r) => (r.courseId ?? undefined) === courseId && r.steps < 3
    );
    set({
      courseId,
      lesson: old?.snapshot || lesson,
      started: Date.now(),
      id: old?.id || crypto.randomUUID(),
      index: old?.steps || 0,
    });
  }
  async function run(fn: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    fail(false);
    try {
      await fn();
    } catch {
      fail(true);
    } finally {
      setBusy(false);
    }
  }
  function submit(answer: string) {
    if (!current) return;
    const { lesson, id, index } = current;
    if (current.practice) {
      const drill = current.practice;
      const norm = (s: string) =>
        s
          .toLowerCase()
          .replace(/[.,!?"“”]/g, '')
          .replace(/\s+/g, ' ')
          .trim();
      const answers = drill.answers.map((m, i) =>
        i === index ? { ...m, answer, correct: norm(answer) === norm(m.expected) } : m
      );
      set({ ...current, feedback: { ...drill, answers } });
      return;
    }
    return run(async () => {
      const feedback = await api<Run>('academy/answer', {
        seconds: Math.min(
          300,
          Math.max(1, Math.round((Date.now() - current.started) / 1000))
        ),
        courseId: current.courseId,
        lesson: lesson.id,
        edition: lesson.edition,
        id,
        index,
        answer,
      });
      set({ ...current, feedback });
      await book.refetch({ throwOnError: true });
      await client.invalidateQueries({ queryKey: ['me'] });
    });
  }
  function save(profile: Learner) {
    return run(async () => {
      await api('academy/profile', profile, 'PUT');
      await book.refetch({ throwOnError: true });
      await client.invalidateQueries({ queryKey: ['me'] });
      select('');
      show('path');
    });
  }
  return {
    catalog,
    book,
    busy,
    error,
    view,
    show,
    level,
    select,
    q,
    search,
    current,
    set,
    runs,
    profile,
    past,
    progress,
    pending,
    start,
    run,
    submit,
    save,
  };
}
