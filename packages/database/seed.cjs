const { PrismaClient } = require('@prisma/client');
const { scryptSync, randomBytes } = require('node:crypto');
const db = new PrismaClient();
async function seed() {
  for (const word of require('./words.json'))
    await db.word.upsert({ where: { en: word.en }, create: word, update: {} });
  const pass = process.env.ADMIN_PASSWORD;
  if (pass) {
    if (pass.length < 12) throw Error('ADMIN_PASSWORD requires 12 characters');
    const salt = randomBytes(16).toString('hex');
    const digest = scryptSync(pass, salt, 64, {
      N: 32768,
      r: 8,
      p: 3,
      maxmem: 67108864,
    }).toString('hex');
    await db.user.upsert({
      where: { username: 'admin' },
      create: {
        username: 'admin',
        role: 'ADMIN',
        password: salt + ':' + digest,
      },
      update: {},
    });
  }
}
seed()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
