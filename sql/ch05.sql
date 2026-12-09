-- @c5_mv
CREATE MATERIALIZED VIEW product_stats AS
SELECT p.id AS product_id,
       count(r.id) AS review_count,
       round(avg(r.rating), 2) AS avg_rating
FROM products p
LEFT JOIN reviews r ON r.product_id = p.id
GROUP BY p.id;
CREATE UNIQUE INDEX ON product_stats (product_id);
SELECT * FROM product_stats ORDER BY review_count DESC LIMIT 3;
-- @c5_refresh
\timing on
REFRESH MATERIALIZED VIEW CONCURRENTLY product_stats;
