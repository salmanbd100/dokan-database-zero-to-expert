import { withTx } from './db/pool.js';

export type CartItem = { productId: number; qty: number };

export class OutOfStockError extends Error {
  constructor(public productId: number) { super(`স্টক নেই: product ${productId}`); }
}

// একটা অর্ডার = অনেকগুলো লেখা, তাই সবকিছু এক ট্রানজ্যাকশনে
export async function placeOrder(userId: number, items: CartItem[]) {
  // ডেডলক এড়াতে সবসময় একই ক্রমে (productId ছোট থেকে বড়) লক নিই
  const sorted = [...items].sort((a, b) => a.productId - b.productId);

  return withTx(async (c) => {
    const { rows: [order] } = await c.query(
      'INSERT INTO orders (user_id) VALUES ($1) RETURNING id, public_id', [userId]);

    for (const it of sorted) {
      // atomic: স্টক যথেষ্ট থাকলেই কমবে, নইলে 0 রো
      const { rows } = await c.query(
        `UPDATE products SET stock = stock - $2, updated_at = now()
         WHERE id = $1 AND stock >= $2 AND is_active
         RETURNING price`, [it.productId, it.qty]);
      if (rows.length === 0) throw new OutOfStockError(it.productId); // → ROLLBACK
      await c.query(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price)
         VALUES ($1, $2, $3, $4)`, [order.id, it.productId, it.qty, rows[0].price]);
    }

    const { rows: [t] } = await c.query(
      `UPDATE orders SET total = (SELECT sum(line_total) FROM order_items WHERE order_id = $1)
       WHERE id = $1 RETURNING total`, [order.id]);
    return { orderId: order.public_id, total: t.total };
  });
}

// সিরিয়ালাইজেশন/ডেডলক এররে কয়েকবার আবার চেষ্টা
export async function withRetry<T>(fn: () => Promise<T>, tries = 3): Promise<T> {
  for (let i = 1; ; i++) {
    try { return await fn(); }
    catch (e: any) {
      const retryable = e.code === '40001' || e.code === '40P01';
      if (!retryable || i >= tries) throw e;
      await new Promise((r) => setTimeout(r, 20 * 2 ** i)); // exponential backoff
    }
  }
}
