# Interviews – Chapter 31: CQRS - Command Query Responsibility Segregation

## How to Use This File
- 8 detailed questions on separating commands and queries
- Practical examples of projections and read model consistency
- Rapid-fire reference section for quick preparation

## Questions & Answers

### Q1. When is CQRS complexity justified vs when is it over-engineering?

**Answer:** CQRS justified: complex domain (many read patterns), high read volume (optimize reads separately), eventual consistency acceptable. Over-engineered: simple CRUD, single read pattern, strong consistency required. Example: E-commerce (many reports) → justify CQRS. Employee directory (simple queries) → overkill.

**Code Example:**
```csharp
// Over-engineering: simple CRUD (don't use CQRS)
public class Employee {
  public int Id { get; set; }
  public string Name { get; set; }
  public string Department { get; set; }
}

// CQRS not needed; one query pattern: GetEmployee
public Employee GetEmployee(int id) => _db.Employees.Find(id);

// Justified: complex domain with many read patterns
// E-commerce: many different queries

// Report 1: Sales by region
public class SalesByRegionQuery { }
public class SalesByRegionResult { 
  public string Region { get; set; }
  public decimal Total { get; set; } 
}

// Report 2: Top customers
public class TopCustomersQuery { }
public class TopCustomersResult {
  public string CustomerName { get; set; }
  public int OrderCount { get; set; }
  public decimal TotalSpent { get; set; }
}

// Without CQRS: complex joins on transaction table
// SELECT region, SUM(amount)
// FROM Orders o
// JOIN Customers c ON o.CustomerId = c.Id
// JOIN Regions r ON c.RegionId = r.Id
// GROUP BY region;

// With CQRS: denormalized read model
// Query read model directly (fast, no joins)
var salesByRegion = _readDb.SalesByRegionSnapshots
  .OrderByDescending(s => s.Total)
  .ToList(); // Fast; pre-computed

// Trade-off: complexity of maintaining two models worth it for performance
```

### Q2. How do you maintain consistency between command and query models?

**Answer:** Challenge: command model (normalized) ≠ query model (denormalized). Solution: events bridge them. Command model updates → events published → query model updated asynchronously. Result: brief window where reads don't see latest write (eventual consistency).

**Code Example:**
```csharp
// Command model (normalized)
public class Order {
  public int Id { get; set; }
  public int CustomerId { get; set; }
  public decimal Amount { get; set; }
}

public class OrderItem {
  public int OrderId { get; set; }
  public int ProductId { get; set; }
  public int Quantity { get; set; }
}

// Create order (command)
public async Task CreateOrderAsync(CreateOrderCommand cmd) {
  var order = new Order { CustomerId = cmd.CustomerId, Amount = cmd.Amount };
  await _db.Orders.AddAsync(order);
  
  foreach (var item in cmd.Items) {
    await _db.OrderItems.AddAsync(new OrderItem { 
      OrderId = order.Id, 
      ProductId = item.ProductId, 
      Quantity = item.Quantity 
    });
  }
  
  await _db.SaveChangesAsync();
  
  // Publish event
  _eventBus.Publish(new OrderCreatedEvent {
    OrderId = order.Id,
    CustomerId = cmd.CustomerId,
    Amount = cmd.Amount,
    ItemCount = cmd.Items.Count
  });
}

// Query model (denormalized; optimized for reporting)
public class OrderSummary {
  public int OrderId { get; set; }
  public int CustomerId { get; set; }
  public string CustomerName { get; set; }
  public decimal Amount { get; set; }
  public int ItemCount { get; set; }
  public DateTime CreatedAt { get; set; }
}

// Read model updated by event
public class OrderCreatedEventHandler {
  public async void Handle(OrderCreatedEvent @event) {
    var customer = await _readDb.Customers.FindAsync(@event.CustomerId);
    
    await _readDb.OrderSummaries.AddAsync(new OrderSummary {
      OrderId = @event.OrderId,
      CustomerId = @event.CustomerId,
      CustomerName = customer.Name, // Denormalized; eager loaded
      Amount = @event.Amount,
      ItemCount = @event.ItemCount,
      CreatedAt = DateTime.UtcNow
    });
    
    await _readDb.SaveChangesAsync();
  }
}

// Query: read from denormalized model
public async Task<List<OrderSummary>> GetOrdersAsync() {
  return await _readDb.OrderSummaries.ToListAsync(); // Fast; no joins
}

// Timeline:
// T0: CreateOrder (command model updated)
// T1 (50ms): Event published
// T2 (100ms): Read model updated
// T3+: Query returns latest data
```

### Q3. Why are read models eventually consistent in CQRS?

**Answer:** Reason: command and query models updated separately. Timing: write to command model immediately; event publishes asynchronously; read model updates after. Result: brief window where reads don't see latest write (eventual consistency acceptable).

**Code Example:**
```
T0: Client POST /orders (create order)
    ↓
T1: OrderService.CreateOrderAsync()
    - Create order in command model (SQL)
    - Respond to client: "Order created"
    - Return 201 Created
    
T2 (client gets response): Order exists in command model
    - But read model NOT updated yet
    - If client immediately queries: might not see order (race condition)

T3 (50ms later): Event published from outbox
    ↓
T4 (100ms later): Event handler updates read model
    ↓
T5+: Queries see latest data

Timeline:
T0 -------- T1 (Response) ---- T3 ------ T4 (Projection) ---- T5+
Create     OK                Event      Read Model Updated   Queries work
           Command OK        Pub
           Read NOT ready
           
Window: T1 to T4 = ~100ms where read model stale

Solution: Accept eventual consistency
- Most reads see correct data
- Brief window (~100ms) where reads stale
- Rarely matters in practice (except specific scenarios)
```

### Q4. How do projections in CQRS enable optimized queries?

**Answer:** Projection: transforms events into denormalized query model. Example: User + Order events → UserWithOrderCount (precomputed). Benefits: queries are fast (no joins), optimized for specific use case (pre-computed what you need).

**Code Example:**
```csharp
// Events
public class UserCreatedEvent {
  public int UserId { get; set; }
  public string Name { get; set; }
}

public class OrderCreatedEvent {
  public int OrderId { get; set; }
  public int UserId { get; set; }
  public decimal Amount { get; set; }
}

// Projection: transforms events into denormalized read model
public class UserWithOrderCountProjection {
  public async void Handle(UserCreatedEvent @event) {
    await _readDb.UserSummaries.AddAsync(new UserSummary {
      UserId = @event.UserId,
      Name = @event.Name,
      OrderCount = 0,
      TotalSpent = 0
    });
  }
  
  public async void Handle(OrderCreatedEvent @event) {
    var user = await _readDb.UserSummaries.FindAsync(@event.UserId);
    if (user != null) {
      user.OrderCount++;
      user.TotalSpent += @event.Amount;
      await _readDb.SaveChangesAsync();
    }
  }
}

// Result: denormalized UserSummary
public class UserSummary {
  public int UserId { get; set; }
  public string Name { get; set; }
  public int OrderCount { get; set; } // Pre-computed
  public decimal TotalSpent { get; set; } // Pre-computed
}

// Query: fast (no joins, no aggregations)
public async Task<UserSummary> GetUserAsync(int userId) {
  return await _readDb.UserSummaries.FindAsync(userId);
  // Single row query; instant response
}

// Without CQRS/projection: expensive query
// SELECT u.*, COUNT(o.Id), SUM(o.Amount)
// FROM Users u
// LEFT JOIN Orders o ON u.Id = o.UserId
// WHERE u.Id = @id
// GROUP BY u.Id;
// Slower: multiple tables, joins, aggregation
```

### Q5. What patterns prevent query models from becoming stale?

**Answer:** Patterns: versioning (track event version in read model), rebuilding (replay events if bug found), TTL (refresh periodically), caching (cache old data). Example: If projection bug found, rebuild read model from events with fix.

**Code Example:**
```csharp
// Stale read model detection
public class ReadModelHealth {
  public DateTime LastUpdated { get; set; }
  public int EventVersion { get; set; } // Track projection version
}

// Rebuild on bug fix
public class ReadModelRebuilder {
  public async Task RebuildUserSummariesAsync() {
    _logger.LogInformation("Starting read model rebuild...");
    
    // Clear corrupted read model
    await _readDb.UserSummaries.DeleteAllAsync();
    
    // Get all events from event store
    var allEvents = await _eventStore.GetAllEventsAsync()
      .OrderBy(e => e.Timestamp);
    
    // Replay with fixed projection logic
    foreach (var @event in allEvents) {
      if (@event is UserCreatedEvent created) {
        await _readDb.UserSummaries.AddAsync(new UserSummary {
          UserId = created.UserId,
          Name = created.Name,
          OrderCount = 0,
          TotalSpent = 0,
          Version = 2 // New version after fix
        });
      }
      
      if (@event is OrderCreatedEvent order) {
        var user = await _readDb.UserSummaries.FindAsync(order.UserId);
        if (user != null) {
          // Fixed logic (corrected calculation)
          user.OrderCount++;
          user.TotalSpent += Math.Abs(order.Amount); // Fixed: was not taking abs()
        }
      }
    }
    
    await _readDb.SaveChangesAsync();
    _logger.LogInformation("Read model rebuild complete");
  }
}

// TTL: refresh read model periodically
public class CachedReadModel {
  private DateTime _lastRefresh = DateTime.MinValue;
  private const int RefreshIntervalSeconds = 300; // 5 minutes
  
  public async Task<UserSummary> GetUserAsync(int userId) {
    // Refresh if stale
    if ((DateTime.UtcNow - _lastRefresh).TotalSeconds > RefreshIntervalSeconds) {
      await RebuildAsync();
      _lastRefresh = DateTime.UtcNow;
    }
    
    return await _readDb.UserSummaries.FindAsync(userId);
  }
}

// Event versioning: track which version of projection created read model
public class VersionedReadModel {
  public int UserId { get; set; }
  public string Name { get; set; }
  public int ProjectionVersion { get; set; } // Track version
}

// If projection logic changes, increment version; rebuild all v1 records
```

### Q6. How do you handle command validation in CQRS?

**Answer:** Validate commands before executing. Example: CreateOrder command validates: customer exists, items in stock. Prevents invalid state changes. Place validation in domain (entities) or application layer (services). Command handlers execute validated commands.

**Code Example:**
```csharp
// Command definition
public class CreateOrderCommand {
  public int CustomerId { get; set; }
  public List<OrderItem> Items { get; set; }
}

// Command validation
public class CreateOrderCommandValidator : AbstractValidator<CreateOrderCommand> {
  public CreateOrderCommandValidator(ICustomerRepository customerRepo, IProductRepository productRepo) {
    RuleFor(cmd => cmd.CustomerId)
      .NotEmpty().WithMessage("Customer ID required")
      .MustAsync(async (id, ct) => await customerRepo.ExistsAsync(id))
      .WithMessage("Customer not found");
    
    RuleFor(cmd => cmd.Items)
      .NotEmpty().WithMessage("At least one item required")
      .ForEach(item => {
        RuleFor(i => i.ProductId)
          .MustAsync(async (id, ct) => await productRepo.ExistsAsync(id))
          .WithMessage("Product not found");
      });
  }
}

// Command handler
public class CreateOrderCommandHandler {
  public async Task<Result> HandleAsync(CreateOrderCommand cmd) {
    // Validate command
    var validator = new CreateOrderCommandValidator(_customerRepo, _productRepo);
    var validationResult = await validator.ValidateAsync(cmd);
    
    if (!validationResult.IsValid) {
      return Result.Failure(validationResult.Errors);
    }
    
    // Execute command
    var order = new Order { CustomerId = cmd.CustomerId };
    foreach (var item in cmd.Items) {
      order.Items.Add(new OrderItem { ProductId = item.ProductId, Quantity = item.Quantity });
    }
    
    await _db.Orders.AddAsync(order);
    await _db.SaveChangesAsync();
    
    // Publish event
    _eventBus.Publish(new OrderCreatedEvent { OrderId = order.Id });
    
    return Result.Success(order.Id);
  }
}

// API usage
[HttpPost("orders")]
public async Task<IActionResult> CreateOrder([FromBody] CreateOrderCommand cmd) {
  var handler = new CreateOrderCommandHandler(_db, _customerRepo, _productRepo, _eventBus);
  var result = await handler.HandleAsync(cmd);
  
  if (!result.IsSuccess) {
    return BadRequest(new { errors = result.Errors });
  }
  
  return CreatedAtAction(nameof(GetOrder), new { id = result.Data }, result.Data);
}
```

### Q7. Why is event sourcing often paired with CQRS?

**Answer:** Pairing: events naturally bridge command (normalized) and query (denormalized) models. Example: Command writes event; projections consume event → read model updated. Natural fit: event sourcing gives you events already.

**Code Example:**
```csharp
// CQRS without event sourcing: more work
public class CreateOrderWithoutEventSourcing {
  public async Task<Order> CreateOrderAsync(CreateOrderRequest request) {
    // Update command model
    var order = new Order { CustomerId = request.CustomerId };
    await _commandDb.Orders.AddAsync(order);
    await _commandDb.SaveChangesAsync();
    
    // Manually update read model (extra work)
    var customer = await _commandDb.Customers.FindAsync(request.CustomerId);
    await _readDb.OrderSummaries.AddAsync(new OrderSummary {
      OrderId = order.Id,
      CustomerName = customer.Name,
      Amount = request.Amount
    });
    await _readDb.SaveChangesAsync();
    
    // Two separate operations; complex synchronization
  }
}

// CQRS with event sourcing: natural
public class CreateOrderWithEventSourcing {
  public async Task<Order> CreateOrderAsync(CreateOrderRequest request) {
    // Update command model (via events)
    var order = new Order { CustomerId = request.CustomerId };
    
    var @event = new OrderCreatedEvent {
      OrderId = order.Id,
      CustomerId = request.CustomerId,
      Amount = request.Amount
    };
    
    // Save event
    await _eventStore.SaveEventAsync(@event);
    
    // Event automatically triggers projection (read model)
    // No manual sync needed; event bus handles it
  }
}

// Event sourcing makes CQRS natural:
// Event = source of truth
// Command model built from events
// Read model built from events (projection)
// Both consistent (both from same events)
```

### Q8. What makes CQRS valuable for complex domain logic?

**Answer:** Value: separate concerns; command side focuses on business logic; query side focuses on queries. Example: Complex order state machine (command) + multiple reporting views (query). Each optimized for its job. Without CQRS: one model tries to do both; gets complicated.

**Code Example:**
```csharp
// Complex domain: order state machine
public class Order {
  public OrderStatus Status { get; set; }
  
  public void ApproveOrder() {
    if (Status != OrderStatus.Pending) throw new InvalidOperationException("Can only approve pending orders");
    // Complex business logic
    Status = OrderStatus.Approved;
  }
  
  public void CancelOrder(string reason) {
    if (Status == OrderStatus.Shipped || Status == OrderStatus.Delivered)
      throw new InvalidOperationException("Cannot cancel shipped/delivered orders");
    
    // Refund handling
    var refund = CalculateRefund();
    // Notify warehouse
    // Update inventory
    
    Status = OrderStatus.Cancelled;
  }
}

// Without CQRS: same model handles reads and writes
public Order GetOrder(int id) => _db.Orders.Find(id); // Full entity with all properties
// Clients get all properties; might modify fields they shouldn't

// With CQRS: separate concerns
// Command: complex state machine (focus on business logic)
public class OrderService {
  public async Task ApproveOrderAsync(int id) {
    var order = _commandRepo.GetOrder(id); // Raw aggregate
    order.ApproveOrder(); // Business logic
    await _commandRepo.SaveAsync(order);
  }
}

// Query: optimized for reporting (focus on queries)
public class OrderReportQuery { }
public class OrderReport {
  public int OrderId { get; set; }
  public string Status { get; set; }
  public string CustomerName { get; set; }
  public decimal Amount { get; set; }
  public DateTime CreatedAt { get; set; }
  // Only what reports need; no bloat
}

// Benefits:
// - Command side: pure business logic; no query concerns
// - Query side: optimized; no business logic bloat
// - Easier to reason about each model independently
```

## Rapid-Fire Checks

**Definitions:**
- **CQRS:** Command Query Responsibility Segregation
- **Command model:** Normalized; optimized for writes; enforces business rules
- **Query model:** Denormalized; optimized for reads; pre-computed
- **Projection:** Transforms events into read model
- **Eventual consistency:** Read model eventually catches up with command model
- **Event sourcing:** Store all events; rebuild state by replaying

**Trade-offs:**
- **CQRS:** Complexity for flexibility and performance
- **Simple domains:** CQRS overkill; use simple CRUD
- **Complex domains:** CQRS justified; many read patterns

**Pitfalls:**
1. CQRS in simple domain → unnecessary complexity
2. Read model out of sync → stale data
3. No event versioning → projections break
4. Circular dependencies between models → defeats separation
5. No validation → invalid commands execute
6. Projection bugs → rebuild entire read model

## Cross-Links
- **Related chapters:** `ch21-clean-architecture.md`, `ch28-event-driven-architecture.md`
- **Related labs:** `lab-12-idempotent-apis/` (saga and CQRS patterns)
