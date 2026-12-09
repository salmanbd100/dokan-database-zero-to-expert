-- @c7_seq
EXPLAIN ANALYZE
SELECT id, total, created_at FROM orders
WHERE user_id = 4242
ORDER BY created_at DESC LIMIT 10;
-- @c7_idx1
CREATE INDEX orders_user_id_idx ON orders (user_id);
EXPLAIN ANALYZE
SELECT id, total, created_at FROM orders
WHERE user_id = 4242
ORDER BY created_at DESC LIMIT 10;
-- @c7_composite
DROP INDEX orders_user_id_idx;
CREATE INDEX orders_user_created_idx ON orders (user_id, created_at DESC);
EXPLAIN (ANALYZE, COSTS OFF)
SELECT id, total, created_at FROM orders
WHERE user_id = 4242
ORDER BY created_at DESC LIMIT 10;
-- @c7_leftmost
EXPLAIN (ANALYZE, COSTS OFF)
SELECT count(*) FROM orders
WHERE created_at > now() - interval '1 day';
-- @c7_partial
CREATE INDEX orders_pending_idx ON orders (created_at)
WHERE status = 'pending';
EXPLAIN (ANALYZE, COSTS OFF)
SELECT id FROM orders
WHERE status = 'pending' AND created_at < now() - interval '600 days';
-- @c7_func
EXPLAIN (COSTS OFF) SELECT id FROM users WHERE email = 'user7@example.com';
EXPLAIN (COSTS OFF) SELECT id FROM users WHERE lower(email) = 'user7@example.com';
-- @c7_covering
CREATE INDEX order_items_product_cov_idx ON order_items (product_id) INCLUDE (quantity);
VACUUM order_items;
EXPLAIN (ANALYZE, COSTS OFF)
SELECT sum(quantity) FROM order_items WHERE product_id = 77;
-- @c7_gin
CREATE INDEX products_attr_gin ON products USING gin (attributes jsonb_path_ops);
EXPLAIN (COSTS OFF)
SELECT id FROM products WHERE attributes @> '{"color": "red", "origin": "BD"}';
-- @c7_trgm
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX products_name_trgm ON products USING gin (name gin_trgm_ops);
EXPLAIN (COSTS OFF) SELECT id, name FROM products WHERE name ILIKE '%laptop #19%';
-- @c7_sizes
SELECT indexrelname AS index, pg_size_pretty(pg_relation_size(indexrelid)) AS size
FROM pg_stat_user_indexes
WHERE relname IN ('orders', 'order_items')
ORDER BY pg_relation_size(indexrelid) DESC;
-- @c7_fkmissing
SELECT c.conrelid::regclass AS table_name, a.attname AS fk_column
FROM pg_constraint c
JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = c.conkey[1]
WHERE c.contype = 'f'
  AND NOT EXISTS (
    SELECT 1 FROM pg_index i
    WHERE i.indrelid = c.conrelid AND i.indkey[0] = c.conkey[1])
ORDER BY 1;
