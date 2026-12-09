import { prisma } from './db.js';
const orders = await prisma.order.findMany({
  take: 2,
  include: { user: { select: { fullName: true } }, items: true },
});
console.log(orders.length, 'orders');
await prisma.$disconnect();
