import assert from 'node:assert/strict';
import test from 'node:test';
import { createReadinessMiddleware } from '../middleware/readiness.js';

test('database-dependent API requests receive a retryable startup response', () => {
  let statusCode;
  const headers = {};
  const res = {
    set(name, value) {
      headers[name] = value;
      return this;
    },
    status(code) {
      statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
  let nextCalled = false;

  createReadinessMiddleware(() => false)(
    { path: '/api/products' },
    res,
    () => { nextCalled = true; },
  );

  assert.equal(statusCode, 503);
  assert.equal(headers['Retry-After'], '1');
  assert.deepEqual(res.body, { error: 'The application is starting up.' });
  assert.equal(nextCalled, false);
});

test('static paths continue while the database is unavailable', () => {
  let nextCalled = false;

  createReadinessMiddleware(() => false)(
    { path: '/shop' },
    {},
    () => { nextCalled = true; },
  );

  assert.equal(nextCalled, true);
});
