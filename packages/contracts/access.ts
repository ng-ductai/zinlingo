export const roles = ['STUDENT', 'TEACHER', 'BRANCH_MANAGER'] as const;
export function assignable(actor: string): readonly string[] {
  if (actor === 'ADMIN') return roles;
  if (actor === 'BRANCH_MANAGER') return ['STUDENT', 'TEACHER'];
  return [];
}
export function editable(actor: string, old: string | null, next: string | null) {
  const choices = assignable(actor);
  return (
    choices.length > 0 &&
    old !== next &&
    (old === null || choices.includes(old)) &&
    (next === null || choices.includes(next))
  );
}
export type AccessView = {
  admin: boolean;
  organizations: { id: string; name: string; timezone: string; version: number }[];
  branches: {
    id: string;
    name: string;
    organization: string;
    organizationId?: string;
    timezone: string;
    suspended: boolean;
    role: string;
    version: number;
    directory?: boolean;
    showStatus?: boolean;
    policies?: { name: string; showStatus: boolean }[];
    members: { username: string; role: string }[];
  }[];
};

export type DirectoryEntry = {
  username: string;
  role: string;
  locked?: boolean;
  policyName?: string | null;
};

export const directoryPageSize = 25;
