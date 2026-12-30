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
const { data: catalog } = await call('academy', 200);
assert.equal(catalog.lessons.length, 18);
const sample = catalog.lessons.find((l) => l.id === 'A1-1');
const body = { edition: sample.edition, index: 0, answer: 'good Anna' };
const grade = await call('grading/attempts', 201, '', body);
assert.deepEqual(
  grade.data.corrections.map((c) => c.kind),
  ['match', 'missing', 'match']
);
await call('grading/attempts', 409, '', { ...body, edition: 'invalid' });
await call('grading/attempts', 400, '', { ...body, index: 99 });
await call('grading/attempts', 400, '', { ...body, answer: 'x'.repeat(601) });
await call('academy/me', 401);
const { cookie: a } = await call('register', 201, '', credentials);
const { cookie: b } = await call('register', 201, '', {
  ...credentials,
  username: 'b_' + randomUUID().slice(0, 8),
});
const { cookie: second } = await call('login', 201, '', credentials);
const profile = { name: 'An', minutes: 20, goal: 'daily', level: 'A1' };
await call('academy/profile', 200, a, profile, 'PUT');
await call('academy/profile', 400, a, { ...profile, level: 'A9' }, 'PUT');
const book = async (cookie = a) => (await call('academy/me', 200, cookie)).data;
assert.equal((await book()).profile.name, 'An');
const place = await call('academy/placement', 201, a, [
  'has',
  'came',
  'since',
  'would',
  'had I seen',
  'susceptible',
]);
assert.equal(place.data.level, 'C2');
const x = { id: randomUUID(), lesson: 'A1-1', index: 0, answer: 'rất vui được gặp bạn' };
const submit = (d, status = 201, user = a) => call('academy/answer', status, user, d);
await submit({ ...x, score: 3 }, 400);
await submit({ ...x, index: 2 }, 409);
await submit(x);
await submit(x);
assert.equal((await book(second)).runs[0].steps, 1);
await submit(x, 409, b);
assert.equal((await book(b)).runs.length, 0);
await submit({ ...x, id: randomUUID() }, 409);
await submit({ ...x, index: 1, answer: 'is' });
await submit({ ...x, index: 2, answer: 'good morning anna' });
assert.equal((await book()).runs[0].score, 3);
x.id = randomUUID();
await submit(x);
await submit({ ...x, index: 1, answer: 'are' });
await submit({ ...x, index: 2, answer: 'oops' });
assert.deepEqual(
  (await book()).runs.map((x) => x.score),
  [1, 3]
);
await call('password', 403, a, { current: randomUUID(), next: randomUUID() });
const next = randomUUID();
await call('password', 201, a, { current: credentials.password, next });
await call('academy/me', 401, second);
await call('login', 401, '', credentials);
await call('login', 201, '', { ...credentials, password: next });
console.log(
  'PASS placement, profile, resume, isolation, retry, replay, password and sessions'
);

// Sprint 3. Canonical source, private cards and idempotent review.
{
  const source = { edition: sample.edition, segment: 0, word: 'morning' };
  const add = 'notebook/words',
    due = 'cards/due',
    review = 'cards/review';
  await call(add, 401, '', source);
  await call(due, 401);
  await call(add, 400, a, { ...source, word: 'bank' });
  await call(add, 400, a, { ...source, vi: 'forged' });
  const { data: card } = await call(add, 201, a, source);
  assert.equal(card.vi, 'buổi sáng');
  assert.equal(card.example, sample.segments[0].en);
  assert.equal((await call(due, 200, b)).data.cards.length, 0);
  assert.deepEqual((await call(due, 200, a)).data.cards, [card]);
  const input = { cardId: card.id, revision: 0, rating: 2 };
  await call(review, 404, b, input);
  await call(review, 400, a, { ...input, rating: 4 });
  await call(review, 400, a, { ...input, now: '2000-01-01' });
  const [first, retry] = await Promise.all([
    call(review, 201, a, input),
    call(review, 201, a, input),
  ]);
  assert.deepEqual(first.data, retry.data);
  await call(review, 409, a, { ...input, rating: 3 });
  await call(review, 409, a, { ...input, revision: 1 });
  const { data: saved } = await call(add, 201, a, source);
  assert.equal(saved.revision, 1);
  assert.equal(saved.due, first.data.due);
  assert.deepEqual((await call(due, 200, a)).data, { cards: [], next: saved.due });
  console.log('Context deck, ownership, duplicate review and scheduling passed');
}
