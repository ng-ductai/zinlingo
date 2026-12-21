import test from 'node:test';
import assert from 'node:assert/strict';
import { Repository } from '../server/repository.js';
import { createService } from '../server/service.js';
import { handler } from '../server/http.js';
import { Readable } from 'node:stream';
const origin = 'https://lingo.example';
const repo = new Repository(':memory:');
const handle = handler(createService(repo), origin);
async function send(method, url, data, cookie = '', source = origin) {
  const req = Object.assign(
    Readable.from(data ? [Buffer.from(JSON.stringify(data))] : []),
    {
      method,
      url,
      socket: { remoteAddress: data?.name ? 'local' : 'invalid' },
      headers: { cookie, origin: source, 'content-type': 'application/json' },
    }
  );
  const res = {
    statusCode: 200,
    setHeader(k, v) {
      this[k] = v;
    },
    end(value) {
      this.value = value;
    },
  };
  await handle(req, res);
  return {
    status: res.statusCode,
    cookie: res['Set-Cookie'],
    data: Buffer.isBuffer(res.value)
      ? res.value.toString()
      : JSON.parse(res.value),
  };
}
const credentials = { name: 'tester', password: 'example test password' };
const state = {
  ipa: true,
  voice: 'en-US',
  period: 60,
  days: {},
  due: {},
  fav: ['early'],
};
test('static allowlist and request origin', async () => {
  for (const path of [
    '/',
    '/account.js',
    '/lessons.js',
    '/style.css',
    '/translations.js',
    '/app.js',
    '/hills.svg',
  ])
    assert.equal((await send('GET', path)).status, 200);
  assert.equal((await send('GET', '/../data/lingo.sqlite')).status, 404);
  assert.equal(
    (
      await send(
        'POST',
        '/api/register',
        credentials,
        '',
        'https://other.example'
      )
    ).status,
    403
  );
});
test('register, cookie, isolation, optimistic concurrency, expiry and logout', async () => {
  const user = await send('POST', '/api/register', credentials);
  assert.equal(user.status, 200);
  assert.match(user.cookie, /HttpOnly.*Secure/);
  assert.notEqual(repo.user('tester').digest, credentials.password);
  assert.equal((await send('POST', '/api/register', credentials)).status, 409);
  assert.equal(
    (
      await send('POST', '/api/login', {
        ...credentials,
        password: 'wrong password',
      })
    ).status,
    401
  );
  const put = (data, cookie = user.cookie) =>
    send(
      'PUT',
      '/api/state',
      { revision: 0, name: 'tester', state, ...data },
      cookie
    );
  assert.equal((await put({}, '')).status, 401);
  assert.equal((await put({ name: 'other' })).status, 401);
  assert.equal((await put({ state: { ...state, period: 0 } })).status, 400);
  assert.equal((await put({})).data.revision, 1);
  assert.equal((await put({})).status, 409);
  const login = await send('POST', '/api/login', credentials);
  assert.deepEqual(login.data.state, state);
  await send('POST', '/api/logout', {}, login.cookie);
  assert.equal(
    (await send('GET', '/api/me', null, login.cookie)).data.name,
    null
  );
  repo.db.exec('UPDATE sessions SET expires=0');
  assert.equal((await put({})).status, 401);
});
test('invalid credentials and rate limits', async () => {
  for (let i = 0; i < 12; i++)
    assert.equal((await send('POST', '/api/login', {})).status, 400);
  assert.equal((await send('POST', '/api/login', {})).status, 429);
});
