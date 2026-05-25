# Chapter 30: Event-Driven Architecture and Event Sourcing

**Time to Read:** 5-6 hours  
**Difficulty:** 🔴 Advanced  
**Prerequisites:** Ch 29 (Saga Pattern)  
**Labs:** Lab 30 | Estimated Time: 5-6 hours

[<< Chapter 29: Saga Pattern](ch29-saga-pattern.md) | [Main Table of Contents](../../README.md) | [Chapter 31: CQRS Implementation >>](ch31-cqrs-implementation.md)

---

## Chapter Overview

Traditional databases store state. Event sourcing stores history. Instead of "Order status = Shipped", store "OrderCreated, PaymentProcessed, InventoryReserved, ShippingInitiated". Replay events and rebuild any state. This enables temporal queries, complete audit trails, and powerful event-driven designs.

---

## Learning Objectives

1. **Design** event sourcing architecture and event schemas
2. **Implement** event store and event projections
3. **Apply** event sourcing for audit and compliance
4. **Explain** temporal queries and state reconstruction
5. **Troubleshoot** event stream consistency issues
6. **Optimize** event store performance and snapshots

---

## Core Topics

### 1. Traditional vs Event Sourced

```csharp
// Traditional: Current state
Order {
    Id = 123,
    Status = "Shipped",
    Amount = 100,
    CustomerId = 456,
    UpdatedAt = 2025-12-02
}

// Problem: Why is it shipped? When? By whom? What if it was wrong?
// History is lost.

// Event Sourced: Immutable events
public record OrderCreatedEvent(int OrderId, int CustomerId, decimal Amount, DateTime CreatedAt);
public record PaymentProcessedEvent(int OrderId, decimal Amount, DateTime ProcessedAt);
public record InventoryReservedEvent(int OrderId, List<int> ItemIds, DateTime ReservedAt);
public record OrderShippedEvent(int OrderId, string TrackingNumber, DateTime ShippedAt);

// History: 2025-12-01 10:00 OrderCreatedEvent
//         2025-12-01 10:05 PaymentProcessedEvent
//         2025-12-01 10:10 InventoryReservedEvent
//         2025-12-02 09:00 OrderShippedEvent

// Benefits: Complete audit trail, temporal queries, replay, debugging
```

### 2. Event Store Implementation

```csharp
// Event store: Append-only log
public interface IEventStore {
    Task AppendAsync<T>(string aggregateId, T @event) where T : class;
    Task<IEnumerable<object>> GetEventsAsync(string aggregateId);
    Task<IEnumerable<object>> GetEventsSinceAsync(DateTime since);
}

public class EventStore : IEventStore {
    private readonly ApplicationDbContext _context;
    
    public async Task AppendAsync<T>(string aggregateId, T @event) where T : class {
        var eventRecord = new StoredEvent {
            AggregateId = aggregateId,
            EventType = typeof(T).Name,
            Payload = JsonConvert.SerializeObject(@event),
            Timestamp = DateTime.UtcNow,
            Version = await GetNextVersionAsync(aggregateId)
        };
        
        await _context.StoredEvents.AddAsync(eventRecord);
        await _context.SaveChangesAsync();
    }
    
    public async Task<IEnumerable<object>> GetEventsAsync(string aggregateId) {
        var events = await _context.StoredEvents
            .Where(e => e.AggregateId == aggregateId)
            .OrderBy(e => e.Version)
            .ToListAsync();
        
        return events.Select(e => 
            JsonConvert.DeserializeObject(e.Payload, Type.GetType(e.EventType))
        );
    }
    
    public async Task<IEnumerable<object>> GetEventsSinceAsync(DateTime since) {
        var events = await _context.StoredEvents
            .Where(e => e.Timestamp >= since)
            .OrderBy(e => e.Timestamp)
            .ToListAsync();
        
        return events.Select(e => 
            JsonConvert.DeserializeObject(e.Payload, Type.GetType(e.EventType))
        );
    }
    
    private async Task<int> GetNextVersionAsync(string aggregateId) {
        var maxVersion = await _context.StoredEvents
            .Where(e => e.AggregateId == aggregateId)
            .MaxAsync(e => (int?)e.Version) ?? 0;
        
        return maxVersion + 1;
    }
}

// Event record
public class StoredEvent {
    public int Id { get; set; }
    public string AggregateId { get; set; }
    public string EventType { get; set; }
    public string Payload { get; set; }
    public int Version { get; set; }
    public DateTime Timestamp { get; set; }
}
```

### 3. Aggregate Reconstruction

```csharp
// Rebuild state from events
public class Order {
    public int Id { get; private set; }
    public int CustomerId { get; private set; }
    public decimal Amount { get; private set; }
    public OrderStatus Status { get; private set; } = OrderStatus.Pending;
    public string TrackingNumber { get; private set; }
    
    // Reconstruct from events
    public static Order FromEvents(int orderId, IEnumerable<object> events) {
        var order = new Order { Id = orderId };
        
        foreach (var @event in events) {
            order.Apply(@event);
        }
        
        return order;
    }
    
    // Apply each event
    private void Apply(object @event) {
        switch (@event) {
            case OrderCreatedEvent e:
                CustomerId = e.CustomerId;
                Amount = e.Amount;
                Status = OrderStatus.Created;
                break;
                
            case PaymentProcessedEvent:
                Status = OrderStatus.PaymentProcessed;
                break;
                
            case InventoryReservedEvent:
                Status = OrderStatus.InventoryReserved;
                break;
                
            case OrderShippedEvent e:
                Status = OrderStatus.Shipped;
                TrackingNumber = e.TrackingNumber;
                break;
        }
    }
}

// Usage
var events = await eventStore.GetEventsAsync("order-123");
var order = Order.FromEvents(123, events);

// order.Status = OrderStatus.Shipped
// order.TrackingNumber = "XYZ789"
```

### 4. Projections

```csharp
// Problem: Reconstructing from 10,000 events is slow
// Solution: Projections (materialized views)

public interface IProjection {
    Task HandleAsync(object @event);
}

// Projection: OrderStatus view
public class OrderStatusProjection : IProjection {
    private readonly ApplicationDbContext _context;
    
    public async Task HandleAsync(object @event) {
        switch (@event) {
            case OrderCreatedEvent e:
                var orderView = new OrderStatusView {
                    OrderId = e.OrderId,
                    Status = "Created",
                    UpdatedAt = e.CreatedAt
                };
                await _context.OrderStatusViews.AddAsync(orderView);
                break;
                
            case PaymentProcessedEvent e:
                var order = await _context.OrderStatusViews.FindAsync(e.OrderId);
                order.Status = "PaymentProcessed";
                order.UpdatedAt = e.ProcessedAt;
                break;
                
            case OrderShippedEvent e:
                var orderToShip = await _context.OrderStatusViews.FindAsync(e.OrderId);
                orderToShip.Status = "Shipped";
                orderToShip.TrackingNumber = e.TrackingNumber;
                orderToShip.UpdatedAt = e.ShippedAt;
                break;
        }
        
        await _context.SaveChangesAsync();
    }
}

// When querying, use projection (fast)
var view = await _context.OrderStatusViews.FindAsync(orderId);
// Instant access to status, no event replay
```

### 5. Snapshots

```csharp
// Problem: 10,000 events = slow to replay
// Solution: Snapshots (cache state at version N)

public class OrderSnapshot {
    public int OrderId { get; set; }
    public int Version { get; set; }  // Last event version
    public OrderStatus Status { get; set; }
    public string SnapshotData { get; set; }  // JSON serialized state
    public DateTime CreatedAt { get; set; }
}

public class SnapshotStore : ISnapshotStore {
    private readonly ApplicationDbContext _context;
    
    public async Task<OrderSnapshot> GetSnapshotAsync(int aggregateId) {
        return await _context.OrderSnapshots
            .Where(s => s.OrderId == aggregateId)
            .OrderByDescending(s => s.Version)
            .FirstOrDefaultAsync();
    }
    
    public async Task SaveSnapshotAsync(int aggregateId, int version, object state) {
        var snapshot = new OrderSnapshot {
            OrderId = aggregateId,
            Version = version,
            SnapshotData = JsonConvert.SerializeObject(state),
            CreatedAt = DateTime.UtcNow
        };
        
        await _context.OrderSnapshots.AddAsync(snapshot);
        await _context.SaveChangesAsync();
    }
}

// Reconstruction with snapshot
public static Order FromEvents(int orderId, IEventStore eventStore, ISnapshotStore snapshotStore) {
    // Check for recent snapshot
    var snapshot = await snapshotStore.GetSnapshotAsync(orderId);
    
    Order order;
    int startVersion = 0;
    
    if (snapshot != null) {
        // Deserialize from snapshot
        order = JsonConvert.DeserializeObject<Order>(snapshot.SnapshotData);
        startVersion = snapshot.Version;
    } else {
        order = new Order { Id = orderId };
    }
    
    // Only replay events since snapshot
    var events = await eventStore.GetEventsAsync(orderId, startVersion);
    foreach (var @event in events) {
        order.Apply(@event);
    }
    
    // Create new snapshot every 100 events
    if (order.Version % 100 == 0) {
        await snapshotStore.SaveSnapshotAsync(orderId, order.Version, order);
    }
    
    return order;
}
```

### 6. Temporal Queries

```csharp
// Event sourcing enables time-travel queries

// What was the order status on 2025-12-01 at noon?
var orderId = "order-123";
var targetTime = new DateTime(2025, 12, 1, 12, 0, 0);

// Get events before target time
var events = await eventStore.GetEventsSinceAsync(orderId, default, targetTime);
var orderState = Order.FromEvents(orderId, events);

Console.WriteLine(orderState.Status);  // Status as of that moment

// Timeline of all changes
var allEvents = await eventStore.GetEventsAsync(orderId);
foreach (var @event in allEvents) {
    Console.WriteLine($"{@event.Timestamp}: {@event.GetType().Name}");
}

// Audit trail: Who shipped it and when?
var shippedEvent = await eventStore.GetEventAsync<OrderShippedEvent>(orderId);
Console.WriteLine($"Shipped at {shippedEvent.ShippedAt} by {shippedEvent.ShippedBy}");
```

---

## Interview Questions

### Q1: What are advantages and disadvantages of event sourcing?

**STAR Answer:**

**Situation:** Compliance-heavy domain (finance). Need audit trail proving every state change.

**Task:** Choose architecture approach.

**Action:**
- Traditional database: No history, can't answer "Why was it refunded?"
- Event sourcing: Complete history, temporal queries, instant audit trail
- Tradeoff: Complex to implement, eventual consistency in projections

**Result:** Perfect for compliance. Worth the complexity.

---

### Q2: How do you handle schema evolution when events change?

**STAR Answer:**

**Situation:** Need to add field to OrderCreatedEvent. 10,000 existing events without that field.

**Task:** Evolve event schema.

**Action:**
- New events include field
- Old events: use default value or upcaster
- Upcaster transforms old events to new format during replay

```csharp
var orderCreated = await eventStore.GetEventAsync<OrderCreatedEvent>(orderId);

// If version < 2, add missing field
if (orderCreated.Version < 2) {
    orderCreated.ShippingAddress = "Unknown";  // Default
}
```

**Result:** Events evolved, old data handled gracefully.

---

## 🧪 Hands-On Practice

### Lab 30: Event-Driven Architecture
**Location:** `labs/lab-30-event-driven-architecture/`  
**Time:** 5-6 hours | **Difficulty:** 🔴 Advanced

This lab suite explores the power of Event Sourcing and Event-Driven Architecture, building systems that store history rather than just current state.

| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [Domain Events](../../labs/lab-30-event-driven-architecture/ex-01-domain-events/README.md) | Raise and handle events within the same process. |
| **Ex 02** | [Integration Events](../../labs/lab-30-event-driven-architecture/ex-02-integration-events/README.md) | Publish events to other services. |
| **Ex 03** | [Event Sourcing Basics](../../labs/lab-30-event-driven-architecture/ex-03-event-sourcing-basics/README.md) | Store state as a sequence of events. |
| **Ex 04** | [Event Store](../../labs/lab-30-event-driven-architecture/ex-04-event-store/README.md) | Implement a simple Event Store. |
| **Ex 05** | [Projections](../../labs/lab-30-event-driven-architecture/ex-05-projections/README.md) | Build read models from event streams. |
| **Ex 06** | [Snapshotting](../../labs/lab-30-event-driven-architecture/ex-06-snapshotting/README.md) | Optimize event replay with snapshots. |
| **Ex 07** | [Outbox Pattern](../../labs/lab-30-event-driven-architecture/ex-07-outbox-pattern/README.md) | Ensure atomic database updates and message publishing. |
| **Ex 08** | [Event Versioning](../../labs/lab-30-event-driven-architecture/ex-08-event-versioning/README.md) | Handle schema changes in events. |

**Prerequisites:**
- Lab 29 (Saga Pattern) completed

**Learning Outcomes:**
- Ability to implement Event Sourcing
- Understanding of Projections and Read Models
- Proficiency with Event Stores

---

## ➡️ Next Steps

Event Sourcing naturally leads to CQRS. In **Chapter 31: CQRS Implementation**, you'll learn how to separate your read and write models for maximum performance and scalability.

---

## Key Takeaways

1. **Event sourcing** stores history, not state
2. **Complete audit trail** for compliance
3. **Temporal queries** (state at any point in time)
4. **Projections** materialize views for fast queries
5. **Snapshots** optimize replay of long histories
6. **Schema evolution** requires upcasters
7. **Eventual consistency** in projections
8. **Event versioning** crucial for evolution

---

**Chapter Complete!** You've mastered event sourcing. Ready for CQRS (Chapter 31).

---

## 🧠 Interesting Questions
[Read Chapter 30 Interesting Questions](../../interesting-questions/ch30-interesting.md)

## 🎤 Interview Prep
[Read Chapter 30 Interview Questions](../../interviews/ch30-interviews.md)



## 💻 Coding Drills
[Start Chapter 30 Coding Drills](../../coding-drills/ch30-coding-drills.md)
