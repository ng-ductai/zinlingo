import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const db = new PGlite();
try {
  for (const id of ['20261221000000_v3', '20261222000000_billing'])
    await db.exec(
      readFileSync('packages/database/prisma/migrations/' + id + '/migration.sql', 'utf8')
    );
  const one = async (sql, args = []) =>
    Object.values((await db.query(sql, args)).rows[0])[0];
  await db.exec(`INSERT INTO "User" (id,username,password,role) VALUES ('a','admin','fixture','ADMIN'),('s','student','fixture','STUDENT');
 INSERT INTO "Purchase" (id,"userId","planCode",months,amount,provider,"requestId") VALUES
 ('1','s','premium',1,99000,'sandbox','r1'),('2','s','pro',12,1799000,'sandbox','r2'),('3','s','premium',1,99000,'sandbox','r3');`);
  const consume = () => one("SELECT lingo_consume('s','2026-12-22','speak')");
  const pay = (id, state, actor = 'a', amount = 99000, currency = 'VND') =>
    one('SELECT lingo_settle($1,$2,$3,$4,$5)', [id, state, actor, amount, currency]);
  for (let i = 0; i < 3; i++) assert.equal(await consume(), true);
  assert.equal(await consume(), false);
  assert.equal(await pay('1', 'PAID', 's'), 'DENIED');
  assert.equal(await pay('1', 'PAID', 'a', 1), 'MISMATCH');
  assert.equal(await pay('1', 'PAID', 'a', 99000, 'USD'), 'MISMATCH');
  assert.equal(await pay('1', 'PAID'), 'APPLIED');
  assert.equal(await pay('1', 'PAID'), 'DUPLICATE');
  assert.equal(await pay('2', 'PAID', 'a', 1799000), 'ACTIVE');
  assert.equal(await one('SELECT count(*)::int FROM "Subscription"'), 1);
  for (let i = 0; i < 57; i++) assert.ok(await consume());
  assert.equal(await consume(), false);
  assert.equal(await pay('1', 'REFUNDED'), 'APPLIED');
  assert.equal(await pay('1', 'REFUNDED'), 'DUPLICATE');
  assert.equal(await pay('1', 'PAID'), 'CONFLICT');
  assert.equal(await pay('2', 'PAID', 'a', 1799000), 'APPLIED');
  assert.equal(await one('SELECT sum(delta)::int FROM "CreditEntry"'), 1200);
  assert.equal(await pay('3', 'FAILED'), 'APPLIED');
  assert.equal(await pay('3', 'PAID'), 'CONFLICT');
  assert.equal(await one('SELECT count(*)::int FROM "PaymentEvent"'), 4);
  console.log(
    'PASS migrations, Free quota, simulated payments, duplicate events, refund, credits, annual plan'
  );
} finally {
  await db.close();
}
