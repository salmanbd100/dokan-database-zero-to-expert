import { pool } from '../db/pool.js';

const input = "x' OR '1'='1";   // হ্যাকারের দেওয়া "ইমেইল"

// ❌ বিপজ্জনক: স্ট্রিং জোড়া দিয়ে SQL বানানো
const bad = await pool.query(`SELECT id, email FROM users WHERE email = '${input}'`);
console.log('স্ট্রিং জোড়া দিলে পাওয়া গেল:', bad.rowCount, 'জন ইউজার');

// ✅ নিরাপদ: প্যারামিটার ($1) — ইনপুট শুধু "ডেটা", কখনো SQL না
const good = await pool.query('SELECT id, email FROM users WHERE email = $1', [input]);
console.log('প্যারামিটার দিলে পাওয়া গেল:', good.rowCount, 'জন ইউজার');
await pool.end();
