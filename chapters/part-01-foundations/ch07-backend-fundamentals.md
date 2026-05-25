# Chapter 7: Backend Fundamentals – Layering, Resilience, and State

Navigation: [← Prev: Chapter 6: SQL Foundations](./ch06-sql-foundations.md) · [Next → Chapter 8: Git & Version Control](./ch08-git-version-control.md)

**Time Estimate:** 5–6 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 1 (Environment Setup), Chapter 3 (Deployment Infrastructure), Chapter 4 (Database Fundamentals)

---

## 🎯 Learning Objectives

By the end of this chapter, you will:

1. ✅ Design layered backend architecture (Controllers, Services, Repositories)
2. ✅ Implement dependency injection and inversion of control patterns
3. ✅ Apply resilience patterns (retry, circuit breaker, timeout)
4. ✅ Use caching strategies (Redis, in-memory, distributed)
5. ✅ Build event-driven systems with outbox pattern for reliability
6. ✅ Instrument services with observability (logging, metrics, traces)

> 💡 Quick Tip: Stateless services scale horizontally. State belongs in Redis, databases, or event stores—never in process memory.

---

## 🤔 Fun Conceptual Questions

### Q1: Why do stateless services scale better than stateful services?

**The Scenario:**

```
Stateful Service (keeps user session in memory):
Server #1: Holds Session for User #1 {auth_token, cart, preferences}
Server #2: Holds Session for User #2 {auth_token, cart, preferences}
Server #3: Holds Session for User #3 {auth_token, cart, preferences}

User #1 makes request: Load Balancer routes to Server #2 ❌
  → Server #2 doesn't have User #1's session!
  → Must go back to Server #1 anyway
  → Load balancer stuck routing to same server (sticky session)

Result: No scaling! One request ties up one server forever. 😱
```

**Stateless Service (stores session in Redis/DB):**

```
Server #1: No local state (stateless)
Server #2: No local state (stateless)  
Server #3: No local state (stateless)

Redis: {user_1: {auth_token, cart}, user_2: {...}, ...}

User #1 makes request → Load Balancer routes to Server #2
  → Server #2: "I need User #1's session"
  → Fetch from Redis (any server can fetch)
  → Process, return response
  → User #1 makes next request → Load Balancer routes to Server #3
  → Server #3: "I need User #1's session"
  → Fetch from Redis (any server can serve!)

Result: All 3 servers fully utilized. Scale horizontally! ✅
```

**The Math:**

```
Stateful (3 servers): Max 3 users (one per server)
Stateless (3 servers + Redis): Max 3000 users (load balanced across servers)

Scaling: Stateful = capacity limited by sticky sessions
         Stateless = capacity grows with more servers
```

---

### Q2: What does "circuit breaker" do and when does it trip?

**Scenario:**

```
Your API calls Payment Service. Payment service goes down.

Without Circuit Breaker:
Request #1: Try payment service (timeout after 30s) ❌
Request #2: Try payment service (timeout after 30s) ❌
Request #3: Try payment service (timeout after 30s) ❌
...repeat 100 times...

Result: Your service wastes 3000 seconds trying dead service! 😱


With Circuit Breaker:
Request #1: Try payment → Timeout ❌ (failure #1)
Request #2: Try payment → Timeout ❌ (failure #2)
Request #3: Try payment → Timeout ❌ (failure #3)
Request #4: Circuit opens! Don't even try. Return error immediately ✅

Result: Fail fast, give downstream service time to recover
```

**States:**

```
CLOSED → Service working, requests go through
  ↓ (after 3 failures)
OPEN → Service dead, requests rejected immediately  
  ↓ (after 30 seconds)
HALF_OPEN → Try one request to see if service recovered
  ↓
  If succeeds → CLOSED (back to normal)
  If fails → OPEN (still dead)
```

---

Solid backend services emphasize clear boundaries, resilience patterns, and observability from day one.

## Deep-Dive Topics

### State & Ownership
- Keep services **stateless** across requests; store state in Redis/DB so instances can scale horizontally. If sticky sessions are unavoidable, enforce short TTLs and plan for rolling restarts.
- Maintain **domain ownership maps** documenting which service writes which tables/events to avoid accidental dual-writes.
- Use the **outbox pattern** to persist events in the same transaction as business data, then relay them via background dispatcher to prevent lost messages.

### Messaging & Integration
- Prefer asynchronous integration (queues, topics) for non-critical side effects (email, analytics). Reserve synchronous calls for user-facing data needed immediately.
- Apply **idempotent consumers**: track processed message IDs, especially for payment/shipping workflows.
- Align message schemas with API contracts; publish schema files (JSON Schema, protobuf) and version them to coordinate with other teams.

### Testing Pyramid for Backends
- **Unit tests**: services/repositories behind DI; use in-memory substitutes.
- **Contract tests**: verify HTTP/gRPC clients with upstream mocks; fail fast on breaking changes.
- **Resilience tests**: chaos experiments (fault injection, latency) to validate retry/circuit breaker settings before production incidents.

## Reference Layering

```mermaid
flowchart TD
    Controller[Controller / Minimal API] --> Service[Domain Service]
    Service --> Repo[Repository / Data Gateway]
    Repo --> DB[(Database)]
    Service --> Events[Outbox & Messaging]
    Service --> Cache[(Redis)]
    Controller --> Auth[AuthZ Policies]
    Controller --> Validation[Validation Filters]
```

- Controllers validate transport concerns, map DTOs, and translate HTTP semantics.
- Services encapsulate business rules; dependencies injected via interfaces support testing.
- Repositories centralize persistence decisions (EF Core, Dapper, HTTP clients).
- Event/outbox publishing and caching happen at the service layer to keep cross-cutting policies consistent.

## Resilience Pipeline

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant Retry as Retry Policy
    participant CB as Circuit Breaker
    participant Downstream
    Client->>API: Request
    API->>Retry: Execute handler
    Retry->>CB: Try downstream call
    CB->>Downstream: HTTP gRPC SQL call
    Downstream-->>CB: Error / latency
    CB-->>Retry: Trip open after threshold
    Retry-->>API: Throw CircuitOpenException
    API-->>Client: 503 + Retry-After header
```

- Use libraries like Polly or Resilience Pipelines for retries/circuit breakers with metrics.
- Decorate HTTP clients with telemetry: `AddHttpClient("payments").AddPolicyHandler(...)` + `AddHttpMessageHandler<TracingHandler>()`.
- Consider fallback responses for read pathways (cache, stale data) but never mask writes.

## Hands-On Playbook

| Scenario | Steps | Validation |
|----------|-------|------------|
| Add new downstream dependency | 1) Register typed `HttpClient`, 2) Apply retry + circuit breaker policies, 3) Emit dependency metrics | Confirm dependency success/error metrics and resilience policies fire during chaos test |
| Implement outbox pattern | 1) Add outbox table + EF entity, 2) Write events within transaction, 3) Background worker publishes + marks sent | Ensure no lost events during crash tests and duplicates handled idempotently |
| Cache-aside roll-out | 1) Wrap repository with cache decorator, 2) Configure TTL+jitter, 3) Add cache invalidation hooks | Compare DB traffic before/after, confirm stale reads mitigated |

## Practical Implementation Notes

1. **Dependency Injection hygiene.** Register services with appropriate lifetimes. Inject abstractions, not concrete classes.
2. **Configuration management.** Bind strongly-typed options classes (`builder.Services.Configure<PaymentOptions>(...)`). Validate using `options.ValidateDataAnnotations()`.
3. **Background processing.** Use `IHostedService` or `BackgroundService` for long-running tasks; isolate them from request pipeline.
4. **Caching.** Cache-aside: try cache, if miss load DB, store with TTL + jitter. Use distributed cache for multi-instance deployments.
5. **Observability.** Emit structured logs, metrics, and traces. Include `Correlation-Id` header and propagate via middleware.

```csharp
public static IServiceCollection AddPaymentClient(this IServiceCollection services)
{
    services.AddHttpClient("payments", client =>
        {
            client.BaseAddress = new Uri("https://payments.internal/");
            client.Timeout = TimeSpan.FromSeconds(10);
        })
        .AddPolicyHandler(ResiliencePolicies.Retry)
        .AddPolicyHandler(ResiliencePolicies.CircuitBreaker)
        .AddHttpMessageHandler<CorrelationPropagationHandler>();

    return services;
}
```

## Observability Starter Pack

| Signal | Implementation |
|--------|----------------|
| Logs | Serilog + Seq with context enrichers (`UserId`, `CorrelationId`, `FeatureFlag`) |
| Metrics | Prometheus counters (`http_requests_total`), histograms for latency |
| Traces | OpenTelemetry .NET SDK exporting to Jaeger or Azure Monitor |
| Alerts | SLO-based (latency, error rate, saturation) piped to Teams/Slack |

## Interesting Question Spotlight

- **Why do stateless services scale horizontally better than stateful?** From [`interesting-questions/ch07-interesting.md`](../../interesting-questions/ch07-interesting.md): stateless instances can serve any request, avoiding sticky sessions and enabling elastic scaling.
- **Why should correlation IDs propagate across service boundaries?** They stitch together distributed traces/logs, drastically reducing MTTR when multiple services are involved.

## Interview Alignment

- Walk interviewers through the layering diagram when answering prompts from [`interviews/03-deployment-infrastructure.md`](../../interviews/03-deployment-infrastructure.md).
- Discuss retry/circuit breaker combo patterns for distributed-systems questions in [`interviews/20-system-design-questions.md`](../../interviews/20-system-design-questions.md).
- Use coding challenges in [`interviews/21-coding-challenges.md`](../../interviews/21-coding-challenges.md) to practice DI, testing, and repository isolation techniques.

## Labs & Further Practice

- [`labs/lab-04-kestrel-configuration/README.md`](../../labs/lab-04-kestrel-configuration/README.md) – tune hosting layer, DI lifetimes, and middleware ordering; observe hot reload + health probes.
- [`labs/lab-08-api-gateway/README.md`](../../labs/lab-08-api-gateway/README.md) – integrate downstream resiliency via gateway policies and measure impact with load tests.
- [`labs/lab-09-monitoring/README.md`](../../labs/lab-09-monitoring/README.md) – wire structured logging, metrics, and tracing into backend services, then visualize in dashboards.

## Key Takeaways

- Enforce layered architecture from the start: controllers handle transport, services own business logic, repositories isolate persistence.
- Resilience patterns (retry, circuit breaker, cache) should be applied consistently via middleware or Polly policies.
- Observability is a feature; failing fast with correlation IDs beats mysterious production outages.

---

## 📝 Interview Prep

### Common Backend Design Questions

| Question | Key Concept |
|----------|------------|
| **Design a microservice** | Layering, DI, resilience, observability |
| **How do you handle timeouts?** | Timeout + circuit breaker + fallback |
| **Explain the outbox pattern** | Publish events reliably (same transaction as data) |
| **Cache-aside vs write-through?** | Trade-off: consistency vs speed |
| **Why use correlation IDs?** | Trace request across all services |
| **Design for scale** | Stateless, idempotent, event-driven |

### Detailed Answers

#### Q1: How should you structure a backend service?

**Answer:**

Use **layering** to separate concerns:

```
Controller/Route
       ↓
Validation Filter
       ↓
Service (Business Logic)
       ↓
Repository (Data Access)
       ↓
Database
```

**Example:**

```csharp
// Layer 1: Controller (Transport)
[ApiController]
[Route("api/[controller]")]
public class OrdersController
{
    private readonly IOrderService _service;
    
    [HttpPost]
    public async Task<IActionResult> Create(CreateOrderRequest request)
    {
        var order = await _service.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = order.Id }, order);
    }
}

// Layer 2: Service (Business Logic)
public class OrderService : IOrderService
{
    private readonly IOrderRepository _repository;
    private readonly IInventoryService _inventory;
    
    public async Task<Order> CreateAsync(CreateOrderRequest request)
    {
        // Validate business rules
        var order = new Order { CustomerId = request.CustomerId };
        
        foreach (var item in request.Items)
        {
            // Check inventory (resilience policy applied)
            if (!await _inventory.ReserveAsync(item.ProductId, item.Quantity))
                throw new OutOfStockException();
            
            order.Items.Add(item);
        }
        
        // Persist
        return await _repository.CreateAsync(order);
    }
}

// Layer 3: Repository (Data Access)
public class OrderRepository : IOrderRepository
{
    private readonly OrderContext _db;
    
    public async Task<Order> CreateAsync(Order order)
    {
        _db.Orders.Add(order);
        await _db.SaveChangesAsync();
        return order;
    }
}
```

**Benefits:**
- Controllers only handle HTTP concerns
- Services contain business logic
- Repositories hide database implementation
- Easy to test (inject fakes at each layer)

---

#### Q2: How do you implement retry + circuit breaker together?

**Answer:**

```csharp
// Configure resilience pipeline
var resilience = new ResiliencePipelineBuilder<HttpResponseMessage>()
    // 1. Retry on transient failures
    .AddRetry(new RetryStrategyOptions<HttpResponseMessage>
    {
        MaxRetryAttempts = 3,
        ShouldHandle = new PredicateBuilder<HttpResponseMessage>()
            .Handle<HttpRequestException>()
            .HandleResult(r => r.StatusCode == System.Net.HttpStatusCode.ServiceUnavailable),
        Delay = TimeSpan.FromMilliseconds(100),
        BackoffType = DelayBackoffType.Exponential,
    })
    // 2. Circuit breaker (stop retrying if repeated failures)
    .AddCircuitBreaker(new CircuitBreakerStrategyOptions<HttpResponseMessage>
    {
        FailureRatio = 0.5,  // Open if 50% requests fail
        SamplingDuration = TimeSpan.FromSeconds(10),
        MinimumThroughput = 4,  // Need at least 4 requests to evaluate
    })
    // 3. Timeout (don't wait forever)
    .AddTimeout(TimeSpan.FromSeconds(5))
    .Build();

// Use in request
var response = await resilience.ExecuteAsync(async ct => 
    await _httpClient.GetAsync(url, ct)
);
```

**Sequence:**

```
Request #1 → Service timeout → Retry #1
Request #2 → Service timeout → Retry #2
Request #3 → Service timeout → Retry #3
Request #4 → Circuit opens (too many failures)
Requests #5-#100 → Fail fast (circuit open) ✓ Don't hammer service
After 30 seconds → Try one request (half-open)
  If succeeds → Close circuit, resume normal operation
  If fails → Stay open
```

---

#### Q3: What's the difference between caching strategies?

**Answer:**

| Strategy | How It Works | When to Use | Risk |
|----------|------------|------------|------|
| **Cache-Aside** | Try cache → miss → fetch from DB → store in cache | General purpose reads | Stale data if not refreshed |
| **Write-Through** | Write to cache AND DB (same transaction) | Critical data (auth) | Slower writes |
| **Write-Behind** | Write to cache immediately, DB later (async) | High throughput | Data loss if cache dies |

**Example: Cache-Aside**

```csharp
public async Task<Product> GetProductAsync(int id)
{
    // Try cache first
    var cached = await _cache.GetAsync<Product>($"product:{id}");
    if (cached != null)
        return cached;
    
    // Cache miss: fetch from DB
    var product = await _db.Products.FirstAsync(p => p.Id == id);
    
    // Store in cache with TTL
    await _cache.SetAsync($"product:{id}", product, TimeSpan.FromHours(1));
    
    return product;
}
```

---

## ⚠️ Common Pitfalls

### Pitfall 1: Storing everything in memory

```csharp
// ❌ Bad: User session in memory
public class SessionManager
{
    private static Dictionary<string, User> _sessions = new();  // Process-local!
}

// User #1 makes request → Server #1 (session in memory)
// User #1 makes another request → Load balancer routes to Server #2
// Server #2 doesn't have User #1's session → Force login again! ❌


// ✅ Good: Session in Redis
public class SessionManager
{
    private readonly IDistributedCache _cache;
    
    public async Task<User> GetAsync(string sessionId)
    {
        return await _cache.GetAsync<User>($"session:{sessionId}");
    }
}

// User #1 makes request → Server #1 (fetch from Redis)
// User #1 makes another request → Load balancer routes to Server #2
// Server #2 fetches from Redis (same session!) ✅
```

---

## 🧪 Hands-On Practice

### Lab: Resilient Backend Service

**Location:** `labs/lab-08-api-gateway/`

**Goal:** Build a service with retry, circuit breaker, and timeout policies

**Time:** 90 minutes | **Difficulty:** 🔴 Advanced

---

## ➡️ Next Steps

**Chapter 8: Git & Version Control**

You now understand service design patterns. Next, we'll learn how to version code, collaborate safely, and automate deployments.

**What's coming:**
- Git workflows (trunk-based, feature branches)
- Pull request reviews and CI/CD
- Release management and hotfixes
- Collaboration at scale

📂 [Continue to Chapter 8 →](./ch08-git-version-control.md)
