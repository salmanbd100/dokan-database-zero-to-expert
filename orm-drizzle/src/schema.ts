import { relations } from 'drizzle-orm';
import {
  bigint, index, integer, jsonb, numeric, pgEnum, pgTable, primaryKey, text, timestamp,
} from 'drizzle-orm/pg-core';

export const orderStatus = pgEnum('order_status', ['pending', 'paid', 'shipped', 'delivered', 'cancelled']);

export const users = pgTable('users', {
  id: bigint({ mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
  email: text().notNull().unique(),
  fullName: text('full_name').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const products = pgTable('products', {
  id: bigint({ mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
  sku: text().notNull().unique(),
  name: text().notNull(),
  price: numeric({ precision: 10, scale: 2 }).notNull(),
  stock: integer().notNull().default(0),
  attributes: jsonb().$type<{ color?: string; warrantyMonths?: number }>().notNull().default({}),
});

export const orders = pgTable('orders', {
  id: bigint({ mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
  userId: bigint('user_id', { mode: 'number' }).notNull().references(() => users.id),
  status: orderStatus().notNull().default('pending'),
  total: numeric({ precision: 12, scale: 2 }).notNull().default('0'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('orders_user_created_idx').on(t.userId, t.createdAt.desc())]);

export const orderItems = pgTable('order_items', {
  orderId: bigint('order_id', { mode: 'number' }).notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  productId: bigint('product_id', { mode: 'number' }).notNull().references(() => products.id),
  quantity: integer().notNull(),
  unitPrice: numeric('unit_price', { precision: 10, scale: 2 }).notNull(),
}, (t) => [primaryKey({ columns: [t.orderId, t.productId] })]);

// রিলেশনাল কোয়েরির (db.query) জন্য সম্পর্কের বর্ণনা
export const usersRelations = relations(users, ({ many }) => ({ orders: many(orders) }));
export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, { fields: [orders.userId], references: [users.id] }),
  items: many(orderItems),
}));
export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
  product: one(products, { fields: [orderItems.productId], references: [products.id] }),
}));
