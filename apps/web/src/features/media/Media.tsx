import { canExport, downloadTranscript } from '../../../../../packages/utils/transcript';
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../../../packages/api-client';
import { Button as B } from '../../../../../packages/ui';
import type { Episode } from '../../../../../packages/contracts/studio';
import { mediaCopy } from '../../../../../packages/i18n/media';
export function Media({
  lang,
  learn,
  speak,
}: {
  lang: 'vi' | 'en';
  learn: (key: string) => void;
  speak: (s: string) => void;
}) {
  const { data, isError } = useQuery({
    queryKey: ['media'],
    queryFn: () => api<Episode[]>('media'),
  });
  const [id, select] = useState(''),
    [vi, toggle] = useState(true);
  const t = mediaCopy[lang],
    episode = data?.find((e) => e.key === id);
  if (!data || !data.length)
    return (
      <section className="box">{isError ? t.error : data ? t.empty : t.loading}</section>
    );
  if (!episode)
    return (
      <div className="ac-levels">
        {data.map((e) => (
          <B key={e.key} className="box" onClick={() => select(e.key)}>
            <small>
              {e.level} · {e.segments.length} {t.lines}
            </small>
            <h2>{lang === 'vi' ? e.vi : e.title}</h2>
            <p>{e.segments[0].en}</p>
            {t.open} →
          </B>
        ))}
      </div>
    );
  return (
    <section className="box">
      <div className="row spread">
        <B onClick={() => select('')}>← Media</B>
        <B primary onClick={() => learn(episode.key)}>
          {t.learn} →
        </B>
      </div>
      <h2>
        {episode.level} · {episode.title}
      </h2>
      <p>{episode.vi}</p>
      <div className="row">
        <B aria-pressed={vi} onClick={() => toggle(!vi)}>
          {vi ? t.hide : t.show}
        </B>
        {(['txt', 'vtt'] as const).map((format) => (
          <B key={format} disabled={!canExport(episode.segments)}
            onClick={() => downloadTranscript(episode.key, episode.segments, format, vi)}>
            {t.download} {format.toUpperCase()} · {vi ? 'EN + VI' : 'EN'}
          </B>
        ))}
        {episode.video && (
          <a
            href={'https://www.youtube.com/watch?v=' + episode.video}
            target="_blank"
            rel="noopener noreferrer"
          >
            YouTube ↗
          </a>
        )}
      </div>
      {episode.segments.map((s) => (
        <div className="ac-log" key={s.ms}>
          <B onClick={() => speak(s.en)}>
            ▷ {s.speaker} {Math.floor(s.ms / 60000)}:
            {String(Math.floor(s.ms / 1000) % 60).padStart(2, '0')}
          </B>{' '}
          <strong>{s.en}</strong>
          {vi && <p>{s.vi}</p>}
        </div>
      ))}
    </section>
  );
}
