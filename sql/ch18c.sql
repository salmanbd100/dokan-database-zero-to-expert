-- @c18_blocking
SELECT pid, pg_blocking_pids(pid) AS blocked_by, state,
       wait_event_type AS wait, left(query, 38) AS query
FROM pg_stat_activity
WHERE datname = 'dokan' AND pid <> pg_backend_pid()
ORDER BY pid;
