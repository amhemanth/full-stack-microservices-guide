# Exercise 03: Custom Checks

## Goal
Create a custom logic check.

## Steps
1.  Create class RandomHealthCheck : IHealthCheck.
2.  Return HealthCheckResult.Healthy() or Unhealthy() randomly.
3.  Register it: .AddCheck<RandomHealthCheck>("random").
