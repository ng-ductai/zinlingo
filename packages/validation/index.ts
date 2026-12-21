import { z } from 'zod';
export const credentials = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_-]{3,32}$/),
  password: z.string().min(10).max(128),
});
export const wordSchema = z.object({
  en: z.string().trim().min(1).max(80),
  vi: z.string().trim().min(1).max(180),
  ipa: z.string().trim().max(100),
  example: z.string().trim().min(1).max(400),
  topic: z.number().int().min(0).max(3),
  active: z.boolean(),
});
export const resultSchema = z
  .object({
    wordId: z.string().uuid(),
    mode: z.enum(['review', 'quiz', 'dictation', 'speak']),
    rating: z.number().int().min(0).max(3).optional(),
    correct: z.boolean().optional(),
    seconds: z.number().int().min(0).max(300),
  })
  .refine(
    (x) =>
      (x.mode === 'review') === (x.rating !== undefined) &&
      ['quiz', 'dictation'].includes(x.mode) === (x.correct !== undefined)
  );
