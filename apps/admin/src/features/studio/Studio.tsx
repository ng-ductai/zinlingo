import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../../../packages/api-client';
import { Button as B } from '../../../../../packages/ui';
import { levels } from '../../../../../packages/contracts/academy';
import type { Draft, Item } from '../../../../../packages/contracts/studio';
import './studio.css';
const empty: Draft = {
  title: '',
  vi: '',
  phrase: '',
  gap: '',
  meaning: '',
  right: '',
  options: ['', ''],
  words: ['', ''],
  media: false,
  video: '',
  rights: '',
  segments: [{ ms: 0, en: '', vi: '', speaker: '' }],
};
const states: Record<string, string> = {
  DRAFT: 'Bản nháp',
  LIVE: 'Đã đăng',
  REVIEW: 'Chờ duyệt',
  ARCHIVED: 'Đã lưu trữ',
};
const stamp = (ms: number) => new Date(ms).toISOString().slice(11, 23);
function download(key: string, content: string, ext: string) {
  const url = URL.createObjectURL(
    new Blob([content], { type: 'text/plain;charset=utf-8' })
  );
  const a = document.createElement('a');
  a.href = url;
  a.download = key + '.' + ext;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
export function Studio() {
  const list = useQuery({
    queryKey: ['studio'],
    queryFn: () => api<Item[]>('admin/studio'),
  });
  const [item, setItem] = useState<Item>(),
    [key, code] = useState(''),
    [level, choose] = useState('A1'),
    [d, set] = useState(empty),
    [busy, wait] = useState(false),
    [msg, say] = useState(''),
    [q, search] = useState('');
  function load(row?: Item) {
    setItem(row);
    code(row?.key || '');
    choose(row?.level || 'A1');
    set(row?.draft || empty);
    say('');
  }
  const dirty = !!item && JSON.stringify(item.draft) !== JSON.stringify(d);
  function switchTo(row?: Item) {
    if (busy) return;
    if (
      (dirty || (!item && (key || d !== empty))) &&
      !window.confirm('Bỏ thay đổi chưa lưu?')
    )
      return;
    load(row);
  }
  async function act(action: string) {
    if (
      action === 'archive' &&
      !window.confirm('Gỡ khỏi Learn và Media? Lịch sử được giữ lại.')
    )
      return;
    wait(true);
    say('');
    try {
      const { version } = await api<{ version: number }>('admin/studio', {
        key,
        version: item?.version || 0,
        action,
        ...(action === 'save' ? { level, draft: d } : {}),
      });
      const updated = await list.refetch({ throwOnError: true });
      load(updated.data?.find((r) => r.key === key));
      say('Đã ghi phiên bản ' + version);
    } catch (e) {
      say(
        (e as Error).message === '409'
          ? 'Đã có thay đổi hoặc trùng mã. Tải lại trước khi sửa.'
          : 'Kiểm tra dữ liệu, thứ tự thời gian, đáp án và quyền truy cập.'
      );
    } finally {
      wait(false);
    }
  }
  function field(
    k: 'title' | 'vi' | 'phrase' | 'gap' | 'rights' | 'video',
    name: string
  ) {
    return (
      <label>
        {name}
        <input
          required={k !== 'video'}
          value={d[k]}
          maxLength={200}
          onChange={(e) => set({ ...d, [k]: e.target.value })}
        />
      </label>
    );
  }
  function pair(k: 'words' | 'options', answer: 'right' | 'meaning', label: string) {
    return (
      <div>
        <b>{label}</b>
        {d[k].map((v, i) => (
          <label className="studio-option" key={i}>
            <input
              type="radio"
              aria-label={label + ' · đúng ' + (i + 1)}
              required
              name={k}
              checked={!!v && d[answer] === v}
              onChange={() => set({ ...d, [answer]: v })}
            />
            <input
              aria-label={label + ' ' + (i + 1)}
              required
              value={v}
              onChange={(e) =>
                set({
                  ...d,
                  [k]: d[k].map((x, j) => (i === j ? e.target.value : x)),
                  [answer]: v && d[answer] === v ? e.target.value : d[answer],
                })
              }
            />
          </label>
        ))}
      </div>
    );
  }
  return (
    <section className="box studio">
      <div className="row spread">
        <h2>Zinlingo Studio</h2>
        <B onClick={() => switchTo()}>＋ Tạo bài</B>
      </div>
      <div className="studio-layout">
        <aside>
          <input
            placeholder="Tìm bài, mã hoặc cấp độ"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          {list.isError && <p>Không đọc được thư viện.</p>}
          {list.data
            ?.filter((x) =>
              (x.key + x.draft.vi + x.draft.title + x.level)
                .toLowerCase()
                .includes(q.toLowerCase())
            )
            .map((x) => (
              <B
                key={x.key}
                className={x.key === key ? 'active' : ''}
                onClick={() => switchTo(x)}
              >
                <small>
                  {x.level} · {states[x.stage]}
                </small>
                <br />
                {x.draft.vi}
              </B>
            ))}
        </aside>
        <fieldset disabled={busy}>
          <p role="status">{msg}</p>
          <div className="row spread">
            <strong>
              {item ? states[item.stage] + ' · v' + item.version : 'Bài mới'}
            </strong>
            {item?.revisions.find((r) => r.active) && (
              <small>Đang hiển thị {item.revisions.find((r) => r.active)?.id}</small>
            )}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              act('save');
            }}
          >
            <fieldset disabled={item?.stage === 'REVIEW'}>
              <div className="studio-cols">
                <label>
                  Mã bài
                  <input
                    pattern={'[A-Za-z0-9][A-Za-z0-9\\-]{1,47}'}
                    required
                    disabled={!!item}
                    value={key}
                    onChange={(e) => code(e.target.value)}
                  />
                </label>
                <label>
                  Trình độ{' '}
                  <select
                    disabled={!!item}
                    value={level}
                    onChange={(e) => choose(e.target.value)}
                  >
                    {levels.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                {field('title', 'Tên tiếng Anh')}
                {field('vi', 'Tên tiếng Việt')}
                {field('phrase', 'Cụm từ')}
                {field('gap', 'Câu điền từ · dùng một dấu _')}
              </div>
              <p>Đánh dấu một đáp án đúng mỗi nhóm.</p>
              <div className="studio-cols">
                {pair('options', 'meaning', 'Nghĩa')}
                {pair('words', 'right', 'Từ cần điền')}
              </div>
              <h3>Kịch bản song ngữ</h3>
              <p>Câu đầu dùng cho nghe chép. Bắt đầu từ 0 ms, các mốc sau tăng dần.</p>
              {d.segments.map((s, i) => (
                <div className="studio-seg" key={i}>
                  {(['ms', 'speaker', 'en', 'vi'] as const).map((k, n) => (
                    <label key={k}>
                      {['Mốc (ms)', 'Vai', 'English', 'Tiếng Việt'][n]}
                      <input
                        required={k === 'en' || k === 'ms' || (k === 'vi' && d.media)}
                        type={k === 'ms' ? 'number' : 'text'}
                        value={s[k]}
                        onChange={(e) =>
                          set({
                            ...d,
                            segments: d.segments.map((x, j) =>
                              i === j
                                ? {
                                    ...x,
                                    [k]:
                                      k === 'ms'
                                        ? Number(e.target.value)
                                        : e.target.value,
                                  }
                                : x
                            ),
                          })
                        }
                      />
                    </label>
                  ))}
                  {i > 0 && (
                    <B
                      onClick={() =>
                        set({ ...d, segments: d.segments.filter((_, j) => i !== j) })
                      }
                    >
                      Xóa câu
                    </B>
                  )}
                </div>
              ))}
              <B
                disabled={d.segments.length >= 60}
                onClick={() =>
                  set({
                    ...d,
                    segments: [
                      ...d.segments,
                      {
                        ...empty.segments[0],
                        ms: d.segments[d.segments.length - 1].ms + 4000,
                      },
                    ],
                  })
                }
              >
                ＋ Thêm câu
              </B>
              {field('rights', 'Nguồn / quyền sử dụng (nội bộ)')}
              <label>
                <input
                  type="checkbox"
                  checked={d.media}
                  onChange={() => set({ ...d, media: !d.media })}
                />{' '}
                Đăng cùng lúc lên Zinlingo Media
              </label>
              {field('video', 'YouTube ID · 11 ký tự, có thể bỏ trống')}
              <B primary type="submit">
                {item?.stage === 'LIVE' ? 'Tạo bản sửa' : 'Lưu nháp'}
              </B>
            </fieldset>
          </form>
          <div className="row">
            {item?.stage === 'DRAFT' && (
              <B disabled={dirty} onClick={() => act('review')}>
                Gửi duyệt
              </B>
            )}
            {item?.stage === 'REVIEW' && (
              <>
                <B onClick={() => act('return')}>Trả về nháp</B>
                <B primary onClick={() => act('publish')}>
                  Xuất bản
                </B>
              </>
            )}
            {item?.revisions.some((r) => r.active) && (
              <B disabled={dirty} onClick={() => act('archive')}>
                Gỡ khỏi danh mục
              </B>
            )}
            <B
              onClick={() =>
                download(
                  key,
                  d.segments
                    .map((s) => s.speaker + ' · ' + s.en + '\n' + s.vi)
                    .join('\n\n'),
                  'txt'
                )
              }
            >
              Kịch bản
            </B>
            <B
              onClick={() =>
                download(
                  key,
                  'WEBVTT\n\n' +
                    d.segments
                      .map(
                        (s, i) =>
                          stamp(s.ms) +
                          ' --> ' +
                          stamp(d.segments[i + 1]?.ms ?? s.ms + 4000) +
                          '\n' +
                          [s.en, s.vi]
                            .join('\n')
                            .replaceAll('&', '&amp;')
                            .replaceAll('<', '&lt;')
                            .replaceAll('>', '&gt;')
                      )
                      .join('\n\n'),
                  'vtt'
                )
              }
            >
              Phụ đề VTT
            </B>
          </div>
          <p role="status">{msg}</p>
          {item && (
            <details>
              <summary>Phiên bản và lịch sử thao tác</summary>
              {item.revisions.map((r) => (
                <B
                  key={r.id}
                  disabled={item.stage === 'REVIEW'}
                  onClick={() => set(r.data)}
                >
                  Nạp {r.id}
                </B>
              ))}
              {item.events.map((x) => (
                <p key={x.version}>
                  v{x.version} · {x.action} · {new Date(x.at).toLocaleString('vi-VN')}
                </p>
              ))}
            </details>
          )}
        </fieldset>
      </div>
    </section>
  );
}
