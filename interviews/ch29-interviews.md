# Interviews – Chapter 29: Distributed Transactions and Saga Pattern

## How to Use This File
- 8 detailed questions on saga patterns and distributed transaction handling
- Practical examples of compensation and event-driven transaction flows
- Rapid-fire reference section for quick preparation

## Questions & Answers

### Q1. Explain why ACID transactions don't work across microservices.

**Answer:** ACID across services requires all services to coordinate (2-phase commit). Problem: one service down blocks all; network latency kills performance; violates microservices principle (independence). Solution: accept eventual consistency; sagas coordinate across services.

**Code Example:**
```
2-Phase Commit (traditional):
Phase 1: Ask all services "can you commit?"
  Order: ready
  Payment: ready
  Inventory: ready
Phase 2: All commit together
  Order: committed
  Payment: committed
  Inventory: committed

Problem: If Inventory unavailable, all hang waiting

Saga Pattern (microservices):
Step 1: Order → committed
Step 2: Payment → committed  
Step 3: Inventory → fails

Compensation:
  Inventory: (already failed; no compensation)
  Payment: Refund (compensation)
  Order: Cancel (compensation)

Better: Steps independent; no distributed locks; compensations handle failures
```

### Q2. Explain saga patterns and how they handle distributed transactions.

**Answer:** Saga: multi-step transaction split across services. Each step: local transaction. If step fails, previous steps are compensated (reversed). Two patterns: orchestration (central coordinator) and choreography (event-driven).

**Code Example:**
```csharp
// Orchestrator pattern
public class CreateOrderSaga {
  public async Task ExecuteAsync(CreateOrderRequest request) {
    var order = new Order { Items = request.Items, Amount = request.Amount };
    
    // Step 1: Create order
    order = await _orderService.CreateAsync(order);
    
    // Step 2: Reserve inventory
    try {
      await _inventoryService.ReserveAsync(order.Id, order.Items);
    } catch {
      // Compensation: cancel order
      await _orderService.CancelAsync(order.Id);
      throw;
    }
    
    // Step 3: Process payment
    try {
      await _paymentService.ChargeAsync(order.Id, order.Amount);
    } catch {
      // Compensation: release inventory, cancel order
      await _inventoryService.ReleaseAsync(order.Id);
      await _orderService.CancelAsync(order.Id);
      throw;
    }
    
    // Step 4: Confirm shipment
    try {
      await _shippingService.CreateShipmentAsync(order.Id);
    } catch {
      // Compensation: refund, release inventory, cancel order
      await _paymentService.RefundAsync(order.Id);
      await _inventoryService.ReleaseAsync(order.Id);
      await _orderService.CancelAsync(order.Id);
      throw;
    }
  }
}

// Usage
var saga = new CreateOrderSaga(_orderService, _inventoryService, _paymentService, _shippingService);
await saga.ExecuteAsync(request);
// If any step fails, all previous steps compensated
```

### Q3. Compare orchestration vs choreography in distributed transactions.

**Answer:** Orchestration: central service (Order) tells others what to do. Simple logic, central point of failure. Choreography: services publish events; others subscribe and act. Decoupled, hard to debug flow.

**Code Example:**
```csharp
// Orchestration: Order service orchestrates
public class OrderService {
  public async Task<Order> CreateAsync(CreateOrderRequest request) {
    var order = new Order { ... };
    
    // Orchestrate: call each service in sequence
    await _inventoryService.ReserveAsync(order.Id, order.Items);
    await _paymentService.ChargeAsync(order.Id, order.Amount);
    await _shippingService.CreateShipmentAsync(order.Id);
    
    return order;
  }
}

// Choreography: services publish events; others subscribe
public class OrderService {
  public async Task<Order> CreateAsync(CreateOrderRequest request) {
    var order = new Order { ... };
    await _db.SaveAsync(order);
    
    // Publish event; don't orchestrate
    _eventBus.Publish(new OrderCreatedEvent { OrderId = order.Id, Amount = order.Amount });
    
    return order;
  }
}

// Inventory subscribes
public class InventoryEventHandler {
  public async void Handle(OrderCreatedEvent @event) {
    await _inventoryService.ReserveAsync(@event.OrderId, @event.Items);
    
    if (success) {
      _eventBus.Publish(new InventoryReservedEvent { OrderId = @event.OrderId });
    } else {
      _eventBus.Publish(new InventoryReservationFailedEvent { OrderId = @event.OrderId });
    }
  }
}

// Payment subscribes to InventoryReserved
public class PaymentEventHandler {
  public async void Handle(InventoryReservedEvent @event) {
    await _paymentService.ChargeAsync(@event.OrderId, ...);
  }
}

// Comparison:
// Orchestration: Order → Inventory → Payment → Shipping (order clear; easier to debug)
// Choreography: Order publishes → Inventory subscribes → publishes → Payment subscribes...
//               (decoupled; harder to trace flow)
```

### Q4. How do you handle compensating transactions properly?

**Answer:** Compensating transactions: reverse a step if later step fails. Must be idempotent (safe to retry). Must handle partial failures (some compensations succeed, some fail).

**Code Example:**
```csharp
// Compensation handling
public class CreateOrderSaga {
  public async Task ExecuteAsync(CreateOrderRequest request) {
    var order = new Order { Id = Guid.NewGuid(), Items = request.Items };
    var compensations = new Stack<Func<Task>>();
    
    try {
      // Step 1: Create order
      await _orderService.CreateAsync(order);
      compensations.Push(() => _orderService.CancelAsync(order.Id)); // Add compensation
      
      // Step 2: Reserve inventory
      await _inventoryService.ReserveAsync(order.Id, order.Items);
      compensations.Push(() => _inventoryService.ReleaseAsync(order.Id));
      
      // Step 3: Charge payment
      await _paymentService.ChargeAsync(order.Id, order.Amount);
      compensations.Push(() => _paymentService.RefundAsync(order.Id));
      
      // Success: no compensation needed
    } catch (Exception ex) {
      // Run compensations in reverse order
      while (compensations.Count > 0) {
        var compensation = compensations.Pop();
        try {
          await compensation();
        } catch (Exception compEx) {
          _logger.LogError($"Compensation failed: {compEx}");
          // Log but continue; try to compensate what we can
        }
      }
      throw;
    }
  }
}

// Idempotent compensation
public async Task<bool> ReleaseInventoryAsync(string orderId) {
  var reservation = await _db.Reservations.FirstOrDefaultAsync(r => r.OrderId == orderId);
  
  if (reservation == null) {
    // Already released; idempotent (success)
    return true;
  }
  
  await _db.Reservations.DeleteAsync(reservation);
  return true;
}

// Call twice: first succeeds, second is no-op (idempotent)
await _inventoryService.ReleaseAsync(order.Id); // Releases
await _inventoryService.ReleaseAsync(order.Id); // Already released; returns true
```

### Q5. Explain patterns for ensuring eventual consistency.

**Answer:** Patterns: event sourcing (store all events; replay to rebuild state), outbox pattern (write entity and event to DB transaction), dead-letter queue (retry failed events). Ensure: every service eventually sees every event; no lost data.

**Code Example:**
```csharp
// Outbox pattern: guarantee event delivery
public async Task<Order> CreateOrderAsync(CreateOrderRequest request) {
  using (var transaction = await _db.Database.BeginTransactionAsync()) {
    try {
      // Step 1: Create order
      var order = new Order { Items = request.Items, Amount = request.Amount };
      await _db.Orders.AddAsync(order);
      
      // Step 2: Add event to Outbox (same transaction)
      var @event = new OutboxEvent {
        EventType = "OrderCreated",
        Payload = JsonSerializer.Serialize(new { order.Id, order.Amount }),
        CreatedAt = DateTime.UtcNow
      };
      await _db.OutboxEvents.AddAsync(@event);
      
      // Commit both together
      await _db.SaveChangesAsync();
      await transaction.CommitAsync();
      
      return order;
    } catch {
      await transaction.RollbackAsync();
      throw;
    }
  }
}

// Async process publishes events from Outbox
public class OutboxPublisher : IHostedService {
  public async Task StartAsync(CancellationToken cancellationToken) {
    while (!cancellationToken.IsCancellationRequested) {
      var events = await _db.OutboxEvents
        .Where(e => !e.Published)
        .Take(100)
        .ToListAsync();
      
      foreach (var @event in events) {
        try {
          await _eventBus.PublishAsync(@event);
          @event.Published = true;
          await _db.SaveChangesAsync();
        } catch {
          // Retry on next iteration
        }
      }
      
      await Task.Delay(TimeSpan.FromSeconds(1));
    }
  }
}

// Dead-letter queue for failed events
public class EventBus {
  public async Task PublishAsync(OutboxEvent @event) {
    try {
      var message = JsonSerializer.Serialize(@event);
      await _messageQueue.SendAsync("events", message);
    } catch {
      // Event failed; send to dead-letter queue
      await _messageQueue.SendAsync("events-dlq", JsonSerializer.Serialize(@event));
      // Manual review: operator investigates and reprocesses
    }
  }
}
```

### Q6. How do you debug failed sagas across services?

**Answer:** Distributed tracing: trace saga steps through services. Saga state store: track saga progress (which steps completed). Logs: each step logs entry/exit. Example: Saga X failed at step 3; trace shows payment timeout; can retry from step 3.

**Code Example:**
```csharp
// Track saga state
public class SagaState {
  public Guid SagaId { get; set; }
  public string Status { get; set; } // Started, StepA_Completed, StepB_Completed, Failed, Compensating
  public string FailureReason { get; set; }
  public int CompletedSteps { get; set; }
}

public class CreateOrderSaga {
  public async Task ExecuteAsync(CreateOrderRequest request) {
    var sagaId = Guid.NewGuid();
    var sagaState = new SagaState { SagaId = sagaId, Status = "Started" };
    await _sagaStore.SaveAsync(sagaState);
    
    try {
      // Step 1: Create order
      _logger.LogInformation($"[{sagaId}] Step 1: Creating order");
      var order = await _orderService.CreateAsync(request);
      sagaState.Status = "OrderCreated";
      sagaState.CompletedSteps = 1;
      await _sagaStore.SaveAsync(sagaState);
      
      // Step 2: Reserve inventory
      _logger.LogInformation($"[{sagaId}] Step 2: Reserving inventory");
      await _inventoryService.ReserveAsync(order.Id, order.Items);
      sagaState.Status = "InventoryReserved";
      sagaState.CompletedSteps = 2;
      await _sagaStore.SaveAsync(sagaState);
      
      // Step 3: Process payment (may fail)
      _logger.LogInformation($"[{sagaId}] Step 3: Processing payment");
      await _paymentService.ChargeAsync(order.Id, order.Amount);
      sagaState.Status = "PaymentProcessed";
      sagaState.CompletedSteps = 3;
      await _sagaStore.SaveAsync(sagaState);
      
    } catch (Exception ex) {
      sagaState.Status = "Failed";
      sagaState.FailureReason = ex.Message;
      sagaState.CompletedSteps = 2; // Failed at step 3
      await _sagaStore.SaveAsync(sagaState);
      
      _logger.LogError($"[{sagaId}] Saga failed at step 3: {ex.Message}");
      
      // Start compensation from step 2
      await CompensateAsync(sagaId, 2);
    }
  }
  
  private async Task CompensateAsync(Guid sagaId, int fromStep) {
    var sagaState = await _sagaStore.GetAsync(sagaId);
    sagaState.Status = "Compensating";
    await _sagaStore.SaveAsync(sagaState);
    
    _logger.LogInformation($"[{sagaId}] Starting compensation from step {fromStep}");
    
    // Compensate in reverse order
    if (fromStep >= 2) {
      _logger.LogInformation($"[{sagaId}] Compensating: Release inventory");
      await _inventoryService.ReleaseAsync(...);
    }
    
    if (fromStep >= 1) {
      _logger.LogInformation($"[{sagaId}] Compensating: Cancel order");
      await _orderService.CancelAsync(...);
    }
    
    sagaState.Status = "Compensated";
    await _sagaStore.SaveAsync(sagaState);
  }
}

// Debug: Query saga store
var sagas = await _sagaStore.GetAsync(status: "Failed");
// See which sagas failed, at which step, why
// Retry: re-execute saga from failed step
```

### Q7. Why is idempotency critical in distributed transactions?

**Answer:** Idempotent: same request twice = same result. Critical for sagas: if step succeeds but network fails, saga retries; without idempotency, duplicates occur (double charge, duplicate order).

**Code Example:**
```csharp
// Non-idempotent: charge twice on retry
public async Task<PaymentResult> ChargeAsync(string orderId, decimal amount) {
  var payment = new Payment { OrderId = orderId, Amount = amount, CreatedAt = DateTime.UtcNow };
  await _db.Payments.AddAsync(payment);
  await _db.SaveChangesAsync();
  
  // If saga fails here, retry calls ChargeAsync again
  // Second call creates duplicate payment; double charge
  return new PaymentResult { Success = true, PaymentId = payment.Id };
}

// Idempotent: check if already charged
public async Task<PaymentResult> ChargeAsync(string orderId, decimal amount, string idempotencyKey) {
  // Check if already processed
  var existing = await _db.Payments
    .FirstOrDefaultAsync(p => p.IdempotencyKey == idempotencyKey);
  
  if (existing != null) {
    // Already charged; return cached result
    return new PaymentResult { Success = true, PaymentId = existing.Id };
  }
  
  var payment = new Payment { 
    OrderId = orderId, 
    Amount = amount, 
    IdempotencyKey = idempotencyKey,
    CreatedAt = DateTime.UtcNow 
  };
  await _db.Payments.AddAsync(payment);
  await _db.SaveChangesAsync();
  
  return new PaymentResult { Success = true, PaymentId = payment.Id };
}

// Saga passes idempotency key
public async Task ExecuteAsync(CreateOrderRequest request) {
  var idempotencyKey = Guid.NewGuid().ToString(); // Same per saga execution
  
  try {
    var order = await _orderService.CreateAsync(request, idempotencyKey);
    var payment = await _paymentService.ChargeAsync(order.Id, order.Amount, idempotencyKey);
    // If PaymentService fails, saga retries
    // Second call: idempotencyKey same; returns cached payment; no duplicate
  } catch {
    // Compensate
  }
}
```

### Q8. What makes dead-letter queues important for failure handling?

**Answer:** Dead-letter queue: events that fail processing go here; manual retry/investigation. Prevents: infinite retries, cascade of failures. Enables: manual recovery, investigation, reprocessing.

**Code Example:**
```csharp
// Event processing with DLQ fallback
public class EventProcessor {
  public async Task ProcessAsync(string eventJson) {
    try {
      var @event = JsonSerializer.Deserialize<OrderCreatedEvent>(eventJson);
      await _orderService.ProcessAsync(@event);
    } catch (JsonException ex) {
      // Malformed event; can't process; send to DLQ
      _logger.LogError($"Invalid event JSON: {eventJson}. Error: {ex}");
      await _dlqQueue.SendAsync("invalid-events", eventJson);
    } catch (TimeoutException ex) {
      // Temporary failure; retry later
      _logger.LogWarning($"Processing timeout; will retry: {eventJson}");
      throw; // Requeue; retry
    } catch (Exception ex) {
      // Unexpected error; send to DLQ for investigation
      _logger.LogError($"Unexpected error processing event: {ex}");
      await _dlqQueue.SendAsync("failed-events", eventJson);
    }
  }
}

// DLQ consumer: manual review
public class DLQHandler : IHostedService {
  public async Task StartAsync(CancellationToken cancellationToken) {
    var dlqMessages = await _dlqQueue.ReceiveAsync("failed-events");
    
    foreach (var message in dlqMessages) {
      try {
        // Operator reviews and manually reprocesses
        _logger.LogWarning($"DLQ message: {message}. Manual review required.");
        
        // Example: fix malformed event
        var fixed = FixMalformedEvent(message);
        
        // Reprocess
        await _eventProcessor.ProcessAsync(fixed);
        
        // Success: remove from DLQ
        await _dlqQueue.DeleteAsync(message.Id);
      } catch {
        // Still failing; keep in DLQ; alert operator
        _alerting.AlertAsync("Event processing DLQ backlog increasing");
      }
    }
  }
}

// Metrics: monitor DLQ
_metrics.GaugeAsync("dlq.message_count", dlqMessageCount);
if (dlqMessageCount > 100) {
  _alerting.AlertAsync("DLQ backlog > 100 messages");
}
```

## Rapid-Fire Checks

**Definitions:**
- **Saga:** Multi-step transaction split across services
- **Compensation:** Reverse a transaction if later step fails
- **Orchestration:** Central coordinator tells services what to do
- **Choreography:** Services publish events; others subscribe and act
- **Idempotent:** Same request twice = same result
- **Eventual consistency:** Data eventually syncs; temporary inconsistency OK
- **Outbox pattern:** Write entity and event in same DB transaction
- **Dead-letter queue:** Failed events queue for manual investigation

**Trade-offs:**
- **Orchestration vs. choreography:** Orchestration clear; choreography decoupled
- **Compensations vs. reversals:** Must be idempotent; must handle partial failures

**Pitfalls:**
1. Non-idempotent steps → duplicate charges on retry
2. No saga state tracking → can't debug failures
3. Compensation that fails → incomplete rollback; data corruption
4. No DLQ → infinite retries; cascade failures
5. Events lost → inconsistency never resolved
6. Tight coupling in sagas → defeats microservices benefit

## Cross-Links
- **Related chapters:** `ch28-event-driven-architecture.md`, `ch29-cqrs-implementation.md`, `ch26-service-communication.md`
- **Related labs:** `lab-12-idempotent-apis/` (idempotency patterns)
