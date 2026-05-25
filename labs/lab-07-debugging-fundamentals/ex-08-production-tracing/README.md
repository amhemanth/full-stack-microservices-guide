# Exercise 07.08: Production Tracing

**Difficulty:** 🔴 Expert

## 🎯 Goal
Implement OpenTelemetry to trace requests across multiple services.

## 📋 Scenario
Frontend calls Backend A, which calls Backend B. Backend B is slow. You need to see the full "trace" to know where the latency is.

## 📝 Requirements
1.  Create two services: Service A and Service B.
2.  Add `OpenTelemetry` NuGet packages.
3.  Configure Console Exporter (for simplicity).
4.  Service A calls Service B.

## 🚀 Instructions
1.  `builder.Services.AddOpenTelemetry().WithTracing(...)`.
2.  Add `HttpClientInstrumentation` and `AspNetCoreInstrumentation`.
3.  Run both services.
4.  Trigger a request.
5.  Check console output for `Activity.TraceId`.

## ✅ Verification
- Both Service A and Service B logs should share the same `TraceId`.
- Service B should have a different `SpanId` but same `ParentId` (referencing A).
