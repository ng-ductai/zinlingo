import { Analytics } from './Analytics';
import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../../../packages/api-client';
import type { AccessView } from '../../../../../packages/contracts/access';
import type { Room } from '../../../../../packages/contracts/classrooms';
import type { Catalog } from '../../../../../packages/contracts/academy';

export function Classrooms({ branch: b }: { branch: AccessView['branches'][number] }) {
  const client = useQueryClient();
  const rooms = useQuery({
    queryKey: ['classrooms'],
    queryFn: () => api<Room[]>('classrooms'),
    gcTime: 0,
  });
  const lessons = useQuery({
    queryKey: ['lessonChoices'],
    queryFn: () => api<Catalog>('academy'),
  });
  const save = useMutation({
    mutationFn: (body: object) => api('classrooms', body),
    onSettled: () => client.invalidateQueries({ queryKey: ['classrooms'] }),
  });
  const manager = ['ADMIN', 'BRANCH_MANAGER'].includes(b.role);
  const members = (role: string) =>
    b.members.filter((m) => m.role === role).map((m) => m.username);
  const form = (label: string, body: object, field: string, options?: string[]) => (
    <form
      className="row"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate({ ...body, [field]: new FormData(e.currentTarget).get(field) });
      }}
    >
      {options ? (
        <select aria-label={label} required name={field} defaultValue="">
          <option value="" disabled>
            Chọn để {label.toLowerCase()}
          </option>
          {options.map((o) => (
            <option key={o} value={o}>
              {field === 'editionId'
                ? lessons.data?.lessons.find((l) => l.edition === o)?.vi
                : o}
            </option>
          ))}
        </select>
      ) : (
        <input
          aria-label="Tên lớp"
          placeholder="Tên lớp"
          name={field}
          maxLength={80}
          required
        />
      )}
      <button disabled={save.isPending || options?.length === 0}>{label}</button>
    </form>
  );
  return (
    <section className="stack">
      <div className="row spread">
        <h3>Lớp học</h3>
        <button onClick={() => client.invalidateQueries({ queryKey: ['classrooms'] })}>
          Cập nhật kết quả
        </button>
      </div>
      {manager && form('Tạo lớp', { action: 'create', branchId: b.id }, 'name')}
      {rooms.isError || lessons.isError || save.isError ? (
        <p role="alert">Không thể cập nhật lớp. Kiểm tra quyền và tải lại dữ liệu.</p>
      ) : save.isSuccess ? (
        <p role="status">Đã cập nhật lớp.</p>
      ) : null}
      {rooms.data
        ?.filter((r) => r.branchId === b.id)
        .map((r) => {
          const classroomId = r.id;
          return (
            <article className="box stack" key={r.id}>
              <h4>
                {r.name} · {r.roster.length} học viên
              </h4>
              <div>Giáo viên · {r.teacher ?? 'Chưa phân công'}</div>
              <Analytics id={r.id} />
              {manager && (
                <>
                  {form(
                    'Phân công giáo viên',
                    { action: 'teacher', classroomId },
                    'username',
                    members('TEACHER')
                  )}
                  {form(
                    'Thêm học viên',
                    { action: 'seat', classroomId, active: true },
                    'username',
                    members('STUDENT').filter(
                      (n) => !r.roster.some((s) => s.username === n)
                    )
                  )}
                </>
              )}
              {form(
                'Giao bài',
                { action: 'assign', classroomId },
                'editionId',
                lessons.data?.lessons.flatMap((l) =>
                  l.edition && !r.work.some((w) => w.editionId === l.edition)
                    ? [l.edition]
                    : []
                ) ?? []
              )}
              {r.roster.map((s) => (
                <div className="row spread" key={s.username}>
                  <strong>{s.username}</strong>Đã nộp {s.results.length}/{r.work.length}
                  {manager && (
                    <button
                      disabled={save.isPending}
                      onClick={() => {
                        if (
                          window.confirm(
                            'Ngừng xếp lớp cho ' +
                              s.username +
                              '? Điểm đã nộp được giữ lại.'
                          )
                        )
                          save.mutate({
                            action: 'seat',
                            active: false,
                            username: s.username,
                            classroomId,
                          });
                      }}
                    >
                      Rời lớp
                    </button>
                  )}
                </div>
              ))}
              {r.work.map((w) => (
                <details key={w.editionId}>
                  <summary>
                    {w.lesson} · {w.active ? 'Kết quả' : 'Đã lưu trữ'} ·{' '}
                    {
                      r.roster.filter((s) =>
                        s.results.some((t) => t.editionId === w.editionId)
                      ).length
                    }
                    /{r.roster.length}
                  </summary>
                  {r.roster.map((s) => {
                    const result = s.results.find((t) => t.editionId === w.editionId);
                    return (
                      <p key={s.username}>
                        {s.username} · {result ? result.score + '/3' : 'Chưa nộp'}
                      </p>
                    );
                  })}
                </details>
              ))}
            </article>
          );
        })}
    </section>
  );
}
