# Chapter 32: Resilience Patterns - Coding Drills

## 🏋️ Drill 1: Resilience

**Task:** Write a Polly Retry policy that retries 3 times.



**Solution:**


```csharp
Policy
  .Handle<HttpRequestException>()
  .RetryAsync(3);
```


## 🏋️ Drill 2: Circuit Breaker

**Task:** What is the purpose of a Circuit Breaker?



**Solution:**


To fail fast when a downstream service is down, preventing resource exhaustion and allowing the system to recover.

