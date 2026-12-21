export const completed = 'learning.completed.v1';
export type Completion = {
  id: string;
  kind: typeof completed;
  day: string;
  mode: string;
};
export interface EventBus {
  publish(event: Completion): Promise<void>;
}
export function completion(id: string, day: string, mode: string): Completion {
  if (
    !id ||
    !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
    !['review', 'dictation', 'speak', 'quiz'].includes(mode)
  )
    throw Error('Invalid completion');
  return { id, kind: completed, day, mode };
}
export function retryDelay(failures: number) {
  return Math.min(30000, 500 * 2 ** Math.min(failures, 6));
}
