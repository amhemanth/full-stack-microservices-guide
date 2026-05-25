# Chapter 27: Distributed Systems & Microservices

**Time to Read:** 4-5 hours  
**Difficulty:** 🔴 Advanced  
**Prerequisites:** Ch 1-26 (all previous chapters)  
**Labs:** Lab 27 | Estimated Time: 4-5 hours

[<< Chapter 26: Real-Time Web with SignalR](../part-03-backend/ch26-real-time-signalr.md) | [Main Table of Contents](../../README.md) | [Chapter 28: Service Communication >>](ch28-service-communication.md)

---

## Chapter Overview

Monoliths are simpler to build, but at scale, they become difficult to maintain and deploy. This chapter teaches the **theory of distributed computing** and how to apply it to split monoliths into microservices. We cover the CAP theorem, consistency models, and the fallacies that trip up every developer.

---

## Learning Objectives

1. **Explain** the CAP Theorem and PACELC in the context of web apps.
2. **Design** microservice boundaries using domain-driven design.
3. **Implement** communication patterns (synchronous vs asynchronous).
4. **Apply** distributed tracing and correlation IDs for observability.
5. **Troubleshoot** distributed system failures and cascading faults.

---

## 🧠 Distributed Computing Theory

Before writing a single line of microservice code, you must understand the laws of physics in a distributed world.

### 1. The 8 Fallacies of Distributed Computing
Peter Deutsch's famous list. Believing these will lead to failure:
1.  **The network is reliable.** (It's not. Packets drop.)
2.  **Latency is zero.** (Speed of light is a limit. WANs are slow.)
3.  **Bandwidth is infinite.** (You can clog the pipe.)
4.  **The network is secure.** (Zero Trust is mandatory.)
5.  **Topology doesn't change.** (Servers die, IPs change.)
6.  **There is one administrator.** (Different teams own different boxes.)
7.  **Transport cost is zero.** (Serialization/Deserialization is expensive.)
8.  **The network is homogeneous.** (Different OSs, versions, protocols.)

### 2. CAP Theorem & PACELC
You cannot have it all. In a distributed data store, you can only pick two of three:
*   **Consistency (C):** Every read receives the most recent write or an error.
*   **Availability (A):** Every request receives a (non-error) response, without the guarantee that it contains the most recent write.
*   **Partition Tolerance (P):** The system continues to operate despite an arbitrary number of messages being dropped (or delayed) by the network between nodes.

**The Reality:** Network partitions (P) *will* happen. So you must choose between **CP** (Database goes down to prevent bad data) or **AP** (Database stays up but might serve old data).

**PACELC Extension:** Even when there is *no* partition (E), you must choose between **Latency (L)** and **Consistency (C)**.
*   *Example:* DynamoDB/Cassandra (AP/EL) vs SQL Server Cluster (CP/EC).

### 3. Consensus & Clocks
*   **The Clock Problem:** Servers have different times. You cannot rely on `DateTime.Now` for ordering events across machines. Use **Logical Clocks** (Lamport Timestamps) or **Vector Clocks**.
*   **Consensus:** How do nodes agree on a value (e.g., "Who is the leader?")?
    *   **Paxos/Raft:** Algorithms used by tools like Kubernetes (etcd) and Kafka (Zookeeper/KRaft) to ensure strong consistency.

---

## Core Topics

### 1. Monolith vs. Microservices

The transition from Monolith to Microservices is about trading **simplicity** for **scalability** and **agility**.

```mermaid
graph TD
    subgraph Monolith
        M_UI[UI] --> M_API[Monolithic API]
        M_API --> M_DB[(Shared DB)]
    end

    subgraph Microservices
        MS_UI[UI] --> MS_GW[API Gateway]
        MS_GW --> MS_Cat[Catalog Service]
        MS_GW --> MS_Ord[Order Service]
        MS_Cat --> DB_Cat[(Catalog DB)]
        MS_Ord --> DB_Ord[(Order DB)]
    end
```

### 2. When to Use Microservices

```csharp
// Monolith advantages (use until you hit limits)
// - Simpler to build
// - Easier debugging
// - Single deployment
// - Transactions across domains
// - Shared database

// Microservices advantages (worth the complexity)
// - Independent scaling (orders scale without users)
// - Team independence (Order team doesn't wait for User team)
// - Technology diversity (Order uses Node, User uses .NET)
// - Independent deployment (fix Order bug without deploying everything)

// Microservices disadvantages (the hidden cost)
// - Network calls instead of in-process calls (100x slower!)

---

## 27.1 Decomposition Strategies: How to Split the Monolith

Splitting a monolith is an art. Do not split by technical layers (e.g., "Controller Service", "Database Service"). Split by **Business Capabilities**.

### Strategy 1: Bounded Contexts (DDD)
Identify linguistic boundaries.
*   **Sales Context:** "Product" means price, image, description.
*   **Inventory Context:** "Product" means SKU, weight, dimensions, warehouse location.
*   **Result:** Two services (Catalog Service, Inventory Service) that share an ID but have different data models.

### Strategy 2: The Strangler Fig Pattern
Don't rewrite the monolith from scratch. Slowly replace it.
1.  Identify one edge functionality (e.g., "Email Notifications").
2.  Build a new Microservice for it.
3.  Update the Monolith to call the new Service (or route traffic via Gateway).
4.  Repeat until the Monolith is gone.

---

## 27.2 Transactional Consistency (Sagas)

In a monolith, you have ACID transactions (`BEGIN TRAN ... COMMIT`). In microservices, you have **Eventual Consistency**.

**Scenario:** User places an order.
1.  **Order Service:** Creates Order.
2.  **Inventory Service:** Reserves Stock.
3.  **Payment Service:** Charges Card.

If Step 3 fails, you cannot "rollback" Step 1 easily. You must use a **Saga**.

### Choreography vs. Orchestration
*   **Choreography (Event-Based):**
    *   Order Service publishes `OrderCreated`.
    *   Inventory Service listens, reserves stock, publishes `StockReserved`.
    *   Payment Service listens, charges card.
    *   *Pros:* Decoupled. *Cons:* Hard to track workflow.
*   **Orchestration (Command-Based):**
    *   A central "Order Saga Orchestrator" tells Inventory to "Reserve Stock".
    *   If it fails, it tells Inventory to "Release Stock" (Compensating Action).
    *   *Pros:* Centralized logic. *Cons:* Single point of failure (if not designed well).

---

## 27.3 Observability: Distributed Tracing

When a request hits 5 services, how do you debug latency?

**Correlation ID:** A unique ID (GUID) generated at the ingress (API Gateway).
*   Passed in HTTP Headers (`X-Correlation-ID`).
*   Included in every log message.
*   Visualized in tools like Jaeger or Azure Application Insights.

```csharp
// Middleware to add Correlation ID
app.Use(async (context, next) => {
    var correlationId = context.Request.Headers["X-Correlation-ID"].FirstOrDefault() ?? Guid.NewGuid().ToString();
    using (LogContext.PushProperty("CorrelationId", correlationId)) {
        await next();
    }
});
```

---

## 27.4 Resilience Patterns

Distributed systems fail. You must design for failure.

*   **Retry:** Try again (with exponential backoff) for transient errors (network blips).
*   **Circuit Breaker:** Stop calling a failing service to let it recover.
*   **Bulkhead:** Isolate resources (e.g., separate thread pools) so one failing feature doesn't crash the whole app.

---

## ➡️ Next Steps
// - Distributed transactions (no ACID, eventual consistency)
// - Operational complexity (10+ services = 10x harder to operate)
// - Testing complexity (integration tests across services)
```

### 3. Service Boundaries

```csharp
// Monolith (all in one process)
Orders (API, Service, Repository) → Shared Database
Customers (API, Service, Repository) → Same Database
Payments (API, Service, Repository) → Same Database

// Problem: Change customer schema breaks Orders code

// Microservices (separate deployments, separate databases)
Orders Service
  → Orders API
  → Orders DB
  → Integration with Customer Service (gRPC/HTTP)

Customers Service
  → Customers API
  → Customers DB
  → Customer schema changes don't affect Orders

Payments Service
  → Payments API
  → Payments DB
```

### 3. Service Communication

```csharp
// Synchronous (REST/gRPC)
OrderService calls CustomerService directly
OrderService.CreateOrder() {
    customer = await customerService.GetCustomer(customerId);  // Wait for response
}

Advantages: Simple, immediate feedback
Disadvantages: Tight coupling, cascading failures

// Asynchronous (Message Queues)
OrderService publishes OrderCreated event
CustomerService subscribes, handles async

OrderService.CreateOrder() {
    order = new Order();
    db.Save(order);
    await messageBus.PublishAsync(new OrderCreatedEvent(order));
    return order;  // Don't wait for subscribers
}

CustomerService listens:
messageBus.Subscribe<OrderCreatedEvent>(async @event => {
    await UpdateCustomerStatistics(@event.CustomerId);
});

Advantages: Loose coupling, resilient to failures
Disadvantages: Eventually consistent, harder to debug
```

### 4. Distributed Tracing

```csharp
// Correlation IDs track requests across services
[HttpPost("orders")]
public async Task<ActionResult<OrderDto>> CreateOrder(CreateOrderRequest request) {
    var correlationId = HttpContext.TraceIdentifier;  // Generated by framework
    
    logger.LogInformation("Creating order {CorrelationId}", correlationId);
    
    var order = await orderService.CreateAsync(request, correlationId);
    
    // Service calls customers service with same correlation ID
    var customer = await customerService.GetAsync(order.CustomerId, correlationId);
    
    return CreatedAtAction(nameof(GetOrder), order);
}

// In logs across all services
Orders Service: [2025-12-02 10:30:00] Creating order {CorrelationId: abc-123}
Customers Service: [2025-12-02 10:30:01] Getting customer {CorrelationId: abc-123}
Payments Service: [2025-12-02 10:30:02] Processing payment {CorrelationId: abc-123}

// Can trace entire request flow across 10 services!
```

### 5. Resilience Patterns

```csharp
// Circuit Breaker: Stop calling failing service
public class CircuitBreaker {
    private int _failureCount = 0;
    private DateTime _lastFailureTime;
    private CircuitState _state = CircuitState.Closed;
    
    public async Task<T> ExecuteAsync<T>(Func<Task<T>> operation) {
        if (_state == CircuitState.Open) {
            if (DateTime.UtcNow - _lastFailureTime > TimeSpan.FromMinutes(1)) {
                _state = CircuitState.HalfOpen;  // Try again
            } else {
                throw new CircuitBreakerOpenException();  // Fail fast
            }
        }
        
        try {
            var result = await operation();
            _failureCount = 0;
            _state = CircuitState.Closed;
            return result;
        } catch {
            _failureCount++;
            _lastFailureTime = DateTime.UtcNow;
            if (_failureCount >= 5) {
                _state = CircuitState.Open;  // Stop trying
            }
            throw;
        }
    }
}

// Retry: Try again with exponential backoff
var retryPolicy = Policy
    .Handle<HttpRequestException>()
    .Or<TimeoutException>()
    .WaitAndRetryAsync(
        retryCount: 3,
        sleepDurationProvider: attempt => TimeSpan.FromSeconds(Math.Pow(2, attempt))
    );

await retryPolicy.ExecuteAsync(() => 
    customerService.GetAsync(customerId)
);

// Timeout: Don't wait forever
var timeoutPolicy = Policy
    .TimeoutAsync<Customer>(TimeSpan.FromSeconds(5));
```

---

## Interview Questions

### Q1: When should you split a monolith into microservices?

**STAR Answer:**

**Situation:** Monolith serving 10 teams. Order team needed to scale for Black Friday. User team's changes broke order processing.

**Task:** Determine if microservices warranted.

**Action:**
- Monolith allowed shared database, transactional consistency
- But Order and User teams couldn't deploy independently
- Orders scaling caused User database bottleneck
- Split into Order and User microservices with messaging

**Result:** Order service scales independently. Teams deploy independently. Complexity managed.

---

### Q2: What are the tradeoffs between synchronous and asynchronous communication?

**STAR Answer:**

**Situation:** Payment service synchronously called from order service. Payment service down = orders can't complete.

**Task:** Choose communication pattern.

**Action:**
- Synchronous: Order waits for payment confirmation (simple, but cascading failures)
- Asynchronous: Order publishes PaymentRequested event, payments service processes async

**Result:** Payment failures don't block order creation. Eventually consistent.

---

### Q3: Explain the circuit breaker pattern and why it matters.

**STAR Answer:**

**Situation:** One service slow, entire system slowed by waiting for timeouts.

**Task:** Fail fast, prevent cascading failures.

**Action:**
- Implemented circuit breaker
- After 5 failures, stop trying (circuit opens)
- Fail immediately instead of timeout delay
- After timeout, try again (half-open)

**Result:** System degraded gracefully. Not cascading failure.

---

## 🧪 Hands-On Practice

### Lab 27: Microservices Fundamentals
**Location:** `labs/lab-27-microservices-fundamentals/`  
**Time:** 4-5 hours | **Difficulty:** 🔴 Advanced

This lab suite introduces the core concepts of microservices, including service boundaries, orchestration, and observability.

| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [Monolith vs Microservices](../../labs/lab-27-microservices-fundamentals/ex-01-monolith-vs-microservices/README.md) | Analyze a monolith and identify service boundaries. |
| **Ex 02** | [Domain Boundaries](../../labs/lab-27-microservices-fundamentals/ex-02-domain-boundaries/README.md) | Define Bounded Contexts using DDD. |
| **Ex 03** | [Docker Compose](../../labs/lab-27-microservices-fundamentals/ex-03-docker-compose/README.md) | Orchestrate multiple services with Docker Compose. |
| **Ex 04** | [Service Discovery](../../labs/lab-27-microservices-fundamentals/ex-04-service-discovery/README.md) | Implement service discovery (e.g., Consul or DNS). |
| **Ex 05** | [Config Management](../../labs/lab-27-microservices-fundamentals/ex-05-config-management/README.md) | Centralize configuration for multiple services. |
| **Ex 06** | [Health Checks](../../labs/lab-27-microservices-fundamentals/ex-06-health-checks/README.md) | Implement health checks for services. |
| **Ex 07** | [Logging Aggregation](../../labs/lab-27-microservices-fundamentals/ex-07-logging-aggregation/README.md) | Aggregate logs from multiple services (ELK/Seq). |
| **Ex 08** | [Distributed Tracing](../../labs/lab-27-microservices-fundamentals/ex-08-distributed-tracing/README.md) | Trace requests across services using OpenTelemetry. |

**Prerequisites:**
- Lab 26 (SignalR) completed
- Docker Desktop installed

**Learning Outcomes:**
- Ability to decompose a monolith
- Proficiency with Docker Compose
- Understanding of distributed observability

---

## ➡️ Next Steps

Now that you have your services running, they need to talk to each other. In **Chapter 28: Service Communication**, you'll learn about synchronous (HTTP/gRPC) and asynchronous (Messaging) communication patterns.

---

## 🧠 Interesting Questions
[Read Chapter 27 Interesting Questions](../../interesting-questions/ch27-interesting.md)

## 🎤 Interview Prep
[Read Chapter 27 Interview Questions](../../interviews/ch27-interviews.md)

## 💻 Coding Drills
[Start Chapter 27 Coding Drills](../../coding-drills/ch27-coding-drills.md)

