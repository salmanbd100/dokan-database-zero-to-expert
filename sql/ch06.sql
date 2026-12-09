-- @c6_unique
INSERT INTO users (email, full_name) VALUES ('USER7@example.com', 'Duplicate');
-- @c6_check
UPDATE products SET stock = stock - 500 WHERE id = 1;
-- @c6_fk
INSERT INTO orders (user_id) VALUES (999999);
-- @c6_notnull
INSERT INTO products (sku, name, category_id) VALUES ('SKU-X', 'No price', 5);
-- @c6_fkdelete
DELETE FROM users WHERE id = 42;
-- @c6_enum
UPDATE orders SET status = 'refunded' WHERE id = 1;
-- @c6_virtual
SELECT order_id, product_id, quantity, unit_price, line_total
FROM order_items WHERE order_id = 7;
-- @c6_uuid
SELECT id, public_id FROM orders ORDER BY id LIMIT 3;
-- @c6_money
SELECT 0.1::float8 + 0.2::float8 AS float_sum, 0.1::numeric + 0.2::numeric AS numeric_sum;
