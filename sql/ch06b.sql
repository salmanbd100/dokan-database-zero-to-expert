-- @c6_tz
SET timezone = 'Asia/Dhaka';
SELECT '2026-12-07 10:00:00+00'::timestamptz AS tz_aware,
       '2026-12-07 10:00:00+00'::timestamp   AS naive;
SET timezone = 'UTC';
SELECT '2026-12-07 10:00:00+00'::timestamptz AS tz_aware;
-- @c6_uuids
SELECT gen_random_uuid() AS v4, uuidv7() AS v7;
-- @c6_int
SELECT 2147483647::int + 1;
