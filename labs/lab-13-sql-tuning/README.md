# Lab 13: SQL Tuning Playbook

Apply indexing, execution plan analysis, and transaction isolation tweaks highlighted in Chapter 6.

## Goals
- Compare sequential scans vs index seeks using the provided workload.
- Experiment with isolation levels (READ COMMITTED, SNAPSHOT, REPEATABLE READ) and observe anomalies.
- Practice window functions vs GROUP BY for analytics queries.
- Capture EXPLAIN plans before/after index changes.

## Structure
- `starter/` – Docker Compose + sample database + failing queries.
- `solution/` – Tuned scripts, benchmark results, and notes.

## Exercises
- 01 – Run the baseline load test (`./scripts/run-load.ps1`) and record metrics.
- 02 – Add high-selectivity indexes and rerun to validate improvements.
- 03 – Toggle isolation levels using `SET TRANSACTION ISOLATION LEVEL` scripts, reproduce non-repeatable reads.
- 04 – Replace GROUP BY aggregations with window functions to retain row-level detail.
- 05 – Document findings inside `tuning-journal.md`.

## Validation Checklist
- [ ] Execution plans exported for each tuning iteration.
- [ ] Isolation level matrix filled out (phenomena allowed/blocked).
- [ ] Benchmarks show measurable improvement (>30% reduction) for at least one query.
- [ ] Journal lists open risks or further experiments.
