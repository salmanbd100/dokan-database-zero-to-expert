-- @c18_stat
SELECT calls, round(mean_exec_time::numeric, 3) AS avg_ms,
       left(regexp_replace(query, '\s+', ' ', 'g'), 55) AS query
FROM pg_stat_statements
WHERE dbid = (SELECT oid FROM pg_database WHERE datname = 'dokan')
ORDER BY calls DESC
LIMIT 4;
