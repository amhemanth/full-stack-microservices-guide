using Microsoft.Extensions.Diagnostics.HealthChecks;

namespace HealthCheckDemo;

public class SampleHealthCheck : IHealthCheck
{
    public Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context,
        CancellationToken cancellationToken = default)
    {
        var isHealthy = true;

        // Simulate a check logic (e.g., DB connection, disk space)
        // For this lab, we'll just return Healthy.
        
        if (isHealthy)
        {
            return Task.FromResult(
                HealthCheckResult.Healthy("A healthy result."));
        }

        return Task.FromResult(
            HealthCheckResult.Unhealthy("An unhealthy result."));
    }
}
