import { and, desc, eq, gte, sql } from 'drizzle-orm';
import { db } from './db.js';
import { orderItems, orders, products, users } from './schema.js';

// ১) INSERT ... RETURNING
const [rahim] = await db.insert(users)
  .values({ email: 'rahim@example.com', fullName: 'Rahim Ahmed' })
  .returning({ id: users.id, email: users.email });
await db.insert(products).values([
  { sku: 'P-1', name: 'Walton Phone', price: '15999.00', stock: 5, attributes: { color: 'black' } },
  { sku: 'P-2', name: 'Symphony Phone', price: '8999.50', stock: 2 },
]);
console.log('inserted:', rahim);

// ২) ট্রানজ্যাকশন: atomic স্টক আপডেট + অর্ডার
const order = await db.transaction(async (tx) => {
  const [p] = await tx.update(products)
    .set({ stock: sql`${products.stock} - ${2}` })
    .where(and(eq(products.sku, 'P-1'), gte(products.stock, 2)))
    .returning();
  if (!p) throw new Error('স্টক নেই');
  const [o] = await tx.insert(orders)
    .values({ userId: rahim.id, total: (Number(p.price) * 2).toFixed(2) })
    .returning();
  await tx.insert(orderItems).values({ orderId: o.id, productId: p.id, quantity: 2, unitPrice: p.price });
  return o;
});
console.log('order:', order.id, order.total, order.status);

// ৩) SQL-এর মতো JOIN — যা লিখবেন, প্রায় তাই চলবে
const rows = await db
  .select({ orderId: orders.id, customer: users.fullName, product: products.name, qty: orderItems.quantity })
  .from(orders)
  .innerJoin(users, eq(users.id, orders.userId))
  .innerJoin(orderItems, eq(orderItems.orderId, orders.id))
  .innerJoin(products, eq(products.id, orderItems.productId))
  .orderBy(desc(orders.createdAt));
console.log('join:', rows);

// ৪) রিলেশনাল কোয়েরি API — Prisma-র include-এর মতো নেস্টেড ফল
const withItems = await db.query.users.findMany({
  columns: { fullName: true },
  with: { orders: { columns: { id: true, total: true }, with: { items: { columns: { quantity: true } } } } },
});
console.log('nested:', JSON.stringify(withItems));

// ৫) ON CONFLICT
const dup = await db.insert(users).values({ email: 'rahim@example.com', fullName: 'Dup' })
  .onConflictDoNothing().returning();
console.log('duplicate insert returned', dup.length, 'rows');
await db.$client.end();
