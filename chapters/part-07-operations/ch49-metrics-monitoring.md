# Chapter 49: Metrics & Monitoring with Prometheus

**Time to Read:** 45 minutes
**Difficulty:** 🟡 Intermediate
**Prerequisites:** Chapter 48 (Structured Logging)
**Labs:** Lab 49

---

## Chapter Overview

Logs tell you *why* something happened. Metrics tell you *what* is happening right now. Is the CPU high? Is memory leaking? Are requests slowing down?

In this chapter, we will implement **Metrics Collection** using OpenTelemetry and Prometheus. We will define custom metrics to track business KPIs (like "Orders Placed") alongside system metrics.

---

## 🔬 Lab 49: Metrics & Monitoring with Prometheus

In this lab, you will instrument your services to expose metrics and visualize them.

| Step | Description | Est. Time |
| :--- | :--- | :--- |
| **1** | **App Insights** | Connect the application to Azure Application Insights. | 15 min |
| **2** | **Custom Metrics** | Define and track custom business metrics (Counters, Gauges). | 20 min |
| **3** | **Dashboards** | Create a dashboard to visualize key performance indicators. | 20 min |
| **4** | **Alerts** | Configure alerts for high error rates or latency. | 15 min |
| **5** | **Availability Tests** | Set up ping tests to ensure the service is reachable. | 10 min |

> **[Open Lab 49 Instructions](../../labs/lab-49-metrics-monitoring/README.md)**

---

## Metrics Answer: "How Much? How Fast? How Often?"

Key metric types:
- **Counter:** Only increases (requests, errors)
- **Gauge:** Can go up/down (memory, CPU, active connections)
- **Histogram:** Distribution of values (request duration, response size)
- **Summary:** Percentiles over time (p50, p95, p99 latency)

---

## OpenTelemetry Metrics

Standard way to collect metrics:

```csharp
using System.Diagnostics.Metrics;

var meter = new Meter("OrderService", "1.0.0");

// Counters
var ordersCreated = meter.CreateCounter<int>("orders.created", "1", "Number of orders created");
var errorsTotal = meter.CreateCounter<int>("errors.total", "1", "Total errors");

// Gauges
var activeConnections = meter.CreateObservableGauge("connections.active", 
    () => GetActiveConnections());

// Histograms
var requestDuration = meter.CreateHistogram<double>("request.duration.ms", "ms");

// Usage
ordersCreated.Add(1, new KeyValuePair<string, object?>("region", "US"));
requestDuration.Record(45.2, new KeyValuePair<string, object?>("endpoint", "/api/orders"));
```

### Prometheus Export

```csharp
var meterProvider = new MeterProviderBuilder()
    .AddMeter("OrderService")
    .AddPrometheusHttpListener()
    .Build();

app.MapPrometheusScrapingEndpoint();

// Access metrics at http://localhost:9090/metrics
```

---

## Prometheus

Time-series database for metrics:

### Prometheus Configuration

```yaml
# prometheus.yml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

scrape_configs:
  - job_name: 'myapp'
    static_configs:
      - targets: ['localhost:5000']
    metrics_path: '/metrics'
```

### Docker Compose

```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "5000:5000"

  prometheus:
    image: prom/prometheus:latest
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus-data:/prometheus
    command:
      - '--config.file=/etc/prometheus/prometheus.yml'

  grafana:
    image: grafana/grafana:latest
    ports:
      - "3000:3000"
    volumes:
      - grafana-data:/var/lib/grafana
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin

volumes:
  prometheus-data:
  grafana-data:
```

### PromQL Queries

```promql
# Current request rate
rate(http_requests_total[5m])

# Request duration p95
histogram_quantile(0.95, request_duration_ms)

# Errors per minute
rate(errors_total[1m])

# Memory usage
container_memory_usage_bytes

# CPU usage
rate(cpu_seconds_total[1m])
```

---

## Azure Monitor

Azure's integrated monitoring:

### Setup Metrics

```csharp
services.AddApplicationInsightsTelemetry(options =>
{
    options.ConnectionString = configuration.GetConnectionString("ApplicationInsights");
});

var telemetryClient = services.GetRequiredService<TelemetryClient>();
```

### Custom Metrics

```csharp
// Track metric
var metric = telemetryClient.GetMetric("OrdersProcessedPerMinute");
metric.TrackValue(count);

// Track dependency performance
using (var operation = telemetryClient.StartOperation<DependencyTelemetry>("database"))
{
    var startTime = DateTime.UtcNow;
    var orders = db.Orders.ToList();
    
    operation.Telemetry.Duration = DateTime.UtcNow - startTime;
    operation.Telemetry.Type = "SQL";
    operation.Telemetry.Target = "Orders";
    operation.Telemetry.Success = true;
}
```

### Alerting

```bash
# Create alert
az monitor metrics alert create \
  --name HighCpuAlert \
  --resource-group myRg \
  --scopes /subscriptions/{sub}/resourceGroups/myRg/providers/Microsoft.Compute/virtualMachines/myvm \
  --condition "avg Percentage CPU > 80" \
  --window-size 5m \
  --evaluation-frequency 1m \
  --action create-or-update-action-group \
  --action-group myActionGroup
```

### KQL for Metrics

```kusto
customMetrics
| where name == "OrdersProcessed"
| summarize AvgValue = avg(value) by bin(timestamp, 1m)
| render timechart

performanceCounters
| where counterName == "% Processor Time"
| summarize AvgCPU = avg(value) by cloud_RoleInstance
| render barchart
```

---

## Key Metrics to Monitor

### Application Metrics
- Request rate (requests/second)
- Request duration (latency - p50, p95, p99)
- Error rate (errors/second)
- Active connections
- Queue depth (if using queues)

### System Metrics
- CPU usage
- Memory usage
- Disk space
- Network I/O
- Thread count

### Business Metrics
- Orders per minute
- Revenue per hour
- User signups per day
- Conversion rate
- Customer satisfaction

---

## Alerting Rules

Create actionable alerts:

```yaml
groups:
- name: application
  rules:
  - alert: HighErrorRate
    expr: rate(errors_total[5m]) > 0.05
    for: 5m
    annotations:
      summary: "High error rate detected"
      
  - alert: SlowResponseTime
    expr: histogram_quantile(0.95, request_duration_ms) > 1000
    for: 10m
    annotations:
      summary: "Response time p95 > 1s"
      
  - alert: HighMemoryUsage
    expr: container_memory_usage_bytes / container_spec_memory_limit_bytes > 0.9
    for: 5m
    annotations:
      summary: "Memory usage > 90%"
```

---

## Grafana Dashboards

Create visual dashboards:

```json
{
  "dashboard": {
    "title": "Application Overview",
    "panels": [
      {
        "title": "Request Rate",
        "targets": [
          {
            "expr": "rate(http_requests_total[5m])"
          }
        ]
      },
      {
        "title": "Error Rate",
        "targets": [
          {
            "expr": "rate(errors_total[5m])"
          }
        ]
      },
      {
        "title": "Latency (p95)",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, request_duration_ms)"
          }
        ]
      }
    ]
  }
}
```

---

## Common Pitfalls

### ❌ Cardinality Explosion

```csharp
// BAD: Unique value for each user
meter.CreateCounter<int>("user.actions", labels: new("user_id", userId.ToString()));
// Results in millions of metrics!
```

**✅ Fix:** Limit label cardinality

```csharp
// GOOD: Group by user tier, not individual user
meter.CreateCounter<int>("user.actions", labels: new("tier", userTier));
```

### ❌ Collecting Too Many Metrics

```csharp
// BAD: Every single value
for (int i = 0; i < items.Count; i++)
{
    histogram.Record(items[i].ProcessTime);
}
```

**✅ Fix:** Sample or aggregate

```csharp
// GOOD: Track aggregate
histogram.Record(items.Average(x => x.ProcessTime));
```

---

## Interview Q&A

**Q: What's the difference between Prometheus and Application Insights?**

A: Prometheus is pull-based (scrapes endpoints), self-hosted, and designed for microservices. Application Insights is push-based, managed by Azure, and deeply integrated with .NET. Use Prometheus for flexibility, Application Insights for Azure convenience.

**Q: How would you set up alerting for cascading failures?**

A: Use alert correlation - fire alert only if multiple metrics breach thresholds. Example: alert only if (high CPU AND slow responses AND high error rate).

**Q: What's RED vs USE method for monitoring?**

A: RED (Request-driven): Rate, Errors, Duration. USE (Resource-driven): Utilization, Saturation, Errors. Use RED for applications, USE for infrastructure.

---

## Key Takeaways

- Counters (increasing), Gauges (up/down), Histograms (distribution)
- Prometheus for pull-based, flexible monitoring
- Application Insights for Azure-integrated monitoring
- Monitor both application and system metrics
- Create actionable alerts with appropriate thresholds
- Use Grafana to visualize metrics
- Avoid cardinality explosions from high-cardinality labels
- Sample metrics for high-volume operations

---

**Ready for Chapter 46: Distributed Tracing!**


---

## 🧠 Interesting Questions
[Read Chapter 49 Interesting Questions](../../interesting-questions/ch49-interesting.md)

## 🎤 Interview Prep
[Read Chapter 49 Interview Questions](../../interviews/ch49-interviews.md)


---

## Review & Practice

### Deep Dive Questions

## Guidance
Metrics tell you *what* is happening (CPU is high). Logs tell you *why* (Infinite loop in code).

## Questions & Answers

### Q1. What is the difference between Push and Pull metrics models?
*   **Push (Azure Monitor):** The application sends data to the monitoring server. Good for short-lived jobs or firewalled networks.
*   **Pull (Prometheus):** The monitoring server "scrapes" an endpoint (/metrics) on the application periodically. Better for detecting if an app is down (scrape fails) and controlling load.

### Q2. What are the "Golden Signals" of monitoring (Google SRE)?
1.  **Latency:** Time taken to serve a request.
2.  **Traffic:** Demand on the system (req/sec).
3.  **Errors:** Rate of requests that fail.
4.  **Saturation:** How "full" the service is (CPU/Memory usage).

### Q3. What is OpenTelemetry?
An open-source observability framework (CNCF) that provides a standard way to generate, collect, and export telemetry data (Metrics, Logs, Traces). It allows you to switch backends (e.g., Jaeger to Azure Monitor) without rewriting code.

### Q4. What is a Histogram metric?
A metric type that categorizes observations into "buckets".
*   *Example:* Request Duration. Buckets: <10ms, <50ms, <100ms, <500ms.
*   It helps calculate percentiles (P95, P99) to understand tail latency.

### Interview Preparation

## Questions & Answers

### Q1. Explain the difference between the RED method and the USE method.
**Answer:**
*   **RED (for Services):** **R**ate (Traffic), **E**rrors, **D**uration (Latency). Focuses on user experience.
*   **USE (for Resources):** **U**tilization (Time busy), **S**aturation (Queue length), **E**rrors. Focuses on hardware/infrastructure health (CPU, Disk).

### Q2. What is P95 or P99 latency, and why is it more important than Average?
**Answer:**
*   **Average:** Hides outliers. If 99 requests take 1ms and 1 takes 10s, the average is ~100ms, which looks fine.
*   **P99 (99th Percentile):** The value below which 99% of requests fall. It represents the experience of the slowest 1% of users. Optimizing P99 improves the "worst-case" scenario.

### Q3. How do you monitor a background worker service?
**Answer:**
Since it has no HTTP traffic, you monitor:
*   **Queue Depth:** How many messages are waiting?
*   **Processing Time:** How long to process one message?
*   **Job Failure Rate:** How many exceptions?
*   **Heartbeat:** Is the process still running?

### Q4. What is Alert Fatigue?
**Answer:**
When engineers get too many non-actionable alerts, they stop paying attention.
*   *Fix:* Alerts should be actionable, urgent, and rare. Delete "Warning" alerts that don't require immediate intervention.



## 💻 Coding Drills
[Start Chapter 49 Coding Drills](../../coding-drills/ch49-coding-drills.md)
