-- @c2_describe
\d products
-- @c2_select
SELECT id, sku, name, price, stock
FROM products
WHERE category_id = 5 AND price < 5000
ORDER BY price DESC
LIMIT 5;
-- @c2_insert
INSERT INTO users (email, full_name, phone)
VALUES ('salman@example.com', 'Salman Rahman', '01711000000')
RETURNING id, email, created_at;
-- @c2_update
UPDATE products SET stock = stock - 1, updated_at = now()
WHERE sku = 'SKU-00042'
RETURNING sku, stock;
-- @c2_delete
DELETE FROM users WHERE email = 'salman@example.com' RETURNING id;
-- @c2_null
SELECT NULL = NULL AS eq, NULL IS NULL AS is_null, count(*) AS all_rows, count(phone) AS with_phone
FROM users;
