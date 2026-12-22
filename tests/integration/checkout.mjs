import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
const base = process.env.TEST_API || 'http://127.0.0.1:4404';
async function request(
  path,
  status,
  cookie = '',
  body,
  key,
  method = body ? 'POST' : 'GET'
) {
  const r = await fetch(base + '/api/v1/' + path, {
    method,
    headers: {
      cookie,
      origin: 'http://localhost:3000',
      'Content-Type': 'application/json',
      ...(key ? { 'Idempotency-Key': key } : {}),
    },
    body: JSON.stringify(body),
  });
  assert.equal(r.status, status, path);
  return { data: await r.json(), cookie: r.headers.get('set-cookie')?.split(';')[0] };
}
const { cookie } = await request('register', 201, '', {
  username: 'qa_' + randomUUID().slice(0, 8),
  password: randomUUID(),
});
const { cookie: admin } = await request('login', 201, '', {
  username: 'admin',
  password: process.env.ADMIN_PASSWORD,
});
const { data: plans } = await request('billing/plans', 200);
assert.equal(plans.plans.length, 3);
const payload = { planCode: 'premium', months: 1 };
const key = randomUUID();
if (!plans.sandbox) {
  await request('billing/orders', 403, cookie, payload, key);
  console.log('Checkout disabled as configured');
} else {
  await request('billing/orders', 400, cookie, { ...payload, amount: 1 }, key);
  const { data: order } = await request('billing/orders', 201, cookie, payload, key);
  assert.equal(order.amount, 99000);
  assert.equal(
    (await request('billing/orders', 201, cookie, payload, key)).data.id,
    order.id
  );
  const route = 'admin/billing/orders/' + order.id;
  const decision = { amount: order.amount, currency: 'VND', state: 'PAID' };
  await request(route, 403, cookie, decision);
  await request(route, 409, admin, { ...decision, amount: 1 });
  assert.equal((await request(route, 201, admin, decision)).data.result, 'APPLIED');
  assert.equal((await request(route, 201, admin, decision)).data.result, 'DUPLICATE');
  const account = async () => (await request('billing/me', 200, cookie)).data;
  assert.equal((await account()).code, 'premium');
  await request(route, 201, admin, { ...decision, state: 'REFUNDED' });
  assert.equal((await account()).code, 'free');
  const wordId = (await request('words', 200)).data[0].id;
  for (let i = 0; i < 4; i++)
    await request(
      'results',
      i < 3 ? 201 : 403,
      cookie,
      { mode: 'speak', seconds: 5, wordId },
      randomUUID()
    );
  assert.equal((await account()).usage[0].used, 3);
  console.log('PASS checkout, admin role, duplicate, refund, quota');
}
