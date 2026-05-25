# Interviews – Chapter 32: Resilience Patterns - Circuit Breakers and Timeouts

## How to Use This File
- 8 detailed questions on circuit breakers, bulkheads, and failure handling
- Practical examples of preventing cascading failures
- Rapid-fire reference section for quick preparation

## Questions & Answers

### Q1. Explain circuit breakers and how they prevent cascading failures.

**Answer:** Circuit breaker: if service fails repeatedly, stop calling it; fail fast. States: Closed (calls succeed), Open (fail fast), Half-Open (test if recovered). Benefits: fail fast, prevent wasting resources, recover automatically.

**Code Example:**
```csharp
// Circuit breaker implementation
public class CircuitBreaker {
  private CircuitState _state = CircuitState.Closed;
  private int _failureCount = 0;
  private const int FailureThreshold = 5;
  private DateTime _lastFailureTime;
  
  public async Task<T> ExecuteAsync<T>(Func<Task<T>> operation) {
    if (_state == CircuitState.Open) {
      // Circuit open: fail fast
      if (DateTime.UtcNow - _lastFailureTime > TimeSpan.FromSeconds(30)) {
        _state = CircuitState.HalfOpen; // Try again
      } else {
        throw new CircuitBreakerOpenException("Service unavailable; circuit open");
      }
    }
    
    try {
      var result = await operation(); // Try operation
      
      if (_state == CircuitState.HalfOpen) {
        // Half-open: success; close circuit
        _state = CircuitState.Closed;
        _failureCount = 0;
      }
      
      return result;
    } catch {
      _failureCount++;
      _lastFailureTime = DateTime.UtcNow;
      
      if (_failureCount >= FailureThreshold) {
        _state = CircuitState.Open; // Too many failures; open circuit
      }
      
      throw;
    }
  }
}

public enum CircuitState {
  Closed,     // Normal; calls succeed
  Open,       // Too many failures; fail fast
  HalfOpen    // Testing recovery
}

// Usage
var breaker = new CircuitBreaker();

for (int i = 0; i < 10; i++) {
  try {
    var result = await breaker.ExecuteAsync(
      () => _paymentService.ChargeAsync(100)
    );
  } catch (CircuitBreakerOpenException) {
    // Circuit open; fail fast
    Console.WriteLine("Payment service unavailable; order pending");
  } catch {
    // Genuine error
    Console.WriteLine("Payment failed; retry later");
  }
}

// Behavior:
// Call 1-4: Succeed or fail normally
// Call 5: Fails; failureCount = 5; circuit opens
// Call 6-10: CircuitBreakerOpenException immediately (no wait for timeout)
// After 30s: circuit half-open; try again
```

### Q2. Compare retry vs exponential backoff.

**Answer:** Retry: repeat failed request. Problem: can overwhelm failing service. Exponential backoff: retry with increasing delays (1s, 2s, 4s). Benefits: gives service time to recover; prevents overwhelming it.

**Code Example:**
```csharp
// Simple retry: can overwhelm
public async Task<T> RetryAsync<T>(Func<Task<T>> operation) {
  for (int attempt = 0; attempt < 3; attempt++) {
    try {
      return await operation();
    } catch {
      if (attempt == 2) throw;
      // Retry immediately; doesn't give service time to recover
    }
  }
}

// Exponential backoff: better
public async Task<T> RetryWithBackoffAsync<T>(Func<Task<T>> operation) {
  for (int attempt = 0; attempt < 3; attempt++) {
    try {
      return await operation();
    } catch (Exception ex) when (attempt < 2) {
      var delay = TimeSpan.FromSeconds(Math.Pow(2, attempt)); // 1s, 2s, 4s
      _logger.LogWarning($"Attempt {attempt + 1} failed; retrying after {delay.TotalSeconds}s");
      await Task.Delay(delay);
    }
  }
  
  throw new Exception("Operation failed after 3 attempts");
}

// Usage
var result = await _retryHelper.RetryWithBackoffAsync(
  () => _paymentService.ChargeAsync(100)
);

// Timeline:
// T0: Attempt 1 → Fails (service overloaded)
// T1s: Attempt 2 → Fails (service still recovering)
// T3s: Attempt 3 → Succeeds (service recovered)

// Without backoff: would retry at T0, T0+1ms, T0+2ms (overwhelms service)
// With backoff: retries at T0, T1s, T3s (gives service time to recover)
```

### Q3. Explain bulkheads and how they isolate failures.

**Answer:** Bulkheads: isolate resources (threads, connections). Example: 100 threads total; 30 for Payment, 30 for Shipping, 40 shared. If Payment overloaded, doesn't steal threads from Shipping. Benefits: one service overload doesn't crash entire system.

**Code Example:**
```csharp
// Thread pool bulkhead
public class BulkheadService {
  private SemaphoreSlim _paymentBulkhead = new(30); // 30 max concurrent
  private SemaphoreSlim _shippingBulkhead = new(30);
  
  public async Task<PaymentResult> ChargeAsync(decimal amount) {
    // Acquire semaphore permit
    await _paymentBulkhead.WaitAsync(); // Wait if at max
    
    try {
      return await _paymentService.ChargeAsync(amount);
    } finally {
      _paymentBulkhead.Release();
    }
  }
  
  public async Task<ShippingResult> ShipAsync(int orderId) {
    await _shippingBulkhead.WaitAsync();
    
    try {
      return await _shippingService.CreateShipmentAsync(orderId);
    } finally {
      _shippingBulkhead.Release();
    }
  }
}

// Scenario: 100 concurrent requests
// 30 payment threads busy (hanging)
// Remaining 70 threads available for shipping and other tasks
// Shipping doesn't hang; system responsive

// Without bulkhead:
// All 100 threads stuck on payment timeout
// System grinds to halt; can't serve any requests
```

### Q4. Why are timeouts critical for preventing resource exhaustion?

**Answer:** Without timeouts: if downstream service hangs, caller waits forever; threads exhausted; system grinds to halt. With timeouts: caller waits 5s, then fails; frees thread; can serve other requests.

**Code Example:**
```csharp
// Without timeout: resource exhaustion
public async Task<PaymentResult> ChargeAsync(decimal amount) {
  return await _httpClient.PostAsync("http://payment-service/charge", ...);
  // If payment service hangs for 5 minutes, thread blocked for 5 minutes
  // After 100 concurrent requests: all threads blocked; system hangs
}

// With timeout: fail fast
public async Task<PaymentResult> ChargeAsync(decimal amount) {
  using (var cts = new CancellationTokenSource(TimeSpan.FromSeconds(5))) {
    try {
      return await _httpClient.PostAsync(
        "http://payment-service/charge",
        ...,
        cancellationToken: cts.Token
      );
    } catch (OperationCanceledException) {
      _logger.LogWarning("Payment timeout after 5s");
      return new PaymentResult { Success = false, Retryable = true };
    }
  }
}

// Behavior:
// Payment service hangs
// After 5s: timeout; thread released
// Request immediately returns error (429 or 503)
// Thread available for other requests
// System stays responsive

// Default HttpClient timeout: infinite (dangerous)
// Always set explicit timeout
_httpClient.Timeout = TimeSpan.FromSeconds(5);
```

### Q5. How do health checks enable automatic recovery?

**Answer:** Health check: service reports health (healthy, degraded, unhealthy). Orchestrator kills unhealthy pods, spins up new ones. Example: Service memory leak; health check fails; pod killed; new pod spins up; system recovers.

**Code Example:**
```csharp
// Health check implementation
[ApiController]
public class HealthController : ControllerBase {
  [HttpGet("/health")]
  public IActionResult Health() {
    var health = new HealthReport {
      Status = HealthStatus.Healthy,
      Checks = new Dictionary<string, object> {
        { "database", CheckDatabase() },
        { "memory", CheckMemory() },
        { "disk", CheckDisk() }
      }
    };
    
    if (health.Checks.Any(c => c.Value.ToString() == "Unhealthy")) {
      health.Status = HealthStatus.Unhealthy;
      return StatusCode(503, health);
    }
    
    return Ok(health);
  }
  
  private object CheckDatabase() {
    try {
      _db.Database.OpenConnection();
      _db.Database.CloseConnection();
      return "Healthy";
    } catch {
      return "Unhealthy";
    }
  }
  
  private object CheckMemory() {
    var totalMemory = GC.GetTotalMemory(false);
    if (totalMemory > 500 * 1024 * 1024) { // 500MB
      return "Unhealthy";
    }
    return "Healthy";
  }
}

// Kubernetes liveness probe (kills unhealthy pods)
// kubelet sends GET /health every 10s
// If 3 consecutive failures: kill pod
// Deployment creates new pod automatically

// Kubernetes readiness probe (routes traffic away)
// kubelet sends GET /ready every 5s
// If unhealthy: remove from load balancer
// Traffic routes to healthy pods
```

### Q6. What patterns handle degraded service states gracefully?

**Answer:** Patterns: fallback (return cached data if service down), degraded mode (limited functionality), graceful shutdown (finish in-flight requests). Example: User search fails; return cached results instead of error.

**Code Example:**
```csharp
// Fallback pattern
public async Task<List<User>> SearchUsersAsync(string query) {
  try {
    return await _searchService.SearchAsync(query);
  } catch {
    // Search service down; return cached results
    var cached = _cache.Get<List<User>>($"search:{query}");
    if (cached != null) {
      _logger.LogWarning("Search service down; returning cached results");
      return cached;
    }
    
    // No cache; graceful error
    throw new ServiceUnavailableException("Search service temporarily unavailable");
  }
}

// Degraded mode
public async Task<OrderSummary> GetOrderAsync(int id) {
  var order = await _orderService.GetOrderAsync(id);
  
  try {
    // Try to include recommendations (optional feature)
    order.Recommendations = await _recommendationService.GetRecommendationsAsync(id);
  } catch {
    // Recommendation service down; still return order (degraded)
    _logger.LogWarning("Recommendation service down; returning order without recommendations");
    order.Recommendations = new List<Product>();
  }
  
  return order; // Success with degraded functionality
}

// Graceful shutdown
public class GracefulShutdownService : IHostedService {
  private readonly IHost _host;
  
  public async Task StartAsync(CancellationToken cancellationToken) {
    _host.Services.GetRequiredService<IHostApplicationLifetime>()
      .ApplicationStopping.Register(OnShutdown);
  }
  
  private void OnShutdown() {
    _logger.LogInformation("Shutdown signal received; draining connections");
    
    // Give in-flight requests 30s to complete
    Thread.Sleep(TimeSpan.FromSeconds(30));
    
    // Close database connections gracefully
    _db.Database.CloseConnection();
    
    _logger.LogInformation("Shutdown complete");
  }
}
```

### Q7. How do you test resilience patterns?

**Answer:** Testing: chaos engineering (inject failures), load testing (how does circuit breaker handle traffic spike), failure scenarios. Example: Kill payment service; verify order service circuit breaks; verify fallback works.

**Code Example:**
```csharp
// Test circuit breaker
[Test]
public async Task CircuitBreaker_AfterFailures_OpensAndFailsFast() {
  var mockService = new Mock<IPaymentService>();
  mockService.Setup(s => s.ChargeAsync(It.IsAny<decimal>()))
    .ThrowsAsync(new HttpRequestException());
  
  var breaker = new CircuitBreaker(failureThreshold: 3, mockService.Object);
  
  // 3 failures: open circuit
  for (int i = 0; i < 3; i++) {
    await Assert.ThrowsAsync<HttpRequestException>(() => breaker.ChargeAsync(100));
  }
  
  // Circuit open: fail immediately
  var sw = Stopwatch.StartNew();
  await Assert.ThrowsAsync<CircuitBreakerOpenException>(() => breaker.ChargeAsync(100));
  sw.Stop();
  
  Assert.That(sw.ElapsedMilliseconds, Is.LessThan(100)); // No wait
}

// Test bulkhead isolation
[Test]
public async Task Bulkhead_WhenPaymentBusy_ShippingStillResponds() {
  var bulkhead = new BulkheadService();
  
  // Fill payment bulkhead (30 max)
  var paymentTasks = Enumerable.Range(0, 30)
    .Select(_ => bulkhead.ChargeAsync(100))
    .ToList();
  
  await Task.Delay(100); // Let payment tasks run
  
  // Shipping should still respond (separate bulkhead)
  var shipping = await bulkhead.ShipAsync(123);
  Assert.That(shipping.Success, Is.True);
  
  // Payment still blocked
  var payment = bulkhead.ChargeAsync(100);
  Assert.That(payment.IsCompleted, Is.False); // Still waiting
}

// Chaos test: failure injection
[Test]
public async Task SystemResilience_WhenServiceFails_ContinuesOperating() {
  // Inject failure: 50% of payment requests fail
  var failureInjector = new FailureInjector(failureRate: 0.5);
  
  var results = new List<bool>();
  for (int i = 0; i < 100; i++) {
    try {
      await failureInjector.ExecuteAsync(() => _paymentService.ChargeAsync(100));
      results.Add(true);
    } catch {
      results.Add(false);
    }
  }
  
  // System recovers from failures
  Assert.That(results.Count(r => r), Is.GreaterThan(0)); // Some succeed
  Assert.That(results.Count(r => !r), Is.GreaterThan(0)); // Some fail
}
```

### Q8. Why is observability critical for diagnosing resilience issues?

**Answer:** Observability: see inside system (logs, metrics, traces). Example: Circuit breaker opened; need to know: which service is down, why, how many requests affected. Requires: distributed tracing, metrics, alerting.

**Code Example:**
```csharp
// Metrics: monitor resilience
_metrics.CounterAsync("payment.failures", failureCount);
_metrics.HistogramAsync("payment.latency", latency);
_metrics.GaugeAsync("circuit_breaker.state", (int)state); // 0=Closed, 1=Open, 2=Half-Open

// Alerting: notify when circuit opens
if (_circuitBreaker.IsOpen) {
  _alerting.AlertAsync(
    "ALERT: Payment service circuit breaker opened",
    severity: AlertSeverity.Critical
  );
}

// Distributed tracing: trace request through system
[HttpPost("orders")]
public async Task<IActionResult> CreateOrder([FromBody] CreateOrderRequest request) {
  var correlationId = HttpContext.TraceIdentifier;
  
  _logger.LogInformation($"[{correlationId}] Creating order");
  
  try {
    var order = await _orderService.CreateAsync(request);
    
    _logger.LogInformation($"[{correlationId}] Order created; charging payment");
    
    var payment = await _paymentService.ChargeAsync(order.Id, order.Amount);
    
    if (!payment.Success) {
      _logger.LogError($"[{correlationId}] Payment failed; order pending");
      return Ok(new { status = "pending" });
    }
    
    _logger.LogInformation($"[{correlationId}] Order confirmed");
    return Ok(new { status = "confirmed" });
  } catch (CircuitBreakerOpenException) {
    _logger.LogWarning($"[{correlationId}] Payment circuit open; order pending");
    return Ok(new { status = "pending" });
  }
}

// Logs across services with same correlation ID
// Order: [abc-123] Creating order
// Order: [abc-123] Charging payment
// Payment: [abc-123] Circuit breaker opened
// Order: [abc-123] Payment circuit open; order pending

// Trace complete flow; diagnose failure
```

## Rapid-Fire Checks

**Definitions:**
- **Circuit breaker:** Fail fast if service fails repeatedly; states: Closed, Open, Half-Open
- **Bulkhead:** Isolate resources; one service overload doesn't affect others
- **Timeout:** Maximum wait time; fail if exceeded
- **Exponential backoff:** Retry with increasing delays
- **Health check:** Report service health; enable automatic recovery
- **Degraded mode:** Reduced functionality when optional service fails
- **Fallback:** Use cached/default data if service fails
- **Observability:** Logs, metrics, traces to diagnose issues

**Trade-offs:**
- **Resilience vs. simplicity:** More patterns = more complexity
- **Timeouts:** Too short = false failures; too long = slow failure detection
- **Bulkhead size:** Too small = rejects valid requests; too large = no isolation

**Pitfalls:**
1. No circuit breaker → failed service overwhelmed by retries
2. No timeouts → threads exhausted
3. No bulkheads → one service failure cascades
4. Exponential backoff with jitter missing → thundering herd (all retry together)
5. No health checks → broken pod stays running
6. No degraded mode → one optional feature breaks entire system
7. No observability → can't diagnose resilience issues

## Cross-Links
- **Related chapters:** `ch26-service-communication.md`, `ch25-microservices-architecture.md`
- **Related patterns:** Release It! (Michael Nygard), principles of chaos engineering
