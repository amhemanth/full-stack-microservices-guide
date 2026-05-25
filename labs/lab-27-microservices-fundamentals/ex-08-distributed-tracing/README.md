# Exercise 27.08: Distributed Tracing

##  Goal
When a request fails, it might be the Basket service, or the Catalog service it called. **Distributed Tracing** assigns a unique ID (TraceId) to a request chain so you can visualize the entire path.

##  Instructions

### 1. Install OpenTelemetry
Add packages to **BOTH** projects:
`ash
dotnet add package OpenTelemetry.Extensions.Hosting
dotnet add package OpenTelemetry.Instrumentation.AspNetCore
dotnet add package OpenTelemetry.Instrumentation.Http
dotnet add package OpenTelemetry.Exporter.Console
`

### 2. Configure OpenTelemetry
In Program.cs (Both projects):

`csharp
using OpenTelemetry.Resources;
using OpenTelemetry.Trace;

builder.Services.AddOpenTelemetry()
    .WithTracing(tracerProviderBuilder =>
    {
        tracerProviderBuilder
            .SetResourceBuilder(ResourceBuilder.CreateDefault().AddService("ShopSmart.Catalog.API")) // Change name for Basket
            .AddAspNetCoreInstrumentation()
            .AddHttpClientInstrumentation()
            .AddConsoleExporter();
    });
`

### 3. Run and Trace
1.  docker-compose up
2.  Make a request to Basket.API that calls Catalog.API.
3.  Look at the Console Output.

You will see output like:
`	ext
Activity.TraceId: 0af7651916cd43dd8448eb211c80319c
Activity.SpanId: b7ad6b7169203331
Activity.DisplayName: /api/basket
...
`
And then in the Catalog logs, you will see the **SAME** TraceId but a different SpanId.

### 4. Why this matters
If you used a tool like Jaeger or Zipkin (instead of ConsoleExporter), you would see a Gantt chart showing exactly how long the Basket took, how long the network call took, and how long the Catalog took.

##  Verification
- Confirm that the TraceId is identical across the logs of both services for a single user request.
