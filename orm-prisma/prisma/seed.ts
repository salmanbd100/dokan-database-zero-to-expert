import { prisma } from '../src/db.js';

const phones = await prisma.category.create({ data: { name: 'Phones' } });
await prisma.user.createMany({
  data: [
    { email: 'rahim@example.com', fullName: 'Rahim Ahmed' },
    { email: 'nusrat@example.com', fullName: 'Nusrat Islam' },
  ],
});
await prisma.product.createMany({
  data: [
    { sku: 'P-1', name: 'Walton Phone', price: '15999.00', stock: 5, categoryId: phones.id },
    { sku: 'P-2', name: 'Symphony Phone', price: '8999.50', stock: 2, categoryId: phones.id },
  ],
});
console.log('seed done');
await prisma.$disconnect();
