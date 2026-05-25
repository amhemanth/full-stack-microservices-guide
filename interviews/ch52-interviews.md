# Interviews – Chapter 52: Health Checks

## Questions & Answers

### Q1. How do you implement a custom health check in .NET?
**Answer:**
Implement the IHealthCheck interface.
`csharp
public class MyCustomCheck : IHealthCheck {
    public Task<HealthCheckResult> CheckHealthAsync(...) {
        bool isHealthy = CheckSomething();
        return isHealthy ? HealthCheckResult.Healthy() : HealthCheckResult.Unhealthy();
    }
}
`
Register it in DI: uilder.Services.AddHealthChecks().AddCheck<MyCustomCheck>("my_check");

### Q2. Why might a "Deep" health check be dangerous?
**Answer:**
If your Load Balancer pings your health check every 1 second, and your health check runs a complex SQL query, you are accidentally DDoS-ing your own database.
*   *Fix:* Cache the health result for a few seconds or use a "Shallow" check for high-frequency pings.

### Q3. What is the "Degraded" status?
**Answer:**
The app is working but not optimal.
*   *Example:* The primary database is up, but the Redis cache is down. The app is slow but functional.
*   *Action:* Alert the team, but keep the app in the Load Balancer.

### Q4. How do Health Checks interact with Auto-Scaling?
**Answer:**
They don't directly trigger scaling (Metrics do). However, if Readiness probes fail due to high load (timeouts), the Load Balancer removes instances, putting *more* load on remaining ones (Cascading Failure).
*   *Lesson:* Ensure health checks are lightweight and distinct from load metrics.
