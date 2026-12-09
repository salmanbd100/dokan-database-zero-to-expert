import express from 'express';
import { pool } from './db/pool.js';
import { redis } from './db/redis.js';
import { OutOfStockError, placeOrder, withRetry } from './orders.js';

const app = express();
app.use(express.json());

// কিসেট পেজিনেশন: ?after=<last id>&limit=20
app.get('/products', async (req, res) => {
  const limit = Math.min(Number(req.query.limit ?? 20), 100);
  const after = Number(req.query.after ?? 0);
  const { rows } = await pool.query(
    `SELECT id, name, price, stock FROM products
     WHERE is_active AND id > $1 ORDER BY id LIMIT $2`, [after, limit]);
  res.json({ items: rows, next: rows.length === limit ? rows.at(-1).id : null });
});

// cache-aside সহ একটা প্রোডাক্ট
app.get('/products/:id', async (req, res) => {
  const key = `product:${req.params.id}`;
  const hit = await redis.get(key);
  if (hit) return res.set('x-cache', 'HIT').json(JSON.parse(hit));
  const { rows } = await pool.query(
    'SELECT id, sku, name, price, stock, attributes FROM products WHERE id = $1', [req.params.id]);
  if (!rows[0]) return res.status(404).json({ error: 'not found' });
  await redis.set(key, JSON.stringify(rows[0]), 'EX', 60);
  res.set('x-cache', 'MISS').json(rows[0]);
});

app.post('/orders', async (req, res) => {
  try {
    const result = await withRetry(() => placeOrder(req.body.userId, req.body.items));
    for (const it of req.body.items) await redis.del(`product:${it.productId}`);
    res.status(201).json(result);
  } catch (e: any) {
    if (e instanceof OutOfStockError) return res.status(409).json({ error: e.message });
    if (e.code === '23503') return res.status(422).json({ error: 'user বা product পাওয়া যায়নি' });
    console.error(e);
    res.status(500).json({ error: 'internal error' });
  }
});

app.get('/users/:id/orders', async (req, res) => {
  const { rows } = await pool.query(
    `SELECT public_id, status, total, created_at FROM orders
     WHERE user_id = $1 ORDER BY created_at DESC LIMIT 5`, [req.params.id]);
  res.json(rows);
});

app.listen(3000, () => console.log('Dokan API চলছে: http://localhost:3000'));
