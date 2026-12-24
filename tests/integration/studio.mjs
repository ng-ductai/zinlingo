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
await edit('publish', 4);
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
