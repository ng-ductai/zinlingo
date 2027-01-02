import { strict as assert } from 'node:assert';
import { randomUUID } from 'node:crypto';
const base = (process.env.TEST_API || 'http://127.0.0.1:4404') + '/api/v1/';
async function call(path, status, cookie = '', data, method = data ? 'POST' : 'GET') {
  const r = await fetch(base + path, {
    method,
    headers: {
      cookie,
      origin: 'http://localhost:3000',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  assert.equal(r.status, status, path);
  return { cookie: r.headers.get('set-cookie')?.split(';')[0], data: await r.json() };
}
const credentials = { username: 'u_' + randomUUID().slice(0, 8), password: randomUUID() };
const { cookie: a } = await call('register', 201, '', credentials);
const { cookie: admin } = await call('login', 201, '', {
  username: 'admin',
  password: process.env.ADMIN_PASSWORD,
});
const path = 'admin/studio';
await call(path, 401);
await call(path, 403, a);
const key = 'S-' + randomUUID().slice(0, 8);
const body = {
  key,
  version: 0,
  action: 'save',
  level: 'A1',
  draft: {
    title: 'Meet me',
    vi: 'Hẹn gặp',
    phrase: 'wait',
    meaning: 'đợi',
    options: ['đợi', 'quên'],
    gap: 'We _ here.',
    words: ['wait', 'waits'],
    right: 'wait',
    media: true,
    video: '',
    rights: 'internal only',
    segments: [{ ms: 0, en: 'We wait here.', vi: 'Chúng tôi đợi ở đây.', speaker: 'An' }],
  },
};
const edit = (action, version, status = 201) =>
  call(path, status, admin, { key, version, action });
const get = async (path) => (await call(path, 200)).data;
const live = async () => (await get('academy')).lessons.find((x) => x.id === key);
const episode = async () => (await get('media')).find((x) => x.key === key);
await call(path, 403, a, body);
await call(path, 400, admin, {
  ...body,
  draft: { ...body.draft, video: 'https://invalid' },
});
await call(path, 201, admin, body);
assert(!(await live()) && !(await episode()));
await edit('publish', 1, 409);
await edit('review', 1);
await edit('return', 2);
await edit('review', 3);
const publish = async () => (await fetch(base + path, {
  method: 'POST',
  headers: { cookie: admin, origin: 'http://localhost:3000', 'Content-Type': 'application/json' },
  body: JSON.stringify({ key, action: 'publish', version: 4 }),
})).status;
assert.deepEqual((await Promise.all([publish(), publish()])).sort(), [201, 409]);
assert.equal((await live()).edition, (await episode()).edition);
assert(!('right' in (await live())) && !('rights' in (await episode())));
const attempt = {
  lesson: key,
  id: randomUUID(),
  edition: key + '@5',
  index: 0,
  answer: 'đợi',
};
await call('academy/answer', 201, a, attempt);
body.draft.title = 'Revised';
body.draft.right = 'waits';
await call(path, 201, admin, { ...body, version: 5 });
assert.equal((await live()).title, 'Meet me');
await edit('review', 5, 409);
await edit('review', 6);
await edit('publish', 7);
assert.equal((await episode()).title, 'Revised');
await call('academy/answer', 409, a, { ...attempt, id: randomUUID() });
await call(path, 201, admin, { ...body, version: 8 });
await edit('archive', 9);
assert(!(await live()) && !(await episode()));
const { data: r } = await call('academy/answer', 201, a, {
  ...attempt,
  index: 1,
  answer: 'wait',
});
assert.equal(r.score, 2);
assert.equal((await call('academy/me', 200, a)).data.runs[0].snapshot.title, 'Meet me');
assert.equal(
  (await call(path, 200, admin)).data.find((x) => x.key === key).events.length,
  10
);
console.log(
  'PASS RBAC, validation, workflow, stale edits, projections, archive, pinned history'
);

const restore = { action: 'restore', key, version: 10, edition: attempt.edition };
await call(path, 403, a, restore);
await call(path, 409, admin, { ...restore, edition: 'other@5' });
await call(path, 201, admin, restore);
await call(path, 409, admin, restore);
assert.equal(await episode(), undefined);
await edit('review', 11);
await edit('publish', 12);
assert.equal((await episode()).edition, key + '@13');
assert.equal((await episode()).title, 'Meet me');
const revisions = (await call(path, 200, admin)).data.find(x => x.key === key).revisions;
assert.equal(revisions.filter(x => x.active).length, 1);
assert.equal(revisions.find(x => x.id === key + '@8').data.title, 'Revised');
await edit('archive', 13);

// LINGO-400..403. Exercise policy changes only on the disposable test platform.
{
  const personal = 'settings/me',
    platform = 'admin/settings';
  const read = async (path, cookie) => (await call(path, 200, cookie)).data;
  const put = async (path, cookie, body, status = 200) =>
    (await call(path, status, cookie, body, 'PUT')).data;
  await call(personal, 401);
  await call(platform, 403, a);
  await put(platform, a, { values: {}, locked: [], version: 0 }, 403);
  await call(personal + '?organization=not-a-member', 403, a);
  const second = (await call('login', 201, '', credentials)).cookie;
  const other = (
    await call('register', 201, '', {
      ...credentials,
      username: 's_' + randomUUID().slice(0, 8),
    })
  ).cookie;
  const initial = await read(platform, admin);
  assert.deepEqual(initial.values, {});
  await put(personal, a, { values: { rate: 2 }, version: 0, userId: 'other' }, 400);
  await put(personal, a, { values: { role: 'ADMIN' }, version: 0 }, 400);
  await put(personal, a, { values: { rate: 9 }, version: 0 }, 400);
  const saved = await put(personal, a, {
    values: { ipa: false, rate: 1.25 },
    version: 0,
  });
  assert.deepEqual(await read(personal, second), saved);
  await put(personal, second, { values: {}, version: 0 }, 409);
  assert.equal((await read(personal, other)).effective.rate, 0.85);
  const policy = await put(platform, admin, {
    version: initial.version,
    values: { rate: 1, theme: 'dark' },
    locked: ['rate'],
  });
  try {
    const actual = await read(personal, a);
    assert.equal(actual.effective.rate, 1);
    assert.equal(actual.effective.ipa, false);
    assert.equal(actual.effective.theme, 'dark');
    await put(personal, a, { version: saved.version, values: { rate: 2 } }, 403);
    await put(platform, admin, { values: {}, locked: [], version: initial.version }, 409);
    const reset = await put(personal, a, { version: saved.version, values: {} });
    assert.equal(reset.effective.ipa, true);
  } finally {
    await put(platform, admin, {
      version: policy.version,
      values: initial.values,
      locked: initial.locked,
    });
  }
  assert.equal((await read(personal, a)).effective.theme, 'system');
  const current = await read(personal, a);
  assert.equal(current.effective.rate, 1.25);
  const replies = await Promise.all(
    [1, 2].map((rate) =>
      fetch(base + personal, {
        method: 'PUT',
        headers: {
          cookie: a,
          origin: 'http://localhost:3000',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ version: current.version, values: { rate } }),
      })
    )
  );
  assert.deepEqual(replies.map((r) => r.status).sort(), [200, 409]);
  console.log(
    'PASS settings ownership, two sessions, inheritance, locks, conflicts and reset'
  );
}

// LINGO-404..407. Isolated CI database only.
{
  const path = 'admin/controls',
    audit = 'admin/audit';
  const get = async (endpoint) => (await call(endpoint, 200, admin)).data;
  for (const endpoint of [path, audit]) {
    await call(endpoint, 401);
    await call(endpoint, 403, a);
  }
  await call('features/me', 401);
  const original = await get(path);
  const change = {
    ...original,
    cards: ['premium', 'pro'],
    media: false,
    dictation: false,
    vi: 'Đang bảo trì',
    en: 'Maintenance',
  };
  const put = (body, status = 200) => call(path, status, admin, body, 'PUT');
  await call(path, 403, a, change, 'PUT');
  await put({ ...change, secret: 'not-allowed' }, 400);
  await put({ ...change, cards: ['enterprise'] }, 400);
  await put({ ...change, support: 'invalid' }, 400);
  await call(audit + '?before=-1', 400, admin);
  const settingsLog = await get(audit + '?action=settings');
  assert.equal(settingsLog.items[0].action, 'settings');
  const first = (await put(change)).data;
  try {
    await put(original, 409);
    const publicView = (await call('configuration', 200)).data;
    assert.deepEqual(publicView, {
      media: false,
      dictation: false,
      vi: change.vi,
      en: change.en,
      support: original.support,
    });
    assert.equal((await call('features/me', 200, a)).data.cards, false);
    await call('media', 403);
    await call('grading/attempts', 403, '', {});
    await call('notebook/words', 403, a, {});
    await call('cards/due', 403, a);
    await call('cards/review', 403, a, {});
    const log = await get(audit + '?action=controls');
    const event = log.items[0];
    assert.deepEqual(event.before, original);
    assert.deepEqual(event.after, first);
    assert.ok(event.actorId && event.createdAt);
    assert.ok(
      (await get(audit + '?before=' + event.id)).items.every((x) => x.id < event.id)
    );
  } finally {
    await put({ ...original, version: first.version });
  }
  assert.equal((await call('features/me', 200, a)).data.cards, true);
  await call('media', 200);
  const recent = (await get(audit + '?action=controls')).items;
  assert.deepEqual(recent[0].before, recent[1].after);
  console.log(
    'PASS configuration, public projection, feature enforcement, version conflicts and audit'
  );
}
{
  const username = 't_' + randomUUID().slice(0, 8);
  const { cookie: teacher } = await call('register', 201, '', {
    username,
    password: randomUUID(),
  });
  const branch = { name: 'North', organization: randomUUID() };
  await call('access', 401);
  await call('access/branches', 403, a, branch);
  const { data: first } = await call('access/branches', 201, admin, branch);
  const { data: second } = await call('access/branches', 201, admin, {
    organizationId: first.organizationId,
    name: 'South',
  });
  const grant = (cookie, status, version, role, user = username, branchId = first.id) =>
    call('access/roles', status, cookie, { branchId, version, role, username: user });
  await grant(admin, 400, 0, 'ADMIN');
  await grant(admin, 201, 0, 'BRANCH_MANAGER', credentials.username);
  const scope = 'campus/' + first.organizationId + '/' + first.id + '/scope';
  await call(scope, 401);
  assert.equal((await call(scope, 200, a)).data.role, 'BRANCH_MANAGER');
  await call(scope.replace(first.organizationId, randomUUID()), 403, a);
  await call(scope.replace(first.id, second.id), 403, a);
  const campus = 'campus/' + first.organizationId;
  const entities = campus + '/entities';
  const legal = { country: 'VN', currency: 'VND', registration: randomUUID(), name: 'Campus VN' };
  await call(entities, 403, a, legal);
  const vn = (await call(entities, 201, admin, legal)).data;
  await call(entities, 409, admin, legal);
  const us = (await call(entities, 201, admin, { ...legal, country: 'US', currency: 'USD', name: 'Campus US' })).data;
  const historyPath = campus + '/' + second.id + '/assignments';
  const link = { version: 0, entityId: vn.id, timezone: 'Asia/Ho_Chi_Minh', locale: 'vi-VN' };
  await call(historyPath, 403, a, link);
  await call(historyPath, 400, admin, { ...link, timezone: 'Bad/Zone' });
  await call(historyPath, 201, admin, link);
  await call(historyPath, 409, admin, link);
  await call(historyPath, 201, admin, { ...link, version: 1, entityId: us.id, timezone: 'America/New_York', locale: 'en-US' });
  assert.deepEqual((await call(historyPath, 200, admin)).data.map(row => row.entity.currency), ['USD','VND']);
  await call(historyPath, 403, a);
  await grant(a, 409, 0, 'TEACHER');
  await grant(a, 403, 0, 'TEACHER', username, second.id);
  await grant(a, 403, 1, 'BRANCH_MANAGER');
  await grant(a, 403, 1, null, credentials.username);
  await grant(a, 201, 1, 'TEACHER');
  const leads = campus + '/' + first.id + '/leads';
  const receive = { action: 'receive', source: 'demo', reference: randomUUID(),
    name: 'Test', contact: 'test@example.invalid', consent: true };
  await call(leads, 401);
  await call(leads, 403, teacher);
  await call(leads.replace(first.id, second.id), 403, a);
  await call(leads, 400, a, { ...receive, consent: false });
  const lead = (await call(leads, 201, a, receive)).data;
  assert.equal((await call(leads, 201, a, receive)).data.id, lead.id);
  await call(leads, 409, a, { ...receive, name: 'Conflict' });
  const schedule = { action: 'schedule', id: lead.id, advisor: username, version: 0,
    appointment: new Date(Date.now() + 3600000).toISOString() };
  await call(leads, 403, a, { ...schedule, advisor: randomUUID() });
  await call(leads, 201, a, schedule);
  await call(leads, 409, a, schedule);
  const convert = () => call(leads, 201, a, { action: 'convert', id: lead.id });
  const [one, two] = await Promise.all([convert(), convert()]);
  assert.equal(one.data.id, two.data.id);
  const [converted] = (await call(leads, 200, a)).data;
  assert.equal(converted.source, receive.source);
  assert.equal(converted.student.id, one.data.id);
  await call(leads, 409, a, { ...schedule, version: 1 });
  await grant(teacher, 403, 2, 'STUDENT', credentials.username);
  const view = async (cookie) => (await call('access', 200, cookie)).data.branches;
  assert.equal((await view(a)).length, 1);
  assert.deepEqual((await view(teacher))[0].members, [{ username, role: 'TEACHER' }]);
  const roster = (branchId, offset, status = 201) =>
    call('access/roster', status, teacher, { branchId, offset });
  assert.deepEqual((await roster(first.id, 0)).data.members, (await view(teacher))[0].members);
  assert.deepEqual((await roster(first.id, 1)).data, { members: [], next: null });
  await roster(second.id, 0, 403);
  await roster(first.id, -1, 400);
  assert.deepEqual((await call('access/summary', 200, teacher)).data.branches[0].members, []);
  await call('admin/overview', 403, a);
  const staffPath = campus + '/' + first.id + '/people';
  const staffRoom = (await call('classrooms', 201, admin, { action: 'create', branchId: first.id, name: 'Workshop' })).data.id;
  for (const duty of ['TEACHER', 'ASSISTANT']) {
    await call(staffPath, 201, a, { action: 'contract', username, duty, starts: '2027-01-01', ends: '2027-01-31' });
    const contract = (await call(staffPath, 200, a)).data.contracts.find(c => c.duty === duty).id;
    const slot = { action: 'assign', room: staffRoom, day: '2027-01-31', contract };
    await call(staffPath, 201, a, slot);
    await call(staffPath, 409, a, { ...slot, day: '2027-02-01' });
  }
  await grant(a, 201, 2, 'STUDENT');
  assert.equal((await view(teacher))[0].role, 'STUDENT');
  const people = campus + '/' + first.id + '/people';
  const changeProfile = (data, status = 201) => call(people, status, a, data);
  const student = converted.student.id;
  await call(people, 403, teacher);
  await call(people.replace(first.id, second.id), 403, a);
  await changeProfile({ action: 'link', student, username });
  await changeProfile({ action: 'link', student, username }, 409);
  const makeRoom = async name => (await call('classrooms', 201, admin,
    { action: 'create', branchId: first.id, name })).data.id;
  const room = await makeRoom('Intake');
  const target = await makeRoom('Advanced');
  const roomSeat = { action: 'seat', classroomId: room, username, active: true };
  await call('classrooms', 201, admin, roomSeat);
  const pause = { action: 'pause', student, room, until: new Date(Date.now()+86400000).toISOString() };
  await changeProfile(pause);
  assert.equal((await call('classrooms', 200, teacher)).data.length, 0);
  const move = { action: 'transfer', student, room, target, approved: true, reason: 'Level change' };
  await changeProfile(move, 409);
  await changeProfile({ ...pause, until: null });
  await changeProfile({ ...move, approved: false }, 400);
  const results = await Promise.all([move, move].map(async data => (await fetch(base + people, {
    method: 'POST', headers: { cookie: a, origin: 'http://localhost:3000', 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })).status));
  assert.deepEqual(results.sort(), [201,409]);
  assert.deepEqual((await call('classrooms', 200, teacher)).data.map(row => row.id), [target]);
  await call('classrooms', 201, admin, { ...roomSeat, classroomId: target, active: false });
  assert.equal((await call(people, 200, a)).data.history.filter(x => x.action === 'transfer').length, 1);
  await grant(admin, 201, 3, null, credentials.username);
  await call(scope, 403, a);
  await call(leads, 403, a);
  await grant(a, 403, 4, null);
  assert.deepEqual(await view(a), []);
  const events = (await call('admin/audit?action=access', 200, admin)).data.items;
  assert.equal(events[0].before.role, 'BRANCH_MANAGER');
  assert.equal(events[0].after.role, null);
  console.log('PASS branch isolation, delegation, revocation, audit');
  const rooms = async (cookie) => (await call('classrooms', 200, cookie)).data;
  const send = (cookie, data, status = 201) => call('classrooms', status, cookie, data);
  await call('classrooms', 401);
  const create = { action: 'create', branchId: first.id, name: 'English' };
  await send(teacher, create, 403);
  const {
    data: { id: classroomId },
  } = await send(admin, create);
  const otherRoom = (await send(admin, { ...create, name: 'Other' })).data.id;
  await grant(admin, 201, 4, 'TEACHER', credentials.username);
  await send(admin, { action: 'teacher', classroomId, username: credentials.username });
  const seat = { action: 'seat', classroomId, username, active: true };
  await send(a, seat, 403);
  await send(admin, seat);
  const { edition: editionId } = (await call('academy', 200)).data.lessons.find(
    (l) => l.id === 'A1-1'
  );
  const assignment = { action: 'assign', classroomId, editionId };
  await send(a, { ...assignment, classroomId: otherRoom }, 403);
  await send(a, assignment);
  await send(a, assignment);
  assert.equal((await rooms(a)).length, 1);
  const report = async (cookie, status = 200, room = classroomId) =>
    (await call('classrooms/' + room + '/report', status, cookie)).data;
  await report('', 401);
  await report(teacher, 403);
  await report(a, 403, otherRoom);
  assert.equal((await report(admin)).students[0].flag, 'none');
  const turnIn = { ...assignment, action: 'submit' };
  await send(teacher, { ...turnIn, score: 3 }, 400);
  await send(teacher, turnIn, 409);
  const run = { lesson: 'A1-1', id: randomUUID(), edition: editionId };
  for (const [index, answer] of [
    'rất vui được gặp bạn',
    'is',
    'good morning anna',
  ].entries())
    await call('academy/answer', 201, teacher, { ...run, index, answer });
  assert.deepEqual((await rooms(a))[0].roster[0].results, []);
  await send(teacher, turnIn);
  const shared = await report(a);
  assert.equal(shared.submitted, 1);
  assert.equal(shared.total, 1);
  assert.equal(shared.average, 3);
  assert.equal(shared.students[0].flag, 'ok');
  assert.ok(!JSON.stringify(shared).includes('answers'));
  await send(teacher, turnIn);
  assert.equal((await report(a)).students[0].last, shared.students[0].last);
  assert.deepEqual((await rooms(a))[0].roster[0].results, [{ editionId, score: 3 }]);
  await send(admin, { ...seat, active: false });
  assert.deepEqual(await rooms(teacher), []);
  await send(teacher, turnIn, 403);
  assert.equal((await report(a)).students.length, 0);
  await grant(admin, 201, 5, null, credentials.username);
  assert.deepEqual(await rooms(a), []);
  await report(a, 403);
  // Term seats share a branch lock with transfers and the original classroom API.
  const peerName = 'p_' + randomUUID().slice(0,8);
  const peer = (await call('register', 201, '', { username: peerName, password: randomUUID() })).cookie;
  await grant(admin, 201, 6, 'BRANCH_MANAGER', credentials.username);
  await grant(admin, 201, 7, 'STUDENT', peerName);
  const courseInput = { locale: 'en', slug: 'course-' + randomUUID(), title: 'Starter',
    chapters: [{ title: 'One', lessons: [{ key: 'A1-1', requires: [] }] }] };
  const course = (await call('admin/courses', 201, admin, courseInput)).data;
  const terms = campus + '/' + first.id + '/terms';
  const openTerm = { action: 'open', course: course.id, revision: 1, name: 'January', capacity: 1,
    start: new Date(Date.now()-60000).toISOString(), end: new Date(Date.now()+86400000).toISOString() };
  await call(terms, 403, peer, openTerm);
  await call(terms.replace(first.id, second.id), 403, a, openTerm);
  const term = (await call(terms, 201, a, openTerm)).data.id;
  const register = username => call(terms, 201, a, { action: 'reserve', room: term, username });
  const both = await Promise.all([register(username),register(peerName)]);
  assert.deepEqual(both.map(x => x.data.status).sort(), ['enrolled','waiting']);
  const [winner,waiter] = both[0].data.status === 'enrolled' ? [username,peerName] : [peerName,username];
  const account = name => name === username ? teacher : peer;
  await send(admin, { ...seat, classroomId: term, username: waiter }, 409);
  assert.equal((await register(waiter)).data.status, 'waiting');
  await call('admin/courses', 201, admin, { ...courseInput, title: 'Updated', id: course.id, revision: 1 });
  await call(terms, 409, a, { ...openTerm, name: 'Stale' });
  const classroom = async name => (await rooms(account(name))).find(row => row.id === term);
  assert.equal((await classroom(winner)).syllabus.title, 'Starter');
  assert.equal(await classroom(waiter), undefined);
  await call(terms, 201, a, { action: 'remove', room: term, username: winner });
  assert.equal((await register(waiter)).data.status, 'enrolled');
  assert.equal(await classroom(winner), undefined);
  assert.equal((await classroom(waiter)).syllabus.revision, 1);
  const future = (await call(terms, 201, a, { ...openTerm, revision: 2, name: 'Future',
    start: new Date(Date.now()+3600000).toISOString() })).data.id;
  await call(terms, 201, a, { action: 'reserve', room: future, username: winner });
  assert(!(await rooms(account(winner))).some(row => row.id === future));
  console.log('PASS revision snapshots, last seat, waitlist and term visibility');
  console.log(
    'PASS scoped analytics, classroom isolation, delegation, submissions and removal'
  );
  {
  await grant(admin, 201, 8, 'TEACHER');
  const calendar = campus + '/' + first.id + '/schedule';
  const timetable = async () => (await call(calendar, 200, a)).data;
  await call(calendar, 403, peer);
  const initial = await timetable();
  const classId = (await call(terms,201,a,{ ...openTerm, revision: 2, name: 'Timetable',
    start: '2027-01-01T00:00:00Z', end: '2099-02-01T00:00:00Z' })).data.id;
  const booking = { action: 'book', classId, contract: initial.contracts[0].id,
    room: 'A1', local: '2027-01-12T12:00', minutes: 45, weeks: 2, token: randomUUID() };
  await call(calendar,403,peer,booking);
  const requests = [booking,{ ...booking, token: randomUUID() }];
  const raced = await Promise.all(requests.map(body => fetch(base+calendar, { method: 'POST',
    headers: { cookie: a, origin: 'http://localhost:3000', 'Content-Type':'application/json' },
    body: JSON.stringify(body) })));
  assert.deepEqual(raced.map(x => x.status).sort(),[201,409]);
  const won = raced.findIndex(x => x.status === 201);
  const booked = await raced[won].json();
  assert.deepEqual((await call(calendar,201,a,requests[won])).data, booked);
  await call(calendar,409,a,{ ...requests[won], room: 'A2' });
  assert.equal((await timetable()).lessons.length,2);
  const move = { action:'move', token:randomUUID(), id:booked.ids[0], revision:1,
    local:'2027-01-13T12:00', minutes:45, room:'B1' };
  await call(calendar,201,a,move);
  await call(calendar,201,a,move);
  await call(calendar,409,a,{ ...move, token:randomUUID() });
  const cancel = { action:'cancel', token:randomUUID(), id:move.id, revision:2 };
  await call(calendar,201,a,cancel);
  await call(calendar,201,a,cancel);
  const finalCalendar = await timetable();
  assert.equal(finalCalendar.notices.length,2);
  assert.deepEqual(finalCalendar.lessons.filter(x => !x.cancelled).map(x => x.id),[booked.ids[1]]);
  // Attendance: exactly one result, a durable one-time makeup, correction history and close.
  await call(terms,201,a,{action:'reserve',room:classId,username:peerName});
  const makeupRoom=(await call(terms,201,a,{...openTerm,revision:2,name:'Makeup',capacity:2,
    start:'2027-01-01T00:00:00Z',end:'2099-02-01T00:00:00Z'})).data.id;
  const target=(await call(calendar,201,a,{...booking,classId:makeupRoom,room:'A2',
    local:'2027-01-26T12:00',weeks:1,token:randomUUID()})).data.ids[0];
  const att=campus+'/'+first.id+'/attendance';
  const session=booked.ids[1];
  const detail=async(id=session)=>(await call(att+'/'+id,200,a)).data;
  const student=(await detail()).roster.find(x=>x.username===peerName).userId;
  await call(att+'/'+session,403,peer);
  await call(att+'/'+session,200,teacher);
  const mark={action:'mark',session,student,status:'ABSENT',revision:0,token:randomUUID()};
  await call(att,403,peer,mark);
  const duplicate=await Promise.all(Array.from({length:8},()=>call(att,201,a,mark)));
  assert(duplicate.every(x=>x.data.after.revision===1));
  await call(att,409,a,{...mark,token:randomUUID()});
  const correct={...mark,token:randomUUID(),status:'LATE',revision:1,reason:'Checked sign-in'};
  await call(att,201,a,correct);
  await call(att,409,a,{...correct,token:randomUUID()});
  const absent={...correct,status:'ABSENT',revision:2,token:randomUUID()};
  await call(att,201,a,absent);
  const excuse={action:'excuse',session,student,revision:3,reason:'Approved',expires:'2099-01-31T00:00:00Z',token:randomUUID()};
  await call(att,409,a,{...excuse,expires:'2000-01-01T00:00:00Z'});
  await call(att,201,a,excuse);
  const redeem={action:'redeem',session,student,target,token:randomUUID()};
  await call(att,201,a,redeem);
  await call(att,201,a,redeem);
  await call(att,409,a,{...redeem,token:randomUUID()});
  assert.equal((await detail(target)).roster[0].userId,student);
  await call(att,201,a,{...mark,session:target,status:'PRESENT',token:randomUUID()});
  const beforeClose=await detail();
  assert.equal(beforeClose.records[0].status,'EXCUSED');
  assert.equal(beforeClose.history.length,5);
  await call(att,201,a,{action:'close',classId,token:randomUUID()});
  assert((await detail()).closed);
  await call(att,409,a,{...correct,revision:4,token:randomUUID()});
  await call(calendar,409,a,{action:'cancel',id:session,revision:1,token:randomUUID()});
  const begin=Date.now();
  await Promise.all(Array.from({length:12},()=>detail()));
  console.log('PASS attendance concurrency, replay, close, makeup; 12 reads ms',Date.now()-begin);
  let personal;
  for(let i=0;i<30;i++){
    personal=(await call('attendance/me',200,peer)).data;
    if(personal.notices.length>=6) break;
    await new Promise(r=>setTimeout(r,1000));
  }
  assert.equal(personal.history.length,2);
  assert.equal(personal.notices.length,6);
  assert.equal((await call('attendance/me',200,teacher)).data.notices.length,0);
  }
}
