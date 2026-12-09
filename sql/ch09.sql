-- @c9_offset
EXPLAIN (ANALYZE, COSTS OFF, BUFFERS OFF)
SELECT id, total FROM orders ORDER BY id DESC OFFSET 150000 LIMIT 20;
-- @c9_keyset
EXPLAIN (ANALYZE, COSTS OFF, BUFFERS OFF)
SELECT id, total FROM orders WHERE id < 50001 ORDER BY id DESC LIMIT 20;
-- @c9_count
EXPLAIN (ANALYZE, COSTS OFF, BUFFERS OFF) SELECT count(*) FROM order_items;
-- @c9_estimate
SELECT reltuples::bigint AS estimated_rows FROM pg_class WHERE relname = 'order_items';
-- @c9_stats
SELECT relname, n_live_tup, n_dead_tup, last_autovacuum, last_autoanalyze
FROM pg_stat_user_tables WHERE relname IN ('orders', 'products');
