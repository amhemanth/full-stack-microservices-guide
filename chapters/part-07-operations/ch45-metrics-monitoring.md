# Chapter 45: Metrics & Monitoring

**Time to Read:** 4-5 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 44 (Logging)

---

## Learning Objectives

By the end of this chapter, you will be able to:

1. **Design** comprehensive monitoring strategies for applications
2. **Implement** metrics collection with Prometheus and OpenTelemetry
3. **Explain** different metric types and when to use each
4. **Troubleshoot** monitoring misconfigurations
5. **Optimize** metric storage and query performance
6. **Apply** alerting strategies for production systems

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
