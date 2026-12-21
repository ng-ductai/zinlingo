import { DatabaseSync } from 'node:sqlite';

export class Repository {
  constructor(path) {
    this.db = new DatabaseSync(path);
    this.db.exec(`
      PRAGMA foreign_keys = ON;
      PRAGMA journal_mode = WAL;
      PRAGMA busy_timeout = 3000;
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY, name TEXT UNIQUE NOT NULL,
        salt TEXT NOT NULL, digest TEXT NOT NULL,
        state TEXT, revision INTEGER DEFAULT 0 NOT NULL
      );
      CREATE TABLE IF NOT EXISTS sessions (
        hash TEXT PRIMARY KEY, user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        expires INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS session_expiry ON sessions(expires);
    `);
  }
  user(name) {
    return this.db.prepare('SELECT * FROM users WHERE name=?').get(name);
  }
  register(name, salt, digest) {
    return this.db
      .prepare('INSERT OR IGNORE INTO users(name,salt,digest) VALUES(?,?,?)')
      .run(name, salt, digest).changes;
  }
  login(id, hash) {
    this.db.prepare('DELETE FROM sessions WHERE expires<=?').run(Date.now());
    this.db
      .prepare('INSERT INTO sessions VALUES(?,?,?)')
      .run(hash, id, Date.now() + 604800000);
  }
  session(hash) {
    return this.db
      .prepare(
        'SELECT id,name,state,revision FROM users JOIN sessions ON id=user_id WHERE hash=? AND expires>?'
      )
      .get(hash, Date.now());
  }
  logout(hash) {
    this.db.prepare('DELETE FROM sessions WHERE hash=?').run(hash);
  }
  update(id, revision, state) {
    return this.db
      .prepare(
        'UPDATE users SET state=?,revision=revision+1 WHERE id=? AND revision=?'
      )
      .run(JSON.stringify(state), id, revision).changes;
  }
}
