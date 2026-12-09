import { pool } from '../db/pool.js';

// নিয়ম: একই সময়ে অন্তত একজন সাপোর্ট এজেন্ট অন-কলে থাকতেই হবে
await pool.query(`DROP TABLE IF EXISTS on_call;
  CREATE TABLE on_call (agent text PRIMARY KEY, active boolean NOT NULL);
  INSERT INTO on_call VALUES ('rahim', true), ('karim', true);`);

async function goOffDuty(agent: string, level: string) {
  const c = await pool.connect();
  try {
    await c.query(`BEGIN ISOLATION LEVEL ${level}`);
    const { rows } = await c.query('SELECT count(*)::int AS n FROM on_call WHERE active');
    await new Promise((r) => setTimeout(r, 50));
    if (rows[0].n >= 2) {
      await c.query('UPDATE on_call SET active = false WHERE agent = $1', [agent]);
    }
    await c.query('COMMIT');
    console.log(`  ${agent}: ছুটি নিল`);
  } catch (e: any) {
    await c.query('ROLLBACK');
    console.log(`  ${agent}: ${e.code} ${e.message}`);
  } finally { c.release(); }
}

for (const level of ['READ COMMITTED', 'SERIALIZABLE']) {
  await pool.query('UPDATE on_call SET active = true');
  console.log(level);
  await Promise.all([goOffDuty('rahim', level), goOffDuty('karim', level)]);
  const { rows } = await pool.query('SELECT count(*)::int AS n FROM on_call WHERE active');
  console.log(`  অন-কলে আছে: ${rows[0].n} জন`);
}
await pool.end();
