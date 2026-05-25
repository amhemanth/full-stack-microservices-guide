# Chapter 4: REST API Principles – Contracts, Idempotency, and Governance

Navigation: [← Prev: Chapter 3: Deployment Infrastructure](./ch03-deployment-infrastructure.md) · [Next → Chapter 5: SQL Foundations](./ch05-sql-foundations.md)

**Time Estimate:** 4–5 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 1 (Environment Setup), Chapter 2 (Web Fundamentals), Chapter 4 (Database Fundamentals)

---

## 🎯 Learning Objectives

By the end of this chapter, you will:

1. ✅ Design RESTful APIs using proper HTTP verbs, status codes, and resource URIs
2. ✅ Implement idempotency for safe retries in distributed systems
3. ✅ Version APIs and manage breaking changes without downtime
4. ✅ Apply API gateway patterns for centralized authentication, rate limiting, and routing
5. ✅ Write contracts (OpenAPI/Swagger) before implementing code
6. ✅ Handle errors consistently with RFC 7807 Problem Details

> 💡 Quick Tip: REST APIs are long-lived contracts. Design them once, maintain them forever. Breaking changes are expensive.

---

## 🤔 Fun Conceptual Questions

### Q1: Why is `PUT` idempotent but `POST` is not?

**The Scenario:**

```
POST /api/orders (Create new order)
{"items": [...]}

Request #1: Creates Order #101 ✓
Request #2 (retry): Creates Order #102 (oops, duplicate!) ❌
Request #3 (retry): Creates Order #103 (another duplicate!) ❌

Result: Customer charged 3 times! 😱
```

**Why?**

`POST` semantics = "Create a new resource". Every call with the same data creates a new resource (different ID).

```
PUT /api/orders/101 (Replace entire order #101)
{"items": [...], "total": 99.99}

Request #1: Sets Order #101 to {items, total: 99.99} ✓
Request #2 (retry): Sets Order #101 to {items, total: 99.99} (same state) ✓
Request #3 (retry): Sets Order #101 to {items, total: 99.99} (still same) ✓

Result: Order #101 unchanged. Safe to retry! ✅
```

**Why the Difference?**

- **POST**: "Create new" → each call produces different result (new ID each time)
- **PUT**: "Replace resource at URL" → same URL, same body = same final state (idempotent)
- **PATCH**: "Partial update" → usually idempotent if using operation-based semantics

**The Math:**

```
POST /api/orders  +  {"items": []} = Order #X (X = random new ID)
POST /api/orders  +  {"items": []} = Order #Y (Y = different ID from X)
❌ Not idempotent!

PUT /api/orders/101  +  {"items": []} = Order #101 (same final state)
PUT /api/orders/101  +  {"items": []} = Order #101 (same final state again)
✅ Idempotent!
```

---

### Q2: How do you safely retry a payment without charging the customer twice?

**The Problem:**

```
Client: POST /api/charge {amount: $100, accountId: 123}
Server: Processing... (network timeout)
Client: "Did it work? I'll retry!"
Server: Received duplicate request
Result: Customer charged $200! 😱
```

**Solution: Idempotency Keys**

```http
POST /api/charge
Idempotency-Key: user-123-txn-abc-def-ghi
Content-Type: application/json

{
  "amount": 100,
  "accountId": 123
}
```

**Server Implementation:**

```csharp
[HttpPost("/api/charge")]
public async Task<IActionResult> Charge(
    [FromHeader(Name = "Idempotency-Key")] string idempotencyKey,
    ChargeRequest request)
{
    // Check if we've seen this key before
    var cached = await _idempotencyStore.GetAsync(idempotencyKey);
    if (cached != null)
    {
        // Return cached response (safe retry!)
        return Ok(cached);
    }
    
    // First time seeing this key: process payment
    var response = await _paymentService.ChargeAsync(request.Amount, request.AccountId);
    
    // Save response with key (TTL = 24 hours)
    await _idempotencyStore.SaveAsync(idempotencyKey, response, TimeSpan.FromHours(24));
    
    return Ok(response);
}
```

**Timeline:**

```
Attempt 1:
  POST /charge (Idempotency-Key: abc-123)
  └─ Server: New key → Charge $100 → Save response
  └─ Network timeout ❌

Attempt 2 (automatic retry):
  POST /charge (Idempotency-Key: abc-123)  ← Same key!
  └─ Server: Key found in cache → Return cached response ✓
  └─ Customer charged $100 only once! ✅

Attempt 3 (more retries):
  POST /charge (Idempotency-Key: abc-123)
  └─ Server: Key still in cache → Return cached response ✓
  └─ Still only $100 charged! ✅
```

**Why This Matters:**
- In distributed systems, network timeouts are **unavoidable**
- Retries are **necessary** for reliability
- Without idempotency keys, retries = duplicate charges
- With idempotency keys, retries are **safe**

APIs are the product surface of a microservices ecosystem. High-performing teams treat them as long-lived contracts, optimize for evolvability, and back every design choice with observability and tests.

## Contract-First Architecture

```mermaid
flowchart LR
    Design["API Design Review (OpenAPI, examples)"] --> Mock[Mock Server]
    Mock --> ConsumerTests[Consumer Tests]
    Design --> Producer[Producer Implementation]
    Producer --> CI[Contract Tests in CI]
    ConsumerTests --> CI
    CI --> Gateway[API Gateway]
    Gateway --> VersionedRoutes["/v1 and /v2"]
    Gateway --> Policies[Rate limit, auth]
```

- Author OpenAPI/Swagger specs before code. It clarifies ownership, versioning, and error semantics.
- Mock servers unblock frontend/mobile teams early; contract tests guarantee the real backend matches the spec.
- API gateway policies (Azure APIM, YARP, Kong) enforce throttling, authentication, and routing rules centrally.

## Practical Implementation Checklist

1. **Resource modeling.** Keep URIs noun-based: `/api/orders/{id}/items`. Avoid verbs and query-heavy endpoints when state changes are required.
2. **HTTP semantics.** `GET` = safe, `PUT` = idempotent replace, `PATCH` = partial update, `POST` = create/action. Align caching headers with verb semantics.
3. **Idempotency keys.** Accept `Idempotency-Key` header on non-idempotent POSTs (checkout, payment) and persist the response for the key TTL.
4. **Error contracts.** Adopt RFC 7807 (Problem Details) so every client receives predictable `type`, `title`, and `detail` fields.
5. **Pagination & filtering.** Prefer cursor-based pagination for high-volume feeds; provide `X-Total-Count` only when cheap.
6. **Schema evolution.** Additive changes (new fields) first, remove fields after two release trains; document deprecation headers.

```csharp
app.MapPost("/api/orders", async (CreateOrderRequest request, IIdempotencyStore store, OrdersService svc) =>
{
    var key = request.Headers["Idempotency-Key"];
    if (!string.IsNullOrWhiteSpace(key) && await store.TryGetAsync(key) is { } cached)
    {
        return Results.Extensions.FromCachedResponse(cached);
    }

    var result = await svc.CreateAsync(request);
    await store.SaveAsync(key, result, TimeSpan.FromHours(24));
    return Results.Created($"/api/orders/{result.Id}", result);
})
.RequireAuthorization("Orders.Write")
.Produces<CreateOrderResponse>(StatusCodes.Status201Created)
.ProducesProblem(StatusCodes.Status409Conflict);
```

## Resilience & Observability Flow

```mermaid
sequenceDiagram
    participant Client
    participant Gateway
    participant API as REST API
    participant Downstream as Payment Service
    Client->>Gateway: POST /api/orders
    Gateway->>API: Forward request + headers
    API->>API: Validate + authorize
    API->>Downstream: POST /charge (Idempotency-Key)
    Downstream-->>API: 202 Accepted (processing)
    API-->>Client: 202 Accepted + status URL
    Client->>Gateway: GET /api/orders/{id}/status
    Gateway->>API: Forward GET
    API-->>Client: 200 OK {state:"Paid"}
```

- Long-running operations should respond with `202 Accepted` plus a status resource; polling beats blocking connections.
- Propagate correlation IDs through gateway, API, and downstream dependencies for end-to-end tracing.
- Capture structured logs (`requestId`, `userId`, `route`, `latencyMs`) and emit metrics by operation + status code.

## API Lifecycle Deep Dive

### Versioning & Deprecation Paths
- **URI + header hybrid.** Expose `/v1/...` for coarse breaking changes and `Accept: application/vnd.storefront.orders-v2+json` for experimental fields.
- Document deprecations 2 releases ahead; return `Deprecation` and `Link: <policy>; rel="sunset"` headers so clients can self-remediate.
- Maintain compatibility harnesses in CI: replay golden requests for each supported version and compare responses snapshot-style.

### Testing Matrix
- **Contract tests** ensure schemas stay compatible; run them whenever the OpenAPI spec changes.
- **Consumer-driven tests** (Pact) catch accidental behavior regressions by pulling expectations from downstream teams.
- **Chaos + performance tests** within the gateway validate rate limiting, circuit breaking, and surge protections before production traffic hits.

### Governance & Discoverability
- Centralize specs in an internal developer portal (Backstage, Azure API Center) with ownership metadata, support rotations, and SLO dashboards.
- Automate linting (Spectral, vacuum) to enforce consistent naming, pagination patterns, and security headers.
- Expose sandbox keys and Postman collections for each service so partner teams can prototype without waiting for engineering cycles.

## Security Considerations

- Apply the **principle of least privilege**: scopes like `orders.read` & `orders.write` rather than broad `api.access`.
- Enforce TLS 1.2+, HSTS, and content security policies at the gateway layer.
- Protect against replay with nonce-based JWT validation or idempotency keys stored server-side.
- Validate payload size limits (`MaxRequestBodySize`, `RequestSizeLimit` attribute) to prevent abuse.
- Sanitize all user input even for JSON by relying on DTO validation (FluentValidation, data annotations).

## Hands-On Playbook

| Scenario | Steps | Validation |
|----------|-------|------------|
| Roll out new API version | 1) Publish `/v2` spec + mock, 2) Enable traffic shadowing, 3) Gradually route 5% of users | Compare response parity dashboards, monitor error budgets |
| Idempotent payment flow | 1) Store request hash + response in cache/DB, 2) Reject mismatched payloads for same key, 3) Expire keys after settlement | Demonstrate duplicate POST returns cached Location header |
| Problem Details adoption | 1) Create middleware to translate exceptions → RFC 7807, 2) Tag errors with correlation IDs, 3) Teach clients to parse `type` | Verify uniform error body across controllers/services |

## 🧪 Hands-On Lab: Practice What You Learned

**Lab 04: REST API Design**

Design robust APIs using verbs, versioning, and hypermedia.

📂 **Location:** [labs/lab-04-rest-api-design](../../labs/lab-04-rest-api-design/README.md)

**Exercises:**
*   **🟢 Basic:**
    *   **[Ex 4.1: SOAP Opera](../../labs/lab-04-rest-api-design/ex-01-soap-opera/README.md)** - Compare SOAP XML vs JSON.
    *   **[Ex 4.2: REST Verbs](../../labs/lab-04-rest-api-design/ex-02-rest-verbs/README.md)** - Implement CRUD with correct verbs.
*   **🟡 Intermediate:**
    *   **[Ex 4.3: REST vs. GraphQL](../../labs/lab-04-rest-api-design/ex-03-rest-vs-graphql/README.md)** - Compare payload size and over-fetching.
    *   **[Ex 4.4: API Versioning](../../labs/lab-04-rest-api-design/ex-04-api-versioning/README.md)** - Implement URL vs Header versioning.
*   **🟠 Advanced:**
    *   **[Ex 4.5: OpenAPI Spec](../../labs/lab-04-rest-api-design/ex-05-openapi-spec/README.md)** - Generate Swagger UI and Client SDKs.
    *   **[Ex 4.6: HATEOAS Implementation](../../labs/lab-04-rest-api-design/ex-06-hateoas/README.md)** - Add hypermedia links to responses.
*   **🔴 Expert:**
    *   **[Ex 4.7: Idempotency Keys](../../labs/lab-04-rest-api-design/ex-07-idempotency-keys/README.md)** - Prevent duplicate processing.
    *   **[Ex 4.8: Custom Protocol](../../labs/lab-04-rest-api-design/ex-08-custom-protocol/README.md)** - Design a binary protocol.

**Time:** 2-3 hours  
**Difficulty:** 🟢 Basic to 🔴 Expert

## Interesting Question Spotlight

- **Why is PUT idempotent but POST is not?** From [`interesting-questions/ch04-interesting.md`](../../interesting-questions/ch04-interesting.md): PUT replaces the entire resource; repeated calls converge to same state. POST creates new resources each time and may generate unique IDs.
- **Why should 201 Created return a Location header?** Clients need immediate access to the new resource URL to avoid an extra lookup round-trip and to maintain uniform caching semantics.

## Key Takeaways

- Ship contracts, not ad-hoc controllers: measure breaking change risk before merging.
- Idempotency, consistent error payloads, and pagination rules are the difference between happy clients and brittle SDKs.
- Observability + gateway policies turn REST APIs into manageable, evolvable services rather than tribal knowledge.


---

## 🎤 Interview Prep
[Read Chapter 04 Interview Questions](../../interviews/ch04-interviews.md)


## Contract-First Architecture

```mermaid
flowchart LR
    Design["API Design Review (OpenAPI, examples)"] --> Mock[Mock Server]
    Mock --> ConsumerTests[Consumer Tests]
    Design --> Producer[Producer Implementation]
    Producer --> CI[Contract Tests in CI]
    ConsumerTests --> CI
    CI --> Gateway[API Gateway]
    Gateway --> VersionedRoutes["/v1 and /v2"]
    Gateway --> Policies[Rate limit, auth]
```

- Author OpenAPI/Swagger specs before code. It clarifies ownership, versioning, and error semantics.
- Mock servers unblock frontend/mobile teams early; contract tests guarantee the real backend matches the spec.
- API gateway policies (Azure APIM, YARP, Kong) enforce throttling, authentication, and routing rules centrally.

## Practical Implementation Checklist

1. **Resource modeling.** Keep URIs noun-based: `/api/orders/{id}/items`. Avoid verbs and query-heavy endpoints when state changes are required.
2. **HTTP semantics.** `GET` = safe, `PUT` = idempotent replace, `PATCH` = partial update, `POST` = create/action. Align caching headers with verb semantics.
3. **Idempotency keys.** Accept `Idempotency-Key` header on non-idempotent POSTs (checkout, payment) and persist the response for the key TTL.
4. **Error contracts.** Adopt RFC 7807 (Problem Details) so every client receives predictable `type`, `title`, and `detail` fields.
5. **Pagination & filtering.** Prefer cursor-based pagination for high-volume feeds; provide `X-Total-Count` only when cheap.
6. **Schema evolution.** Additive changes (new fields) first, remove fields after two release trains; document deprecation headers.

```csharp
app.MapPost("/api/orders", async (CreateOrderRequest request, IIdempotencyStore store, OrdersService svc) =>
{
    var key = request.Headers["Idempotency-Key"];
    if (!string.IsNullOrWhiteSpace(key) && await store.TryGetAsync(key) is { } cached)
    {
        return Results.Extensions.FromCachedResponse(cached);
    }

    var result = await svc.CreateAsync(request);
    await store.SaveAsync(key, result, TimeSpan.FromHours(24));
    return Results.Created($"/api/orders/{result.Id}", result);
})
.RequireAuthorization("Orders.Write")
.Produces<CreateOrderResponse>(StatusCodes.Status201Created)
.ProducesProblem(StatusCodes.Status409Conflict);
```

## Resilience & Observability Flow

```mermaid
sequenceDiagram
    participant Client
    participant Gateway
    participant API as REST API
    participant Downstream as Payment Service
    Client->>Gateway: POST /api/orders
    Gateway->>API: Forward request + headers
    API->>API: Validate + authorize
    API->>Downstream: POST /charge (Idempotency-Key)
    Downstream-->>API: 202 Accepted (processing)
    API-->>Client: 202 Accepted + status URL
    Client->>Gateway: GET /api/orders/{id}/status
    Gateway->>API: Forward GET
    API-->>Client: 200 OK {state:"Paid"}
```

- Long-running operations should respond with `202 Accepted` plus a status resource; polling beats blocking connections.
- Propagate correlation IDs through gateway, API, and downstream dependencies for end-to-end tracing.
- Capture structured logs (`requestId`, `userId`, `route`, `latencyMs`) and emit metrics by operation + status code.

## API Lifecycle Deep Dive

### Versioning & Deprecation Paths
- **URI + header hybrid.** Expose `/v1/...` for coarse breaking changes and `Accept: application/vnd.storefront.orders-v2+json` for experimental fields.
- Document deprecations 2 releases ahead; return `Deprecation` and `Link: <policy>; rel="sunset"` headers so clients can self-remediate.
- Maintain compatibility harnesses in CI: replay golden requests for each supported version and compare responses snapshot-style.

### Testing Matrix
- **Contract tests** ensure schemas stay compatible; run them whenever the OpenAPI spec changes.
- **Consumer-driven tests** (Pact) catch accidental behavior regressions by pulling expectations from downstream teams.
- **Chaos + performance tests** within the gateway validate rate limiting, circuit breaking, and surge protections before production traffic hits.

### Governance & Discoverability
- Centralize specs in an internal developer portal (Backstage, Azure API Center) with ownership metadata, support rotations, and SLO dashboards.
- Automate linting (Spectral, vacuum) to enforce consistent naming, pagination patterns, and security headers.
- Expose sandbox keys and Postman collections for each service so partner teams can prototype without waiting for engineering cycles.

## Security Considerations

- Apply the **principle of least privilege**: scopes like `orders.read` & `orders.write` rather than broad `api.access`.
- Enforce TLS 1.2+, HSTS, and content security policies at the gateway layer.
- Protect against replay with nonce-based JWT validation or idempotency keys stored server-side.
- Validate payload size limits (`MaxRequestBodySize`, `RequestSizeLimit` attribute) to prevent abuse.
- Sanitize all user input even for JSON by relying on DTO validation (FluentValidation, data annotations).

## Hands-On Playbook

| Scenario | Steps | Validation |
|----------|-------|------------|
| Roll out new API version | 1) Publish `/v2` spec + mock, 2) Enable traffic shadowing, 3) Gradually route 5% of users | Compare response parity dashboards, monitor error budgets |
| Idempotent payment flow | 1) Store request hash + response in cache/DB, 2) Reject mismatched payloads for same key, 3) Expire keys after settlement | Demonstrate duplicate POST returns cached Location header |
| Problem Details adoption | 1) Create middleware to translate exceptions → RFC 7807, 2) Tag errors with correlation IDs, 3) Teach clients to parse `type` | Verify uniform error body across controllers/services |

## 🧪 Hands-On Lab: Practice What You Learned

**Lab 04: REST API Design**

Design robust APIs using verbs, versioning, and hypermedia.

📂 **Location:** [labs/lab-04-rest-api-design](../../labs/lab-04-rest-api-design/README.md)

**Exercises:**
*   **🟢 Basic:**
    *   **[Ex 4.1: SOAP Opera](../../labs/lab-04-rest-api-design/ex-01-soap-opera/README.md)** - Compare SOAP XML vs JSON.
    *   **[Ex 4.2: REST Verbs](../../labs/lab-04-rest-api-design/ex-02-rest-verbs/README.md)** - Implement CRUD with correct verbs.
*   **🟡 Intermediate:**
    *   **[Ex 4.3: REST vs. GraphQL](../../labs/lab-04-rest-api-design/ex-03-rest-vs-graphql/README.md)** - Compare payload size and over-fetching.
    *   **[Ex 4.4: API Versioning](../../labs/lab-04-rest-api-design/ex-04-api-versioning/README.md)** - Implement URL vs Header versioning.
*   **🟠 Advanced:**
    *   **[Ex 4.5: OpenAPI Spec](../../labs/lab-04-rest-api-design/ex-05-openapi-spec/README.md)** - Generate Swagger UI and Client SDKs.
    *   **[Ex 4.6: HATEOAS Implementation](../../labs/lab-04-rest-api-design/ex-06-hateoas/README.md)** - Add hypermedia links to responses.
*   **🔴 Expert:**
    *   **[Ex 4.7: Idempotency Keys](../../labs/lab-04-rest-api-design/ex-07-idempotency-keys/README.md)** - Prevent duplicate processing.
    *   **[Ex 4.8: Custom Protocol](../../labs/lab-04-rest-api-design/ex-08-custom-protocol/README.md)** - Design a binary protocol.

**Time:** 2-3 hours  
**Difficulty:** 🟢 Basic to 🔴 Expert

## Interesting Question Spotlight

- **Why is PUT idempotent but POST is not?** From [`interesting-questions/ch04-interesting.md`](../../interesting-questions/ch04-interesting.md): PUT replaces the entire resource; repeated calls converge to same state. POST creates new resources each time and may generate unique IDs.
- **Why should 201 Created return a Location header?** Clients need immediate access to the new resource URL to avoid an extra lookup round-trip and to maintain uniform caching semantics.

## Key Takeaways

- Ship contracts, not ad-hoc controllers: measure breaking change risk before merging.
- Idempotency, consistent error payloads, and pagination rules are the difference between happy clients and brittle SDKs.
- Observability + gateway policies turn REST APIs into manageable, evolvable services rather than tribal knowledge.


---

## 🎤 Interview Prep
[Read Chapter 04 Interview Questions](../../interviews/ch04-interviews.md)



## 💻 Coding Drills
[Start Chapter 04 Coding Drills](../../coding-drills/ch04-coding-drills.md)
