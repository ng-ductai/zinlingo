import type { Result } from '../../../../packages/types';
export abstract class RecordPort {
  abstract commit(
    userId: string,
    input: Result,
    requestId?: string
  ): Promise<boolean>;
}
export function sameSubmission(
  a: {
    wordId: string;
    mode: string;
    rating?: number | null;
    correct?: boolean | null;
    seconds: number;
  },
  b: Result
) {
  return (
    a.wordId === b.wordId &&
    a.mode === b.mode &&
    (a.rating ?? undefined) === b.rating &&
    (a.correct ?? undefined) === b.correct &&
    a.seconds === b.seconds
  );
}
