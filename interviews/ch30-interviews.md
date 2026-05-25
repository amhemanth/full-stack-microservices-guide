# Interviews – Chapter 30: Event-Driven Architecture and Event Sourcing

## How to Use This File
- 8 detailed questions on event sourcing, event versioning, and event handlers
- Practical examples of domain events and event replay
- Rapid-fire reference section for quick preparation

## Questions & Answers

### Q1. Explain domain events and how they decouple services.

**Answer:** Domain events: something important happened (UserCreated, OrderPlaced, PaymentProcessed). Services publish; others subscribe independently. Decoupling: each service independent; no direct dependencies. Consistency: eventual (all services eventually see event).

**Code Example:**
```csharp
// Domain event
public class OrderCreatedEvent : DomainEvent {
  public int OrderId { get; set; }
  public decimal Amount { get; set; }
  public DateTime CreatedAt { get; set; }
}

// Publisher: Order service
public class OrderService {
  public async Task<Order> CreateAsync(CreateOrderRequest request) {
    var order = new Order { Amount = request.Amount, Status = "Pending" };
    await _db.Orders.AddAsync(order);
    await _db.SaveChangesAsync();
    
    // Publish event; don't know who subscribes
    _eventBus.Publish(new OrderCreatedEvent { 
      OrderId = order.Id, 
      Amount = order.Amount,
      CreatedAt = DateTime.UtcNow
    });
    
    return order;
  }
}

// Subscribers: Independent services
public class PaymentEventHandler {
  public async void Handle(OrderCreatedEvent @event) {
    // Payment service processes payment
    await _paymentService.ChargeAsync(@event.OrderId, @event.Amount);
  }
}

public class NotificationEventHandler {
  public async void Handle(OrderCreatedEvent @event) {
    // Notification service sends email
    await _notificationService.SendOrderConfirmationAsync(@event.OrderId);
  }
}

public class AnalyticsEventHandler {
  public async void Handle(OrderCreatedEvent @event) {
    // Analytics service tracks metrics
    await _analytics.TrackOrderCreatedAsync(@event.OrderId, @event.Amount);
  }
}

// Benefits:
// - OrderService doesn't depend on Payment, Notification, Analytics
// - Add new subscriber (Reports service) without changing Order service
// - Services scale independently
```

### Q2. Compare event sourcing vs traditional CRUD.

**Answer:** CRUD: update state; old state lost. Event sourcing: store all events; rebuild state by replaying. CRUD simple; event sourcing gives full history, audit trail, replay capability.

**Code Example:**
```csharp
// Traditional CRUD
public class User {
  public int Id { get; set; }
  public string Name { get; set; } // Current value
  public string Email { get; set; }
}

// Update
var user = await _db.Users.FindAsync(1);
user.Name = "Bob"; // Old value "Alice" lost
await _db.SaveChangesAsync();

// No history; can't see that name was changed

// Event sourcing
public class UserCreatedEvent {
  public int UserId { get; set; }
  public string Name { get; set; }
  public string Email { get; set; }
}

public class UserNameChangedEvent {
  public int UserId { get; set; }
  public string OldName { get; set; }
  public string NewName { get; set; }
}

// Store events
var events = new List<DomainEvent> {
  new UserCreatedEvent { UserId = 1, Name = "Alice", Email = "alice@example.com" },
  new UserNameChangedEvent { UserId = 1, OldName = "Alice", NewName = "Bob" }
};

// Rebuild state from events
public User RebuildUser(int userId) {
  var events = _eventStore.GetEvents(userId);
  var user = new User();
  
  foreach (var @event in events) {
    if (@event is UserCreatedEvent created) {
      user.Id = created.UserId;
      user.Name = created.Name;
      user.Email = created.Email;
    }
    if (@event is UserNameChangedEvent renamed) {
      user.Name = renamed.NewName;
    }
  }
  
  return user;
}

// Full history: see all name changes
var allNameChanges = _eventStore.GetEvents(userId)
  .OfType<UserNameChangedEvent>();
// See: Alice → Bob → Bob Smith

// Replay to any point in time
var userOnDate = RebuildUser(userId, beforeDate: new DateTime(2024, 1, 1));
// See what user looked like on Jan 1, 2024
```

### Q3. Explain the outbox pattern and how it guarantees event delivery.

**Answer:** Outbox pattern: write entity and event to same DB transaction. If transaction succeeds, both written (entity and event). Async process publishes events from outbox. Guarantees: no lost events; if DB write succeeds, event will eventually publish.

**Code Example:**
```csharp
// Outbox pattern implementation
public async Task<Order> CreateOrderAsync(CreateOrderRequest request) {
  using (var transaction = await _db.Database.BeginTransactionAsync()) {
    try {
      // Step 1: Create order
      var order = new Order { Items = request.Items, Amount = request.Amount };
      await _db.Orders.AddAsync(order);
      
      // Step 2: Create event in Outbox (same transaction)
      var outboxEvent = new OutboxEvent {
        AggregateId = order.Id,
        EventType = "OrderCreated",
        Payload = JsonSerializer.Serialize(new OrderCreatedEvent {
          OrderId = order.Id,
          Amount = order.Amount
        }),
        CreatedAt = DateTime.UtcNow,
        Published = false
      };
      await _db.OutboxEvents.AddAsync(outboxEvent);
      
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

// Async outbox publisher
public class OutboxPublisher : IHostedService {
  public async Task StartAsync(CancellationToken cancellationToken) {
    while (!cancellationToken.IsCancellationRequested) {
      var unpublished = await _db.OutboxEvents
        .Where(e => !e.Published)
        .OrderBy(e => e.CreatedAt)
        .Take(100)
        .ToListAsync();
      
      foreach (var @event in unpublished) {
        try {
          // Publish to message queue
          await _messageQueue.PublishAsync(@event.EventType, @event.Payload);
          
          // Mark as published
          @event.Published = true;
          await _db.SaveChangesAsync();
          
          _logger.LogInformation($"Published event: {event.EventType}");
        } catch (Exception ex) {
          // Retry on next iteration
          _logger.LogWarning($"Failed to publish event {event.Id}: {ex}");
        }
      }
      
      await Task.Delay(TimeSpan.FromSeconds(5)); // Poll every 5s
    }
  }
}

// Guarantee: If order creation succeeds, OrderCreated event eventually publishes
// Even if publisher crashes, next iteration publishes unpublished events
```

### Q4. Why is event versioning important and how do you handle it?

**Answer:** Events evolve: add fields, change structure. Versioning ensures: old and new consumers coexist; consumers handle old/new event versions. Example: OrderCreated v1 = {orderId, amount}; v2 adds {currency}. Consumer handles both.

**Code Example:**
```csharp
// Event versioning
public class OrderCreatedEvent {
  public int Version { get; set; } = 2;
  public int OrderId { get; set; }
  public decimal Amount { get; set; }
  public string Currency { get; set; } // New in v2
}

// Publish v2 event
_eventBus.Publish(new OrderCreatedEvent { 
  Version = 2,
  OrderId = 123, 
  Amount = 100,
  Currency = "USD"
});

// Consumer handles both v1 and v2
public class PaymentEventHandler {
  public async void Handle(OrderCreatedEvent @event) {
    if (@event.Version == 1) {
      // Old event; currency missing; assume USD
      await _paymentService.ChargeAsync(@event.OrderId, @event.Amount, "USD");
    } else if (@event.Version == 2) {
      // New event; currency provided
      await _paymentService.ChargeAsync(@event.OrderId, @event.Amount, @event.Currency);
    } else {
      _logger.LogWarning($"Unknown event version: {@event.Version}");
    }
  }
}

// Migration: support multiple versions during rollout
// Phase 1: Publish v2; consumers handle v1 and v2
// Phase 2: Update all consumers to handle v2 only
// Phase 3: Publish v2 only; remove v1 support
// Phase 4: Rollout v3

// Upcasting: convert old event to new event
public class OrderCreatedEventUpcastor {
  public OrderCreatedEvent Upcast(string json, int fromVersion) {
    var @event = JsonSerializer.Deserialize<OrderCreatedEvent>(json);
    
    if (fromVersion == 1 && @event.Version == 1) {
      // Upcast v1 to v2
      @event.Currency = "USD"; // Default for old events
      @event.Version = 2;
    }
    
    return @event;
  }
}
```

### Q5. Explain event replay and how it rebuilds state.

**Answer:** Replay: reprocess all events from start. Use cases: rebuild read model (bug fix), recover from corruption, analyze system behavior. Example: Inventory calculation bug found; replay all InventoryChanged events with fix; recalculate totals.

**Code Example:**
```csharp
// Event replay to rebuild state
public class InventoryService {
  public decimal RebuildTotalInventory(int productId) {
    var events = _eventStore.GetEvents(productId);
    var total = 0m;
    
    foreach (var @event in events) {
      if (@event is InventoryAddedEvent added) {
        total += added.Quantity;
      }
      if (@event is InventoryRemovedEvent removed) {
        total -= removed.Quantity;
      }
    }
    
    return total;
  }
}

// Rebuilding read model after bug fix
public class InventoryReadModelRebuild {
  public async Task RebuildAsync() {
    // Clear corrupted read model
    await _readDb.InventorySnapshots.DeleteAllAsync();
    
    // Get all events from event store
    var allEvents = await _eventStore.GetAllEventsAsync();
    
    // Replay events with fixed logic
    var snapshots = new Dictionary<int, InventorySnapshot>();
    
    foreach (var @event in allEvents.OrderBy(e => e.Timestamp)) {
      var productId = @event.AggregateId;
      
      if (!snapshots.ContainsKey(productId)) {
        snapshots[productId] = new InventorySnapshot { ProductId = productId, Total = 0 };
      }
      
      if (@event is InventoryAddedEvent added) {
        snapshots[productId].Total += added.Quantity;
        // Fixed: validate quantity
        if (snapshots[productId].Total < 0) {
          _logger.LogWarning($"Negative inventory detected; correcting");
          snapshots[productId].Total = 0;
        }
      }
    }
    
    // Save rebuilt snapshots
    foreach (var snapshot in snapshots.Values) {
      await _readDb.InventorySnapshots.InsertAsync(snapshot);
    }
  }
}

// Rebuilding to specific point in time
public class InventoryServicePointInTime {
  public decimal GetInventoryAt(int productId, DateTime dateTime) {
    var events = _eventStore.GetEvents(productId)
      .Where(e => e.Timestamp <= dateTime);
    
    var total = 0m;
    foreach (var @event in events) {
      if (@event is InventoryAddedEvent added) {
        total += added.Quantity;
      }
      if (@event is InventoryRemovedEvent removed) {
        total -= removed.Quantity;
      }
    }
    
    return total;
  }
}

// Usage: audit investigation
var inventoryOnDate = _inventoryService.GetInventoryAt(productId: 123, dateTime: new DateTime(2024, 1, 15));
// See what inventory was on Jan 15, 2024
```

### Q6. How do you prevent event handlers from becoming tightly coupled?

**Answer:** Tight coupling: handler depends on event internals, event structure. Prevention: schema versioning, weak typing (use event name), filtering (subscribe to specific event types). Example: Handler subscribes to "OrderCreated"; doesn't depend on event version.

**Code Example:**
```csharp
// Tight coupling (don't do this)
public class PaymentHandler {
  public async void Handle(OrderCreatedEvent @event) {
    // Depends on specific event properties
    var amount = @event.Amount;
    var currency = @event.Currency ?? "USD"; // Assumes currency might be null
    var items = @event.Items; // Assumes items property exists
    
    // If event structure changes, handler breaks
    // E.g., if Items removed, handler breaks
    await _paymentService.ChargeAsync(@event.OrderId, amount);
  }
}

// Loose coupling (better)
public class PaymentHandler {
  public async void Handle(OrderCreatedEvent @event) {
    // Handle versioning explicitly
    var currency = @event.Version >= 2 ? @event.Currency : "USD";
    
    // Use only essential fields
    await _paymentService.ChargeAsync(@event.OrderId, @event.Amount);
  }
}

// Event base class with metadata
public abstract class DomainEvent {
  public string EventType { get; set; }
  public int Version { get; set; }
  public DateTime Timestamp { get; set; }
}

// Weak typing: handlers subscribe by name
public interface IEventHandler {
  Task HandleAsync(string eventType, string payload);
}

public class GenericPaymentHandler : IEventHandler {
  public async Task HandleAsync(string eventType, string payload) {
    if (eventType != "OrderCreated") {
      return;
    }
    
    // Parse JSON weakly; don't depend on class structure
    var json = JsonDocument.Parse(payload);
    var orderId = json.RootElement.GetProperty("orderId").GetInt32();
    var amount = json.RootElement.GetProperty("amount").GetDecimal();
    
    await _paymentService.ChargeAsync(orderId, amount);
    // Robust to event structure changes
  }
}

// Filtering: subscribe to specific events
_eventBus.Subscribe<OrderCreatedEvent>((e) => {
  // Only this event type triggers handler
  return _paymentHandler.HandleAsync(e);
});
```

### Q7. How do you handle event ordering in distributed systems?

**Answer:** Challenge: events arrive out of order across services. Solutions: partition by aggregate ID (same aggregate's events in order), version numbers, timestamps. Example: Account +100 then -50 must happen in order; partition by AccountId.

**Code Example:**
```csharp
// Event ordering by aggregate ID
public class EventOrdering {
  // Messages partitioned by AggregateId; same aggregate's events in order
  private Dictionary<int, Queue<DomainEvent>> _partitions = new();
  
  public async Task HandleEventAsync(DomainEvent @event) {
    // Route to partition based on AggregateId
    var partitionId = @event.AggregateId % 10; // 10 partitions
    
    if (!_partitions.ContainsKey(partitionId)) {
      _partitions[partitionId] = new Queue<DomainEvent>();
    }
    
    _partitions[partitionId].Enqueue(@event);
    
    // Process partition sequentially (maintains order)
    await ProcessPartitionAsync(partitionId);
  }
  
  private async Task ProcessPartitionAsync(int partitionId) {
    var queue = _partitions[partitionId];
    
    while (queue.Count > 0) {
      var @event = queue.Dequeue();
      await ProcessEventAsync(@event);
    }
  }
}

// Example: Account transactions
var events = new List<DomainEvent> {
  new MoneyDepositedEvent { AccountId = 100, Amount = 100, EventNumber = 1 },
  new MoneyWithdrawnEvent { AccountId = 100, Amount = 50, EventNumber = 2 },
  new InterestAddedEvent { AccountId = 100, Amount = 5, EventNumber = 3 }
};

// Events with same AccountId routed to same partition; processed in order
// +100, -50, +5 = $55 (correct)

// If out of order: -50, +100, +5 = would give wrong intermediate states
// Partitioning ensures order maintained

// Event versioning for ordering
public class Event {
  public int AggregateId { get; set; }
  public int EventNumber { get; set; } // Version within aggregate
  public DateTime Timestamp { get; set; }
}

// Reconstruct in order
var orderedEvents = events
  .GroupBy(e => e.AggregateId)
  .SelectMany(g => g.OrderBy(e => e.EventNumber));
```

### Q8. Explain snapshots and their role in event sourcing.

**Answer:** Snapshots: periodically save state; don't replay all events. Benefits: faster rebuild (don't replay 10,000 events), lower CPU. Trade-off: adds complexity (versioning snapshots, deciding when to snapshot).

**Code Example:**
```csharp
// Event sourcing without snapshot: slow for long histories
public async Task<Account> LoadAccountAsync(int accountId) {
  var events = await _eventStore.GetEventsAsync(accountId); // 10,000 events
  
  var account = new Account();
  foreach (var @event in events) {
    // Replay all 10,000 events; slow
    account.Apply(@event);
  }
  
  return account; // Took 5 seconds
}

// With snapshots: faster
public async Task<Account> LoadAccountAsync(int accountId) {
  // Find latest snapshot
  var snapshot = await _snapshotStore.GetLatestAsync(accountId);
  var account = new Account();
  
  if (snapshot != null) {
    // Load from snapshot; fast
    account.FromSnapshot(snapshot); // Took 10ms
  }
  
  // Only replay events after snapshot
  var events = await _eventStore.GetEventsAfterAsync(accountId, snapshot?.EventNumber ?? 0);
  
  foreach (var @event in events) {
    // Replay 100 recent events; fast
    account.Apply(@event);
  }
  
  return account; // Took 150ms
}

// Snapshot strategy: create every 100 events
public class SnapshotStrategy {
  public async Task MaybeCreateSnapshotAsync(int aggregateId, int eventCount) {
    if (eventCount % 100 == 0) {
      // Create snapshot every 100 events
      var snapshot = new Snapshot {
        AggregateId = aggregateId,
        EventNumber = eventCount,
        State = await LoadAccountAsync(aggregateId), // Load all events
        CreatedAt = DateTime.UtcNow
      };
      
      await _snapshotStore.SaveAsync(snapshot);
    }
  }
}

// Snapshot versioning: handle snapshot format changes
public class SnapshotUpgrade {
  public Snapshot Upgrade(Snapshot snapshot) {
    if (snapshot.Version == 1) {
      // Upgrade v1 to v2 (added currency field)
      snapshot.Currency = snapshot.Currency ?? "USD";
      snapshot.Version = 2;
    }
    
    return snapshot;
  }
}
```

## Rapid-Fire Checks

**Definitions:**
- **Domain event:** Something important happened (OrderCreated, PaymentProcessed)
- **Event sourcing:** Store all events; rebuild state by replaying
- **Event versioning:** Handle old/new event versions as system evolves
- **Outbox pattern:** Write entity and event in same DB transaction
- **Snapshot:** Periodic state save; skip replaying all events
- **Replay:** Reprocess all events to rebuild state
- **Eventual consistency:** Data eventually syncs; temporary inconsistency OK
- **Partition:** Group events by aggregate ID; maintain ordering

**Trade-offs:**
- **CRUD vs. event sourcing:** CRUD simple; event sourcing gives full history
- **Snapshots:** Trade complexity for performance (fewer events to replay)
- **Event versioning:** Handle multiple versions; migration complexity

**Pitfalls:**
1. Event schema changes without versioning → handlers break
2. Events stored without idempotency keys → duplicate processing
3. No snapshots → slow replay for long histories
4. Events out of order → inconsistent state
5. Lost events → state corruption
6. Event names changed → handlers can't find events

## Cross-Links
- **Related chapters:** `ch21-clean-architecture.md`, `ch28-event-driven-architecture.md`, `ch29-cqrs-implementation.md`
- **Related labs:** `lab-12-idempotent-apis/` (idempotent event handlers)
