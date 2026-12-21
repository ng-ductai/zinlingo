export function schedule(previous: number, rating: number, now = Date.now()) {
  if (!Number.isInteger(rating) || rating < 0 || rating > 3)
    throw RangeError('rating');
  const days = [
    0,
    1,
    Math.min(365, Math.max(3, previous * 2)),
    Math.min(730, Math.max(7, previous * 3)),
  ][rating];
  return {
    days,
    due: new Date(now + (days ? days * 86400000 : 600000)).toISOString(),
  };
}
export function dayKey(offset = 0, now = Date.now()) {
  return new Date(now + 7 * 3600000 - offset * 86400000)
    .toISOString()
    .slice(0, 10);
}
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[.,!?'’]/g, '')
    .trim()
    .replace(/\s+/g, ' ');
export function shuffle<T>(a: T[]) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
