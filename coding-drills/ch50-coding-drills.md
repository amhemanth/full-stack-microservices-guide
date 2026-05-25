# Chapter 50: Distributed Tracing - Coding Drills

## 🏋️ Drill 1: Distributed Tracing

**Task:** What is a Trace ID?



**Solution:**


A unique identifier generated at the start of a request that propagates through all microservices to link logs and spans together.


## 🏋️ Drill 2: OpenTelemetry

**Task:** Write code to start a new Activity (Span) in .NET.



**Solution:**


```csharp
using var activity = MyActivitySource.StartActivity("MyOperation");
```

