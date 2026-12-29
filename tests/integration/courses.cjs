// Run after tsc -p apps/api against a disposable, migrated database.
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { PrismaClient } = require('@prisma/client');
const {
  CoursesService,
} = require('../../apps/api/dist/apps/api/src/modules/academy/courses.service');
const {
  AcademyService,
} = require('../../apps/api/dist/apps/api/src/modules/academy/academy.service');
const { AdminGuard } = require('../../apps/api/dist/apps/api/src/modules/identity/auth');
if (!process.env.COURSE_TEST_DATABASE_URL)
  throw Error('Set COURSE_TEST_DATABASE_URL to a disposable database');
const db = new PrismaClient({ datasourceUrl: process.env.COURSE_TEST_DATABASE_URL });
const api = new CoursesService(db),
  academy = new AcademyService(db);
const slug = 'demo-' + randomUUID();
const step = (key, ...requires) => ({ key, requires });
async function run() {
  assert.equal(
    new AdminGuard().canActivate({
      switchToHttp: () => ({ getRequest: () => ({ user: { role: 'STUDENT' } }) }),
    }),
    false
  );
  const [a, b] = await Promise.all(
    ['a', 'b'].map((x) =>
      db.user.create({ data: { username: x + slug, password: 'disabled' } })
    )
  );
  const draft = {
    slug,
    title: 'A1',
    locale: 'en',
    chapters: [
      { title: 'Unit 1', lessons: [step('A1-1'), step('A1-2', 'A1-1')] },
      { title: 'Unit 2', lessons: [step('A1-3')] },
    ],
  };
  const c = await api.save(draft);
  await api.save({ ...draft, locale: 'vi' });
  await assert.rejects(api.save(draft), { status: 409 });
  await assert.rejects(
    api.save({
      ...c,
      chapters: [{ title: 'x', lessons: [step('A1-1', 'A1-2'), step('A1-2', 'A1-1')] }],
    })
  );
  const courseId = c.id;
  const enroll = (u, revision) => api.enroll(u.id, { courseId, revision });
  const read = async (u) => (await api.paths(u.id)).find((x) => x.id === courseId);
  await enroll(a, 1);
  const answer = async (u, lesson) => {
    const data = (await db.edition.findFirst({ where: { key: lesson, active: true } }))
      .data;
    const id = randomUUID();
    for (const [index, value] of [
      data.meaning,
      data.right,
      data.segments[0].en,
    ].entries())
      await academy.answer(u.id, { id, courseId, lesson, index, answer: value });
  };
  await assert.rejects(answer(a, 'A1-2'), { status: 403 });
  await assert.rejects(answer(b, 'A1-1'), { status: 403 });
  const waive = (grant) =>
    api.exempt({ courseId, username: a.username, lesson: 'A1-2', grant });
  await waive(true);
  assert.deepEqual((await read(a)).locked, []);
  await waive(false);
  // An unfinished free-practice run must not block the same course lesson.
  const practiceId = randomUUID();
  const first = await db.edition.findFirstOrThrow({
    where: { key: 'A1-1', active: true },
  });
  await academy.answer(a.id, {
    id: practiceId,
    lesson: first.key,
    index: 0,
    answer: first.data.meaning,
  });
  await answer(a, 'A1-1');
  const practice = await db.lessonRun.findUniqueOrThrow({ where: { id: practiceId } });
  assert.equal(practice.steps, 1);
  assert.equal(practice.courseId, null);
  await answer(a, 'A1-2');
  const updated = structuredClone(c);
  updated.chapters.reverse();
  updated.chapters[0].lessons.push(step('A2-1'));
  await api.save(updated);
  await assert.rejects(api.save(c), { status: 409 });
  await enroll(b, 2);
  const old = await read(a),
    fresh = await read(b);
  assert.deepEqual(
    [old.completed.length, old.total, fresh.completed.length, fresh.total],
    [2, 3, 0, 4]
  );
  assert.equal(fresh.chapters[0].title, 'Unit 2');
  assert.equal(old.chapters[0].title, 'Unit 1');
  await answer(a, 'A1-3');
  assert.equal((await read(a)).completed.length, 3);
  console.log(
    'PASS courses: roles, locales, cycles, locking, exemptions, revision conflict, 2/3 vs 0/4 and resume'
  );
}
run().finally(() => db.$disconnect());
