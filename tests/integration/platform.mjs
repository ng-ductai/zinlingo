import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';
const origin = 'http://localhost:3000';
async function request(
  path,
  status,
  body,
  cookie = '',
  method = body ? 'POST' : 'GET',
  extra = {}
) {
  const r = await fetch(origin + '/api/' + path, {
    method,
    headers: { origin, cookie, ...extra, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  assert.equal(r.status, status, path + ' ' + r.status);
  return {
    data: await r.json(),
    cookie: r.headers.get('set-cookie')?.split(';')[0],
  };
}
const credentials = {
  username: 'test_' + randomBytes(5).toString('hex'),
  password: randomBytes(10).toString('hex'),
};
const { data: bank } = await request('words', 200);
assert.ok(bank.length >= 40);
const wordId = bank[0].id;
await request('me', 401);
const { cookie } = await request('register', 201, credentials);
assert.ok(cookie);
await request('register', 409, credentials);
await request('v1/identity/status', 401);
await request('v1/identity/revoke-others', 401, {});
const second = await request('v1/login', 201, credentials);
assert.equal(
  (await request('v1/identity/status', 200, undefined, cookie)).data.sessions,
  2
);
assert.equal((await request('v1/identity/revoke-others', 201, {}, cookie)).data.count, 1);
await request('v1/me', 401, undefined, second.cookie);
await request('v1/me', 200, undefined, cookie);
await request('v1/identity/confirm', 403, { purpose: 'verify', token: 'x'.repeat(43) });
await request('login', 401, { ...credentials, password: 'invalid-value' });
await request('admin/overview', 403, undefined, cookie);
await request('results', 400, { mode: 'review', wordId, seconds: 5 }, cookie);
await request('saved/' + wordId, 200, { saved: true }, cookie, 'PUT');
const key = { 'Idempotency-Key': crypto.randomUUID() };
const review = await request(
  'results',
  201,
  { mode: 'review', rating: 2, wordId, seconds: 6 },
  cookie,
  'POST',
  key
);
const again = await request(
  'v1/results',
  201,
  { mode: 'review', rating: 2, wordId, seconds: 6 },
  cookie,
  'POST',
  key
);
assert.equal(again.data.days[0].seconds, 6);
await request(
  'v1/results',
  409,
  { mode: 'review', rating: 3, wordId, seconds: 6 },
  cookie,
  'POST',
  key
);
assert.ok(review.data.cards[0].due);
assert.ok(JSON.parse(review.data.cards[0].memory).reps >= 1);
assert.equal(review.data.cards[0].saved, true);
const quiz = await request(
  'results',
  201,
  { mode: 'quiz', correct: true, wordId, seconds: 2 },
  cookie
);
assert.equal(quiz.data.days[0].count, 1);
assert.equal(quiz.data.days[0].seconds, 8);
await request('logout', 201, {}, cookie);
await request('me', 401, undefined, cookie);
const login = await request('login', 201, credentials);
assert.equal(login.data.cards[0].wordId, wordId);
const admin = await request('login', 201, {
  username: 'admin',
  password: process.env.ADMIN_PASSWORD,
});
await request('admin/overview', 200, undefined, admin.cookie);
const item = { ...bank[0], en: credentials.username, active: false };
const created = await request('admin/words', 201, item, admin.cookie);
await request(
  'admin/words/' + created.data.id,
  200,
  { ...item, vi: 'kiểm thử' },
  admin.cookie,
  'PUT'
);
assert.ok(!(await request('words', 200)).data.some((w) => w.id === created.data.id));
const job = await request('admin/export', 201, {}, admin.cookie);
let state;
for (let n = 0; n < 40; n++) {
  state = (await request('admin/export/' + job.data.id, 200, undefined, admin.cookie))
    .data;
  if (state.state === 'completed') break;
  await sleep(1000);
}
assert.match(state.key || '', /^exports\//);
console.log('API, RBAC, progress, export OK');

let activity = [];
for (let i = 0; i < 20; i++) {
  activity = (await request('v1/admin/activity', 200, undefined, admin.cookie)).data;
  if (
    activity.some((a) => a.mode === 'review') &&
    activity.some((a) => a.mode === 'quiz')
  )
    break;
  await sleep(1000);
}
assert.ok(activity.some((a) => a.mode === 'review' && a.total > 0));
assert.ok(activity.some((a) => a.mode === 'quiz' && a.total > 0));

const access = (path, body, status = 201, session = admin.cookie) =>
  request('v1/access/' + path, status, body, session);
const createBranch = async () => (await access('branches', {
  organization: randomBytes(8).toString('hex'), name: 'Test',
})).data;
const branch = await createBranch();
const other = await createBranch();
const branchId = branch.id;
const { username } = credentials;
let revision = branch.version;
await access('roles', { branchId, version: revision++, username, role: 'STUDENT' });
const viewer = (await request('login', 201, credentials)).cookie;
await access('directory', { branchId }, 403, viewer);
const policy = { action: 'policy', name: 'Reader', showStatus: false };
const configure = body => access('configure', { branchId, version: revision++, ...body });
await configure(policy);
await configure({ action: 'grant', username, policyName: policy.name });
const list = await access('directory', { branchId, search: username }, 201, viewer);
assert.deepEqual(list.data, [{ username, role:'STUDENT' }]);
await access('directory', { branchId, locked: false }, 403, viewer);
await access('directory', { branchId: other.id }, 403, viewer);
const lock = { action: 'lock', username, locked: true };
await access('configure', { branchId, version: revision, ...lock }, 403, viewer);
await access('configure', { branchId, version: revision - 1, ...lock }, 409);
await configure({ ...policy, showStatus: true });
assert.equal((await access('directory', { branchId }, 201, viewer)).data[0].locked, false);
await configure(lock);
await request('me', 401, undefined, viewer);
await request('login', 401, credentials);
assert.equal((await access('directory', { branchId, locked:true })).data.length, 1);
await configure({ ...lock, locked:false });
await request('me', 401, undefined, viewer);
const resumed = (await request('login', 201, credentials)).cookie;
await configure({ action:'grant', username, policyName:null });
await access('directory', { branchId }, 403, resumed);
await configure({ ...policy, showStatus:null });
console.log('Branch isolation, custom permissions and session revocation OK');

const profile = (body, status, session) => access('profile', body, status, session);
const timezone = 'Asia/Bangkok';
const orgEdit = {
  kind: 'organization', id: branch.organizationId, version: 0,
  name: randomBytes(8).toString('hex'), timezone,
};
await profile(orgEdit, 403, resumed);
assert.equal((await profile(orgEdit)).data.timezone, timezone);
await profile(orgEdit, 409);
const sibling = { organizationId: branch.organizationId, name: 'Sibling' };
await access('branches', sibling);
await access('branches', sibling, 409);
const edit = { kind: 'branch', id: branchId, version: revision, name: 'Sibling', timezone };
await profile(edit, 409);
await profile({ ...edit, name: 'West', timezone: 'Bad/Zone' }, 400);
await profile({ ...edit, name: 'West' });
revision++;
const scope = async () => (await request('v1/access', 200, undefined, resumed)).data.branches.map(b => b.id);
assert.ok(!(await scope()).includes(other.id));
await access('roles', { branchId: other.id, version: 0, username, role: 'STUDENT' });
const changeState = { kind: 'status', id: branchId, suspended: true, version: revision };
await profile(changeState, 403, resumed);
const room = { action: 'create', branchId, name: 'Persist' };
const rooms = () => request('v1/classrooms', 201, room, admin.cookie);
const saved = (await rooms()).data;
await profile(changeState);
await profile(changeState, 409);
assert.ok(!(await scope()).includes(branchId));
assert.ok((await scope()).includes(other.id));
await request('v1/classrooms', 403, room, admin.cookie);
await access('directory', { branchId }, 403);
const resumeBranch = { ...changeState, version: revision + 1, suspended: false };
await profile(resumeBranch, 403, resumed);
await profile(resumeBranch);
assert.ok((await scope()).includes(branchId));
assert.equal((await rooms()).data.id, saved.id);
console.log('Branch profile, isolation, conflicts and restore OK');
