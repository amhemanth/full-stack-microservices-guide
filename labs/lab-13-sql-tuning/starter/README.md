# Lab 13 Starter Kit

## Contents
- `docker-compose.yml` with SQL Server + pgAdmin (pick your flavor).
- `db/init.sql` seeds orders, payments, and catalog tables.
- `scripts/` folder with PowerShell + bash helpers for load tests.

## Setup
- `docker compose up -d`
- `./scripts/warmup.ps1` to seed statistics.
- Connect using `localhost:5433` (Postgres) or `localhost,1433` (SQL Server) depending on your preference.

## Tasks
- Capture baseline plan for `GetCustomerSpend.sql`.
- Note observed phenomena (dirty/non-repeatable reads) under READ COMMITTED.
- Outline an experiment backlog in `tuning-journal.md`.

## Tips
- Use `SET SHOWPLAN_XML ON` (SQL Server) or `EXPLAIN (ANALYZE, BUFFERS)` (Postgres).
- Keep query store/history cleared between runs to avoid stale stats.
