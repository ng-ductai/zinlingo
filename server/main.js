import { handler } from './http.js';
import { createServer } from 'node:http';
import { mkdirSync } from 'node:fs';
import { Repository } from './repository.js';
import { createService } from './service.js';
mkdirSync('data', { recursive: true, mode: 0o700 });
const service = createService(new Repository('data/lingo.sqlite'));
const port = Number(process.env.PORT || 3000);
const origin = process.env.ORIGIN || 'http://localhost:' + port;
createServer(handler(service, origin)).listen(
  port,
  process.env.HOST || '127.0.0.1',
  () => console.log('Lingo ' + origin)
);
