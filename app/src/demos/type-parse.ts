import pg from 'pg';
const before = await new pg.Pool({ connectionString: 'postgresql://postgres@localhost/dokan' })
  .query('SELECT id, price, created_at FROM products WHERE id = 7');
console.log('আগে:', before.rows[0], typeof before.rows[0].id);
pg.types.setTypeParser(pg.types.builtins.INT8, (v) => Number(v));
const p = new pg.Pool({ connectionString: 'postgresql://postgres@localhost/dokan' });
const after = await p.query('SELECT id FROM products WHERE id = 7');
console.log('পরে:', after.rows[0], typeof after.rows[0].id);
process.exit(0);
