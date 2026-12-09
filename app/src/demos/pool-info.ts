import { pool } from '../db/pool.js';

// ২০টা কোয়েরি একসাথে, কিন্তু পুলে সর্বোচ্চ ১০টা কানেকশন
const t = performance.now();
await Promise.all(Array.from({ length: 20 }, () => pool.query('SELECT pg_sleep(0.1)')));
console.log(`২০টা কোয়েরি (প্রতিটা ১০০ms) শেষ: ${(performance.now() - t).toFixed(0)} ms`);
console.log({ total: pool.totalCount, idle: pool.idleCount, waiting: pool.waitingCount });
const { rows } = await pool.query(`SELECT count(*)::int AS connections
  FROM pg_stat_activity WHERE datname = 'dokan'`);
console.log('সার্ভারে কানেকশন:', rows[0].connections);
await pool.end();
