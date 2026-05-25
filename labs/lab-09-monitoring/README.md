# Lab 09: End-to-End Monitoring (Application Insights/Seq)

**⏱️ Estimated Time:** 90 minutes  
**🎯 Difficulty:** Advanced  
**📚 Chapter:** 7 - Operations & Observability

---

## 🎯 Learning Objectives
By completing this lab, you will:

1. ✅ Set up Application Insights for Azure monitoring
2. ✅ Configure Seq for local development logging
3. ✅ Implement structured logging with Serilog
4. ✅ Add distributed tracing with correlation IDs
5. ✅ Create custom metrics and dashboards
6. ✅ Set up alerts for production issues

---

## 📁 Lab Structure
```
lab-09-monitoring/
├── README.md (this file)
├── starter/
│   ├── ProductAPI/ (backend service template)
│   └── docker-compose.yml (Seq container)
└── solution/
    ├── ProductAPI/ (with logging configured)
    ├── appsettings.json
    └── Program.cs
```

---

## 🛠️ Prerequisites
- .NET 8 SDK installed
- Docker (for running Seq locally)
- Azure subscription (optional, for Application Insights)

---

## 🚀 Steps

### 1. Set Up Seq (Local Development)

**docker-compose.yml:**
```yaml
version: '3.8'
services:
  seq:
    image: datalust/seq:latest
    ports:
      - "5341:80"
    environment:
      - ACCEPT_EULA=Y
    volumes:
      - seq-data:/data

volumes:
  seq-data:
```

```cmd
docker-compose up -d
# Access Seq at http://localhost:5341
```

### 2. Install Serilog Packages
```cmd
dotnet add package Serilog.AspNetCore
dotnet add package Serilog.Sinks.Seq
dotnet add package Serilog.Enrichers.Environment
dotnet add package Serilog.Enrichers.Thread
```

### 3. Configure Serilog in Program.cs

**Program.cs:**
```csharp
using Serilog;
using Serilog.Events;

// Configure Serilog
Log.Logger = new LoggerConfiguration()
    .MinimumLevel.Information()
    .MinimumLevel.Override("Microsoft.AspNetCore", LogEventLevel.Warning)
    .Enrich.FromLogContext()
    .Enrich.WithMachineName()
    .Enrich.WithThreadId()
    .WriteTo.Console()
    .WriteTo.Seq("http://localhost:5341")
    .CreateLogger();

try
{
    Log.Information("Starting web application");

    var builder = WebApplication.CreateBuilder(args);
    
    // Use Serilog
    builder.Host.UseSerilog();

    // Add Application Insights (Azure)
    builder.Services.AddApplicationInsightsTelemetry();

    var app = builder.Build();

    // Add Serilog request logging
    app.UseSerilogRequestLogging(options =>
    {
        options.MessageTemplate = "HTTP {RequestMethod} {RequestPath} responded {StatusCode} in {Elapsed:0.0000} ms";
        options.EnrichDiagnosticContext = (diagnosticContext, httpContext) =>
        {
            diagnosticContext.Set("RequestHost", httpContext.Request.Host.Value);
            diagnosticContext.Set("UserAgent", httpContext.Request.Headers["User-Agent"]);
        };
    });

    app.MapGet("/", () => "Hello World!");
    
    app.MapGet("/products", (ILogger<Program> logger) =>
    {
        logger.LogInformation("Fetching products");
        // Simulate work
        return new[] { new { Id = 1, Name = "Product 1" } };
    });

    app.Run();
}
catch (Exception ex)
{
    Log.Fatal(ex, "Application terminated unexpectedly");
}
finally
{
    Log.CloseAndFlush();
}
```

### 4. Configure appsettings.json

**appsettings.json:**
```json
{
  "Serilog": {
    "MinimumLevel": {
      "Default": "Information",
      "Override": {
        "Microsoft": "Warning",
        "Microsoft.AspNetCore": "Warning"
      }
    },
    "WriteTo": [
      {
        "Name": "Console"
      },
      {
        "Name": "Seq",
        "Args": {
          "serverUrl": "http://localhost:5341"
        }
      }
    ],
    "Enrich": ["FromLogContext", "WithMachineName", "WithThreadId"]
  },
  "ApplicationInsights": {
    "ConnectionString": "InstrumentationKey=your-key-here"
  }
}
```

### 5. Add Distributed Tracing with Correlation IDs

**Program.cs (add middleware):**
```csharp
app.Use(async (context, next) =>
{
    var correlationId = context.Request.Headers["X-Correlation-ID"].FirstOrDefault() 
        ?? Guid.NewGuid().ToString();
    
    context.Response.Headers.Add("X-Correlation-ID", correlationId);
    
    using (LogContext.PushProperty("CorrelationId", correlationId))
    {
        await next();
    }
});
```

### 6. Add Custom Metrics

**Program.cs:**
```csharp
using System.Diagnostics.Metrics;

var meter = new Meter("ProductAPI");
var productCounter = meter.CreateCounter<int>("products.fetched");

app.MapGet("/products", (ILogger<Program> logger) =>
{
    logger.LogInformation("Fetching products");
    productCounter.Add(1);
    return new[] { new { Id = 1, Name = "Product 1" } };
});
```

### 7. Set Up Application Insights (Azure)

**Install package:**
```cmd
dotnet add package Microsoft.ApplicationInsights.AspNetCore
```

**Program.cs:**
```csharp
builder.Services.AddApplicationInsightsTelemetry(options =>
{
    options.ConnectionString = builder.Configuration["ApplicationInsights:ConnectionString"];
});
```

### 8. Create Alerts and Dashboards

**In Azure Portal:**
1. Navigate to Application Insights
2. Create alert rules:
   - High error rate (> 5% in 5 minutes)
   - Slow response time (> 2 seconds average)
   - High CPU/Memory usage
3. Create custom dashboard with:
   - Request rate graph
   - Response time percentiles (p50, p95, p99)
   - Error rate
   - Custom metrics

---

## 🔗 Chapter Cross-Link

This lab supports Chapter 7 operations and also touches Chapter 3 health checks.
- `book/chapters/part-01-foundations/ch03-deployment-infrastructure.md` – health endpoints and readiness.
- `book/chapters/part-01-foundations/ch07-operations-observability.md` (if present) – logging, tracing, metrics.

## 🧪 Testing Checklist
- [ ] Logs appear in Seq
- [ ] Structured logging is working
- [ ] Correlation IDs are present in logs
- [ ] Custom metrics are tracked
- [ ] Application Insights receives telemetry
- [ ] Alerts trigger correctly

---

## 🗣️ Interview Prompts
- How do you troubleshoot production issues?
- What's the difference between logging and metrics?
- How do distributed tracing and correlation IDs help?
- When would you use Seq vs Application Insights?

---

## 📊 Sample Queries

**Seq:**
```
RequestPath like '/products%' and StatusCode >= 400
```

**Application Insights (KQL):**
```kql
requests
| where timestamp > ago(1h)
| where resultCode >= 400
| summarize count() by resultCode
| order by count_ desc
```

---
**Congratulations! You've completed all deployment and monitoring labs.**
