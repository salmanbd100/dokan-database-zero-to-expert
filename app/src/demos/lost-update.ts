import { pool } from '../db/pool.js';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
await pool.query('UPDATE products SET stock = 10 WHERE id = 1');

// ভুল পদ্ধতি: আগে পড়ি, তারপর JS-এ হিসাব করে লিখি
async function buyNaive(who: string) {
  const { rows } = await pool.query('SELECT stock FROM products WHERE id = 1');
  const stock = rows[0].stock;
  await sleep(50);                       // নেটওয়ার্ক/বিজনেস লজিকের দেরি
  await pool.query('UPDATE products SET stock = $1 WHERE id = 1', [stock - 1]);
  console.log(`${who} দেখেছে ${stock}, লিখেছে ${stock - 1}`);
}

await Promise.all([buyNaive('ক্রেতা A'), buyNaive('ক্রেতা B')]);
const { rows } = await pool.query('SELECT stock FROM products WHERE id = 1');
console.log('দুটো বিক্রির পর স্টক:', rows[0].stock, '(হওয়া উচিত 8)');
await pool.end();
