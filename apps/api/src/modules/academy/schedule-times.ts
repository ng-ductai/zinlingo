// Treat the input as a wall clock, independent of the server time zone.
export function scheduleTimes(local: string, zone: string, weeks: number, choice?: 'early' | 'late') {
  const fmt = new Intl.DateTimeFormat('sv-SE', { timeZone: zone, dateStyle: 'short', timeStyle: 'short', hourCycle: 'h23' });
  const wall = (ms: number) => fmt.format(ms).replace(' ', 'T');
  const seed = Date.parse(local + ':00Z');
  if (!Number.isFinite(seed) || new Date(seed).toISOString().slice(0,16) !== local) return [];
  const result: Date[] = [];
  for (let i = 0; i < weeks; i++) {
    const target = seed + i * 604800000;
    const offsets = [-86400000,0,86400000].map(d =>
      Date.parse(wall(target+d) + ':00Z') - (target+d));
    const matches = [...new Set(offsets)].map(o => target-o)
      .filter(t => wall(t) === new Date(target).toISOString().slice(0,16)).sort((a,b) => a-b);
    if (!matches.length || (matches.length > 1 && !choice)) return [];
    result.push(new Date(matches[choice === 'late' ? matches.length-1 : 0]!));
  }
  return result;
}
