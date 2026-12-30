export type ReportInput = {
  branch: string;
  name: string;
  teacher: string | null;
  work: { editionId: string; lesson: string }[];
  roster: {
    username: string;
    results: { editionId: string; score: number; submittedAt: string }[];
  }[];
};
export function summarize(input: ReportInput, now: number) {
  const { work, roster } = input;
  const editions = new Set(work.map((w) => w.editionId));
  const distribution = [0, 0, 0, 0];
  const students = roster.map((s) => {
    const results = s.results.filter((r) => editions.has(r.editionId));
    let sum = 0,
      last = 0;
    for (const r of results) {
      distribution[r.score]++;
      sum += r.score;
      last = Math.max(last, Date.parse(r.submittedAt));
    }
    const pending = work.length - results.length;
    const flag = !pending
      ? 'ok'
      : !results.length
        ? 'none'
        : now - last >= 7 * 86400000
          ? 'stale'
          : 'ok';
    return {
      username: s.username,
      submitted: results.length,
      pending,
      avg: results.length ? sum / results.length : null,
      last: last ? new Date(last).toISOString() : null,
      flag,
      results,
    };
  });
  const total = work.length * students.length;
  const submitted = distribution.reduce((a, b) => a + b, 0);
  return {
    branch: input.branch,
    name: input.name,
    teacher: input.teacher,
    generatedAt: new Date(now).toISOString(),
    work,
    students,
    total,
    submitted,
    distribution,
    average: submitted
      ? distribution.reduce((sum, count, score) => sum + count * score, 0) / submitted
      : null,
  };
}
export type Report = ReturnType<typeof summarize>;
