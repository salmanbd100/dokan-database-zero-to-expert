-- @c3_join
SELECT o.id, u.full_name, o.status, o.total
FROM orders o
JOIN users u ON u.id = o.user_id
WHERE o.total > 60000
ORDER BY o.total DESC
LIMIT 5;
-- @c3_left
SELECT count(*) AS users_without_orders
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE o.id IS NULL;
-- @c3_group
SELECT c.name AS category,
       count(DISTINCT oi.order_id) AS orders,
       sum(oi.quantity * oi.unit_price) AS revenue
FROM order_items oi
JOIN products p   ON p.id = oi.product_id
JOIN categories c ON c.id = p.category_id
JOIN orders o     ON o.id = oi.order_id
WHERE o.status <> 'cancelled'
GROUP BY c.name
HAVING sum(oi.quantity * oi.unit_price) > 1100000000
ORDER BY revenue DESC;
-- @c3_cte
WITH monthly AS (
  SELECT date_trunc('month', created_at)::date AS month,
         sum(total) AS revenue
  FROM orders
  WHERE status IN ('paid', 'shipped', 'delivered')
  GROUP BY 1
)
SELECT month, revenue,
       round(100.0 * (revenue - lag(revenue) OVER (ORDER BY month))
             / lag(revenue) OVER (ORDER BY month), 1) AS growth_pct
FROM monthly
ORDER BY month DESC
LIMIT 6;
-- @c3_window
WITH sales AS (
  SELECT p.category_id, p.name, sum(oi.quantity) AS sold
  FROM order_items oi JOIN products p ON p.id = oi.product_id
  GROUP BY p.category_id, p.name
)
SELECT * FROM (
  SELECT category_id, name, sold,
         rank() OVER (PARTITION BY category_id ORDER BY sold DESC) AS rnk
  FROM sales
) t
WHERE rnk <= 2 AND category_id IN (5, 6)
ORDER BY category_id, rnk;
-- @c3_running
SELECT id, created_at::date AS day, total,
       sum(total) OVER (ORDER BY created_at) AS running_total
FROM orders
WHERE user_id = 42
ORDER BY created_at
LIMIT 5;
-- @c3_recursive
WITH RECURSIVE tree AS (
  SELECT id, name, parent_id, 1 AS depth, name::text AS path
  FROM categories WHERE parent_id IS NULL
  UNION ALL
  SELECT c.id, c.name, c.parent_id, t.depth + 1, t.path || ' > ' || c.name
  FROM categories c JOIN tree t ON c.parent_id = t.id
)
SELECT depth, path FROM tree ORDER BY path;
-- @c3_jsonb
SELECT attributes->>'color' AS color, count(*)
FROM products
WHERE attributes @> '{"origin": "BD"}'
GROUP BY 1 ORDER BY 2 DESC;
-- @c3_subquery
SELECT p.id, p.name, p.price
FROM products p
WHERE p.price > (SELECT avg(p2.price) * 1.9
                 FROM products p2
                 WHERE p2.category_id = p.category_id)
ORDER BY p.price DESC
LIMIT 5;
-- @c3_upsert
INSERT INTO tags (name) VALUES ('sale'), ('flash')
ON CONFLICT (name) DO NOTHING
RETURNING id, name;
