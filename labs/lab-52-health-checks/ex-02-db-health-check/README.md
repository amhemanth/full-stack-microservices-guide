# Exercise 02: DB Health Check

## Goal
Verify database connectivity.

## Steps
1.  Install AspNetCore.HealthChecks.SqlServer.
2.  uilder.Services.AddHealthChecks().AddSqlServer(connString);.
3.  Stop your SQL container and verify /health returns "Unhealthy".
