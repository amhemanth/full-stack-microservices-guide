# Interviews – Chapter 38: Database Patterns and Optimization

## How to Use This File
- 8 detailed questions on database-per-service, polyglot persistence, and eventual consistency
- Practical examples of handling cross-service queries and sharding
- Rapid-fire reference section for quick preparation

## Questions & Answers

### Q1. When would you use database-per-service vs shared database?

**Answer:** **Database-per-service:** each service owns data; scales independently, decouples schemas. Best: autonomous services, different scaling needs. **Shared:** all services access one DB; strong consistency but tight coupling. Use shared only if services truly shared data.

**Code Example:**
```csharp
// Database-per-service (microservices)
// Order service: owns Orders table
public class OrderService {
  private OrderDbContext _orderDb; // Order service's database
  
  public async Task<Order> GetOrderAsync(int orderId) {
    return await _orderDb.Orders.FindAsync(orderId);
  }
}

// Payment service: owns Payments table (separate database)
public class PaymentService {
  private PaymentDbContext _paymentDb; // Different database
  
  public async Task<Payment> GetPaymentAsync(int orderId) {
    return await _paymentDb.Payments
      .Where(p => p.OrderId == orderId)
      .FirstOrDefaultAsync();
  }
}

// Benefits:
// - Each service scales independently
// - Schema changes don't impact other services
// - Each service chooses best DB type (SQL vs NoSQL)

// Problem: cross-service queries
// Get order + payment: can't JOIN across databases
// Solution: API aggregation or replication

// Shared database (monolith)
public class MonolithService {
  private SharedDbContext _db; // Shared database
  
  public async Task<OrderWithPaymentDto> GetOrderWithPaymentAsync(int orderId) {
    return await _db.Orders
      .Include(o => o.Payments)
      .Select(o => new OrderWithPaymentDto {
        OrderId = o.Id,
        Amount = o.Amount,
        PaymentStatus = o.Payments.FirstOrDefault().Status
      })
      .FirstOrDefaultAsync();
  }
}

// Benefits:
// - Easy JOINs (one database)
// - Strong consistency (ACID)

// Problems:
// - Tight coupling (schema changes affect all services)
// - Single database bottleneck (can't scale independently)
// - One service down: shared database locked (affects others)
```

### Q2. How do you handle cross-service queries with separate databases?

**Answer:** Challenge: can't JOIN across databases. Solutions: API aggregation (service A queries own DB, calls service B for data), data replication (replicate data needed), materialized views (precomputed joins).

**Code Example:**
```csharp
// API aggregation pattern
public class OrderAggregationService {
  private OrderService _orderService;
  private PaymentService _paymentService;
  
  public async Task<OrderDetailsDto> GetOrderDetailsAsync(int orderId) {
    // Fetch from each service
    var order = await _orderService.GetOrderAsync(orderId);
    var payment = await _paymentService.GetPaymentAsync(orderId);
    var customer = await _customerService.GetCustomerAsync(order.CustomerId);
    
    // Aggregate
    return new OrderDetailsDto {
      OrderId = order.Id,
      Amount = order.Amount,
      CustomerName = customer.Name,
      PaymentStatus = payment.Status
    };
  }
}

// Data replication pattern
public class PaymentReplicationService : IHostedService {
  // Payment service publishes events
  public async Task OnPaymentProcessedAsync(PaymentProcessedEvent @event) {
    // Order service replicates payment data
    var replicatedPayment = new ReplicatedPayment {
      OrderId = @event.OrderId,
      Status = @event.Status
    };
    
    await _orderDb.ReplicatedPayments.AddAsync(replicatedPayment);
    await _orderDb.SaveChangesAsync();
  }
}

// In Order service: now can query without calling Payment service
public class OrderService {
  public async Task<OrderWithPaymentDto> GetOrderWithPaymentAsync(int orderId) {
    return await _orderDb.Orders
      .Include(o => o.ReplicatedPayment) // Replicated data
      .FirstOrDefaultAsync();
  }
}

// Trade-offs:
// Aggregation: consistent but slow (multiple round trips)
// Replication: fast but eventual consistency (replicated data lags)
```

### Q3. Explain eventual consistency - how is it different from strong consistency?

**Answer:** **Strong:** read always sees latest write (ACID). **Eventual:** read might see stale data; eventually consistent. Example: replicated data eventually matches. Cost: strong = locks (slower); eventual = no locks (faster).

**Code Example:**
```csharp
// Strong consistency (ACID)
public async Task UpdateOrderAsync(int orderId) {
  using (var transaction = await _db.Database.BeginTransactionAsync()) {
    var order = await _db.Orders.FindAsync(orderId);
    order.Status = OrderStatus.Confirmed;
    
    var payment = await _db.Payments.FindAsync(order.PaymentId);
    payment.Confirmed = true;
    
    await _db.SaveChangesAsync(); // Atomic: both or nothing
    await transaction.CommitAsync();
  }
  
  // Read immediately after: see updated data
  var updated = await _db.Orders.FindAsync(orderId);
  Assert.That(updated.Status, Is.EqualTo(OrderStatus.Confirmed)); // Always true
}

// Eventual consistency (events + async update)
public async Task UpdateOrderAsync(int orderId) {
  var order = await _orderDb.Orders.FindAsync(orderId);
  order.Status = OrderStatus.Confirmed;
  await _orderDb.SaveChangesAsync();
  
  // Publish event (async)
  await _eventBus.PublishAsync(new OrderConfirmedEvent { OrderId = orderId });
  
  // Read immediately: might not see replicated data yet
  var replicatedPayment = await _paymentDb.Payments.FindAsync(orderId);
  // replicatedPayment.Confirmed might STILL BE FALSE! (eventual consistency)
  
  // But eventually (milliseconds later):
  // Event handler updates payment DB
  // Read again: now see updated data
}

// Timeline (eventual):
// T0: Update order
// T1: Event published
// T2: Event handler updates payment DB (50ms later)
// T3: Next read sees updated payment

// Strong: immediate
// Eventual: delayed but faster writes
```

### Q4. What patterns prevent data duplication across services?

**Answer:** Duplication risk: Service A has User; Service B caches User copy. Challenge: keep in sync. Pattern: DRY principle (one source of truth), cache only what needed.

**Code Example:**
```csharp
// Bad: data duplication
public class DuplicatedDataAntiPattern {
  // Customer service owns Customers
  private CustomerDbContext _customerDb;
  
  // Order service duplicates Customer data (WRONG!)
  private OrderDbContext _orderDb;
  
  public async Task CreateOrderAsync(Order order) {
    // Order service creates its own copy of customer
    var customerCopy = new CustomerCopy {
      CustomerId = order.CustomerId,
      Name = order.CustomerName,
      Email = order.CustomerEmail,
      Phone = order.CustomerPhone
    };
    
    await _orderDb.CustomerCopies.AddAsync(customerCopy);
    // Now if customer updates name in Customer service, Order service's copy stale!
  }
}

// Good: minimal duplication
public class MinimalDuplicationPattern {
  public async Task CreateOrderAsync(Order order) {
    // Order service stores ONLY what it needs
    var orderWithCustomerRef = new Order {
      OrderId = order.Id,
      Amount = order.Amount,
      CustomerId = order.CustomerId // Reference, not full copy
      // DON'T store Name, Email, Phone (get from Customer service if needed)
    };
    
    await _orderDb.Orders.AddAsync(orderWithCustomerRef);
  }
  
  public async Task<OrderDetailsDto> GetOrderAsync(int orderId) {
    var order = await _orderDb.Orders.FindAsync(orderId);
    
    // If full customer details needed, call Customer service
    var customer = await _customerService.GetAsync(order.CustomerId);
    
    return new OrderDetailsDto {
      OrderId = order.Id,
      Amount = order.Amount,
      CustomerName = customer.Name // Always current
    };
  }
}

// Pattern:
// - Order service owns: orderId, amount, customerId (reference)
// - Customer service owns: customerId, name, email, phone
// - One source of truth per entity
// - No duplication = no sync issues
```

### Q5. When would you choose NoSQL (MongoDB, Cosmos) over relational databases?

**Answer:** **Relational:** strong schema, ACID, complex queries. Best: structured data, strong consistency. **NoSQL:** flexible schema, distributed, fast. Best: unstructured, fast writes, eventual consistency OK.

**Code Example:**
```csharp
// Relational (SQL Server): product catalog
// Schema: Products table (Id, Name, Price, Category, CreatedDate)
public class RelationalProduct {
  public int Id { get; set; }
  public string Name { get; set; }
  public decimal Price { get; set; }
  public string Category { get; set; }
  public DateTime CreatedDate { get; set; }
}

// Problem: schema evolution (add field)
// ALTER TABLE Products ADD Description NVARCHAR(MAX);
// Must update schema; all rows updated

// NoSQL (Cosmos DB): dynamic schema
public class NoSqlProduct {
  [JsonProperty("id")]
  public string Id { get; set; }
  
  [JsonProperty("name")]
  public string Name { get; set; }
  
  [JsonProperty("price")]
  public decimal Price { get; set; }
  
  // Flexible: can add new fields to some docs without schema change
  [JsonProperty("tags")]
  public string[] Tags { get; set; } // Only on some products
  
  [JsonProperty("reviews")]
  public List<Review> Reviews { get; set; } // Complex nested data
  
  [JsonProperty("metadata")]
  public Dictionary<string, object> Metadata { get; set; } // Any data
}

// Benefits:
// - Can add new fields without schema migration
// - Stores complex nested data naturally
// - Fast for unstructured data

// Use relational when:
// - Data highly structured (users, orders, customers)
// - Need ACID transactions
// - Complex joins needed

// Use NoSQL when:
// - Data semi-structured or unstructured
// - Rapid schema evolution
// - High write throughput
// - Distributed across regions
```

### Q6. How does sharding improve scalability and what are the tradeoffs?

**Answer:** Sharding: split data by key (e.g., user ID) across servers. Benefits: scale horizontally (each shard smaller). Tradeoffs: cross-shard queries hard, resharding complex, operational complexity.

**Code Example:**
```csharp
// Sharding pattern
public class ShardedDatabase {
  // 4 shards (servers)
  private readonly Dictionary<int, DbContext> _shards = new();
  
  private int GetShardId(int customerId) {
    return customerId % 4; // Consistent hashing
  }
  
  public async Task<Customer> GetCustomerAsync(int customerId) {
    var shardId = GetShardId(customerId);
    var shard = _shards[shardId];
    
    return await shard.Customers.FindAsync(customerId);
  }
  
  public async Task<List<Customer>> GetAllCustomersAsync() {
    // Cross-shard query: hit all 4 shards
    var tasks = _shards.Values.Select(shard =>
      shard.Customers.ToListAsync()
    );
    
    var results = await Task.WhenAll(tasks);
    return results.SelectMany(r => r).ToList();
    
    // Problem: slow (4x queries instead of 1)
    // Solution: denormalization, pre-computation
  }
}

// Resharding nightmare
public async Task ReshardAsync() {
  // Change from 4 shards to 8 shards
  // All data must move to correct new shard
  
  // Customer 123: was on shard (123 % 4 = 3)
  // Customer 123: now on shard (123 % 8 = 3) -- happens to be same!
  // Customer 124: was on shard (124 % 4 = 0)
  // Customer 124: now on shard (124 % 8 = 4) -- MOVED!
  
  // Must move ~50% of data
  // This is expensive and error-prone
}

// Tradeoffs:
// Benefits: scale to 10B customers (1M per shard)
// Cost: complex cross-shard queries, resharding, operational complexity
```

### Q7. Walk me through implementing read replicas for scaling reads.

**Answer:** Read replicas: copies of data for read-only. Benefit: spread read load. Tradeoff: eventual consistency (replicas lag). Use: high read volume (analytics, reporting).

**Code Example:**
```csharp
// Primary DB (writes)
public class WriteService {
  private PrimaryDbContext _db;
  
  public async Task UpdateCustomerAsync(int customerId, string newName) {
    var customer = await _db.Customers.FindAsync(customerId);
    customer.Name = newName;
    await _db.SaveChangesAsync();
    
    // Eventually replicates to replicas (50ms lag)
  }
}

// Read replica DBs (reads only)
public class ReadService {
  private List<ReplicaDbContext> _replicas = new();
  
  public async Task<List<Customer>> GetCustomersForReportAsync() {
    // Route to replica (not primary)
    var replica = _replicas[Random.Shared.Next(_replicas.Count)];
    
    return await replica.Customers
      .Where(c => c.CreatedDate > DateTime.UtcNow.AddDays(-30))
      .ToListAsync();
    
    // Benefits: primary not burdened with read load
    // Cost: data might be 50ms old (OK for reporting)
  }
}

// Azure SQL implementation
public class AzureSqlReadReplica {
  // Primary: accepts reads + writes
  // Replica 1: read-only (eventual consistency)
  // Replica 2: read-only (eventual consistency)
  
  // Connection string routes to replica
  var replicaConnection = "Server=replica1.database.windows.net;...ReadOnly=true";
  
  using (var connection = new SqlConnection(replicaConnection)) {
    await connection.OpenAsync();
    
    var cmd = connection.CreateCommand();
    cmd.CommandText = "SELECT * FROM Customers WHERE CreatedDate > @date";
    cmd.Parameters.AddWithValue("@date", DateTime.UtcNow.AddDays(-30));
    
    var result = await cmd.ExecuteReaderAsync();
    // Read from replica (fast; primary unaffected)
  }
}

// Trade-off:
// Without replicas: 1000 read requests → primary overloaded
// With replicas: 1000 read requests split: 100 primary + 900 replicas
// Cost: replicas lag (eventual consistency)
```

### Q8. What makes materialized views valuable for analytics?

**Answer:** Materialized view: precomputed JOIN of multiple tables, stored as table. Benefits: fast queries (no JOIN needed), can aggregate. Cost: update lag (view refreshed periodically).

**Code Example:**
```sql
-- Without materialized view: expensive query
SELECT 
  c.CustomerId,
  c.Name,
  COUNT(o.OrderId) AS OrderCount,
  SUM(o.Amount) AS TotalSpent
FROM Customers c
LEFT JOIN Orders o ON c.Id = o.CustomerId
LEFT JOIN OrderItems oi ON o.Id = oi.OrderId
LEFT JOIN Products p ON oi.ProductId = p.Id
GROUP BY c.CustomerId, c.Name;

-- Query: scans Customers (100K rows), Orders (1M), OrderItems (10M), Products (100K)
-- Join 4 tables; aggregate
-- Slow! Takes 10 seconds

-- With materialized view: fast
CREATE MATERIALIZED VIEW CustomerOrderSummary AS
SELECT 
  c.CustomerId,
  c.Name,
  COUNT(o.OrderId) AS OrderCount,
  SUM(o.Amount) AS TotalSpent
FROM Customers c
LEFT JOIN Orders o ON c.Id = o.CustomerId
LEFT JOIN OrderItems oi ON o.Id = oi.OrderId
LEFT JOIN Products p ON oi.ProductId = p.Id
GROUP BY c.CustomerId, c.Name;

-- Query materialized view (instant):
SELECT * FROM CustomerOrderSummary;
-- Result: instant (view already computed)

-- Refresh view (refresh job at 2am)
REFRESH MATERIALIZED VIEW CustomerOrderSummary;
-- View updated with latest data

-- Trade-off:
// Without: fresh data, slow query
// Materialized: stale data (refreshed daily), fast query

// Use when: analytics, reporting (stale OK)
// Don't use: real-time (need fresh data)
```

## Rapid-Fire Checks

**Definitions:**
- **Database-per-service:** Each service owns database; decoupled
- **Shared database:** All services use same database; tight coupling
- **Strong consistency:** Always see latest write
- **Eventual consistency:** Eventually see latest write; lag tolerated
- **Polyglot persistence:** Different database types for different jobs
- **Sharding:** Split data by key across servers
- **Read replica:** Read-only copy of data
- **Materialized view:** Precomputed JOIN; updated periodically

**Trade-offs:**
- **Database-per-service:** Autonomy (hard cross-service queries)
- **Eventual consistency:** Latency (fast writes; eventual reads)
- **Sharding:** Scale (complex cross-shard queries)
- **Read replicas:** Scale reads (eventual consistency)

**Pitfalls:**
1. Shared database in microservices → tight coupling
2. No eventual consistency acceptance → can't scale
3. Duplication of data → sync nightmares
4. Cross-shard queries → scatter-gather (slow)
5. Resharding → massive data migration
6. Materialized views never refreshed → very stale
7. NoSQL when SQL needed → miss ACID transactions

## Cross-Links
- **Related chapters:** `ch04-database-fundamentals.md`, `ch25-microservices-architecture.md`
- **Related patterns:** CQRS, Event Sourcing, Saga
