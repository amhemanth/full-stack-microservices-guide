# Chapter 50: Distributed Tracing with OpenTelemetry

**Time to Read:** 45 minutes
**Difficulty:** 🔴 Advanced
**Prerequisites:** Chapter 49 (Metrics)
**Labs:** Lab 50

---

## Chapter Overview

In a microservices architecture, a single user request might touch five different services. If it fails, where did it fail? If it's slow, which service is the bottleneck?

In this chapter, we will implement **Distributed Tracing** using OpenTelemetry. We will visualize the full journey of a request across our entire system using Jaeger or Azure Monitor.

---

## 🔬 Lab 50: Distributed Tracing with OpenTelemetry

In this lab, you will enable distributed tracing to visualize request flows.

| Step | Description | Est. Time |
| :--- | :--- | :--- |
| **1** | **OpenTelemetry Setup** | Configure OpenTelemetry SDK in all services. | 20 min |
| **2** | **Instrumentation** | Auto-instrument HTTP clients, EF Core, and MassTransit. | 15 min |
| **3** | **Jaeger Setup** | Run Jaeger locally to visualize traces. | 15 min |
| **4** | **Trace Analysis** | Follow a request from API Gateway to Database. | 15 min |
| **5** | **Bottleneck Detection** | Identify and fix a simulated slow dependency. | 15 min |

> **[Open Lab 50 Instructions](../../labs/lab-50-distributed-tracing/README.md)**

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


---

## 🧠 Interesting Questions
[Read Chapter 50 Interesting Questions](../../interesting-questions/ch50-interesting.md)

## 🎤 Interview Prep
[Read Chapter 50 Interview Questions](../../interviews/ch50-interviews.md)


---

## Review & Practice

### Deep Dive Questions

## Guidance
Tracing visualizes the journey of a request across microservices. It is essential for debugging latency and errors in distributed systems.

## Questions & Answers

### Q1. What is a Span?
The basic unit of work in a trace. It represents a single operation (e.g., "SQL Query", "HTTP Request to Service B"). It has a start time, end time, and metadata (tags).

### Q2. What is Context Propagation?
The mechanism of passing the Trace ID and Span ID from one service to another (usually via HTTP headers like 	raceparent). This ensures the child service knows it belongs to the parent's trace.

### Q3. What is Sampling?
In high-traffic systems, tracing every request is too expensive (storage/CPU). Sampling records only a percentage of traces (e.g., 1%).
*   **Head-based:** Decision made at the start of the request.
*   **Tail-based:** Decision made at the end (e.g., "Keep only traces with errors or high latency").

### Q4. What is Jaeger?
An open-source distributed tracing system (originally by Uber). It provides a UI to visualize traces as Gantt charts, showing where time was spent.

### Interview Preparation

## Questions & Answers

### Q1. How does Distributed Tracing help with "It works on my machine"?
**Answer:**
It reveals the interaction between services in the real environment. You might see that Service A calls Service B 50 times in a loop (N+1 problem), which wasn't obvious in local dev. It proves *where* the latency is (Network? DB? External API?).

### Q2. What is the W3C Trace Context standard?
**Answer:**
A standard for HTTP headers (	raceparent, 	racestate) to propagate trace context.
*   *Importance:* It ensures that different tools (e.g., Dynatrace calling AppDynamics) can understand each other's traces, preventing broken traces in multi-vendor environments.

### Q3. How do you trace an asynchronous operation (Service Bus)?
**Answer:**
1.  **Producer:** Reads the current Trace ID and adds it to the Message Metadata (User Properties).
2.  **Consumer:** Reads the Trace ID from the metadata and starts a new Span with that ID as the *Parent*.
This links the "Send" operation to the "Process" operation visually.

### Q4. What is the difference between Logging, Metrics, and Tracing?
**Answer:**
*   **Metrics:** "Is there a problem?" (Aggregates, Trends).
*   **Tracing:** "Where is the problem?" (Service dependencies, Latency breakdown).
*   **Logging:** "What is the problem?" (Error details, Stack traces).



## 💻 Coding Drills
[Start Chapter 50 Coding Drills](../../coding-drills/ch50-coding-drills.md)
