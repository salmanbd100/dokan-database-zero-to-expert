-- @c17_partition
CREATE TABLE events (
  id          bigint GENERATED ALWAYS AS IDENTITY,
  user_id     bigint      NOT NULL,
  kind        text        NOT NULL,
  created_at  timestamptz NOT NULL,
  PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

CREATE TABLE events_2026_10 PARTITION OF events
  FOR VALUES FROM ('2026-10-01') TO ('2026-11-01');
CREATE TABLE events_2026_11 PARTITION OF events
  FOR VALUES FROM ('2026-11-01') TO ('2026-12-01');
CREATE TABLE events_2026_12 PARTITION OF events
  FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');

INSERT INTO events (user_id, kind, created_at)
SELECT 1 + g % 18000, (ARRAY['view','cart','buy'])[1 + g % 3],
       '2026-10-01'::timestamptz + (g * 19) * interval '1 second'
FROM generate_series(1, 300000) g;
ANALYZE events;

SELECT tableoid::regclass AS partition, count(*) FROM events GROUP BY 1 ORDER BY 1;
-- @c17_pruning
EXPLAIN (COSTS OFF)
SELECT count(*) FROM events
WHERE created_at >= '2026-11-10' AND created_at < '2026-11-20';
-- @c17_detach
ALTER TABLE events DETACH PARTITION events_2026_10;
DROP TABLE events_2026_10;
SELECT count(*) AS remaining FROM events;
-- @c18_rls
CREATE ROLE app_user NOLOGIN;
GRANT USAGE ON SCHEMA public TO app_user;
GRANT SELECT ON orders TO app_user;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_orders ON orders FOR SELECT TO app_user
  USING (user_id = current_setting('app.user_id')::bigint);

SET ROLE app_user;
SET app.user_id = '42';
SELECT count(*) AS my_orders, min(user_id), max(user_id) FROM orders;
RESET ROLE;
SELECT count(*) AS all_orders FROM orders;
-- @c18_rls_cleanup
DROP POLICY own_orders ON orders;
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
REVOKE ALL ON orders FROM app_user;
REVOKE USAGE ON SCHEMA public FROM app_user;
DROP ROLE app_user;
-- @c18_roles
CREATE ROLE dokan_readonly NOLOGIN;
GRANT CONNECT ON DATABASE dokan TO dokan_readonly;
GRANT USAGE ON SCHEMA public TO dokan_readonly;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO dokan_readonly;
CREATE ROLE report_bot LOGIN PASSWORD 'change-me' IN ROLE dokan_readonly;
SET ROLE report_bot;
SELECT count(*) FROM products;
DELETE FROM products WHERE id = 1;
RESET ROLE;
-- @c18_stat
SELECT calls, round(mean_exec_time::numeric, 2) AS avg_ms,
       left(regexp_replace(query, '\s+', ' ', 'g'), 60) AS query
FROM pg_stat_statements
WHERE dbid = (SELECT oid FROM pg_database WHERE datname = 'dokan')
ORDER BY total_exec_time DESC
LIMIT 5;
-- @c18_locks
SELECT pid, state, wait_event_type, left(query, 40) AS query
FROM pg_stat_activity
WHERE datname = 'dokan' AND pid <> pg_backend_pid();
