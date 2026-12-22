import assert from 'node:assert/strict';
import test from 'node:test';
import { initializeDatabase } from '../config/database.js';

test('database initialization checks connectivity and adds the blog video column when missing', async () => {
  const queries = [];
  const pool = {
    async query(sql) {
      queries.push(sql);
      if (sql.startsWith('SHOW COLUMNS')) return [[], []];
      return [[], []];
    },
  };

  await initializeDatabase(pool);

  assert.deepEqual(queries.slice(0, 3), [
    'SELECT 1',
    "SHOW COLUMNS FROM blogs LIKE 'video_url'",
    'ALTER TABLE blogs ADD COLUMN video_url TEXT NULL AFTER image_url',
  ]);
  assert.equal(queries.length, 4);
  assert.match(queries[3], /^INSERT IGNORE INTO products/);
  assert.match(queries[3], /Alphonso Mango Sapling/);
  assert.match(queries[3], /Doob Grass \(Bermuda Grass\)/);
});

test('database initialization does not hide unrelated migration failures', async () => {
  const pool = {
    async query(sql) {
      if (sql.startsWith('SHOW COLUMNS')) return [[], []];
      if (sql.startsWith('ALTER TABLE')) throw new Error('permission denied');
      return [[], []];
    },
  };

  await assert.rejects(initializeDatabase(pool), /permission denied/);
});
