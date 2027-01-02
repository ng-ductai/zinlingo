import { z } from 'zod';
const id = z.string().uuid();
const token = { token: id };
const person = { ...token, session: id, student: id };
const revision = z.number().int().nonnegative();
const status = z.enum(['PRESENT','ABSENT','LATE']);
const reason = z.string().trim().min(1).max(300);
export const attendanceCommand = z.discriminatedUnion('action', [
  z.object({ ...person, action: z.literal('mark'), status, revision, reason: reason.optional() }).strict(),
  z.object({ ...person, action: z.literal('excuse'), revision, reason, expires: z.string().datetime() }).strict(),
  z.object({ ...person, action: z.literal('redeem'), target: id }).strict(),
  z.object({ ...token, action: z.literal('close'), classId: id }).strict(),
]);
export type AttendanceCommand = z.infer<typeof attendanceCommand>;
