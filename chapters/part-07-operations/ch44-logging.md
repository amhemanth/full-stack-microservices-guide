# Chapter 44: Logging & Centralized Logging

**Time to Read:** 4-5 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 17 (.NET Core), Chapter 37 (Azure Basics)

---

## Learning Objectives

By the end of this chapter, you will be able to:

1. **Design** structured logging strategies for production applications
2. **Implement** centralized logging with ELK Stack and Application Insights
3. **Explain** logging levels, structured data, and correlation IDs
4. **Troubleshoot** logging misconfigurations and performance issues
5. **Optimize** log storage and analysis for large-scale systems
6. **Apply** best practices for log retention and security

---

## What's Logging For?

Logging answers: **"What happened?"**

- **Debugging:** Find issues in production
- **Auditing:** Track who did what when
- **Monitoring:** Detect anomalies
- **Performance:** Identify slow operations
- **Compliance:** Meet regulatory requirements

---

## Structured Logging

**Bad (unstructured):**
```
2025-12-02 10:30:45 Order created
```

**Good (structured):**
```json
{
  "timestamp": "2025-12-02T10:30:45Z",
  "level": "Information",
  "message": "Order created",
  "orderId": "123",
  "customerId": "456",
  "amount": 99.99,
  "service": "OrderService"
}
```

### Built-in .NET Logging

```csharp
var builder = WebApplication.CreateBuilder(args);

builder.Logging
    .ClearProviders()
    .AddConsole()
    .AddDebug()
    .AddApplicationInsights();

builder.Services.AddApplicationInsightsTelemetry();

var app = builder.Build();
var logger = app.Services.GetRequiredService<ILogger<Program>>();

logger.LogInformation("Application starting. Timestamp: {Timestamp}", DateTime.UtcNow);
logger.LogWarning("Low disk space: {FreeSpace}GB", 10);
logger.LogError(ex, "Request failed. UserId: {UserId}, OrderId: {OrderId}", userId, orderId);
```

### Serilog (Recommended)

```csharp
using Serilog;

var logger = new LoggerConfiguration()
    .MinimumLevel.Debug()
    .WriteTo.Console(new CompactJsonFormatter())
    .WriteTo.File("logs/app-.txt", rollingInterval: RollingInterval.Day)
    .Enrich.FromLogContext()
    .Enrich.WithProperty("Service", "OrderService")
    .Enrich.WithEnvironmentUserName()
    .CreateLogger();

Log.Logger = logger;

try
{
    Log.Information("Order processing started");
    ProcessOrder(orderId);
    Log.Information("Order processing completed");
}
catch (Exception ex)
{
    Log.Error(ex, "Order processing failed");
}
finally
{
    Log.CloseAndFlush();
}
```

---

## Correlation IDs

Track requests across services:

```csharp
public class CorrelationIdMiddleware
{
    private readonly RequestDelegate _next;

    public CorrelationIdMiddleware(RequestDelegate next) => _next = next;

    public async Task InvokeAsync(HttpContext context)
    {
        var correlationId = context.Request.Headers.TryGetValue("X-Correlation-ID", out var value)
            ? value.ToString()
            : Guid.NewGuid().ToString();

        context.Items["CorrelationId"] = correlationId;
        context.Response.Headers.Add("X-Correlation-ID", correlationId);

        using (LogContext.PushProperty("CorrelationId", correlationId))
        {
            await _next(context);
        }
    }
}

app.UseMiddleware<CorrelationIdMiddleware>();
```

---

## ELK Stack (Elasticsearch, Logstash, Kibana)

**Architecture:**
- **Logstash:** Collects and processes logs
- **Elasticsearch:** Stores and indexes logs
- **Kibana:** Visualizes and queries logs

### Serilog → Elasticsearch

```csharp
var logger = new LoggerConfiguration()
    .MinimumLevel.Debug()
    .WriteTo.Elasticsearch(new ElasticsearchSinkOptions(new Uri("http://localhost:9200"))
    {
        IndexFormat = "logs-{0:yyyy.MM.dd}",
        AutoRegisterTemplate = true,
        NumberOfShards = 2,
        NumberOfReplicas = 1,
        BufferBaseFilePath = "./buffer",
        BufferFileSizeLimitBytes = 5368709120
    })
    .Enrich.FromLogContext()
    .Enrich.WithProperty("Service", "OrderService")
    .Enrich.WithEnvironmentUserName()
    .Enrich.WithMachineName()
    .CreateLogger();
```

### Docker Compose Setup

```yaml
version: '3.8'
services:
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.0.0
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
    ports:
      - "9200:9200"
    volumes:
      - elasticsearch-data:/usr/share/elasticsearch/data

  kibana:
    image: docker.elastic.co/kibana/kibana:8.0.0
    ports:
      - "5601:5601"
    environment:
      - ELASTICSEARCH_HOSTS=http://elasticsearch:9200

  app:
    build: .
    ports:
      - "5000:5000"
    depends_on:
      - elasticsearch
    environment:
      - ElasticsearchUri=http://elasticsearch:9200

volumes:
  elasticsearch-data:
```

### Querying in Kibana

```
GET logs-*/_search
{
  "query": {
    "bool": {
      "must": [
        { "match": { "message": "error" } },
        { "range": { "timestamp": { "gte": "2025-12-01" } } }
      ]
    }
  }
}
```

---

## Application Insights

Azure's managed logging service:

### Setup

```csharp
services.AddApplicationInsightsTelemetry();

builder.Services.Configure<ApplicationInsightsServiceOptions>(options =>
{
    options.ConnectionString = configuration.GetConnectionString("ApplicationInsights");
});
```

### Create Resource

```bash
az monitor app-insights component create \
  --app myapp \
  --location eastus \
  --resource-group myRg \
  --application-type web
```

### Track Custom Events

```csharp
var telemetryClient = services.GetRequiredService<TelemetryClient>();

// Track event
telemetryClient.TrackEvent("OrderCreated", new Dictionary<string, string>
{
    { "OrderId", "123" },
    { "CustomerId", "456" },
    { "Amount", "99.99" }
});

// Track metric
telemetryClient.GetMetric("OrdersPerMinute").TrackValue(5);

// Track exception
try
{
    ProcessOrder(orderId);
}
catch (Exception ex)
{
    telemetryClient.TrackException(ex);
}

// Track dependency (SQL query)
var startTime = DateTime.UtcNow;
using (var operation = telemetryClient.StartOperation<DependencyTelemetry>("SELECT from Orders"))
{
    var result = db.Orders.ToList();
    operation.Telemetry.Duration = DateTime.UtcNow - startTime;
    operation.Telemetry.Success = true;
}
```

### KQL Queries

```kusto
customEvents
| where name == "OrderCreated"
| summarize count() by tostring(customDimensions.CustomerId)
| render barchart

exceptions
| where timestamp > ago(24h)
| summarize count() by type
| top 10 by count_
```

---

## Logging Best Practices

✅ **Use structured logging** (JSON, key-value pairs)  
✅ **Include correlation IDs** for request tracing  
✅ **Log at appropriate levels** (Debug, Info, Warning, Error, Fatal)  
✅ **Sanitize sensitive data** (passwords, API keys, PII)  
✅ **Use async logging** (don't block requests)  
✅ **Set retention policies** (don't keep old logs forever)  
✅ **Create dashboards** (visualize key metrics)  
✅ **Set up alerts** (notify on errors)

---

## Common Pitfalls

### ❌ Logging Everything

```csharp
// BAD: Logs every operation, creates noise
logger.LogInformation("Method A called");
logger.LogInformation("Processing item 1");
logger.LogInformation("Processing item 2");
logger.LogInformation("Method A completed");
```

**✅ Fix:** Log meaningful events only

```csharp
// GOOD: Only log important transitions
logger.LogInformation("Processing {Count} items", items.Count);
logger.LogInformation("Processing completed successfully");
```

### ❌ Logging Sensitive Data

```csharp
// BAD: Logs credentials
logger.LogInformation("Connecting with user: {User} password: {Password}", user, password);
```

**✅ Fix:** Sanitize before logging

```csharp
// GOOD: Mask sensitive data
var maskedPassword = password.Substring(0, 2) + "****";
logger.LogInformation("Connecting with user: {User}", user);
```

---

## Interview Q&A

**Q: How would you correlate logs across microservices?**

A: Use correlation IDs propagated through request headers:
1. Client sends X-Correlation-ID header
2. Service logs this ID with all operations
3. When calling other services, include header
4. Downstream service logs same ID
5. Query logs by correlation ID to trace full request path

**Q: When would you choose ELK over Application Insights?**

A: ELK when you need self-hosted, fine-grained control, or process logs from multiple systems. Application Insights when using Azure services and want managed monitoring.

**Q: How do you prevent log file size explosions?**

A: Use rolling files (daily/hourly), compression, and retention policies. Archive old logs to cold storage.

---

## Key Takeaways

- Structured logging (JSON) enables powerful querying and analysis
- Correlation IDs track requests across distributed systems
- ELK Stack for self-hosted, scalable logging
- Application Insights for Azure-integrated monitoring
- Always sanitize sensitive data before logging
- Use async logging to avoid blocking requests
- Implement retention policies for cost management

---

**Ready for Chapter 45: Metrics & Monitoring!**
