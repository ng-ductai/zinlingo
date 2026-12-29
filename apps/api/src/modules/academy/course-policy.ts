import type { Chapter } from '../../../../../packages/contracts/course';

export function validOrder(chapters: Chapter[]) {
  const steps = chapters.flatMap((c) => c.lessons);
  const graph = new Map(steps.map((s) => [s.key, s.requires]));
  if (graph.size !== steps.length || steps.length > 300) return false;
  const seen = new Set<string>(),
    path = new Set<string>();
  function visit(k: string): boolean {
    if (seen.has(k)) return true;
    const dependencies = graph.get(k);
    if (!dependencies || path.has(k)) return false;
    path.add(k);
    if (!dependencies.every(visit)) return false;
    path.delete(k);
    seen.add(k);
    return true;
  }
  return steps.every((s) => visit(s.key));
}

export function progress(chapters: Chapter[], done: string[], exemptions: string[]) {
  const steps = chapters.flatMap((c) => c.lessons);
  const completed = steps.filter((s) => done.includes(s.key)).map((s) => s.key);
  const locked = steps
    .filter(
      (s) =>
        !exemptions.includes(s.key) && !s.requires.every((k) => completed.includes(k))
    )
    .map((s) => s.key);
  return { completed, locked, total: steps.length };
}
