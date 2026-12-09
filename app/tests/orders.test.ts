import { after, before, beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

process.env.DATABASE_URL = 'postgresql://postgres@localhost:5432/dokan_test';
const { pool } = await import('../src/db/pool.js');
const { placeOrder, OutOfStockError } = await import('../src/orders.js');

before(async () => {
  await pool.query(await readFile('../db/schema.sql', 'utf8'));   // খালি, তাজা স্কিমা
});
beforeEach(async () => {
  await pool.query('TRUNCATE users, categories, products, orders RESTART IDENTITY CASCADE');
  await pool.query(`INSERT INTO users (email, full_name) VALUES ('t@example.com', 'Test');
    INSERT INTO categories (name) VALUES ('Phones');
    INSERT INTO products (sku, name, category_id, price, stock)
      VALUES ('A', 'Phone A', 1, 100.50, 3), ('B', 'Phone B', 1, 20, 1);`);
});
after(() => pool.end());

describe('placeOrder', () => {
  test('স্টক কমায় আর মোট টাকা ঠিক হিসাব করে', async () => {
    const r = await placeOrder(1, [{ productId: 1, qty: 2 }, { productId: 2, qty: 1 }]);
    assert.equal(r.total, '221.00');
    const { rows } = await pool.query('SELECT stock FROM products ORDER BY id');
    assert.deepEqual(rows.map((x) => x.stock), [1, 0]);
  });

  test('একটা আইটেমের স্টক না থাকলে পুরো অর্ডার বাতিল', async () => {
    await assert.rejects(
      placeOrder(1, [{ productId: 1, qty: 1 }, { productId: 2, qty: 5 }]),
      OutOfStockError);
    const { rows } = await pool.query('SELECT count(*)::int AS n FROM orders');
    assert.equal(rows[0].n, 0);                                      // রোলব্যাক হয়েছে
    const s = await pool.query('SELECT stock FROM products WHERE id = 1');
    assert.equal(s.rows[0].stock, 3);                                // স্টকও আগের মতো
  });

  test('একসাথে ৫টা অর্ডার, স্টক ৩: ঠিক ৩টা সফল', async () => {
    const results = await Promise.allSettled(
      Array.from({ length: 5 }, () => placeOrder(1, [{ productId: 1, qty: 1 }])));
    assert.equal(results.filter((r) => r.status === 'fulfilled').length, 3);
  });
});
