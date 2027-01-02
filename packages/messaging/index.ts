export const completed = 'learning.completed.v1';
export type Completion = {
  id: string;
  kind: typeof completed;
  day: string;
  mode: string;
};
export interface EventBus {
  publish(event: Completion | CampusNotice): Promise<void>;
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

export const noticeKind = 'campus.attendance.changed.v1';
export type CampusNotice = { id:string; kind:typeof noticeKind; org:string; branch:string; student:string; session:string; action:string };
export function campusNotice(id:string,org:string,branch:string,student:string,session:string,action:string):CampusNotice {
  if (![id,org,branch,student,session].every(v=>typeof v==='string' && v.length>0 && v.length<=120)
    || !['mark','excuse','redeem'].includes(action)) throw Error('Invalid campus notice');
  return {id,kind:noticeKind,org,branch,student,session,action};
}
