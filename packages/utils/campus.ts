type Scope = { organizationId: string; branchId: string };
export function resourceKey(scope: Scope, kind: 'cache' | 'file' | 'job', id: string) {
  const parts = [scope.organizationId, scope.branchId, kind, id];
  if (!parts.every(part => /^[a-zA-Z0-9_-]{1,128}$/.test(part))) throw Error('Invalid resource key');
  return ['campus', ...parts].join('/');
}
export function verifyJob(scope: Scope, id: string, key: string) {
  if (resourceKey(scope, 'job', id) !== key) throw Error('Job outside current branch');
}
