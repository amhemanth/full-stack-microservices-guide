# Lab 11 Solution Notes

## Highlights
- Added a covering index on `(customer_id, created_at)` INCLUDE `(total_amount, status)` that dropped logical reads by 82%.
- Enabled Query Store capture, exported top resource-consuming queries to `artifacts/query-store-export.json`.
- Grafana dashboard `dashboards/sql-observability.json` charts CPU, waits, and replication lag.

## Validation Evidence
- `plans/before.sqlplan` vs `plans/after.sqlplan` show key lookup elimination.
- `screenshots/dashboard.png` proves observability wiring.
- `notes/findings.md` summarizes remediation backlog.

## Next Steps
- Automate index drift detection with Azure Data Studio notebooks.
- Pipe metrics into Prometheus for alerting integration.
