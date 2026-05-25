# Chapter 46: Distributed Tracing

**Time to Read:** 4-5 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 44 (Logging), Chapter 45 (Metrics)

---

## Learning Objectives

By the end of this chapter, you will be able to:

1. **Design** tracing strategies for distributed systems
2. **Implement** OpenTelemetry and Jaeger integration
3. **Explain** trace context propagation across services
4. **Troubleshoot** latency issues in microservices
5. **Optimize** sampling strategies for high-volume systems
6. **Apply** best practices for trace visualization

---

## Tracing Answers: "Where Did the Request Go?"

Distributed tracing shows the path of a request through your system:

```
Client Request
    ↓
API Gateway (span: 2ms)
    ↓
OrderService (span: 15ms)
    ├─ Database query (span: 8ms)
    └─ Cache lookup (span: 1ms)
    ↓
PaymentService (span: 45ms)
    └─ External payment API (span: 42ms)
    ↓
Response (total: 62ms)
```

---

## OpenTelemetry

Standard for tracing, metrics, and logs:

### Setup Tracing

```csharp
using OpenTelemetry;
using OpenTelemetry.Trace;

var tracerProvider = new TracerProviderBuilder()
    .AddAspNetCoreInstrumentation()
    .AddHttpClientInstrumentation()
    .AddSqlClientInstrumentation()
    .AddOtlpExporter(options =>
    {
        options.Endpoint = new Uri("http://localhost:4317");
    })
    .Build();

// Create tracer
var tracer = TracerProvider.Default.GetTracer("OrderService", "1.0.0");
```

### Manual Spans

```csharp
using (var span = tracer.StartActiveSpan("ProcessOrder"))
{
    span.Span.SetAttribute("order.id", orderId);
    span.Span.SetAttribute("customer.id", customerId);
    
    try
    {
        var result = await ProcessOrder(orderId);
        span.Span.SetAttribute("status", "success");
        span.Span.AddEvent(new ActivityEvent("OrderProcessed"));
    }
    catch (Exception ex)
    {
        span.Span.SetAttribute("error", true);
        span.Span.SetAttribute("exception.type", ex.GetType().Name);
        span.Span.AddEvent(new ActivityEvent("OrderProcessingFailed"));
        throw;
    }
}
```

### Trace Context Propagation

Automatically included in HTTP headers:

```csharp
using var client = new HttpClient();

// OpenTelemetry automatically adds traceparent header
var response = await client.GetAsync("http://payment-service/charge");

// Header: traceparent: 00-0af7651916cd43dd8448eb211c80319c-b7ad6b7169203331-01
```

---

## Jaeger

Open-source distributed tracing system:

### Docker Setup

```yaml
version: '3.8'
services:
  jaeger:
    image: jaegertracing/all-in-one:latest
    ports:
      - "6831:6831/udp"  # Jaeger agent
      - "16686:16686"    # Jaeger UI
    environment:
      - COLLECTOR_OTLP_ENABLED=true

  app:
    build: .
    ports:
      - "5000:5000"
    depends_on:
      - jaeger
    environment:
      - OTEL_EXPORTER_OTLP_ENDPOINT=http://jaeger:4317
```

### Access Jaeger UI

Navigate to http://localhost:16686

---

## Application Insights Tracing

Azure's managed tracing:

### Setup

```csharp
services.AddOpenTelemetry()
    .WithTracing(builder =>
    {
        builder
            .AddAspNetCoreInstrumentation()
            .AddHttpClientInstrumentation()
            .AddSqlClientInstrumentation()
            .AddAzureMonitorTraceExporter(options =>
            {
                options.ConnectionString = configuration.GetConnectionString("ApplicationInsights");
            });
    });
```

### Query Traces

```kusto
traces
| where customDimensions.['ai.operation.name'] == 'ProcessOrder'
| summarize Duration = max(customMeasurements.duration_ms) by customDimensions.['ai.operation.id']
| sort by Duration desc

dependencies
| where name == 'PaymentService'
| where duration > 5000  // > 5 seconds
| summarize SlowCalls = count() by success
```

---

## Trace Sampling

Don't trace everything (too much data):

### Sampler Types

```csharp
// Sample all (for debugging)
var tracerProvider = new TracerProviderBuilder()
    .SetSampler(new AlwaysOnSampler())
    .Build();

// Sample 10% of traces
var tracerProvider = new TracerProviderBuilder()
    .SetSampler(new TraceIdRatioBasedSampler(0.1))
    .Build();

// Sample only errors
var tracerProvider = new TracerProviderBuilder()
    .SetSampler(new ParentBasedSampler(new AlwaysOffSampler())
    {
        // Configure error-based sampling here
    })
    .Build();
```

### Adaptive Sampling

```csharp
public class ErrorBasedSampler : Sampler
{
    public override SamplingResult ShouldSample(in SamplingParameters samplingParameters)
    {
        // Always sample errors
        var isError = samplingParameters.Attributes?.ContainsKey("error") == true;
        
        if (isError)
            return new SamplingResult(SamplingDecision.RecordAndSample);
        
        // Sample 1% of normal requests
        return new SamplingResult(
            Math.Random() < 0.01 
                ? SamplingDecision.RecordAndSample 
                : SamplingDecision.Drop
        );
    }
}
```

---

## Analyzing Traces

### Find Slow Requests

```kusto
// Find requests slower than 1s
dependencies
| where duration > 1000
| summarize Count = count(), AvgDuration = avg(duration) by name, operation_Name
| sort by AvgDuration desc
```

### Find Service Dependencies

```kusto
// Show service call graph
dependencies
| where timestamp > ago(1h)
| project source=client_Type, target=name, duration
| summarize Calls=count(), AvgDuration=avg(duration) by source, target
```

### Bottleneck Analysis

```kusto
// Find slowest spans in a trace
customEvents
| where name == "Span"
| project TraceID = customDimensions.['trace_id'], 
           Duration = customMeasurements.duration,
           Operation = customDimensions.operation_name
| summarize TotalDuration = sum(Duration) by TraceID, Operation
| sort by TotalDuration desc
```

---

## Common Pitfalls

### ❌ Tracing Everything

```csharp
// BAD: Creates too much data
for (int i = 0; i < 10000; i++)
{
    using (tracer.StartActiveSpan($"ProcessItem_{i}"))
    {
        // Process item
    }
}
```

**✅ Fix:** Batch or sample

```csharp
// GOOD: Sample 1% of items
for (int i = 0; i < 10000; i++)
{
    if (i % 100 == 0)
    {
        using (tracer.StartActiveSpan("ProcessItem"))
        {
            // Process item
        }
    }
}
```

### ❌ Lost Context Across Async Boundaries

```csharp
// BAD: Trace context lost in Task
Task.Run(async () =>
{
    await ProcessAsync();  // No trace context
});
```

**✅ Fix:** Use proper async context

```csharp
// GOOD: Context preserved
await ProcessAsync();
```

---

## Interview Q&A

**Q: How would you debug a slow request in a microservices system?**

A: Use distributed tracing:
1. Get trace ID from request
2. Query Jaeger/App Insights for that trace
3. Examine spans to find slow service
4. Look at that service's logs (correlation ID)
5. Check dependencies of slow service

**Q: When would you use trace sampling instead of tracing everything?**

A: In production with high traffic (>1000 req/s), sampling reduces storage costs. Use higher sampling rates for errors, lower for normal requests.

**Q: How do you propagate trace context in async/messaging scenarios?**

A: Include `traceparent` header in HTTP requests and message headers. Message brokers like RabbitMQ support trace context in message properties.

---

## Key Takeaways

- Distributed tracing shows request paths through services
- OpenTelemetry is the standard for tracing
- Jaeger for self-hosted, Application Insights for Azure
- Use sampling to reduce data volume in production
- Propagate trace context across all service boundaries
- Analyze traces to find bottlenecks and failures
- Always include error traces (never sample errors)
- Use trace IDs to correlate with logs

---

**Ready for Chapter 47: CI/CD Pipelines!**
