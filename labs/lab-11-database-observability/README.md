# Lab 11: Database Observability Sprint

Learn how to profile indexes, monitor replication lag, and wire query insights into dashboards. This lab mirrors the scenarios highlighted in Chapter 4 and the interesting questions file.

## Goals
-	Build SQL scripts that surface missing indexes, skewed statistics, and long-running queries.
-	Add lightweight telemetry collectors (sp_WhoIsActive or Query Store views) and export metrics.
-	Visualize the data with a simple Grafana/Power BI workbook.
-	Compare covering vs non-covering indexes by measuring logical reads.

## Structure
-	`starter/` – Baseline database, seed data, and blank notebooks.
-	`solution/` – Completed scripts, Grafana dashboard JSON, and reference metrics.

## Prerequisites
-	Docker Desktop or SQL Server localdb.
-	Azure Data Studio or SQL Server Management Studio.
-	Basic familiarity with T-SQL and Chapter 4.

## Exercises
- 01 – Spin up the provided SQL Server container and load `seed-data.sql`.
- 02 – Capture missing index suggestions, then implement a covering index for the `orders` table.
- 03 – Configure the included `export-metrics.ps1` script to ship DMV output to JSON/CSV.
- 04 – Import the sample Grafana dashboard and annotate observations.
- 05 – Tear everything down with `docker compose down -v` and note the wins/risks discovered.

## Validation Checklist
- [ ] Scripts run without elevation errors.
- [ ] At least one before/after execution plan saved in the notes folder.
- [ ] Dashboard screenshot or exported report stored under `solution/artifacts/`.
- [ ] Lessons learned appended to `solution/README.md`.
