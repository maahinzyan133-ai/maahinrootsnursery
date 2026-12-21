import assert from 'node:assert/strict';
import test from 'node:test';
import { createCouponsController } from '../controllers/coupons.controller.js';
import ApiError from '../errors/ApiError.js';

function response() {
  return {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test('creates a normalized coupon and returns the persisted shape', async () => {
  let inserted;
  const controller = createCouponsController({
    async execute(_query, values) {
      inserted = values;
      return [{ insertId: 42 }];
    },
  });
  const res = response();

  await controller.createAdmin({
    body: { code: ' spring10 ', discount_percent: 10, max_uses: 0, expires_at: '2027-03-01' },
  }, res);

  assert.deepEqual(inserted, ['SPRING10', 10, 0, '2027-03-01']);
  assert.deepEqual(res.body, {
    id: '42',
    code: 'SPRING10',
    discount_percent: 10,
    max_uses: 0,
    used: 0,
    expires_at: '2027-03-01',
    active: true,
  });
  assert.equal(res.statusCode, 201);
});

test('rejects invalid calendar dates before touching the database', async () => {
  const controller = createCouponsController({
    async execute() {
      assert.fail('database must not be called for invalid input');
    },
  });

  await assert.rejects(
    controller.createAdmin({
      body: { code: 'SPRING10', discount_percent: 10, expires_at: '2027-02-30' },
    }, response()),
    (error) => error instanceof ApiError && error.status === 422,
  );
});

test('validates coupons using the normalized percentage discount', async () => {
  const controller = createCouponsController({
    async execute(_query, values) {
      assert.deepEqual(values, ['SAVE15']);
      return [[{ discount_percent: 15 }]];
    },
  });
  const res = response();

  await controller.validate({ body: { code: ' save15 ', subtotal: 999 } }, res);

  assert.deepEqual(res.body, { code: 'SAVE15', discount_percent: 15, discount: 149 });
});
