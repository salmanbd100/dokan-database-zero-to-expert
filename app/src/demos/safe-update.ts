import { pool, withTx } from '../db/pool.js';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
await pool.query('UPDATE products SET stock = 10 WHERE id = 1');

// সমাধান ১: SELECT ... FOR UPDATE দিয়ে রো লক
async function buyLocked(who: string) {
  await withTx(async (c) => {
    const { rows } = await c.query('SELECT stock FROM products WHERE id = 1 FOR UPDATE');
    await sleep(50);
    await c.query('UPDATE products SET stock = $1 WHERE id = 1', [rows[0].stock - 1]);
    console.log(`${who} দেখেছে ${rows[0].stock}`);
  });
}
await Promise.all([buyLocked('A'), buyLocked('B')]);
let r = await pool.query('SELECT stock FROM products WHERE id = 1');
console.log('FOR UPDATE এর পর স্টক:', r.rows[0].stock);

// সমাধান ২: হিসাবটা ডাটাবেজকেই করতে দিন (atomic update)
const buy = (qty: number) => pool.query(
  'UPDATE products SET stock = stock - $1 WHERE id = 1 AND stock >= $1 RETURNING stock', [qty]);
const results = await Promise.all([buy(3), buy(3), buy(3)]);
console.log('atomic update:', results.map((x) => x.rowCount === 1 ? `ok→${x.rows[0].stock}` : 'স্টক নেই'));
await pool.end();
