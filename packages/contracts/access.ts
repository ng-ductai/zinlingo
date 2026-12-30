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
  organizations: { id: string; name: string }[];
  branches: {
    id: string;
    name: string;
    organization: string;
    role: string;
    version: number;
    members: { username: string; role: string }[];
  }[];
};
