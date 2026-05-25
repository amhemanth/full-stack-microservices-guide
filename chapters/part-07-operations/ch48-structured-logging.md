# Chapter 48: Implementing Structured Logging

**Time to Read:** 45 minutes
**Difficulty:** 🟡 Intermediate
**Prerequisites:** Chapter 17 (.NET Core), Chapter 37 (Azure Basics)
**Labs:** Lab 48

---

## Chapter Overview

Logging is the eyes and ears of your application. In a microservices environment, "it works on my machine" is not enough. You need to know exactly what happened, when, and why, across multiple services.

In this chapter, we will move beyond `Console.WriteLine` and implement **Structured Logging** using Serilog. We will ensure that every log entry is a queryable data object, not just a string of text.

---

## 🔬 Lab 48: Implementing Structured Logging

In this lab, you will replace the default logging with Serilog and configure it for structured output.

| Step | Description | Est. Time |
| :--- | :--- | :--- |
| **1** | **Serilog Setup** | Install and configure Serilog in the ASP.NET Core pipeline. | 15 min |
| **2** | **Sinks Configuration** | Configure sinks for Console, File, and Seq/Elasticsearch. | 15 min |
| **3** | **Correlation IDs** | Implement Request ID tracking across services. | 20 min |
| **4** | **Request Logging** | Enable Serilog request logging for cleaner HTTP logs. | 10 min |
| **5** | **Log Analysis** | Query logs to find errors and performance bottlenecks. | 15 min |

> **[Open Lab 48 Instructions](../../labs/lab-48-structured-logging/README.md)**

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


---

## 🧠 Interesting Questions
[Read Chapter 48 Interesting Questions](../../interesting-questions/ch48-interesting.md)

## 🎤 Interview Prep
[Read Chapter 48 Interview Questions](../../interviews/ch48-interviews.md)


---

## Review & Practice

### Deep Dive Questions

## Guidance
Logs are the voice of your application. Structured logging (JSON) allows machines to read and query logs effectively, turning text into data.

## Questions & Answers

### Q1. Why is Structured Logging better than plain text logging?
*   **Plain Text:** "User 123 failed to login." (Hard to search for all failures for User 123 without regex).
*   **Structured:** { "Event": "LoginFailed", "UserId": 123, "Timestamp": "..." }. (Easy to query: select * where UserId == 123).
It enables powerful analytics and dashboarding.

### Q2. What is a Correlation ID?
A unique identifier attached to a request that flows through all services in a distributed system. It allows you to stitch together logs from the Frontend, API, and Database to see the full lifecycle of a single user action.

### Q3. What is the difference between Information and Debug log levels?
*   **Information:** General flow of the application (Startup, Request received, Job completed). Enabled in Production.
*   **Debug:** Detailed internal state (Variable values, loop iterations). Usually disabled in Production to save storage/performance, enabled only for troubleshooting.

### Q4. What is Serilog?
A popular .NET library for structured logging. It supports "Sinks" (outputs) like Console, File, Seq, Elasticsearch, and SQL. It separates the *message template* from the *data*.

### Interview Preparation

## Questions & Answers

### Q1. How do you handle sensitive data in logs (PII)?
**Answer:**
*   **Never log it:** The best defense.
*   **Masking/Redaction:** Use middleware or logging library features (like Serilog's Destructurama) to mask credit card numbers or passwords before they are written.
*   **Access Control:** Restrict access to log aggregation tools (Splunk, Seq) to authorized personnel only.

### Q2. Explain the concept of "Log Enrichment".
**Answer:**
Adding extra context to every log entry automatically.
*   *Examples:* Machine Name, Thread ID, Environment (Dev/Prod), Version Number.
*   *Benefit:* You don't have to manually write Log.Info("Machine: X, Msg: Hello") every time. The framework adds "Machine: X" to everything.

### Q3. What is the "ELK Stack"?
**Answer:**
A common logging stack:
*   **E**lasticsearch: Search engine and database for logs.
*   **L**ogstash: Ingestion pipeline (collects and parses logs).
*   **K**ibana: Visualization dashboard (graphs, charts).

### Q4. Why shouldn't you use Console.WriteLine in production?
**Answer:**
*   It is blocking (synchronous) and slow.
*   It writes unstructured text.
*   It doesn't have log levels (Info/Error).
*   It's hard to route to external storage.
*   *Better:* Use ILogger which handles async writing, buffering, and structured output.



## 💻 Coding Drills
[Start Chapter 48 Coding Drills](../../coding-drills/ch48-coding-drills.md)
