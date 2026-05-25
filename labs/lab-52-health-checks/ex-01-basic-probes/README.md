# Exercise 01: Basic Probes

## Goal
Add a simple health check endpoint.

## Steps
1.  Add uilder.Services.AddHealthChecks(); in Program.cs.
2.  Add pp.MapHealthChecks("/health");.
3.  Run and verify /health returns "Healthy".
