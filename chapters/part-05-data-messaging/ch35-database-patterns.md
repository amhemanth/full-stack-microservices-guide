# Chapter 35: Database Patterns and Optimization

**Time to Read:** 4-5 hours  
**Difficulty:** 🔴 Advanced  
**Prerequisites:** Ch 32-34  
**Labs:** Lab 42 | Estimated Time: 6-7 hours

---

## Chapter Overview

Databases don't scale linearly. At 1 million rows they're fine. At 1 billion rows, you need sharding, read replicas, and denormalization. This chapter covers partitioning, database replication, polyglot persistence, and when to use NoSQL vs SQL.

---

## Learning Objectives

1. **Design** scalable database architectures with partitioning
2. **Implement** read replicas and replication strategies
3. **Apply** polyglot persistence (multiple database types)
4. **Explain** when to shard vs replicate
5. **Troubleshoot** replication lag and consistency issues
6. **Optimize** for different access patterns

---

## Core Topics

### 1. Vertical vs Horizontal Scaling

```csharp
// Vertical (easier, hits limits)
// Bigger server: 16GB → 32GB → 64GB → $$$, still limited

// Horizontal (harder, scales infinitely)
// More servers: Distribute data and load

// Data partitioning (sharding)
// Customer 1-1000 → Shard 1 (Server 1)
// Customer 1001-2000 → Shard 2 (Server 2)
// Customer 2001-3000 → Shard 3 (Server 3)

public class ShardedDatabase {
    private readonly Dictionary<int, string> _shards = new();
    
    public ShardedDatabase() {
        _shards[1] = "connection-string-shard-1";
        _shards[2] = "connection-string-shard-2";
        _shards[3] = "connection-string-shard-3";
    }
    
    public int GetShard(int customerId) {
        // Consistent hashing ensures same ID always goes to same shard
        return (customerId % 3) + 1;
    }
    
    public async Task<Customer> GetCustomerAsync(int customerId) {
        var shardId = GetShard(customerId);
        var connectionString = _shards[shardId];
        
        using (var context = new CustomerContext(connectionString)) {
            return await context.Customers.FindAsync(customerId);
        }
    }
    
    public async Task<List<Order>> GetOrdersAsync(int customerId) {
        var shardId = GetShard(customerId);
        var connectionString = _shards[shardId];
        
        using (var context = new OrderContext(connectionString)) {
            return await context.Orders
                .Where(o => o.CustomerId == customerId)
                .ToListAsync();
        }
    }
}

// Challenges of sharding
// - Cross-shard queries (join across shards)
// - Rebalancing (adding new shard requires redistribution)
// - Hotspots (some shards busier than others)
```

### 2. Read Replicas

```csharp
// Single primary (writes), multiple replicas (reads)
//
// Primary DB → Replication → Replica 1
//           → Replication → Replica 2
//           → Replication → Replica 3

public class ReplicatedDatabase {
    private readonly string _primaryConnection;
    private readonly List<string> _replicaConnections;
    
    public async Task CreateOrderAsync(Order order) {
        // All writes go to primary
        using (var context = new OrderContext(_primaryConnection)) {
            await context.Orders.AddAsync(order);
            await context.SaveChangesAsync();
        }
    }
    
    public async Task<Order> GetOrderAsync(int orderId) {
        // Reads go to replica (load balanced)
        var replica = _replicaConnections[Random.Shared.Next(_replicaConnections.Count)];
        
        using (var context = new OrderContext(replica)) {
            // Note: Might see stale data (replication lag)
            return await context.Orders.FindAsync(orderId);
        }
    }
    
    public async Task<Order> GetOrderImmediateAsync(int orderId) {
        // Need fresh data? Read from primary
        using (var context = new OrderContext(_primaryConnection)) {
            return await context.Orders.FindAsync(orderId);
        }
    }
}

// Replication considerations
// - Lag: Replica behind primary by milliseconds to seconds
// - Failover: If primary dies, promote replica
// - Consistency: Read-after-write must use primary
```

### 3. Polyglot Persistence

```csharp
// Different databases for different access patterns
// SQL for ACID transactions
// NoSQL for high throughput reads
// Cache for speed

public class OrderService {
    private readonly SqlContext _sqlDb;          // ACID transactions
    private readonly MongoContext _mongoDb;      // Document storage
    private readonly RedisCache _cache;          // Hot data
    
    public async Task CreateOrderAsync(Order order) {
        // Write to primary SQL (ACID)
        _sqlDb.Orders.Add(order);
        await _sqlDb.SaveChangesAsync();
        
        // Asynchronously write to MongoDB (document view)
        _ = Task.Run(async () => {
            var doc = new OrderDocument {
                _id = order.Id,
                CustomerId = order.CustomerId,
                Items = order.Items.Select(i => new {
                    i.ProductId,
                    i.ProductName,
                    i.Quantity
                }).ToList()
            };
            
            await _mongoDb.Orders.InsertOneAsync(doc);
        });
    }
    
    public async Task<Order> GetOrderAsync(int orderId) {
        // Try cache first (10ms)
        var cached = await _cache.GetAsync<Order>($"order:{orderId}");
        if (cached != null) return cached;
        
        // Try MongoDB (100ms, denormalized)
        var doc = await _mongoDb.Orders.Find(o => o._id == orderId).FirstAsync();
        if (doc != null) {
            var order = doc.ToOrder();
            await _cache.SetAsync($"order:{orderId}", order, TimeSpan.FromMinutes(30));
            return order;
        }
        
        // Fall back to SQL (1000ms, normalized)
        var sqlOrder = await _sqlDb.Orders
            .Include(o => o.Items)
            .FirstAsync(o => o.Id == orderId);
        
        await _cache.SetAsync($"order:{orderId}", sqlOrder, TimeSpan.FromMinutes(30));
        return sqlOrder;
    }
}

// Technology choices
// SQL (PostgreSQL): ACID, complex queries, relational
// NoSQL (MongoDB): Flexible schema, document storage, high write throughput
// Graph (Neo4j): Relationship queries, recommendations
// Search (Elasticsearch): Full-text search, analytics
// Time series (InfluxDB): Metrics, logs, time-based data
```

### 4. Database Consistency Levels

```csharp
// Strong Consistency: All readers see same data (slow)
// Eventual Consistency: Readers might see stale data temporarily (fast)

public class ConsistencyPatterns {
    // Strong Consistency: Read from primary
    public async Task<Order> GetOrderStrongAsync(int orderId) {
        using (var context = new OrderContext(_primaryConnection)) {
            return await context.Orders.FindAsync(orderId);
        }
    }
    
    // Eventual Consistency: Read from replica (faster, might be stale)
    public async Task<Order> GetOrderEventualAsync(int orderId) {
        var replica = _replicaConnections[Random.Shared.Next(_replicaConnections.Count)];
        
        using (var context = new OrderContext(replica)) {
            return await context.Orders.FindAsync(orderId);
        }
    }
    
    // Read-After-Write Consistency
    // Guarantee: Client sees their own writes immediately
    public async Task<Order> CreateAndGetOrderAsync(Order order) {
        // Write to primary
        using (var writeContext = new OrderContext(_primaryConnection)) {
            await writeContext.Orders.AddAsync(order);
            await writeContext.SaveChangesAsync();
        }
        
        // Read from primary (guarantees seeing own write)
        using (var readContext = new OrderContext(_primaryConnection)) {
            return await readContext.Orders.FindAsync(order.Id);
        }
    }
}

// Consistency tradeoffs
// Strong: Slow, complex, strongly consistent
// Eventual: Fast, simple, temporarily inconsistent
// Hybrid: Most operations eventual, critical operations strong
```

### 5. Migration Strategies

```csharp
// Migrating from monolith to sharded database

// Phase 1: Dual writes (write to both old and new)
public async Task CreateOrderAsync(Order order) {
    // Write to old database
    await _oldDb.Orders.AddAsync(order);
    
    // Write to new sharded database
    var shard = GetShard(order.CustomerId);
    await _shardedDb[shard].Orders.AddAsync(order);
    
    await Task.WhenAll(
        _oldDb.SaveChangesAsync(),
        _shardedDb[shard].SaveChangesAsync()
    );
}

// Phase 2: Migrate existing data
public async Task MigrateOrdersAsync() {
    var allOrders = await _oldDb.Orders.ToListAsync();
    
    var ordersByCustomer = allOrders.GroupBy(o => o.CustomerId);
    
    foreach (var customerOrders in ordersByCustomer) {
        var shard = GetShard(customerOrders.Key);
        
        foreach (var order in customerOrders) {
            await _shardedDb[shard].Orders.AddAsync(order);
        }
        
        await _shardedDb[shard].SaveChangesAsync();
    }
}

// Phase 3: Read from new, write to both
public async Task<List<Order>> GetOrdersAsync(int customerId) {
    var shard = GetShard(customerId);
    return await _shardedDb[shard].Orders
        .Where(o => o.CustomerId == customerId)
        .ToListAsync();
}

// Phase 4: Deprecate old database
// After everything verified in sharded system, drop old DB
```

### 6. Monitoring and Alerting

```csharp
// Monitor replication lag
public class ReplicationMonitor : BackgroundService {
    protected override async Task ExecuteAsync(CancellationToken cancellationToken) {
        while (!cancellationToken.IsCancellationRequested) {
            foreach (var replica in _replicaConnections) {
                try {
                    var lag = await MeasureReplicationLagAsync(replica);
                    
                    if (lag > TimeSpan.FromSeconds(10)) {
                        await _alertService.SendAlertAsync(
                            $"High replication lag: {lag.TotalSeconds}s",
                            AlertLevel.Warning
                        );
                    }
                } catch (Exception ex) {
                    await _alertService.SendAlertAsync(
                        $"Replica down: {ex.Message}",
                        AlertLevel.Critical
                    );
                }
            }
            
            await Task.Delay(TimeSpan.FromSeconds(30), cancellationToken);
        }
    }
}

// Monitor shard balance
public class ShardBalanceMonitor {
    public async Task CheckShardSizeAsync() {
        var sizes = new Dictionary<int, long>();
        
        for (int i = 1; i <= _shardCount; i++) {
            var size = await GetShardSizeAsync(i);
            sizes[i] = size;
        }
        
        var avgSize = sizes.Values.Average();
        var maxSize = sizes.Values.Max();
        
        if (maxSize > avgSize * 2) {
            await _alertService.SendAlertAsync(
                $"Shard imbalance: {maxSize / avgSize}x average",
                AlertLevel.Warning
            );
        }
    }
}
```

---

## Interview Questions

### Q1: When would you shard vs replicate?

**STAR Answer:**

**Situation:** System growing. 10M customers, single primary bottlenecked.

**Task:** Scale database.

**Action:**
- Replication: Read-heavy? Add replicas (read scale)
- Sharding: Write-heavy or data too large? Shard by customer (write and storage scale)
- Chose sharding because:
  - Writes were bottleneck
  - Data wouldn't fit in single server
  - Customer queries are shard-local

**Result:** 10x write throughput.

---

### Q2: How do you handle migration to sharded system?

**STAR Answer:**

**Situation:** Moving from monolith to sharded architecture. Can't go offline.

**Task:** Zero-downtime migration.

**Action:**
- Phase 1: Dual write (new and old)
- Phase 2: Migrate historical data
- Phase 3: Read from new, write to both
- Phase 4: Drop old database after verification

**Result:** Zero downtime, rollback possible at each stage.

---

## Key Takeaways

1. **Vertical scaling** hits limits, **horizontal** scales infinitely
2. **Sharding** for write scale and data size
3. **Replication** for read scale
4. **Polyglot persistence** uses right tool for each pattern
5. **Strong consistency** slow, **eventual** fast
6. **Replication lag** is reality, must design around it
7. **Migration** requires phases, dual writes, verification
8. **Monitoring** critical for distributed data systems

---

**Part 5 Complete! Ready for Parts 6-8!**
