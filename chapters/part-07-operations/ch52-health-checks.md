# Chapter 52: Implementing Health Checks

**Time to Read:** 30 minutes
**Difficulty:** 🟢 Beginner
**Prerequisites:** Chapter 43 (AKS)
**Labs:** Lab 52

---

## Chapter Overview

How does Kubernetes know if your app is broken? It asks.

In this chapter, we will implement **Health Checks** in ASP.NET Core. We will distinguish between "Liveness" (am I running?) and "Readiness" (can I take traffic?), and expose these endpoints for Kubernetes to consume.

---

## 🔬 Lab 52: Implementing Health Checks

In this lab, you will add health monitoring to your microservices.

| Step | Description | Est. Time |
| :--- | :--- | :--- |
| **1** | **Basic Probes** | Enable the default `/health` endpoint. | 10 min |
| **2** | **DB Health Check** | Check SQL Server connectivity in the readiness probe. | 15 min |
| **3** | **Custom Checks** | Write a custom check for a 3rd party API dependency. | 15 min |
| **4** | **UI Dashboard** | Visualize the health of all services on a single page. | 15 min |
| **5** | **K8s Probes** | Configure Liveness and Readiness probes in Kubernetes manifests. | 15 min |

> **[Open Lab 52 Instructions](../../labs/lab-52-health-checks/README.md)**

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


---

## 🧠 Interesting Questions
[Read Chapter 52 Interesting Questions](../../interesting-questions/ch52-interesting.md)

## 🎤 Interview Prep
[Read Chapter 52 Interview Questions](../../interviews/ch52-interviews.md)


---

## Review & Practice

### Deep Dive Questions

## Guidance
Health checks allow orchestrators (Kubernetes, Load Balancers) to know if your app is ready to receive traffic or needs to be restarted.

## Questions & Answers

### Q1. What is the difference between Liveness and Readiness probes?
*   **Liveness:** "Is the app crashed?" If fails -> Restart the container. (Checks: Deadlocks, OOM).
*   **Readiness:** "Can the app serve traffic?" If fails -> Remove from Load Balancer. (Checks: DB connection, Cache warming).

### Q2. What is the "Startup" probe?
A probe that runs only once at startup. It allows slow-starting apps (e.g., loading large ML models) time to initialize without being killed by the Liveness probe.

### Q3. Should a Health Check fail if a dependency is down?
*   **Liveness:** NO. If the DB is down, restarting the web app won't fix it.
*   **Readiness:** YES (usually). If the DB is down, the app can't serve requests, so stop sending traffic. *Nuance:* If the app has a fallback (cached data), it might stay Ready.

### Q4. What is the Health Checks UI?
A library (AspNetCore.HealthChecks.UI) that provides a visual dashboard showing the status (Healthy/Degraded/Unhealthy) and history of all your services and their dependencies.

### Interview Preparation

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



## 💻 Coding Drills
[Start Chapter 52 Coding Drills](../../coding-drills/ch52-coding-drills.md)
