# Interviews – Chapter 27: Distributed Systems & Microservices

## How to Use This File
- 8 detailed questions on architecture patterns and design decisions
- Practical examples of service boundaries and failure handling
- Rapid-fire reference section for quick preparation

## Questions & Answers

### Q1. Explain the trade-offs between monoliths and microservices architectures.

**Answer:** Monolith: single codebase, fast local calls, simple deployment, but tight coupling and scaling entire app. Microservices: independent services, loose coupling, independent scaling, but complex (distributed systems), eventual consistency, harder debugging.

**Code Example:**
```
Monolith deployment:
- 1000 users → Scale entire app (compute, memory, database)
- Code change in one module → Deploy entire app
- Database schema change → Coordinate all code

Microservices deployment:
- 1000 users → Scale only Order service (used most)
- Change Payment code → Deploy Payment only
- Order schema change → Payment unaffected; eventually consistent
```

### Q2. How do bounded contexts from DDD help define service boundaries?

**Answer:** Bounded contexts: logical domains with clear boundaries. Each context owns data and logic. Benefits: clear ownership, reduced coupling, easier to understand. Example: OrderContext, PaymentContext, ShippingContext; each context owns its entities, repositories, logic.

**Code Example:**
```
Domain Model: E-commerce
  Bounded Context: Order
    Entities: Order, OrderItem
    Services: CreateOrder, UpdateOrder
    Database: OrderDb (owns data)
  
  Bounded Context: Payment
    Entities: Payment, Transaction
    Services: ProcessPayment
    Database: PaymentDb (owns data)
  
  Cross-context: OrderCreated event
    Order publishes → Payment subscribes → processes payment
    No direct database access; event-driven communication
```

### Q3. Explain service-to-service communication patterns for microservices.

**Answer:** Synchronous (REST, gRPC): request-response; caller waits. Asynchronous (events): fire-and-forget; caller doesn't wait. Choose based on consistency needs: synchronous for immediate response; asynchronous for eventual consistency and loose coupling.

**Code Example:**
```csharp
// Synchronous: GetOrder (client needs immediate response)
GET /orders/{id}
Response: { id, status, amount }

// Asynchronous: OrderCreated event (decoupled processing)
// Order service publishes
_eventBus.Publish(new OrderCreatedEvent { OrderId = 123, Amount = 100 });

// Payment service subscribes
var handler = new OrderCreatedEventHandler();
async void Handle(OrderCreatedEvent @event) {
  await _paymentService.ProcessPayment(@event.OrderId, @event.Amount);
}

// Benefits: Order doesn't know about Payment; eventual consistency
```

### Q4. How do you implement service discovery in microservices?

**Answer:** Service discovery: find service address dynamically (don't hardcode IPs). Needed because: services deploy/scale creating new instances, IPs change. Solutions: DNS (Kubernetes), service registry (Consul, Eureka), load balancer.

**Code Example:**
```csharp
// Without service discovery: hardcoded (breaks on scale)
var paymentService = new HttpClient { 
  BaseAddress = new Uri("http://192.168.1.100:8080") 
};

// With Kubernetes DNS: automatic discovery
var paymentService = new HttpClient { 
  BaseAddress = new Uri("http://payment-service:8080") 
};
// payment-service resolves to current pod IPs; scales automatically

// Client calls
var response = await paymentService.PostAsync("/payments", ...);
// Kubernetes load balancer routes to any available Payment pod
```

### Q5. Explain Conway's Law and its implications for microservice design.

**Answer:** Conway's Law: System architecture mirrors organization structure. Implication: organize services around teams, not features. Benefit: clear ownership, fewer merge conflicts, easier coordination. Example: TeamA owns UserService, TeamB owns OrderService.

**Code Example:**
```
Organization structure:
- Backend Team A: 5 engineers → owns UserService
- Backend Team B: 5 engineers → owns OrderService
- DevOps Team: 2 engineers → owns infrastructure

Microservices mirror this:
- UserService: owned by Team A; clear responsibility
- OrderService: owned by Team B; independent development
- Infrastructure: DevOps team manages deployment

vs. Feature-based services:
- RegistrationService: auth module (Team A)
- PricingService: order module (Team B)
- More complex; services depend on each other; requires coordination
```

### Q6. How do you handle transactions spanning multiple services?

**Answer:** Distributed transactions: traditional ACID impossible across services (no 2-phase commit). Solutions: sagas (orchestration/choreography), eventual consistency. Example: Order saga = Create order → Reserve inventory → Charge payment. If any step fails, compensate (reverse) previous steps.

**Code Example:**
```csharp
// Saga: Order creation transaction
public class CreateOrderSaga {
  public async Task Execute(CreateOrderRequest request) {
    // Step 1: Create order (local transaction)
    var order = await _orderService.CreateOrder(request);
    
    // Step 2: Reserve inventory (call InventoryService)
    try {
      await _inventoryService.ReserveItems(order.Id, request.Items);
    } catch {
      // Compensation: Cancel order
      await _orderService.CancelOrder(order.Id);
      throw;
    }
    
    // Step 3: Charge payment
    try {
      await _paymentService.Charge(order.Id, order.Amount);
    } catch {
      // Compensation: Release inventory, cancel order
      await _inventoryService.ReleaseReservation(order.Id);
      await _orderService.CancelOrder(order.Id);
      throw;
    }
  }
}

// Result: if payment fails, order and inventory are reversed
// Eventual consistency: all services eventually consistent
```

### Q7. Explain API versioning strategies in microservices.

**Answer:** Versioning: manage evolution without breaking clients. Strategies: URL versioning (/v1/orders, /v2/orders), header versioning (Accept: version=2), semantic versioning. Choose: URL versioning explicit; header versioning clean but less visible.

**Code Example:**
```csharp
// URL versioning
[Route("api/v{version:apiVersion}/orders")]
[ApiVersion("1.0")]
[ApiVersion("2.0")]
public class OrdersController {
  [HttpGet("{id}")]
  [MapToApiVersion("1.0")]
  public IActionResult GetOrderV1(int id) {
    var order = _orderService.GetOrder(id);
    return Ok(new OrderDtoV1 { Id = order.Id, Amount = order.Amount });
  }
  
  [HttpGet("{id}")]
  [MapToApiVersion("2.0")]
  public IActionResult GetOrderV2(int id) {
    var order = _orderService.GetOrder(id);
    return Ok(new OrderDtoV2 { Id = order.Id, Amount = order.Amount, Currency = "USD" });
  }
}

// Header versioning
[HttpGet("orders/{id}")]
public IActionResult GetOrder(int id, [FromHeader(Name = "API-Version")] string version) {
  var order = _orderService.GetOrder(id);
  if (version == "1.0") {
    return Ok(new OrderDtoV1 { Id = order.Id, Amount = order.Amount });
  } else {
    return Ok(new OrderDtoV2 { Id = order.Id, Amount = order.Amount, Currency = "USD" });
  }
}

// Deprecation path:
// v1.0 (current) → v1.5 (deprecated, 6 months) → v2.0 (new)
// Clients migrate gradually; no surprise breaking changes
```

### Q8. How do you prevent tight coupling between services?

**Answer:** Tight coupling: changes in one service require changes in others. Prevention: async communication (events), versioning (handle old/new versions), contract-first design. Example: Order service publishes OrderCreated event; Payment service subscribes. Order changes don't require Payment changes (loose coupling).

**Code Example:**
```csharp
// Tight coupling (synchronous)
public class OrderService {
  public async Task<Order> CreateOrder(CreateOrderRequest request) {
    var order = new Order { ... };
    await _paymentService.Charge(order.Id, order.Amount); // Depends on Payment API
    await _inventoryService.Reserve(order.Id, request.Items); // Depends on Inventory API
    return order;
  }
}
// Problem: OrderService tightly coupled to Payment and Inventory

// Loose coupling (asynchronous)
public class OrderService {
  public async Task<Order> CreateOrder(CreateOrderRequest request) {
    var order = new Order { ... };
    _eventBus.Publish(new OrderCreatedEvent { 
      OrderId = order.Id, 
      Amount = order.Amount,
      Items = request.Items
    });
    return order;
  }
}

// Payment and Inventory services subscribe
public class PaymentEventHandler {
  public async void Handle(OrderCreatedEvent @event) {
    await _paymentService.Charge(@event.OrderId, @event.Amount);
  }
}

// Benefits: OrderService independent; Payment and Inventory independent
// Change Payment API → no change needed in Order service
```

## Rapid-Fire Checks

**Definitions:**
- **Bounded context:** Logical domain with clear boundaries (owns data and logic)
- **Microservice:** Independent service; separate deployment, database, team
- **Service discovery:** Finding service address dynamically (DNS, registry)
- **Saga:** Multi-step transaction across services with compensating transactions
- **Eventual consistency:** Data eventually syncs across services; temporary inconsistency OK
- **Distributed transaction:** Transaction spanning multiple services (no ACID)
- **Compensation:** Reverse a transaction if later step fails
- **Versioning:** Managing API evolution without breaking clients

**Trade-offs:**
- **Monolith vs. microservices:** Monolith simple initially; microservices needed for scale
- **Synchronous vs. asynchronous:** Sync faster but tightly coupled; async loose but eventual consistency
- **Versioning strategies:** URL versioning explicit; header versioning cleaner

**Pitfalls:**
1. Premature microservices → complexity without benefits
2. Shared databases → tight coupling defeats microservices
3. Missing service discovery → hardcoded IPs break on scale
4. Sagas without idempotency → duplicate charges, lost data
5. No versioning → breaking changes break clients
6. No monitoring → can't debug distributed issues

## Cross-Links
- **Related chapters:** `ch26-service-communication.md`, `ch30-resilience-patterns.md`, `ch21-clean-architecture.md`
- **Related labs:** `lab-08-api-gateway/`, `lab-15-git-ops/` (microservices deployment)
