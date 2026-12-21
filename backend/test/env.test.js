import assert from 'node:assert/strict';
import test from 'node:test';
import { loadConfig } from '../config/env.js';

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

test('rejects missing credentials and invalid ports explicitly', () => {
  assert.throws(
    () => loadConfig({ ...validEnvironment, DB_HOST: '' }),
    /DB_HOST/,
  );
  assert.throws(
    () => loadConfig({ ...validEnvironment, PORT: '0' }),
    /PORT must be a valid TCP port/,
  );
});
