import assert from 'node:assert/strict';
import test from 'node:test';

process.env.SESSION_SECRET ||= 't'.repeat(32);
process.env.ADMIN_EMAIL ||= 'test@example.com';
process.env.ADMIN_PASSWORD_HASH ||= '$2b$12$test';
process.env.DB_HOST ||= 'localhost';
process.env.DB_NAME ||= 'nursery';
process.env.DB_USER ||= 'nursery';
process.env.DB_PASSWORD ??= '';

const { loadConfig } = await import('../config/env.js');

const validEnvironment = {
  SESSION_SECRET: 's'.repeat(32),
  ADMIN_EMAIL: 'admin@example.com',
  ADMIN_PASSWORD_HASH: '$2b$12$hash',
  DB_HOST: 'localhost',
  DB_NAME: 'nursery',
  DB_USER: 'nursery',
  DB_PASSWORD: '',
  PORT: '3001',
};

test('loads validated runtime settings and Hostinger port', () => {
  const config = loadConfig({ ...validEnvironment, PORT: '4317', DB_PORT: '3307' });

  assert.equal(config.port, 4317);
  assert.equal(config.database.port, 3307);
  assert.equal(config.database.password, '');
  assert.equal(Object.isFrozen(config), true);
});

test('loads a MySQL DATABASE_URL without requiring split database variables', () => {
  const config = loadConfig({
    SESSION_SECRET: 's'.repeat(32),
    ADMIN_EMAIL: 'admin@example.com',
    ADMIN_PASSWORD_HASH: '$2b$12$hash',
    DATABASE_URL: 'mysql://nursery:secret@db.example.com:3306/nursery',
  });

  assert.deepEqual(config.database, {
    url: 'mysql://nursery:secret@db.example.com:3306/nursery',
  });
});

test('rejects missing credentials and invalid ports explicitly', () => {
  assert.throws(
    () => loadConfig({ ...validEnvironment, DB_HOST: '' }),
    /DB_HOST/,
  );
  assert.throws(
    () => loadConfig({ ...validEnvironment, PORT: '0' }),
    /PORT must be a valid TCP port/,
  );
  assert.throws(
    () => loadConfig({
      SESSION_SECRET: 's'.repeat(32),
      ADMIN_EMAIL: 'admin@example.com',
      ADMIN_PASSWORD_HASH: '$2b$12$hash',
      DATABASE_URL: 'https://db.example.com/nursery',
    }),
    /DATABASE_URL must (be valid|include) a mysql:\/\//,
  );
  assert.throws(
    () => loadConfig({ ...validEnvironment, NODE_ENV: 'production', DB_PASSWORD: '' }),
    /DB_PASSWORD/,
  );
});
