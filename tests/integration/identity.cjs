// Use only a disposable migrated database. All outbound provider calls are stubbed.
const assert = require('node:assert/strict');
const { randomUUID, scryptSync } = require('node:crypto');
const { PrismaClient } = require('@prisma/client');
if (!process.env.IDENTITY_TEST_DATABASE_URL)
  throw Error('Set IDENTITY_TEST_DATABASE_URL');
Object.assign(process.env, {
  RESEND_API_KEY: 'stub',
  IDENTITY_FROM: 'test@example.invalid',
  GOOGLE_CLIENT_ID: 'stub',
  GOOGLE_CLIENT_SECRET: 'stub',
});
const db = new PrismaClient({ datasourceUrl: process.env.IDENTITY_TEST_DATABASE_URL });
db.profile =
  require('../../apps/api/dist/apps/api/src/infrastructure/repository').Repository.prototype.profile;
const root = '../../apps/api/dist/apps/api/src/modules/identity/';
const { IdentityService } = require(root + 'recovery');
const { AuthService } = require(root + 'auth');
const { digest, random } = require(root + 'providers');
const username = randomUUID().slice(0, 12),
  email = username + '@example.invalid',
  password = random();
let received,
  googleEmail = email;
const sub = randomUUID();
global.fetch = async (url, options) => {
  if (url === 'https://api.resend.com/emails') {
    const message = JSON.parse(options.body);
    assert.deepEqual(message.to, [email]);
    received = message.text.match(/#(?:verify|reset)=([\w-]+)/)[1];
    return Response.json({});
  }
  if (url === 'https://oauth2.googleapis.com/token')
    return Response.json({ access_token: 'stub' });
  if (url === 'https://openidconnect.googleapis.com/v1/userinfo')
    return Response.json({ email_verified: true, email: googleEmail, sub });
  throw Error('Unexpected provider');
};
const auth = new AuthService(db, { sign: () => 'test' });
const svc = new IdentityService(db, auth);
const res = { cookie() {}, clearCookie() {} };
async function test() {
  const salt = random();
  const hash = scryptSync(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 67108864 });
  const { id } = await db.user.create({
    data: { username, password: salt + ':' + hash.toString('hex') },
  });
  try {
    await assert.rejects(svc.verify({ id }, { email, password: random() }));
    await svc.verify({ id }, { email, password });
    assert.equal((await svc.status(id)).verifiedEmail, null);
    const expired = { purpose: 'verify', token: received };
    await db.identityChallenge.updateMany({
      where: { userId: id },
      data: { expires: new Date(0) },
    });
    await assert.rejects(svc.consume(expired));
    await svc.verify({ id }, { email, password });
    const verify = { purpose: 'verify', token: received };
    await svc.consume(verify);
    await assert.rejects(svc.consume(verify));
    assert.equal((await svc.status(id)).verifiedEmail, email);
    const verifier = random(),
      req = { headers: { cookie: 'zin_oauth=' + verifier }, user: { id } };
    const input = { state: digest('state:' + verifier), code: 'stub' };
    await assert.rejects(svc.google({ ...input, state: random() }, req, res, true));
    googleEmail = 'other@example.invalid';
    await assert.rejects(svc.google(input, req, res, true));
    googleEmail = email;
    await svc.google(input, req, res, true);
    assert.equal((await svc.google(input, req, res, false)).username, username);
    await auth.open({ username: email, password }, false, res);
    assert.equal(await db.session.count({ where: { userId: id } }), 2);
    received = null;
    assert.deepEqual(
      await svc.request({ email: 'unknown@example.invalid' }),
      await svc.request({ email })
    );
    for (let i = 0; i < 100 && !received; i++)
      await new Promise((r) => setTimeout(r, 20));
    assert.ok(received);
    const reset = { purpose: 'reset', token: received, password: random() };
    await svc.consume(reset);
    await assert.rejects(svc.consume(reset));
    assert.equal(await db.session.count({ where: { userId: id } }), 0);
    await assert.rejects(auth.open({ username, password }, false, res));
    await auth.open({ username, password: reset.password }, false, res);
    console.log('Identity integration passed');
  } finally {
    await db.session.deleteMany({ where: { userId: id } });
    await db.user.delete({ where: { id } });
  }
}
test().finally(() => db.$disconnect());
