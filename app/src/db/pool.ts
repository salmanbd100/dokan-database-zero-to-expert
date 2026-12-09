import 'dotenv/config';
import pg from 'pg';

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,                      // একসাথে সর্বোচ্চ ১০টা কানেকশন
  idleTimeoutMillis: 30_000,    // ৩০ সেকেন্ড অলস থাকলে বন্ধ
  connectionTimeoutMillis: 5_000,
});

// একটা ট্রানজ্যাকশন চালানোর ছোট হেল্পার
export async function withTx<T>(fn: (c: pg.PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();          // কানেকশন পুলে ফেরত
  }
}
