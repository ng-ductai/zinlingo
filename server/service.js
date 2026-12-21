import { randomBytes, createHash, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt);
const hash = (value) => createHash('sha256').update(value).digest('hex');
const random = () => randomBytes(32).toString('hex');
const result = (status, body = {}, token) => ({ status, body, token });
const fail = (status, error) => result(status, { error });
const profile = (user) =>
  user
    ? {
        name: user.name,
        state: JSON.parse(user.state),
        revision: user.revision,
      }
    : { name: null };
const integer = (v) => Number.isSafeInteger(v) && v >= 0;
const record = (v) => v && typeof v === 'object' && !Array.isArray(v);
const word = (v) => typeof v === 'string' && /^[a-z ]{1,64}$/.test(v);
function valid(s) {
  return (
    record(s) &&
    typeof s.ipa === 'boolean' &&
    ['en-US', 'en-GB'].includes(s.voice) &&
    [15, 30, 60, 120].includes(s.period) &&
    Array.isArray(s.fav) &&
    s.fav.every(word) &&
    record(s.days) &&
    Object.entries(s.days).every(
      ([k, d]) =>
        /^[A-Za-z]{3} [A-Za-z]{3} \d{2} \d{4}$/.test(k) &&
        integer(d?.seconds) &&
        Array.isArray(d.seen) &&
        d.seen.every(word)
    ) &&
    record(s.due) &&
    Object.entries(s.due).every(
      ([k, d]) => word(k) && integer(d?.at) && integer(d.days)
    )
  );
}

export function createService(repo) {
  const limits = new Map();
  return async function handle(method, path, body, token = '', ip = 'local') {
    const session = repo.session(hash(token));
    if (method === 'GET' && path === '/api/me')
      return result(200, profile(session));
    if (method === 'POST' && path === '/api/logout') {
      repo.logout(hash(token));
      return result(200, {}, '');
    }
    if (method === 'PUT' && path === '/api/state') {
      if (!session || session.name !== body?.name) return fail(401, 'expired');
      if (!valid(body?.state) || !integer(body.revision))
        return fail(400, 'invalid');
      if (!repo.update(session.id, body.revision, body.state))
        return fail(409, 'conflict');
      return result(200, { revision: body.revision + 1 });
    }
    if (method !== 'POST' || !['/api/login', '/api/register'].includes(path))
      return fail(404, 'missing');
    const now = Date.now();
    for (const [key, item] of limits) if (item.until < now) limits.delete(key);
    const limit = limits.get(ip) || { count: 0, until: now + 60000 };
    limits.set(ip, limit);
    if (++limit.count > 12) return fail(429, 'slow');
    const name =
      typeof body?.name === 'string' ? body.name.trim().toLowerCase() : '';
    const password = body?.password;
    if (
      !/^[a-z0-9_-]{3,32}$/.test(name) ||
      typeof password !== 'string' ||
      password.length < 10 ||
      password.length > 128
    )
      return fail(400, 'invalid');
    const register = path === '/api/register';
    const user = register ? null : repo.user(name);
    const salt = user?.salt || random();
    const digest = await derive(password, salt, 64, {
      N: 32768,
      r: 8,
      p: 3,
      maxmem: 64 * 1024 * 1024,
    });
    if (register) {
      if (!repo.register(name, salt, digest.toString('hex')))
        return fail(409, 'taken');
    } else if (
      !user ||
      !timingSafeEqual(digest, Buffer.from(user.digest, 'hex'))
    )
      return fail(401, 'wrong');
    const next = random();
    const account = repo.user(name);
    repo.logout(hash(token));
    repo.login(account.id, hash(next));
    return result(200, profile(account), next);
  };
}
