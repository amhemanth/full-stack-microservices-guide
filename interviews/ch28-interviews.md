# Interviews – Chapter 28: Service Communication Patterns

## How to Use This File
- 8 detailed questions on communication patterns and failure handling
- Practical examples of REST, gRPC, and event-driven communication
- Rapid-fire reference section for quick preparation

## Questions & Answers

### Q1. When would you use synchronous vs asynchronous communication?

**Answer:** Synchronous (REST, gRPC): request-response; caller waits. Use when: immediate response needed, strong consistency required. Asynchronous (events): fire-and-forget; caller doesn't wait. Use when: eventual consistency OK, decoupling needed, background processing.

**Code Example:**
```csharp
// Synchronous: GetUserProfile (need immediate response)
var response = await _userService.GetProfileAsync(userId);
if (response.IsSuccess) {
  DisplayProfile(response.Data);
} else {
  ShowError("User not found");
}

// Asynchronous: UserRegistered event (decouple services)
public class UserService {
  public async Task<User> RegisterAsync(RegisterRequest request) {
    var user = new User { Name = request.Name, Email = request.Email };
    await _userRepository.SaveAsync(user);
    
    // Publish event; don't wait for subscribers
    _eventBus.Publish(new UserRegisteredEvent { 
      UserId = user.Id, 
      Email = user.Email 
    });
    
    return user;
  }
}

// EmailService, NotificationService, AuditService subscribe independently
public class EmailServiceHandler {
  public async void Handle(UserRegisteredEvent @event) {
    await _emailService.SendWelcomeEmail(@event.Email);
  }
}

// Benefits: UserService fast; doesn't wait for email; services decoupled
```

### Q2. How does gRPC improve upon REST for service-to-service communication?

**Answer:** gRPC: binary protocol (Protobuf), multiplexing (multiple requests/connection), streaming. Improvements: 10-50x faster than REST, lower bandwidth, better for high-throughput. Trade-off: less browser-friendly, requires gRPC libraries.

**Code Example:**
```protobuf
// gRPC: Protobuf definition (binary format)
service UserService {
  rpc GetUser(GetUserRequest) returns (User);
  rpc GetUsers(Empty) returns (stream User); // Streaming
}

message GetUserRequest {
  int32 id = 1;
}

message User {
  int32 id = 1;
  string name = 2;
  string email = 3;
}
```

```csharp
// gRPC client
var channel = GrpcChannel.ForAddress("http://user-service:50051");
var client = new UserService.UserServiceClient(channel);

var response = await client.GetUserAsync(new GetUserRequest { Id = 1 });
Console.WriteLine($"User: {response.Name}");

// Streaming: efficient for large datasets
var streamingCall = client.GetUsers(new Empty());
await foreach (var user in streamingCall.ResponseStream.ReadAllAsync()) {
  ProcessUser(user);
}

// REST equivalent
var response = await _httpClient.GetAsync("/api/users/1");
var user = await response.Content.ReadAsAsync<UserDto>();

// Performance comparison:
// gRPC: ~1ms (binary, multiplexed)
// REST: ~50ms (JSON parsing, one request per connection)
```

**Use gRPC for:** Service-to-service communication, high throughput. **Use REST for:** External APIs, browser clients.

### Q3. What patterns prevent cascading failures between services?

**Answer:** Cascading failure: one service down causes entire system to fail. Patterns: circuit breaker (fail fast), timeout (don't wait forever), bulkhead (isolate resources), fallback (graceful degradation).

**Code Example:**
```csharp
// Circuit breaker: fail fast if service down
var circuitBreaker = new CircuitBreaker(
  failureThreshold: 5,      // Open after 5 failures
  timeout: TimeSpan.FromSeconds(30)  // Try again after 30s
);

public async Task<PaymentResult> ChargeAsync(decimal amount) {
  if (circuitBreaker.IsOpen) {
    return new PaymentResult { Success = false, Message = "Payment service temporarily unavailable" };
  }
  
  try {
    var result = await _paymentService.ChargeAsync(amount);
    circuitBreaker.RecordSuccess();
    return result;
  } catch {
    circuitBreaker.RecordFailure();
    throw;
  }
}

// Timeout: don't wait forever
var cts = new CancellationTokenSource(TimeSpan.FromSeconds(5));
try {
  var result = await _paymentService.ChargeAsync(amount, cts.Token);
} catch (OperationCanceledException) {
  // Timeout; fail fast; don't exhaust resources
  return new PaymentResult { Success = false, Message = "Payment timeout" };
}

// Bulkhead: isolate resources
var paymentPool = new SemaphoreSlim(initialCount: 30); // 30 concurrent requests max

public async Task<PaymentResult> ChargeAsync(decimal amount) {
  await paymentPool.WaitAsync(); // Limit concurrent requests
  try {
    return await _paymentService.ChargeAsync(amount);
  } finally {
    paymentPool.Release();
  }
}

// Fallback: graceful degradation
public async Task<Order> GetOrderAsync(int orderId) {
  try {
    return await _orderService.GetOrderAsync(orderId);
  } catch {
    // Service down; return cached order if available
    var cached = _cache.Get<Order>($"order:{orderId}");
    if (cached != null) {
      return cached;
    }
    throw;
  }
}
```

### Q4. Explain eventual consistency and its implications.

**Answer:** Eventual consistency: data eventually syncs across services, not immediately. Necessary because: can't coordinate all services without losing availability (CAP theorem). Example: Order created; Inventory decremented; brief window where inconsistent (OK). Implication: handle stale data, retry failures, accept temporary inconsistency.

**Code Example:**
```
Timeline: Order → Inventory → Payment → Notifications

T0: Order created (OrderDb updated)
  OrderDb: order exists
  InventoryDb: unchanged
  PaymentDb: unchanged
  
T1 (50ms later): Inventory decremented
  OrderDb: order exists
  InventoryDb: inventory decremented
  PaymentDb: unchanged
  
T2 (100ms later): Payment processed
  OrderDb: order exists
  InventoryDb: inventory decremented
  PaymentDb: payment recorded
  
T3 (150ms later): Notifications sent
  All services consistent

Implication:
- If client queries at T1, sees order created but inventory not decremented
- Accept temporary inconsistency; services eventually consistent
- Must handle: duplicate notifications, retries, eventual reconciliation
```

### Q5. How do you debug communication failures between services?

**Answer:** Distributed tracing: trace request through services; see where it fails. Correlation IDs: tag request; all logs tagged; find complete flow. Example: User reports order failed; trace shows Payment timeout after 30s; confirms root cause.

**Code Example:**
```csharp
// Distributed tracing with correlation ID
public class HttpClientMiddleware {
  public async Task InvokeAsync(HttpContext context) {
    var correlationId = context.Request.Headers.TryGetValue("X-Correlation-ID", out var values)
      ? values.ToString()
      : Guid.NewGuid().ToString();
    
    context.Items["CorrelationId"] = correlationId;
    
    // Call downstream services; include correlation ID
    var httpClient = new HttpClient();
    httpClient.DefaultRequestHeaders.Add("X-Correlation-ID", correlationId);
    var response = await httpClient.GetAsync("http://payment-service/charge");
    
    await _next(context);
  }
}

// Logging with correlation ID
_logger.LogInformation(
  "Processing order {OrderId} [CorrelationId: {CorrelationId}]",
  orderId,
  context.Items["CorrelationId"]
);

// All services log with same correlation ID
// OrderService: "Processing order 123 [CorrelationId: abc-def]"
// PaymentService: "Charging payment [CorrelationId: abc-def]"
// InventoryService: "Reserving inventory [CorrelationId: abc-def]"

// Trace complete flow:
// GET /orders/123
// → OrderService (abc-def): fetch order
// → PaymentService (abc-def): charge payment
// → InventoryService (abc-def): reserve items
// → Result: order created

// If PaymentService fails:
// Trace shows: PaymentService timeout at 30s
// All logs tagged with abc-def; can correlate across services
```

### Q6. Why is idempotency critical for retries?

**Answer:** Idempotent: same request twice = same result. Example: transfer $100 twice = $100 transferred (not $200). Critical for retries: if payment succeeds but network fails, client retries; without idempotency, charges twice.

**Code Example:**
```csharp
// Non-idempotent: charge twice on retry
public async Task<PaymentResult> ChargeAsync(ChargeRequest request) {
  var payment = new Payment { 
    Amount = request.Amount,
    Timestamp = DateTime.UtcNow
  };
  await _db.Payments.AddAsync(payment);
  await _db.SaveChangesAsync();
  
  // If network fails here, client retries
  // Second request charges again; duplicate charge
  return new PaymentResult { Success = true, TransactionId = payment.Id };
}

// Idempotent: use idempotency key
public async Task<PaymentResult> ChargeAsync(ChargeRequest request) {
  // Check if already processed
  var existing = await _db.Payments
    .FirstOrDefaultAsync(p => p.IdempotencyKey == request.IdempotencyKey);
  
  if (existing != null) {
    return new PaymentResult { Success = true, TransactionId = existing.Id };
  }
  
  var payment = new Payment { 
    Amount = request.Amount,
    IdempotencyKey = request.IdempotencyKey, // Client sends unique key
    Timestamp = DateTime.UtcNow
  };
  await _db.Payments.AddAsync(payment);
  await _db.SaveChangesAsync();
  
  return new PaymentResult { Success = true, TransactionId = payment.Id };
}

// Client usage
var idempotencyKey = Guid.NewGuid().ToString();
var result = await _paymentService.ChargeAsync(new ChargeRequest {
  Amount = 100,
  IdempotencyKey = idempotencyKey // Unique per request
});

// If network fails, client retries with same idempotencyKey
// Payment service returns cached result; charges only once
```

### Q7. How do you handle timeouts and back pressure?

**Answer:** Timeouts: don't wait forever; fail fast. Back pressure: if service overloaded, reject new requests. Benefits: prevent cascading failures, protect overloaded service. Example: Payment times out after 5s; Order service retries later.

**Code Example:**
```csharp
// Timeout: fail fast
var cts = new CancellationTokenSource(TimeSpan.FromSeconds(5));
try {
  var result = await _paymentService.ChargeAsync(amount, cts.Token);
} catch (OperationCanceledException) {
  _logger.LogWarning("Payment timeout after 5s");
  // Fail gracefully; retry later
  return new PaymentResult { Success = false, Retryable = true };
}

// Back pressure: reject if queue full
var requestQueue = new Channel<PaymentRequest>(capacity: 100);

public async Task<PaymentResult> ChargeAsync(PaymentRequest request) {
  if (!requestQueue.Writer.TryWrite(request)) {
    // Queue full; reject
    return new PaymentResult { 
      Success = false, 
      Message = "Service overloaded; try again later",
      StatusCode = 429 // Too Many Requests
    };
  }
  
  // Process from queue
  while (await requestQueue.Reader.WaitToReadAsync()) {
    var item = requestQueue.Reader.Read();
    await ProcessPaymentAsync(item);
  }
}

// Exponential backoff: retry with increasing delays
public async Task<PaymentResult> ChargeWithRetryAsync(PaymentRequest request) {
  int attempt = 0;
  int maxAttempts = 3;
  
  while (attempt < maxAttempts) {
    try {
      return await _paymentService.ChargeAsync(request);
    } catch (TimeoutException) when (attempt < maxAttempts - 1) {
      var delay = TimeSpan.FromSeconds(Math.Pow(2, attempt)); // 1s, 2s, 4s
      _logger.LogWarning($"Payment timeout; retrying after {delay.TotalSeconds}s");
      await Task.Delay(delay);
      attempt++;
    }
  }
  
  throw new Exception("Payment failed after 3 attempts");
}
```

### Q8. Why is schema versioning important?

**Answer:** Schema versioning: services evolve independently; request/response formats change. Versioning ensures: old and new consumers coexist; consumers handle old/new versions. Example: Order v1 sends {orderId, amount}; Payment v2 expects {orderId, amount, currency}. Versioning handles both.

**Code Example:**
```csharp
// Schema evolution:
// V1: OrderCreated = { orderId, amount }
// V2: OrderCreated = { orderId, amount, currency }

// Event versioning
public class OrderCreatedEvent {
  public int Version { get; set; } = 2;
  public int OrderId { get; set; }
  public decimal Amount { get; set; }
  public string Currency { get; set; } // New in V2
}

// Backward compatible: handle old and new versions
public class OrderCreatedEventHandler {
  public async void Handle(OrderCreatedEvent @event) {
    if (@event.Version == 1) {
      // Old version; currency not provided; assume USD
      await ProcessOrderV1(@event.OrderId, @event.Amount, "USD");
    } else {
      // New version; currency provided
      await ProcessOrderV2(@event.OrderId, @event.Amount, @event.Currency);
    }
  }
}

// API versioning
[ApiController]
[Route("api/v{version:apiVersion}/orders")]
public class OrdersController {
  [HttpPost, MapToApiVersion("1.0")]
  public async Task<IActionResult> CreateOrderV1([FromBody] CreateOrderRequestV1 request) {
    // Assume currency = USD
    var order = await _orderService.CreateAsync(request.Name, request.Amount, "USD");
    return CreatedAtAction(nameof(GetOrder), new { id = order.Id }, order);
  }
  
  [HttpPost, MapToApiVersion("2.0")]
  public async Task<IActionResult> CreateOrderV2([FromBody] CreateOrderRequestV2 request) {
    var order = await _orderService.CreateAsync(request.Name, request.Amount, request.Currency);
    return CreatedAtAction(nameof(GetOrder), new { id = order.Id }, order);
  }
}

// Evolution path:
// V1 → V1.5 (support both V1 and V2) → V2 (remove V1) → V3
// Clients migrate gradually; no breaking changes
```

## Rapid-Fire Checks

**Definitions:**
- **Synchronous communication:** Request-response; caller waits
- **Asynchronous communication:** Fire-and-forget; eventual consistency
- **gRPC:** Binary protocol (Protobuf); 10-50x faster than REST
- **Circuit breaker:** Fail fast if service down
- **Timeout:** Maximum wait time; fail if exceeded
- **Bulkhead:** Isolate resources; one service overload doesn't cascade
- **Idempotent:** Same request twice = same result
- **Eventual consistency:** Data eventually syncs; temporary inconsistency OK

**Trade-offs:**
- **Synchronous vs. asynchronous:** Sync immediate but tightly coupled; async loose but eventual
- **gRPC vs. REST:** gRPC faster; REST more compatible
- **Strict consistency vs. availability:** Can't have both; choose availability (eventual consistency)

**Pitfalls:**
1. Synchronous calls everywhere → tightly coupled, slow, cascading failures
2. No timeouts → hanging requests exhaust resources
3. No circuit breaker → failed service overwhelmed by retries
4. No idempotency → duplicate charges on retries
5. No schema versioning → breaking changes break clients
6. No correlation IDs → can't debug distributed failures
7. Ignoring back pressure → overloaded services crash

## Cross-Links
- **Related chapters:** `ch25-microservices-architecture.md`, `ch30-resilience-patterns.md`
- **Related labs:** `lab-08-api-gateway/` (communication patterns)
