import { createServer } from 'node:http';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import { handler } from '../server/http.js';
import { Repository } from '../server/repository.js';
import { createService } from '../server/service.js';
const repo = new Repository(':memory:');
const server = createServer();
server.listen(0, '127.0.0.1');
await once(server, 'listening');
try {
  const origin = 'http://127.0.0.1:' + server.address().port;
  server.on('request', handler(createService(repo), origin));
  assert.match(await (await fetch(origin)).text(), /Lingo/);
  const response = await fetch(origin + '/api/register', {
    method: 'POST',
    headers: { origin, 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'smoke', password: 'local-test-only' }),
  });
  assert.equal(response.status, 200);
  const cookie = response.headers.get('set-cookie').split(';')[0];
  const me = await fetch(origin + '/api/me', { headers: { cookie } });
  assert.equal((await me.json()).name, 'smoke');
} finally {
  server.close();
  repo.db.close();
}
