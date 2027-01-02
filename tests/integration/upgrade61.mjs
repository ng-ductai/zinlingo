import { PGlite } from '@electric-sql/pglite';
import { btree_gist } from '@electric-sql/pglite/contrib/btree_gist';
import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
const db = new PGlite({ extensions: { btree_gist } });
const dir = 'packages/database/prisma/migrations/';
try {
  for (const name of readdirSync(dir)
    .filter((s) => /^20/.test(s))
    .sort()) {
    if (name.endsWith('_content'))
      await db.exec(`INSERT INTO "User" (id,username,password,role) VALUES ('u','test','unused','STUDENT');
 INSERT INTO "LessonRun" VALUES ('prior','u','A1-1','[{"answer":"test"}]',1,0,now());`);
    await db.exec(readFileSync(dir + name + '/migration.sql', 'utf8'));
  }
  assert.equal(
    (await db.query('SELECT "editionId" FROM "LessonRun"')).rows[0].editionId,
    'A1-1@1'
  );
  assert.equal((await db.query('SELECT id FROM "Edition" WHERE active')).rows.length, 18);
  console.log('PASS upgrade from populated V6');
} finally {
  await db.close();
}
