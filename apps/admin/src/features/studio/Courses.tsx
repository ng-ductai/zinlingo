import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../../../packages/api-client';
import type { Course, Chapter } from '../../../../../packages/contracts/course';
import type { Catalog } from '../../../../../packages/contracts/academy';
const blank = { locale: 'en', slug: '', title: '', chapters: [] as Chapter[] };
type Draft = typeof blank & Partial<Pick<Course, 'id' | 'revision'>>;
export function Courses() {
  const courses = useQuery({
    queryKey: ['admin-courses'],
    queryFn: () => api<Course[]>('admin/courses'),
  });
  const catalog = useQuery({
    queryKey: ['admin-lessons'],
    queryFn: () => api<Catalog>('academy'),
  });
  const [draft, set] = useState<Draft>(blank),
    [msg, say] = useState(''),
    [busy, wait] = useState(false);
  const [username, user] = useState(''),
    [lesson, choose] = useState('');
  const keys = draft.chapters.flatMap((c) => c.lessons.map((l) => l.key));
  function edit(fn: (chapters: Chapter[]) => void) {
    const copy = structuredClone(draft);
    fn(copy.chapters);
    set(copy);
    say('');
  }
  function controls<T>(items: T[], i: number, get: (a: Chapter[]) => T[]) {
    return (
      <>
        {[-1, 1].map((d) => (
          <button
            key={d}
            disabled={!items[i + d]}
            onClick={() =>
              edit((a) => {
                const list = get(a);
                [list[i + d], list[i]] = [list[i], list[i + d]];
              })
            }
          >
            {d < 0 ? '↑ Lên' : '↓ Xuống'}
          </button>
        ))}
        <button
          onClick={() =>
            edit((a) => {
              get(a).splice(i, 1);
              const all = a.flatMap((c) => c.lessons);
              for (const l of all)
                l.requires = l.requires.filter((k) => all.some((x) => x.key === k));
            })
          }
        >
          Bỏ
        </button>
      </>
    );
  }
  async function save(grant?: boolean) {
    wait(true);
    say('');
    try {
      if (grant === undefined) {
        const saved = await api<Course>('admin/courses', draft);
        set(saved);
        await courses.refetch();
        say('Đã lưu phiên bản ' + saved.revision);
      } else {
        await api('admin/courses/exempt', {
          courseId: draft.id,
          username,
          lesson,
          grant,
        });
        say(grant ? 'Đã miễn điều kiện' : 'Đã thu hồi miễn điều kiện');
      }
    } catch (e) {
      say(
        String(e).includes('409')
          ? 'Trùng đường dẫn hoặc có phiên bản mới. Tải lại danh sách trước khi sửa.'
          : 'Không thể lưu. Kiểm tra dữ liệu, tài khoản, bài đã xuất bản và vòng lặp điều kiện.'
      );
    } finally {
      wait(false);
    }
  }
  return (
    <details className="box">
      <summary>Khóa học · Chương và điều kiện mở bài</summary>
      {courses.isError || catalog.isError ? (
        <p role="alert">Không tải được học liệu.</p>
      ) : null}
      <fieldset disabled={busy}>
        <legend>Phiên bản áp dụng cho lượt đăng ký mới</legend>
        <select
          aria-label="Chọn khóa"
          value={draft.id ?? ''}
          onChange={(e) => {
            set(courses.data?.find((c) => c.id === e.target.value) ?? blank);
            choose('');
            say('');
          }}
        >
          <option value="">+ Khóa mới</option>
          {courses.data?.map((c) => (
            <option value={c.id} key={c.id}>
              {c.title} · {c.locale}/{c.slug}
            </option>
          ))}
        </select>
        <button onClick={() => courses.refetch()}>Tải lại danh sách</button>
        <p>
          <label>
            Tên khóa{' '}
            <input
              value={draft.title}
              onChange={(e) => set({ ...draft, title: e.target.value })}
            />
          </label>
          <label>
            Ngôn ngữ học{' '}
            <input
              disabled={!!draft.id}
              value={draft.locale}
              onChange={(e) => set({ ...draft, locale: e.target.value })}
            />
          </label>
          <label>
            Slug{' '}
            <input
              disabled={!!draft.id}
              placeholder="english-a1"
              value={draft.slug}
              onChange={(e) => set({ ...draft, slug: e.target.value })}
            />
          </label>
        </p>
        {draft.chapters.map((c, i) => (
          <fieldset key={i}>
            <legend>Chương {i + 1}</legend>
            <input
              aria-label="Tên chương"
              value={c.title}
              onChange={(e) => edit((a) => (a[i].title = e.target.value))}
            />
            {controls(draft.chapters, i, (a) => a)}
            {c.lessons.map((l, j) => (
              <div key={l.key}>
                <strong>{l.key}</strong> {controls(c.lessons, j, (a) => a[i].lessons)}
                <details>
                  <summary>Tiên quyết ({l.requires.length})</summary>
                  {keys
                    .filter((k) => k !== l.key)
                    .map((k) => (
                      <label key={k}>
                        <input
                          type="checkbox"
                          checked={l.requires.includes(k)}
                          onChange={(e) =>
                            edit(
                              (a) =>
                                (a[i].lessons[j].requires = e.target.checked
                                  ? [...l.requires, k]
                                  : l.requires.filter((x) => x !== k))
                            )
                          }
                        />
                        {k}{' '}
                      </label>
                    ))}
                </details>
              </div>
            ))}
            <select
              aria-label="Thêm bài"
              value=""
              onChange={(e) =>
                edit((a) => a[i].lessons.push({ key: e.target.value, requires: [] }))
              }
            >
              <option value="">+ Thêm bài đã xuất bản</option>
              {catalog.data?.lessons
                .filter((l) => !keys.includes(l.id))
                .map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.id} · {l.title}
                  </option>
                ))}
            </select>
          </fieldset>
        ))}
        <button onClick={() => edit((a) => a.push({ title: '', lessons: [] }))}>
          + Chương
        </button>
        <button onClick={() => save()}>Lưu khóa học</button>
        {draft.id && (
          <details>
            <summary>Miễn điều kiện theo học viên</summary>
            <input
              placeholder="Tên đăng nhập"
              value={username}
              onChange={(e) => user(e.target.value)}
            />
            <input
              placeholder="Mã bài"
              value={lesson}
              onChange={(e) => choose(e.target.value)}
            />
            <button onClick={() => save(true)}>Miễn</button>
            <button onClick={() => save(false)}>Thu hồi</button>
          </details>
        )}
      </fieldset>
      <p role="status">{msg}</p>
    </details>
  );
}
