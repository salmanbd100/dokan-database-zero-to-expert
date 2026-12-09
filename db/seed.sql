-- ডেমো ডেটা: ২০ হাজার ইউজার, ২ হাজার প্রোডাক্ট, ২ লাখ অর্ডার
SELECT setseed(0.42);

INSERT INTO categories (name, parent_id) VALUES
  ('Electronics', NULL), ('Fashion', NULL), ('Groceries', NULL), ('Books', NULL);
INSERT INTO categories (name, parent_id) VALUES
  ('Phones', 1), ('Laptops', 1), ('Accessories', 1),
  ('Men', 2), ('Women', 2), ('Programming', 4);
INSERT INTO categories (name, parent_id) VALUES ('Chargers', 7), ('Headphones', 7);

INSERT INTO users (email, full_name, phone, created_at)
SELECT 'user' || g || '@example.com',
       (ARRAY['Rahim','Karim','Salma','Nusrat','Tanvir','Farhana','Arif','Sadia','Imran','Mitu'])[1 + g % 10]
       || ' ' ||
       (ARRAY['Ahmed','Hossain','Rahman','Islam','Chowdhury','Akter','Khan','Sarkar'])[1 + (g / 10) % 8],
       '01' || (7 + g % 3) || lpad((g * 7919 % 100000000)::text, 8, '0'),
       now() - (random() * interval '730 days')
FROM generate_series(1, 20000) AS g;

INSERT INTO products (sku, name, category_id, price, stock, attributes, created_at)
SELECT 'SKU-' || lpad(g::text, 5, '0'),
       (ARRAY['Walton','Symphony','Apex','Aarong','Yellow','Rokomari','Pran','Xiaomi'])[1 + g % 8]
       || ' ' ||
       (ARRAY['Phone','Laptop','Charger','Headphone','Panjabi','Kurti','Rice 5kg','JS Book','Saree','Power Bank'])[1 + (g / 8) % 10]
       || ' #' || g,
       (ARRAY[5, 6, 11, 12, 8, 9, 3, 10, 9, 7])[1 + (g / 8) % 10],
       round((100 + random() * 20000)::numeric, 2),
       (random() * 200)::int,
       jsonb_build_object(
         'color', (ARRAY['black','white','blue','red','green'])[1 + g % 5],
         'warranty_months', (ARRAY[0, 6, 12, 24])[1 + g % 4],
         'origin', (ARRAY['BD','CN','IN'])[1 + g % 3]),
       now() - (random() * interval '900 days')
FROM generate_series(1, 2000) AS g;

INSERT INTO tags (name) VALUES ('new'), ('sale'), ('eid'), ('bestseller'), ('eco');
INSERT INTO product_tags (product_id, tag_id)
SELECT p.id, t.id FROM products p JOIN tags t ON (p.id + t.id) % 3 = 0;

INSERT INTO orders (user_id, status, created_at)
SELECT 1 + (random() * 17999)::int,
       (ARRAY['pending','paid','shipped','delivered','delivered','delivered','cancelled'])[1 + (random() * 6)::int]::order_status,
       now() - (random() * interval '700 days')
FROM generate_series(1, 200000);

INSERT INTO order_items (order_id, product_id, quantity, unit_price)
SELECT o.id, p.id, 1 + (random() * 3)::int, p.price
FROM orders o
CROSS JOIN LATERAL (
  SELECT DISTINCT 1 + ((random() * 1999) + o.id * 0)::int AS pid
  FROM generate_series(1, 1 + (o.id % 4))
) r
JOIN products p ON p.id = r.pid;

UPDATE orders o SET total = s.sum_total
FROM (SELECT order_id, sum(quantity * unit_price) AS sum_total FROM order_items GROUP BY order_id) s
WHERE s.order_id = o.id;

INSERT INTO reviews (user_id, product_id, rating, body)
SELECT DISTINCT ON (u, p) u, p, 1 + (random() * 4)::int, 'ভালো প্রোডাক্ট'
FROM (SELECT 1 + (random() * 19999)::int AS u, 1 + (random() * 1999)::int AS p
      FROM generate_series(1, 30000)) x;

UPDATE users SET phone = NULL WHERE id % 5 = 0;

ANALYZE;
