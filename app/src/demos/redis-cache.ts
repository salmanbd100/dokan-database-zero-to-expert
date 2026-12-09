import { pool } from '../db/pool.js';
import { redis } from '../db/redis.js';

// Cache-aside: আগে ক্যাশে খুঁজি, না পেলে DB থেকে এনে ক্যাশে রাখি
async function getProduct(id: number) {
  const key = `product:${id}`;
  const cached = await redis.get(key);
  if (cached) return { source: 'cache', data: JSON.parse(cached) };

  const { rows } = await pool.query(
    'SELECT id, name, price, stock FROM products WHERE id = $1', [id]);
  if (rows[0]) await redis.set(key, JSON.stringify(rows[0]), 'EX', 60); // ৬০ সেকেন্ড TTL
  return { source: 'db', data: rows[0] };
}

// প্রোডাক্ট বদলালে ক্যাশ মুছে দিন (invalidate)
async function updatePrice(id: number, price: number) {
  await pool.query('UPDATE products SET price = $1 WHERE id = $2', [price, id]);
  await redis.del(`product:${id}`);
}

await redis.del('product:7');
for (let i = 0; i < 2; i++) {
  const t = performance.now();
  const r = await getProduct(7);
  console.log(r.source.padEnd(5), `${(performance.now() - t).toFixed(2)} ms`, r.data.name, r.data.price);
}
console.log('TTL বাকি:', await redis.ttl('product:7'), 'সেকেন্ড');
await updatePrice(7, 999);
console.log('দাম বদলের পর:', (await getProduct(7)).source);
await pool.end(); redis.disconnect();
