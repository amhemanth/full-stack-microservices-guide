# Lab 11 Starter

## Included Assets
- `docker-compose.yml` placeholder ready for SQL Server + Grafana containers.
- `seed-data.sql` with orders, customers, and telemetry tables.
- `notebooks/observability.ipynb` blank template for notes.

## Getting Started
- Run `docker compose up -d` to start SQL + Grafana.
- Restore the sample database using `sqlcmd -S localhost,1433 -U sa -P <password> -i seed-data.sql`.
- Open the notebook and outline hypotheses before touching indexes.

## Tasks
- Capture current missing index recommendations using DMVs.
- Record baseline query plans for `GetOrdersByCustomer`.
- Sketch your Grafana dashboard layout.

## Deliverables
- Completed notebook with observations + screenshots.
- List of open questions to revisit during the solution walkthrough.
