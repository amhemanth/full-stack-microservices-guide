# Exercise 23.07: Bulkhead Pattern (Polly)

**Difficulty:** 🔴 Expert

## 🎯 Goal
Isolate failures so that one slow subsystem doesn't crash the entire application.

## 📋 Scenario
Your "Image Processing" endpoint is CPU intensive. If too many users call it, the "Health Check" endpoint also times out because the thread pool is starved.

## 📝 Requirements
1.  Install `Polly`.
2.  Define a Bulkhead Policy: Max 2 concurrent executions, 2 waiting in queue.
3.  Wrap the "Image Processing" logic in the policy.
4.  Simulate load.

## 🚀 Instructions
1.  `Policy.BulkheadAsync(2, 2)`.
2.  Call the endpoint 10 times concurrently.

## ✅ Verification
- 2 requests execute immediately.
- 2 requests wait.
- 6 requests fail immediately with `BulkheadRejectedException`.
- The rest of the API remains responsive.

## 💡 Hints & Code Snippets
```csharp
var bulkhead = Policy.BulkheadAsync(2, 2);
await bulkhead.ExecuteAsync(async () => await ProcessImage());
```

