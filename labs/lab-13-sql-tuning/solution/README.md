# Lab 13 Solution Summary

## Performance Wins
- Added filtered index on `(status='Pending')` that cut latency by 55%.
- Converted monthly revenue report to window functions, eliminating temp tables.
- Switched payment reconciliation job to SNAPSHOT isolation, removing non-repeatable reads.

## Evidence
- `benchmarks/before-vs-after.md` shows QPS, latency, and CPU deltas.
- `plans/*.sqlplan` illustrate seek vs scan transitions.
- `journal/tuning-journal.md` documents isolation level experiments.

## Stretch Goals
- Automate plan regression detection via `tSQLt` or `pgTAP` tests.
- Feed collected metrics into Lab 11 Grafana dashboards for holistic observability.
