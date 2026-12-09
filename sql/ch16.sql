-- @c16_locktimeout
SET lock_timeout = '1s';
ALTER TABLE orders ADD COLUMN coupon_code text;
-- @c16_concurrently_tx
BEGIN;
CREATE INDEX CONCURRENTLY orders_status_idx ON orders (status);
ROLLBACK;
-- @c16_concurrently
\timing on
CREATE INDEX CONCURRENTLY orders_status_idx ON orders (status);
-- @c16_adddefault
\timing on
ALTER TABLE orders ADD COLUMN source text NOT NULL DEFAULT 'web';
ALTER TABLE orders DROP COLUMN source;
DROP INDEX orders_status_idx;
