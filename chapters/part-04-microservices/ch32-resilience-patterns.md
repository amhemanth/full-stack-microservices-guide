# Chapter 32: Resilience Patterns - Circuit Breakers and Timeouts

**Time to Read:** 4-5 hours  
**Difficulty:** 🔴 Advanced  
**Prerequisites:** Ch 31 (CQRS)  
**Labs:** Lab 32 | Estimated Time: 4-5 hours

[<< Chapter 31: CQRS Implementation](ch31-cqrs-implementation.md) | [Main Table of Contents](../../README.md) | [Chapter 33: API Gateway & BFF >>](ch33-api-gateway-bff.md)

---

## Chapter Overview

Services fail. Networks slow down. Dependencies go down. If you call a failing service synchronously, your entire system degrades. Circuit breakers stop calling failing services. Timeouts prevent infinite waits. Bulkheads isolate failures. This chapter covers resilience patterns that prevent cascading failures.

---

## Learning Objectives

1. **Design** resilience patterns for distributed systems
2. **Implement** circuit breakers and timeout strategies
3. **Apply** bulkheads and thread pool isolation
4. **Explain** when to fail fast vs retry
5. **Troubleshoot** cascading failures and resource exhaustion
6. **Optimize** resilience without sacrificing performance

---

## Core Topics

### 1. Circuit Breaker Pattern

```csharp
// Problem: Service down, clients hammer it with requests, everything slows
// Solution: Circuit breaker - fail fast

public enum CircuitState {
    Closed,      // Normal operation
    Open,        // Service down, fail immediately
    HalfOpen     // Testing if service recovered
}

public class CircuitBreaker<T> {
    private CircuitState _state = CircuitState.Closed;
    private int _failureCount = 0;
    private DateTime _lastFailureTime;
    private readonly int _failureThreshold = 5;
    private readonly TimeSpan _timeout = TimeSpan.FromMinutes(1);
    
    public async Task<T> ExecuteAsync(Func<Task<T>> operation) {
        if (_state == CircuitState.Open) {
            if (DateTime.UtcNow - _lastFailureTime > _timeout) {
                _state = CircuitState.HalfOpen;  // Try again
            } else {
                // Don't even try, fail fast
                throw new CircuitBreakerOpenException(
                    "Circuit breaker is open. Service unavailable.");
            }
        }
        
        try {
            var result = await operation();
            OnSuccess();
            return result;
        } catch (Exception ex) {
            OnFailure();
            throw;
        }
    }
    
    private void OnSuccess() {
        _failureCount = 0;
        _state = CircuitState.Closed;
    }
    
    private void OnFailure() {
        _failureCount++;
        _lastFailureTime = DateTime.UtcNow;
        
        if (_failureCount >= _failureThreshold) {
            _state = CircuitState.Open;
            _logger.LogWarning("Circuit breaker opened after {FailureCount} failures", _failureCount);
        }
    }
}

// Usage
var circuitBreaker = new CircuitBreaker<Customer>();

try {
    var customer = await circuitBreaker.ExecuteAsync(
        () => customerService.GetAsync(customerId)
    );
} catch (CircuitBreakerOpenException) {
    // Return cached data or default
    return GetCachedCustomer(customerId);
} catch {
    // Unexpected error
    throw;
}
```

### 2. Retry Policies

```csharp
// Don't retry everything, only transient failures

public class RetryPolicy {
    private readonly int _maxRetries;
    private readonly Func<int, TimeSpan> _delayProvider;
    private readonly Func<Exception, bool> _shouldRetry;
    
    public RetryPolicy(
        int maxRetries = 3,
        Func<int, TimeSpan> delayProvider = null,
        Func<Exception, bool> shouldRetry = null) {
        
        _maxRetries = maxRetries;
        _delayProvider = delayProvider ?? (attempt => TimeSpan.FromSeconds(Math.Pow(2, attempt)));
        _shouldRetry = shouldRetry ?? DefaultShouldRetry;
    }
    
    public async Task<T> ExecuteAsync<T>(Func<Task<T>> operation) {
        for (int attempt = 0; attempt <= _maxRetries; attempt++) {
            try {
                return await operation();
            } catch (Exception ex) {
                if (attempt >= _maxRetries || !_shouldRetry(ex)) {
                    throw;
                }
                
                var delay = _delayProvider(attempt);
                await Task.Delay(delay);
            }
        }
        
        throw new InvalidOperationException("Should not reach here");
    }
    
    private bool DefaultShouldRetry(Exception ex) {
        // Retry transient failures
        return ex is TimeoutException
            || ex is HttpRequestException && ex.InnerException is IOException
            || ex is InvalidOperationException && ex.Message.Contains("timeout");
    }
}

// Usage
var retryPolicy = new RetryPolicy(
    maxRetries: 3,
    delayProvider: attempt => TimeSpan.FromMilliseconds(100 * Math.Pow(2, attempt))
);

var customer = await retryPolicy.ExecuteAsync(
    () => customerService.GetAsync(customerId)
);
```

### 3. Timeouts

```csharp
// Problem: Network slow, waiting forever
// Solution: Timeout after reasonable wait

public class TimeoutPolicy {
    private readonly TimeSpan _timeout;
    
    public TimeoutPolicy(TimeSpan timeout) {
        _timeout = timeout;
    }
    
    public async Task<T> ExecuteAsync<T>(Func<Task<T>> operation) {
        using (var cts = new CancellationTokenSource(_timeout)) {
            try {
                return await operation();
            } catch (OperationCanceledException) {
                throw new TimeoutException(
                    $"Operation timed out after {_timeout.TotalMilliseconds}ms");
            }
        }
    }
}

// HttpClient has timeout built-in
var httpClient = new HttpClient();
httpClient.Timeout = TimeSpan.FromSeconds(5);  // Timeout all requests

var response = await httpClient.GetAsync("http://customer-service/api/customers/123");

// But set shorter timeout for specific operations
var cts = new CancellationTokenSource(TimeSpan.FromSeconds(2));
var response = await httpClient.GetAsync("http://customer-service/api/customers/123", cts.Token);
```

### 4. Bulkhead Pattern

```csharp
// Problem: One slow service exhausts all threads, everything waits
// Solution: Bulkhead - limit threads per operation

public class BulkheadPolicy {
    private readonly SemaphoreSlim _semaphore;
    
    public BulkheadPolicy(int maxConcurrency) {
        _semaphore = new SemaphoreSlim(maxConcurrency, maxConcurrency);
    }
    
    public async Task<T> ExecuteAsync<T>(Func<Task<T>> operation) {
        await _semaphore.WaitAsync();  // Wait for slot
        
        try {
            return await operation();
        } finally {
            _semaphore.Release();  // Free slot
        }
    }
}

// Usage
var customerServiceBulkhead = new BulkheadPolicy(maxConcurrency: 10);
var paymentServiceBulkhead = new BulkheadPolicy(maxConcurrency: 5);

// If payment service is slow, only 5 requests queue
// Other 95 requests can proceed to customer service
var payment = await paymentServiceBulkhead.ExecuteAsync(
    () => paymentService.ProcessAsync(orderId)
);

var customer = await customerServiceBulkhead.ExecuteAsync(
    () => customerService.GetAsync(customerId)
);

// Thread pool illustration
// Total threads available: 100
// Payment gets max 5
// Customer gets max 10
// Other operations get remaining 85
// If payment is slow, doesn't block customer service
```

### 5. Combining Policies

```csharp
// Resilience = Timeout + Retry + CircuitBreaker + Bulkhead

public class ResilientHttpClient {
    private readonly HttpClient _httpClient;
    private readonly CircuitBreaker<HttpResponseMessage> _circuitBreaker;
    private readonly RetryPolicy _retryPolicy;
    private readonly TimeoutPolicy _timeoutPolicy;
    private readonly BulkheadPolicy _bulkheadPolicy;
    
    public async Task<T> GetAsync<T>(string url) {
        return await _bulkheadPolicy.ExecuteAsync(async () => {
            return await _circuitBreaker.ExecuteAsync(async () => {
                return await _retryPolicy.ExecuteAsync(async () => {
                    return await _timeoutPolicy.ExecuteAsync(async () => {
                        var response = await _httpClient.GetAsync(url);
                        return JsonConvert.DeserializeObject<T>(
                            await response.Content.ReadAsStringAsync()
                        );
                    });
                });
            });
        });
    }
}


---

## Algorithms & Data Structures in This Chapter

- **Queues and thread pools:**
    - Bulkhead patterns rely on bounded queues and limited concurrency to prevent one slow dependency from exhausting all threads.
    - Under the hood, `SemaphoreSlim` and thread pools implement queue-like behavior when too many requests arrive.
- **State machines:**
    - Circuit breakers are simple finite state machines (`Closed → Open → HalfOpen`) driven by failure counts and timeouts.
- **Retry backoff functions:**
    - Retry policies often use exponential backoff functions (e.g., $2^n$) to space out retries.

> As systems scale, understanding these underlying data structures (queues, pools) and simple state machines helps you reason about throughput, contention, and failure modes.

### Practice Program

Implement a **mini bulkhead + circuit-breaker simulation** in C# or TypeScript:

1. Create a function that simulates a remote dependency which randomly:
     - Succeeds quickly,
     - Succeeds slowly, or
     - Fails with an exception.
2. Wrap this function with:
     - A small circuit breaker (open after N failures, half-open after a timeout).
     - A bulkhead that limits concurrent calls (e.g., max 3 at a time).
3. Fire 50 simulated requests concurrently and log:
     - How many were served,
     - How many were rejected by the circuit breaker,
     - How many waited in the bulkhead queue.
4. Reflect:
     - What happens if you remove the bulkhead or circuit breaker?
     - How do queues and state transitions control overall system behavior?
// Stack of protections
// 1. Bulkhead ensures limited concurrency
// 2. Circuit breaker fails fast if service down
// 3. Timeout prevents infinite waits
// 4. Retry handles transient failures
```

### 6. Monitoring and Alerting

```csharp
// Track circuit breaker state for alerting

public class MonitoredCircuitBreaker<T> : CircuitBreaker<T> {
    private readonly IMetricsCollector _metrics;
    private readonly IAlertService _alertService;
    
    public override async Task<T> ExecuteAsync(Func<Task<T>> operation) {
        try {
            var result = await base.ExecuteAsync(operation);
            _metrics.RecordSuccess("service-call");
            return result;
        } catch (CircuitBreakerOpenException) {
            _metrics.RecordCircuitBreakerOpen("service-call");
            await _alertService.SendAlertAsync(
                "Circuit breaker opened for service",
                AlertLevel.Critical
            );
            throw;
        }
    }
}

// Metrics to track
// - Response times (p50, p95, p99)
// - Error rates
// - Circuit breaker state (open/closed/half-open)
// - Retry counts
// - Timeout occurrences
```

---

## Interview Questions

### Q1: When should you use circuit breaker vs retry?

**STAR Answer:**

**Situation:** Payment service failing. Every request timed out or failed.

**Task:** Decide on strategy.

**Action:**
- Retry: For transient failures (network blip, temporary CPU spike)
- Circuit breaker: For sustained failures (service deployment, database down)
- Combined: Retry first (handles transients), then circuit breaker (stops hammering downed service)
- Retry without circuit breaker = cascading failure

**Result:** Clients fail fast instead of timing out.

---

### Q2: Explain the bulkhead pattern and why it matters.

**STAR Answer:**

**Situation:** Payment service slow (100ms/request). All 200 threads waiting for payment, other requests blocked.

**Task:** Isolate slow service.

**Action:**
- Bulkhead limits payment service to 10 concurrent requests
- Remaining 190 threads handle other operations
- Slow service doesn't starve fast services

**Result:** System degrades gracefully. Other features still work.

---

## 🧪 Hands-On Practice

### Lab 32: Resilience Patterns
**Location:** `labs/lab-32-resilience-patterns/`  
**Time:** 4-5 hours | **Difficulty:** 🔴 Advanced

This lab suite focuses on making your microservices robust and resilient to failures using Polly and other patterns.

| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [Retry Policy](../../labs/lab-32-resilience-patterns/ex-01-retry-policy/README.md) | Implement exponential backoff retries. |
| **Ex 02** | [Circuit Breaker](../../labs/lab-32-resilience-patterns/ex-02-circuit-breaker/README.md) | Prevent cascading failures with circuit breakers. |
| **Ex 03** | [Timeout and Fallback](../../labs/lab-32-resilience-patterns/ex-03-timeout-and-fallback/README.md) | Handle slow responses gracefully. |
| **Ex 04** | [Bulkhead Isolation](../../labs/lab-32-resilience-patterns/ex-04-bulkhead-isolation/README.md) | Isolate resources to prevent system-wide failure. |
| **Ex 05** | [Rate Limiting](../../labs/lab-32-resilience-patterns/ex-05-rate-limiting/README.md) | Protect services from overload. |
| **Ex 06** | [Polly Integration](../../labs/lab-32-resilience-patterns/ex-06-polly-integration/README.md) | Use Polly for comprehensive resilience policies. |
| **Ex 07** | [Chaos Engineering](../../labs/lab-32-resilience-patterns/ex-07-chaos-engineering/README.md) | Inject faults to test resilience. |
| **Ex 08** | [Resilient HTTP Client](../../labs/lab-32-resilience-patterns/ex-08-resilient-http-client/README.md) | Configure a resilient HttpClient pipeline. |

**Prerequisites:**
- Lab 31 (CQRS) completed

**Learning Outcomes:**
- Proficiency with Polly
- Ability to design resilient systems
- Understanding of failure modes and recovery

---

## ➡️ Next Steps

With resilient services, you need a way to expose them to the outside world. In **Chapter 33: API Gateway & BFF**, you'll learn how to aggregate and route requests using YARP.

---

## Key Takeaways

1. **Circuit breaker** stops calling failing services
2. **Retry** handles transient failures with exponential backoff
3. **Timeout** prevents infinite waits
4. **Bulkhead** isolates failures (thread pool per service)
5. **Combine** policies: Timeout → Retry → CircuitBreaker → Bulkhead
6. **Monitor** circuit breaker state and metrics
7. **Fail fast** when circuit is open
8. **Eventual recovery** through half-open state

---

**Ready for Chapter 31: Microservices Testing and Monitoring!**

---

## 🧠 Interesting Questions
[Read Chapter 32 Interesting Questions](../../interesting-questions/ch32-interesting.md)

## 🎤 Interview Prep
[Read Chapter 32 Interview Questions](../../interviews/ch32-interviews.md)



## 💻 Coding Drills
[Start Chapter 32 Coding Drills](../../coding-drills/ch32-coding-drills.md)
