# Chapter 31: CQRS - Command Query Responsibility Segregation

**Time to Read:** 4-5 hours  
**Difficulty:** 🔴 Advanced  
**Prerequisites:** Ch 30 (Event-Driven Architecture)  
**Labs:** Lab 31 | Estimated Time: 4-5 hours

[<< Chapter 30: Event-Driven Architecture](ch30-event-driven-architecture.md) | [Main Table of Contents](../../README.md) | [Chapter 32: Resilience Patterns >>](ch32-resilience-patterns.md)

---

## Chapter Overview

CQRS separates reads from writes. Commands modify state, Queries read state. Different models, different databases, different optimization. Write side normalized for consistency, read side denormalized for speed. Combined with event sourcing, enables powerful temporal queries and audit trails.

---

## Learning Objectives

1. **Design** separate command and query models
2. **Implement** command handlers and query handlers
3. **Apply** CQRS with event sourcing
4. **Explain** read model consistency and eventual consistency
5. **Troubleshoot** command-query synchronization issues
6. **Optimize** read models for different query patterns

---

## Core Topics

### 1. Traditional CRUD vs CQRS

```csharp
// Traditional: Same model for read and write
[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase {
    private readonly OrderDbContext _context;
    
    // Write
    [HttpPost]
    public async Task<ActionResult<OrderDto>> CreateOrder(CreateOrderRequest request) {
        var order = new Order { CustomerId = request.CustomerId };
        await _context.Orders.AddAsync(order);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetOrder), order);
    }
    
    // Read
    [HttpGet("{id}")]
    public async Task<ActionResult<OrderDto>> GetOrder(int id) {
        var order = await _context.Orders.FindAsync(id);
        return Ok(order);
    }
    
    // Problem: Same Order table for both
    // Write needs just Id, CustomerId, Amount
    // Read needs Id, Status, TrackingNumber, CustomerName (join to Customer), etc.
}

// CQRS: Separate models
// Command (Write): Event -> Order created
// Query (Read): Dedicated OrderReadModel optimized for queries

[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase {
    private readonly ICommandBus _commandBus;
    private readonly IQueryBus _queryBus;
    
    // Write command
    [HttpPost]
    public async Task<ActionResult> CreateOrder(CreateOrderRequest request) {
        var command = new CreateOrderCommand(request.CustomerId, request.Amount);
        await _commandBus.SendAsync(command);
        return Accepted();
    }
    
    // Read query
    [HttpGet("{id}")]
    public async Task<ActionResult<OrderReadModel>> GetOrder(int id) {
        var query = new GetOrderByIdQuery(id);
        var result = await _queryBus.SendAsync(query);
        return Ok(result);
    }
}
```

### 2. Command Handlers

```csharp
// Commands represent intent to change state
public record CreateOrderCommand(int CustomerId, decimal Amount);

public class CreateOrderCommandHandler : ICommandHandler<CreateOrderCommand> {
    private readonly IEventStore _eventStore;
    
    public async Task HandleAsync(CreateOrderCommand command) {
        // Validate
        if (command.Amount <= 0) {
            throw new ArgumentException("Amount must be positive");
        }
        
        // Create event
        var @event = new OrderCreatedEvent(
            OrderId: Guid.NewGuid().ToString(),
            CustomerId: command.CustomerId,
            Amount: command.Amount,
            CreatedAt: DateTime.UtcNow
        );
        
        // Store event
        await _eventStore.AppendAsync(command.OrderId, @event);
        
        // Publish for subscribers
        await _messageBus.PublishAsync(@event);
    }
}

public record CancelOrderCommand(string OrderId, string Reason);

public class CancelOrderCommandHandler : ICommandHandler<CancelOrderCommand> {
    private readonly IEventStore _eventStore;
    
    public async Task HandleAsync(CancelOrderCommand command) {
        // Get current state
        var events = await _eventStore.GetEventsAsync(command.OrderId);
        var order = Order.FromEvents(command.OrderId, events);
        
        // Validate
        if (order.Status != OrderStatus.Created) {
            throw new InvalidOperationException("Can only cancel pending orders");
        }
        
        // Create event
        var @event = new OrderCancelledEvent(
            OrderId: command.OrderId,
            Reason: command.Reason,
            CancelledAt: DateTime.UtcNow
        );
        
        // Store event
        await _eventStore.AppendAsync(command.OrderId, @event);
        
        // Publish
        await _messageBus.PublishAsync(@event);
    }
}

// Command bus routes to handlers
public interface ICommandBus {
    Task SendAsync<T>(T command) where T : class;
}

public class CommandBus : ICommandBus {
    private readonly IServiceProvider _serviceProvider;
    
    public async Task SendAsync<T>(T command) where T : class {
        var handlerType = typeof(ICommandHandler<>).MakeGenericType(typeof(T));
        var handler = _serviceProvider.GetService(handlerType);
        
        if (handler == null) {
            throw new InvalidOperationException($"No handler for {typeof(T).Name}");
        }
        
        var method = handlerType.GetMethod(nameof(ICommandHandler<object>.HandleAsync));
        await (Task)method.Invoke(handler, new[] { command });
    }
}
```

### 3. Query Handlers

```csharp
// Queries are read-only
public record GetOrderByIdQuery(int OrderId);

public class OrderReadModel {
    public int Id { get; set; }
    public int CustomerId { get; set; }
    public string CustomerName { get; set; }
    public decimal Amount { get; set; }
    public OrderStatus Status { get; set; }
    public string TrackingNumber { get; set; }
    public List<OrderItemReadModel> Items { get; set; }
}

public class OrderItemReadModel {
    public int ProductId { get; set; }
    public string ProductName { get; set; }
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
}

public class GetOrderByIdQueryHandler : IQueryHandler<GetOrderByIdQuery, OrderReadModel> {
    private readonly IQueryDbContext _readDb;
    
    public async Task<OrderReadModel> HandleAsync(GetOrderByIdQuery query) {
        // Read from denormalized view
        return await _readDb.OrderReadModels
            .AsNoTracking()  // Read-only, no tracking overhead
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Id == query.OrderId);
    }
}

// Complex query
public record GetOrdersByCustomerQuery(int CustomerId, DateTime? Since);

public class GetOrdersByCustomerQueryHandler : IQueryHandler<GetOrdersByCustomerQuery, IEnumerable<OrderReadModel>> {
    private readonly IQueryDbContext _readDb;
    
    public async Task<IEnumerable<OrderReadModel>> HandleAsync(GetOrdersByCustomerQuery query) {
        var q = _readDb.OrderReadModels
            .AsNoTracking()
            .Where(o => o.CustomerId == query.CustomerId);
        
        if (query.Since.HasValue) {
            q = q.Where(o => o.CreatedAt >= query.Since.Value);
        }
        
        return await q
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();
    }
}

// Query bus
public interface IQueryBus {
    Task<TResult> SendAsync<TQuery, TResult>(TQuery query) 
        where TQuery : class;
}

public class QueryBus : IQueryBus {
    private readonly IServiceProvider _serviceProvider;
    
    public async Task<TResult> SendAsync<TQuery, TResult>(TQuery query) 
        where TQuery : class {
        
        var handlerType = typeof(IQueryHandler<,>)
            .MakeGenericType(typeof(TQuery), typeof(TResult));
        
        var handler = _serviceProvider.GetService(handlerType);
        
        if (handler == null) {
            throw new InvalidOperationException($"No handler for {typeof(TQuery).Name}");
        }
        
        var method = handlerType.GetMethod(nameof(IQueryHandler<object, object>.HandleAsync));
        return await (Task<TResult>)method.Invoke(handler, new[] { query });
    }
}
```

### 4. Read Model Synchronization

```csharp
// Problem: Write side creates events, read side needs to update
// Solution: Event handlers update read models

public class OrderReadModelProjection : IEventHandler {
    private readonly IQueryDbContext _readDb;
    
    [EventHandler]
    public async Task OnOrderCreated(OrderCreatedEvent @event) {
        var readModel = new OrderReadModel {
            Id = @event.OrderId,
            CustomerId = @event.CustomerId,
            Amount = @event.Amount,
            Status = OrderStatus.Created,
            CreatedAt = @event.CreatedAt
        };
        
        await _readDb.OrderReadModels.AddAsync(readModel);
        await _readDb.SaveChangesAsync();
    }
    
    [EventHandler]
    public async Task OnPaymentProcessed(PaymentProcessedEvent @event) {
        var readModel = await _readDb.OrderReadModels.FindAsync(@event.OrderId);
        readModel.Status = OrderStatus.PaymentProcessed;
        readModel.UpdatedAt = @event.ProcessedAt;
        
        await _readDb.SaveChangesAsync();
    }
    
    [EventHandler]
    public async Task OnOrderShipped(OrderShippedEvent @event) {
        var readModel = await _readDb.OrderReadModels.FindAsync(@event.OrderId);
        readModel.Status = OrderStatus.Shipped;
        readModel.TrackingNumber = @event.TrackingNumber;
        readModel.UpdatedAt = @event.ShippedAt;
        
        await _readDb.SaveChangesAsync();
    }
}

// Multiple read models from same events
public class OrderSummaryProjection : IEventHandler {
    private readonly IQueryDbContext _readDb;
    
    [EventHandler]
    public async Task OnOrderCreated(OrderCreatedEvent @event) {
        var summary = new OrderSummaryReadModel {
            OrderId = @event.OrderId,
            Amount = @event.Amount,
            Status = "Created",
            CreatedAt = @event.CreatedAt
        };
        
        await _readDb.OrderSummaries.AddAsync(summary);
        await _readDb.SaveChangesAsync();
    }
}
```

### 5. Handling Stale Reads

```csharp
// Problem: User creates order (event published) but reads immediately
// Read side hasn't processed event yet (eventual consistency)

// Solution 1: Return write model after command
[HttpPost]
public async Task<ActionResult<OrderReadModel>> CreateOrder(CreateOrderRequest request) {
    var command = new CreateOrderCommand(request.CustomerId, request.Amount);
    var commandResult = await _commandBus.SendAsync(command);
    
    // Return partial read model from write side
    var dto = new OrderReadModel {
        Id = commandResult.OrderId,
        CustomerId = request.CustomerId,
        Amount = request.Amount,
        Status = OrderStatus.Created
    };
    
    return Accepted(dto);
}

// Solution 2: Wait for read model
[HttpPost]
public async Task<ActionResult<OrderReadModel>> CreateOrder(CreateOrderRequest request) {
    var command = new CreateOrderCommand(request.CustomerId, request.Amount);
    var orderId = await _commandBus.SendAsync(command);
    
    // Poll for read model
    var readModel = await WaitForReadModelAsync(orderId, TimeSpan.FromSeconds(5));
    
    return Created($"orders/{orderId}", readModel);
}

private async Task<OrderReadModel> WaitForReadModelAsync(int orderId, TimeSpan timeout) {
    var stopwatch = Stopwatch.StartNew();
    
    while (stopwatch.Elapsed < timeout) {
        var query = new GetOrderByIdQuery(orderId);
        var result = await _queryBus.SendAsync(query);
        
        if (result != null) {
            return result;
        }
        
        await Task.Delay(100);  // Poll every 100ms
    }
    
    throw new TimeoutException($"Read model not updated within {timeout}");
}

// Solution 3: Use server-sent events to notify client
[HttpPost]
public async Task<ActionResult<OrderReadModel>> CreateOrder(CreateOrderRequest request) {
    var command = new CreateOrderCommand(request.CustomerId, request.Amount);
    var orderId = await _commandBus.SendAsync(command);
    
    return AcceptedAtAction(nameof(GetOrder), new { id = orderId });
}

// Client polls or uses WebSocket for update notification
```

---

## Interview Questions

### Q1: Why separate commands and queries?

**STAR Answer:**

**Situation:** Single Order model for CRUD. Write needed minimal fields. Reads needed denormalized customer/product data.

**Task:** Improve query performance and write clarity.

**Action:**
- Separated into Command (just change state) and Query (read optimized view)
- Write side stores events, minimal validation
- Read side denormalizes (Customer name, Product details, Order summary)
- Different databases possible (e.g., write to SQL, read from Elasticsearch)

**Result:** Writes fast (no complex joins). Reads fast (denormalized).

---

### Q2: How do you handle stale reads?

**STAR Answer:**

**Situation:** User submits order, immediately checks status. Read model hasn't caught up.

**Task:** Handle eventual consistency.

**Action:**
- Returned partial data immediately (from write command)
- Client waits for full read model update via polling or WebSocket
- Or accept eventual consistency (typical for user-visible content)

**Result:** No confusion about freshness.

---

## 🧪 Hands-On Practice

### Lab 31: CQRS Implementation
**Location:** `labs/lab-31-cqrs-implementation/`  
**Time:** 4-5 hours | **Difficulty:** 🔴 Advanced

This lab suite guides you through implementing the Command Query Responsibility Segregation (CQRS) pattern to optimize read and write operations.

| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [Command Query Separation](../../labs/lab-31-cqrs-implementation/ex-01-command-query-separation/README.md) | Separate command and query models. |
| **Ex 02** | [MediatR Pipeline](../../labs/lab-31-cqrs-implementation/ex-02-mediatr-pipeline/README.md) | Use MediatR behaviors for cross-cutting concerns. |
| **Ex 03** | [Read Models](../../labs/lab-31-cqrs-implementation/ex-03-read-models/README.md) | Design optimized read models (DTOs). |
| **Ex 04** | [Materialized Views](../../labs/lab-31-cqrs-implementation/ex-04-materialized-views/README.md) | Update read databases asynchronously. |
| **Ex 05** | [Event Handlers](../../labs/lab-31-cqrs-implementation/ex-05-event-handlers/README.md) | Update read models based on domain events. |
| **Ex 06** | [Consistency Check](../../labs/lab-31-cqrs-implementation/ex-06-consistency-check/README.md) | Handle eventual consistency challenges. |
| **Ex 07** | [Performance Tuning](../../labs/lab-31-cqrs-implementation/ex-07-performance-tuning/README.md) | Optimize query performance. |
| **Ex 08** | [Full CQRS Example](../../labs/lab-31-cqrs-implementation/ex-08-full-cqrs-example/README.md) | Build a complete CQRS-based feature. |

**Prerequisites:**
- Lab 30 (Event-Driven Architecture) completed

**Learning Outcomes:**
- Ability to implement CQRS with MediatR
- Understanding of Read/Write separation
- Proficiency in handling eventual consistency

---

## ➡️ Next Steps

Distributed systems are prone to failure. In **Chapter 32: Resilience Patterns**, you'll learn how to make your services robust using retries, circuit breakers, and bulkheads.

---

## Key Takeaways

1. **CQRS** separates write and read models
2. **Commands** change state, **Queries** read state
3. **Write side** normalized for consistency
4. **Read side** denormalized for performance
5. **Event handlers** sync write and read sides
6. **Eventually consistent** reads are acceptable for most use cases
7. **Multiple read models** from same events
8. **Stale reads** handled through polling or accepting delay

---

**Chapter Complete!** You've mastered CQRS. Ready for Resilience Patterns (Chapter 32).

---

## 🧠 Interesting Questions
[Read Chapter 31 Interesting Questions](../../interesting-questions/ch31-interesting.md)

## 🎤 Interview Prep
[Read Chapter 31 Interview Questions](../../interviews/ch31-interviews.md)



## 💻 Coding Drills
[Start Chapter 31 Coding Drills](../../coding-drills/ch31-coding-drills.md)
