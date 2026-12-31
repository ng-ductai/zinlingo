// Local snapshots only. Do not serialize issue descriptions or tokens.
export function validate(snapshot) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(snapshot.date) ||
      !Array.isArray(snapshot.groups) || !snapshot.groups.length || snapshot.groups.length > 500)
    throw Error('Invalid snapshot');
  const seen = new Set();
  for (const {scope, module, total, done, blocked} of snapshot.groups) {
    const id = scope + '/' + module;
    if (!['MVP','Production','Future'].includes(scope) ||
        typeof module !== 'string' || !/^[a-z0-9-]{1,60}$/.test(module) || seen.has(id) ||
        ![total,done,blocked].every(n => Number.isSafeInteger(n) && n >= 0 && n <= 1000000) ||
        !total || done + blocked > total) throw Error('Invalid group');
    seen.add(id);
  }
  return snapshot;
}

export function summarize(groups, scope = '') {
  const rows = groups.filter(g => !scope || g.scope === scope)
    .sort((a,b) => (b.total-b.done) - (a.total-a.done));
  const sum = key => rows.reduce((n,r) => n+r[key],0);
  const total = sum('total'), done = sum('done');
  return {rows, total, done, blocked:sum('blocked'), percent:total ? 100*done/total : null};
}
