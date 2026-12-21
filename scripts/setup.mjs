import { randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const env = readFileSync('.env.example', 'utf8').replace(
  /^([A-Z_]+)=$/gm,
  (_, k) => k + '=' + randomBytes(32).toString('hex')
);
writeFileSync('.env', env, { flag: 'wx', mode: 0o600 });
console.log(
  'Created .env. Keep it private. Admin and Grafana passwords are stored here.'
);
