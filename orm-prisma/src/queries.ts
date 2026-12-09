import { prisma } from './db.js';
import { Prisma } from './generated/prisma/client.js';

// ১) রিলেশনসহ পড়া: include
const users = await prisma.user.findMany({
  where: { email: { endsWith: '@example.com' } },
  select: { id: true, fullName: true, _count: { select: { orders: true } } },
  orderBy: { id: 'asc' },
});
console.log('users:', users);

// ২) অর্ডার প্লেস: স্টক কমানো + অর্ডার তৈরি — একটা ইন্টারঅ্যাকটিভ ট্রানজ্যাকশনে
async function placeOrder(userId: bigint, sku: string, qty: number) {
  return prisma.$transaction(async (tx) => {
    const updated = await tx.product.updateMany({
      where: { sku, stock: { gte: qty } },
      data: { stock: { decrement: qty } },
    });
    if (updated.count === 0) throw new Error(`স্টক নেই: ${sku}`);
    const product = await tx.product.findUniqueOrThrow({ where: { sku } });
    return tx.order.create({
      data: {
        userId,
        total: product.price.mul(qty),
        items: { create: { productId: product.id, quantity: qty, unitPrice: product.price } },
      },
      include: { items: true },
    });
  });
}

const order = await placeOrder(1n, 'P-1', 2);
console.log('order:', { id: order.id, total: order.total.toString(), items: order.items.length });
try {
  await placeOrder(2n, 'P-2', 5);
} catch (e) {
  console.log('ব্যর্থ:', (e as Error).message);
}

// ৩) অ্যাগ্রিগেট
const stats = await prisma.order.aggregate({ _sum: { total: true }, _count: true });
console.log('stats:', { count: stats._count, sum: stats._sum.total?.toString() });

// ৪) ইউনিক কনস্ট্রেইন্ট এরর ধরা
try {
  await prisma.user.create({ data: { email: 'rahim@example.com', fullName: 'Dup' } });
} catch (e) {
  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    console.log('Prisma error:', e.code, e.message.trim().split('\n').at(-1));
  }
}

// ৫) Raw SQL — টাইপসহ, প্যারামিটার নিরাপদে বাঁধা
const minPrice = 9000;
const rows = await prisma.$queryRaw<{ name: string; price: Prisma.Decimal }[]>`
  SELECT name, price FROM products WHERE price > ${minPrice} ORDER BY price DESC`;
console.log('raw:', rows.map((r) => `${r.name} ${r.price}`));
await prisma.$disconnect();
