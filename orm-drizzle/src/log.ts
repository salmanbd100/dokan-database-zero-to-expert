import { db } from './db.js';
await db.query.users.findMany({ columns: { fullName: true }, with: { orders: { columns: { id: true } } } });
await db.$client.end();
