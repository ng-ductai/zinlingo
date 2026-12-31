import { Injectable, ConflictException, BadRequestException } from '@nestjs/common';
import { z } from 'zod';
import { Repository } from '../../infrastructure/repository';
import { levels, Lesson } from '../../../../../packages/contracts/academy';
import type { Draft } from '../../../../../packages/contracts/studio';
import type { Edition } from '@prisma/client';
const text = z.string().trim().min(1).max(200);
const pair = z
  .array(text)
  .length(2)
  .refine((a) => new Set(a.map((s) => s.toLowerCase())).size === 2);
const draft = z
  .object({
    title: text,
    vi: text,
    phrase: text,
    gap: text.regex(/^[^_]*_[^_]*$/),
    meaning: text,
    right: text,
    options: pair,
    words: pair,
    rights: text,
    media: z.boolean(),
    video: z.string().regex(/^([a-zA-Z0-9_-]{11})?$/),
    segments: z
      .array(
        z
          .object({
            en: text,
            vi: z.string().trim().max(300),
            speaker: z.string().trim().max(48),
            ms: z.number().int().min(0).max(86395999),
          })
          .strict()
      )
      .min(1)
      .max(60),
  })
  .strict()
  .refine(
    (d) =>
      d.options.includes(d.meaning) &&
      d.words.includes(d.right) &&
      d.segments.every(
        (s, i) =>
          (i === 0 ? s.ms === 0 : s.ms > d.segments[i - 1].ms) &&
          (!d.media || s.vi.length > 0)
      )
  );
const meta = z.object({
  key: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9-]{1,47}$/),
  version: z.number().int().min(0),
});
export function asLesson(e: Edition, level: string): Lesson {
  const { title, vi, phrase, gap, options, words, segments } = e.data as Draft;
  return {
    id: e.key,
    edition: e.id,
    level,
    title,
    vi,
    phrase,
    gap,
    options,
    words,
    audio: segments[0].en,
  };
}
@Injectable()
export class StudioService {
  constructor(private db: Repository) {}
  list() {
    return this.db.content.findMany({
      orderBy: { changed: 'desc' },
      include: {
        revisions: { orderBy: { version: 'desc' } },
        events: { orderBy: { version: 'desc' }, take: 12 },
      },
    });
  }
  async media() {
    const rows = await this.db.edition.findMany({
      where: { active: true },
      include: { content: { select: { level: true } } },
      orderBy: { published: 'desc' },
    });
    return rows.flatMap((e) => {
      const { title, vi, video, segments, media } = e.data as Draft;
      return media
        ? [
            {
              title,
              vi,
              video,
              segments,
              key: e.key,
              level: e.content.level,
              edition: e.id,
            },
          ]
        : [];
    });
  }
  async edit(actor: string, input: unknown) {
    const cmd = z
      .discriminatedUnion('action', [
        meta.extend({ action: z.literal('restore'), edition: z.string().min(1).max(64) }).strict(),
        meta.extend({ action: z.literal('save'), level: z.enum(levels), draft }).strict(),
        meta
          .extend({ action: z.enum(['review', 'return', 'publish', 'archive']) })
          .strict(),
      ])
      .parse(input);
    const { key, version, action } = cmd;
    return this.db.$transaction(async (tx) => {
      const old = await tx.content.findUnique({ where: { key } });
      if ((old?.version ?? 0) !== version) throw new ConflictException();
      const next = version + 1;
      const stage = {
        restore: 'DRAFT',
        save: 'DRAFT',
        review: 'REVIEW',
        return: 'DRAFT',
        publish: 'LIVE',
        archive: 'ARCHIVED',
      }[action];
      if (!old) {
        if (cmd.action !== 'save') throw new BadRequestException();
        await tx.content.create({
          data: { key, stage, level: cmd.level, draft: cmd.draft, version: next },
        });
      } else {
        const valid = {
          restore: ['LIVE', 'ARCHIVED', 'DRAFT'],
          save: ['LIVE', 'ARCHIVED', 'DRAFT'],
          review: ['DRAFT'],
          return: ['REVIEW'],
          publish: ['REVIEW'],
          archive: ['LIVE', 'DRAFT', 'REVIEW'],
        };
        if (
          !valid[action].includes(old.stage) ||
          (cmd.action === 'save' && old.level !== cmd.level)
        )
          throw new ConflictException();
        let replacement = cmd.action === 'save' ? cmd.draft : undefined;
        if (cmd.action === 'restore') {
          const revision = await tx.edition.findFirst({ where: { key, id: cmd.edition } });
          if (!revision) throw new ConflictException();
          replacement = draft.parse(revision.data);
        }
        const update = await tx.content.updateMany({
          where: { key, version },
          data: {
            version: next,
            stage,
            ...(replacement ? { draft: replacement } : {}),
          },
        });
        if (!update.count) throw new ConflictException();
        if (action === 'publish' || action === 'archive') {
          const hidden = await tx.edition.updateMany({
            where: { key, active: true },
            data: { active: false },
          });
          if (action === 'archive' && !hidden.count) throw new ConflictException();
          if (action === 'publish')
            await tx.edition.create({
              data: {
                id: key + '@' + next,
                key,
                version: next,
                data: draft.parse(old.draft),
              },
            });
        }
      }
      await tx.contentEvent.create({ data: { key, action: cmd.action === 'restore' ? 'restore ' + cmd.edition : action, actor, version: next } });
      return { key, version: next, stage };
    });
  }
}
