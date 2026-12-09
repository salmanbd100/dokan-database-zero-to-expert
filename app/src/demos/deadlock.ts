import { pool, withTx } from '../db/pool.js';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// দুটো ট্রানজ্যাকশন উল্টো ক্রমে একই দুটো রো লক করছে
async function transfer(first: number, second: number, label: string) {
  try {
    await withTx(async (c) => {
      await c.query('UPDATE products SET stock = stock + 1 WHERE id = $1', [first]);
      await sleep(100);
      await c.query('UPDATE products SET stock = stock - 1 WHERE id = $1', [second]);
    });
    console.log(label, 'সফল');
  } catch (e: any) {
    console.log(label, 'ব্যর্থ:', e.code, e.message);
  }
}
await Promise.all([transfer(1, 2, 'T1'), transfer(2, 1, 'T2')]);
await pool.end();
