# Chapter 48: Health Checks & Liveness Probes

**Time to Read:** 4-5 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 17 (.NET Core), Chapter 39 (Kubernetes)

---

## Learning Objectives

By the end of this chapter, you will be able to:

1. **Design** health check strategies for reliable services
2. **Implement** liveness, readiness, and startup probes
3. **Explain** health check types and when to use each
4. **Troubleshoot** services incorrectly reporting health
5. **Optimize** probe behavior for fast failure detection
6. **Apply** health check patterns in Kubernetes

---

## Health Check Types

**Liveness Probe:** Is the process alive?
- Answers: "Should I restart this container?"
- Should NOT check dependencies
- Should be fast

**Readiness Probe:** Can this service accept traffic?
- Answers: "Should I send requests to this instance?"
- CAN check dependencies (database, cache)
- Slower than liveness is OK

**Startup Probe:** Has the service finished starting?
- For slow-starting applications
- Waits for startup before liveness/readiness

---

## .NET Health Checks

### Basic Setup

```csharp
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddHealthChecks()
    .AddCheck("alive", () => HealthCheckResult.Healthy("Service is alive"))
    .AddCheck<DatabaseHealthCheck>("database")
    .AddCheck<CacheHealthCheck>("cache")
    .AddCheck<ExternalServiceHealthCheck>("external-service");

var app = builder.Build();

// Liveness (fast, no dependencies)
app.MapHealthChecks("/health/live", new HealthCheckOptions
{
    Predicate = _ => false  // No checks, just process
});

// Readiness (checks dependencies)
app.MapHealthChecks("/health/ready", new HealthCheckOptions
{
    Predicate = registration => registration.Tags.Contains("readiness")
});

// Full health (all checks)
app.MapHealthChecks("/health", new HealthCheckOptions
{
    ResponseWriter = WriteHealthResponse
});

app.Run();
```

### Custom Health Checks

```csharp
public class DatabaseHealthCheck : IHealthCheck
{
    private readonly IDbContext _db;

    public DatabaseHealthCheck(IDbContext db) => _db = db;

    public async Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var result = await _db.Database.ExecuteSqlRaw(
                "SELECT 1", 
                cancellationToken);
            
            return HealthCheckResult.Healthy("Database is responsive");
        }
        catch (Exception ex)
        {
            return HealthCheckResult.Unhealthy(
                "Database is not responsive", 
                exception: ex);
        }
    }
}

public class CacheHealthCheck : IHealthCheck
{
    private readonly IDistributedCache _cache;

    public CacheHealthCheck(IDistributedCache cache) => _cache = cache;

    public async Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var testKey = "health-check-test";
            var testValue = "ok";
            
            await _cache.SetStringAsync(testKey, testValue, cancellationToken);
            var retrievedValue = await _cache.GetStringAsync(testKey, cancellationToken);
            
            if (retrievedValue == testValue)
                return HealthCheckResult.Healthy("Cache is responsive");
            
            return HealthCheckResult.Unhealthy("Cache data mismatch");
        }
        catch (Exception ex)
        {
            return HealthCheckResult.Unhealthy("Cache is not responsive", exception: ex);
        }
    }
}

public class ExternalServiceHealthCheck : IHealthCheck
{
    private readonly HttpClient _client;

    public ExternalServiceHealthCheck(HttpClient client) => _client = client;

    public async Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var response = await _client.GetAsync(
                "https://external-service.com/health", 
                cancellationToken);
            
            return response.IsSuccessStatusCode
                ? HealthCheckResult.Healthy("External service is available")
                : HealthCheckResult.Degraded("External service returned error status");
        }
        catch (Exception ex)
        {
            return HealthCheckResult.Unhealthy(
                "External service is not available", 
                exception: ex);
        }
    }
}
```

### Custom Response Format

```csharp
private static Task WriteHealthResponse(HttpContext context, HealthReport report)
{
    context.Response.ContentType = "application/json";
    
    var response = new
    {
        status = report.Status.ToString(),
        timestamp = DateTime.UtcNow,
        checks = report.Entries.Select(e => new
        {
            name = e.Key,
            status = e.Value.Status.ToString(),
            description = e.Value.Description,
            duration = e.Value.Duration
        })
    };

    return context.Response.WriteAsJsonAsync(response);
}
```

---

## Kubernetes Probes

### Deployment with Probes

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: myapp
spec:
  replicas: 3
  selector:
    matchLabels:
      app: myapp
  template:
    metadata:
      labels:
        app: myapp
    spec:
      containers:
      - name: app
        image: myregistry.azurecr.io/myapp:latest
        ports:
        - containerPort: 5000
        
        # Startup probe (wait for startup)
        startupProbe:
          httpGet:
            path: /health/startup
            port: 5000
          initialDelaySeconds: 0
          periodSeconds: 10
          timeoutSeconds: 3
          failureThreshold: 30  # 5 minutes total
        
        # Liveness probe (restart if dead)
        livenessProbe:
          httpGet:
            path: /health/live
            port: 5000
          initialDelaySeconds: 30
          periodSeconds: 10
          timeoutSeconds: 3
          failureThreshold: 3
        
        # Readiness probe (remove from service if not ready)
        readinessProbe:
          httpGet:
            path: /health/ready
            port: 5000
          initialDelaySeconds: 5
          periodSeconds: 5
          timeoutSeconds: 3
          failureThreshold: 2
        
        resources:
          requests:
            cpu: 100m
            memory: 128Mi
          limits:
            cpu: 500m
            memory: 512Mi
```

### Probe Behavior

```yaml
# TCP probe (checks port open)
tcpSocket:
  port: 5000

# Exec probe (runs command)
exec:
  command:
  - /bin/sh
  - -c
  - curl -f http://localhost:5000/health || exit 1

# gRPC probe
grpc:
  port: 5000
  service: myapp.Health
```

---

## Health Check Patterns

### Circuit Breaker Pattern

```csharp
public class CircuitBreakerHealthCheck : IHealthCheck
{
    private static int _failureCount = 0;
    private static DateTime _lastFailureTime = DateTime.MinValue;
    private const int FailureThreshold = 5;
    private const int TimeoutSeconds = 60;

    public Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context,
        CancellationToken cancellationToken = default)
    {
        if (_failureCount > FailureThreshold)
        {
            var timeSinceLastFailure = DateTime.UtcNow - _lastFailureTime;
            if (timeSinceLastFailure.TotalSeconds < TimeoutSeconds)
            {
                return Task.FromResult(HealthCheckResult.Unhealthy(
                    "Circuit breaker open - too many failures"));
            }
            else
            {
                _failureCount = 0;  // Reset
            }
        }

        return Task.FromResult(HealthCheckResult.Healthy());
    }
}
```

### Graceful Shutdown

```csharp
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

var shutdownSignal = new TaskCompletionSource<bool>();

app.MapHealthChecks("/health/ready", new HealthCheckOptions
{
    Predicate = _ => !shutdownSignal.Task.IsCompleted
});

// Graceful shutdown hook
var lifetime = app.Services.GetRequiredService<IHostApplicationLifetime>();
lifetime.ApplicationStopping.Register(() =>
{
    Console.WriteLine("Application stopping...");
    shutdownSignal.TrySetResult(true);
});

app.Run();
```

---

## Common Pitfalls

### ❌ Checking External Services in Liveness

```csharp
// BAD: Liveness checks external service
app.MapHealthChecks("/health/live", options =>
{
    // checks external-service dependency
});
// Results in pod restart if external service is down!
```

**✅ Fix:** Separate liveness and readiness

```csharp
// GOOD
app.MapHealthChecks("/health/live", _ => false);  // No checks

app.MapHealthChecks("/health/ready", options =>
{
    // Check external service here
    Predicate = reg => reg.Name == "external-service"
});
```

### ❌ Slow Health Checks

```csharp
// BAD: Database query in health check
public async Task<HealthCheckResult> CheckHealthAsync(...)
{
    var slowQuery = await db.Orders.Where(o => o.CreatedDate > DateTime.Now.AddDays(-30)).ToListAsync();
}
```

**✅ Fix:** Use lightweight checks

```csharp
// GOOD: Just select 1
var result = await db.Database.ExecuteSqlRaw("SELECT 1");
```

---

## Interview Q&A

**Q: What happens when a liveness probe fails?**

A: Kubernetes restarts the container. The pod is killed and a new one started. Use for detecting hung processes only.

**Q: When would you have liveness pass but readiness fail?**

A: When the process is alive but not ready to serve traffic. Example: database not connected yet. Liveness = "is process running", Readiness = "can I send requests".

**Q: How do you handle graceful shutdown with health checks?**

A: Before shutdown, return unhealthy from readiness probe to drain existing connections. Give grace period for requests to complete. Then shutdown.

---

## Key Takeaways

- Liveness: Is process alive? (fast, minimal checks)
- Readiness: Can accept traffic? (slower, check dependencies)
- Startup: Has process finished starting? (for slow apps)
- Never check external services in liveness probe
- Keep health checks lightweight and fast
- Use Kubernetes probes to manage pod lifecycle
- Implement graceful shutdown patterns
- Monitor health check failures in metrics

---

**Ready for Chapter 49: Security & Secrets!**
