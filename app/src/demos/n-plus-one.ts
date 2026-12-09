import { pool } from '../db/pool.js';

let queries = 0;
const q = (sql: string, params?: unknown[]) => { queries++; return pool.query(sql, params); };

async function measure(label: string, fn: () => Promise<unknown>) {
  queries = 0;
  const t = performance.now();
  await fn();
  console.log(`${label.padEnd(10)} ${String(queries).padStart(3)} টি কোয়েরি, ${(performance.now() - t).toFixed(1)} ms`);
}

// N+1: আগে ১০০টা অর্ডার, তারপর প্রতিটার জন্য আলাদা করে ইউজার
await measure('N+1', async () => {
  const { rows: orders } = await q('SELECT id, user_id FROM orders ORDER BY id DESC LIMIT 100');
  for (const o of orders) {
    const { rows } = await q('SELECT full_name FROM users WHERE id = $1', [o.user_id]);
    o.user = rows[0];
  }
});

// সমাধান ১: JOIN — এক কোয়েরিতে সব
await measure('JOIN', () => q(`
  SELECT o.id, u.full_name FROM orders o JOIN users u ON u.id = o.user_id
  ORDER BY o.id DESC LIMIT 100`));

// সমাধান ২: দুই ধাপ, IN/ANY দিয়ে ব্যাচ (ORM-গুলো ভেতরে এটাই করে)
await measure('ANY($1)', async () => {
  const { rows: orders } = await q('SELECT id, user_id FROM orders ORDER BY id DESC LIMIT 100');
  const ids = [...new Set(orders.map((o) => o.user_id))];
  await q('SELECT id, full_name FROM users WHERE id = ANY($1)', [ids]);
});
await pool.end();
