# Chapter 4: Database Fundamentals – Designing for Correctness & Scale

Navigation: [← Prev: Chapter 3: Deployment Infrastructure](./ch03-deployment-infrastructure.md) · [Next → Chapter 5: REST API Principles](./ch05-rest-api-principles.md)

**Time Estimate:** 4–5 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 3 (Deployment Infrastructure), Chapter 1 (Environment Setup)

---

## 🎯 Learning Objectives

By the end of this chapter, you will:

1. ✅ Design relational schemas using normalization and intentional denormalization trade-offs
2. ✅ Implement ACID transactions with appropriate isolation levels and deadlock prevention
3. ✅ Create effective indexes and diagnose slow queries using execution plans
4. ✅ Plan data migration strategies (expand → migrate → contract) with zero downtime
5. ✅ Understand replication, failover, and backup strategies for production databases
6. ✅ Apply caching hierarchy (Redis, CDN, in-memory) to reduce database load

> 💡 Quick Tip: Database design is about balancing **correctness** (ACID guarantees), **performance** (indexes, caching), and **operability** (migrations, monitoring).

> 💡 Quick Tip: Database design is about balancing **correctness** (ACID guarantees), **performance** (indexes, caching), and **operability** (migrations, monitoring).

---

## 🤔 Fun Conceptual Questions

### Q1: What happens if you forget to add an index on a frequently searched column?

**The Scenario:**
You have an `Orders` table with 1 million rows. Every customer detail page does this:

```sql
SELECT * FROM Orders WHERE CustomerId = @customerId
```

**Without Index:**
```
Query Plan: Table Scan
├─ Read all 1,000,000 rows sequentially
├─ Check each row: does CustomerId match?
├─ For 100 concurrent users: 100 × 1,000,000 = 100 million row checks!
├─ I/O: ~4 seconds per query
└─ Result: Customer detail page takes 4+ seconds 😱
```

**With Index:**
```
Query Plan: Index Seek
├─ B-Tree lookup: O(log n) ~20 comparisons
├─ Locate matching rows directly
├─ I/O: ~5 milliseconds per query
└─ Result: Customer detail page takes <50ms ⚡
```

**The Math:**
```
1M rows, no index: ~4 seconds (table scan of every row)
1M rows, with index: ~5ms (binary search in B-tree)

Speed improvement: 4000ms ÷ 5ms = 800x faster! 🚀
```

**Why This Matters:**
- One missing index can bring your entire application to a crawl
- Indexes grow naturally; you must **monitor and maintain** them
- Unused indexes also hurt write performance (must update index on INSERT/UPDATE)

---

### Q2: Why do transactions sometimes "deadlock" and how do you prevent them?

**The Scenario:**
Two requests try to transfer money between accounts simultaneously:

```
Request #1: Transfer $100 from Account A → Account B
Request #2: Transfer $100 from Account B → Account A

Both run at the same time:

Time | Request #1 | Request #2
-----|-----------|----------
1    | Lock Account A (acquire) | Lock Account B (acquire)
2    | Try to lock Account B (WAIT) | Try to lock Account A (WAIT)
3    | ... waiting ... | ... waiting ...
4    | DEADLOCK! Circular wait detected ❌ | DEADLOCK! Circular wait detected ❌
```

**Visual Deadlock:**
```
Request #1          Request #2
    │                   │
    ├─ Locks Account A   │
    │                    │
    │               Locks Account B
    │                    │
    └─ Waits for B ←──┐  │
                       │  │
    ┌────────────────→ └─ Waits for A ❌ DEADLOCK!
    │
```

**Prevention Strategies:**

**1. Lock Ordering (Best Practice):**
```csharp
// Always lock accounts in the same order: lowest ID first
var fromId = Math.Min(accountA.Id, accountB.Id);
var toId = Math.Max(accountA.Id, accountB.Id);

using var txn = await db.Database.BeginTransactionAsync();

// Always acquire in same order → No deadlock!
var from = await db.Accounts.FirstAsync(a => a.Id == fromId);
from.Balance -= 100;

var to = await db.Accounts.FirstAsync(a => a.Id == toId);
to.Balance += 100;

await db.SaveChangesAsync();
await txn.CommitAsync();
```

**2. Retry with Backoff:**
```csharp
var retries = 0;
while (retries < 3)
{
    try
    {
        await TransferMoneyAsync(accountA, accountB);
        break;
    }
    catch (DbUpdateException ex) when (ex.InnerException?.Message.Contains("deadlock") == true)
    {
        retries++;
        await Task.Delay(TimeSpan.FromMilliseconds(100 * (retries * retries))); // Exponential backoff
    }
}
```

**Why Deadlocks Happen:**
- Multiple transactions compete for same resources in different order
- Lock escalation: row locks → page locks → table locks

**Best Practices:**
- Always acquire locks in the same order
- Keep transactions short (<200ms)
- Use appropriate isolation level (minimize lock duration)
- Monitor deadlock metrics and alerts

---

## 📋 Prerequisites Recap

- **Chapter 3 (Deployment Infrastructure):** You understand how applications connect to databases through connection pooling and network isolation.
- **Chapter 1 (Environment Setup):** You have Docker running so you can spin up SQL Server or PostgreSQL containers for hands-on practice.

---

- **Chapter 1 (Environment Setup):** You have Docker running so you can spin up SQL Server or PostgreSQL containers for hands-on practice.

---

Modern commerce systems live or die by the quality of their data tier. This chapter focuses on modeling techniques, transactional guarantees, and operational guardrails that keep reads fast, writes safe, and migrations predictable.

---

## 4.1 Core Concepts: Relational Design

### What Makes Good Database Design?

Good database design balances three sometimes-conflicting goals:

```mermaid
graph TD
    A[Database Design Goals] --> B[Correctness - ACID]
    A --> C[Performance - Speed]
    A --> D[Operability - Maintenance]
    
    B --> E["Transactions<br/>Constraints<br/>Referential Integrity"]
    C --> F["Indexes<br/>Denormalization<br/>Caching"]
    D --> G["Easy migrations<br/>Clear schemas<br/>Monitoring"]
    
    style B fill:#90EE90
    style C fill:#87CEEB
    style D fill:#FFD700
```

**The Trade-Off Matrix:**

| Aspect | Normalize (3NF) | Denormalize | Impact |
|--------|------------------|------------|--------|
| **Correctness** | ✅ Enforced (no duplication) | ⚠️ Manual consistency | Data integrity risk |
| **Read Performance** | ⚠️ Requires JOINs | ✅ Single table | Can be 10x faster |
| **Write Performance** | ✅ Fast (single table) | ⚠️ Update multiple places | Can introduce bugs |
| **Storage** | ✅ Minimal | ⚠️ Duplication | Space cost vs time gain |

---

## 4.2 Normalization vs Denormalization

### Normalization: Rules to Prevent Redundancy

Normalization eliminates **data duplication** by breaking tables into smaller, related tables.

**Example: Denormalized (Bad)**
```
Orders Table
ID | CustomerID | CustomerName | CustomerEmail  | ProductId | ProductName | Price
1  | 101        | John Smith   | john@email.com | 501       | Laptop      | 999
2  | 101        | John Smith   | john@email.com | 502       | Mouse       | 25

❌ Problems:
- CustomerName duplicated in every order (takes space)
- If John changes email, must update multiple rows
- Prone to inconsistency (typos in name across rows)
```

**Normalized (Good - 3NF)**
```
Customers Table
ID  | Name       | Email
101 | John Smith | john@email.com

Orders Table
ID | CustomerID | PlacedOn
1  | 101        | 2024-01-15
2  | 101        | 2024-01-20

OrderItems Table
ID | OrderId | ProductId | Quantity
1  | 1       | 501       | 1
2  | 2       | 502       | 1

Products Table
ID  | Name   | Price
501 | Laptop | 999
502 | Mouse  | 25

✅ Benefits:
- Each fact stored once (single source of truth)
- Update email once → reflected everywhere
- Reduces storage
```

### When to Denormalize: Read-Heavy Analytics

For dashboards that do complex aggregations, denormalization can dramatically improve performance:

```sql
-- Normalized query (slow - multiple JOINs)
SELECT 
    c.Name,
    COUNT(o.Id) as OrderCount,
    SUM(oi.Quantity * p.Price) as TotalSpent
FROM Customers c
LEFT JOIN Orders o ON c.Id = o.CustomerId
LEFT JOIN OrderItems oi ON o.Id = oi.OrderId
LEFT JOIN Products p ON oi.ProductId = p.Id
GROUP BY c.Id, c.Name;

-- Execution: 4 table JOINs = potentially slow


-- Denormalized materialized view (fast - one table)
CREATE MATERIALIZED VIEW CustomerMetrics AS
SELECT 
    CustomerId,
    CustomerName,
    OrderCount,
    TotalSpent
FROM CustomerMetrics_Cache;

-- Refreshed nightly: 
-- INSERT INTO CustomerMetrics_Cache
-- SELECT c.Id, c.Name, COUNT(*), SUM(...)
-- FROM Customers c ...

-- Query: Single table read = fast!
SELECT * FROM CustomerMetrics_Cache WHERE CustomerName = 'John Smith';
```

---

## 4.3 ACID Transactions & Isolation Levels

### ACID: The Four Guarantees

```
A = Atomicity  : All or nothing (complete transaction or rollback)
C = Consistency: Valid state before & after (constraints enforced)
I = Isolation  : Concurrent txns don't interfere
D = Durability : Committed data survives crashes
```

**Example: Bank Transfer**

```csharp
// ACID Guarantee
public async Task TransferAsync(int fromId, int toId, decimal amount)
{
    try
    {
        await using var txn = await db.Database.BeginTransactionAsync();
        
        // A = Atomicity: All or nothing
        var from = await db.Accounts.FirstAsync(a => a.Id == fromId);
        from.Balance -= amount;
        
        var to = await db.Accounts.FirstAsync(a => a.Id == toId);
        to.Balance += amount;
        
        // C = Consistency: Verify invariant (total money unchanged)
        if (from.Balance < 0)
            throw new InvalidOperationException("Insufficient funds");
        
        await db.SaveChangesAsync();
        await txn.CommitAsync();  // D = Durability: Persisted to disk
        
        // ✅ If we reach here: ACID guarantees met!
    }
    catch (Exception ex)
    {
        // I = Isolation: Other txns never saw partial state
        // Transaction automatically rolled back
        throw;
    }
}

// Without transactions:
// Crash after "from.Balance -= 100" but before "to.Balance += 100"
// Result: Money lost! 😱
```

### Isolation Levels: Trade-Off Between Consistency & Performance

```mermaid
graph TD
    A[Isolation Level] --> B[Read Uncommitted<br/>Dirty reads allowed]
    A --> C[Read Committed<br/>Default, safe for most]
    A --> D[Repeatable Read<br/>More consistent]
    A --> E[Serializable<br/>Strongest, slowest]
    
    B --> B2["Risk: See uncommitted<br/>data that rolls back"]
    C --> C2["Good default:<br/>See committed only"]
    D --> D2["Snapshot isolation:<br/>Consistent view"]
    E --> E2["Serialize all txns:<br/>No concurrency"]
    
    style C fill:#90EE90
    style E fill:#FFB6C6
```

**When to Use Each:**

| Level | Default In | Use When | Risk |
|-------|-----------|----------|------|
| **Read Committed** | SQL Server | General CRUD | Non-repeatable read (value changed mid-txn) |
| **Snapshot** | PostgreSQL | Long analytical reads | Extra tempdb usage |
| **Repeatable Read** | MySQL | Need consistency within txn | Phantom rows (new rows inserted) |
| **Serializable** | Few systems | Money transfers, inventory | Very slow (predicate locks) |

**Example: Isolation Level Impact**

```sql
-- Scenario: Check balance then withdraw
SET TRANSACTION ISOLATION LEVEL READ COMMITTED;  -- Default

BEGIN TRAN;
SELECT Balance FROM Accounts WHERE Id = 1;  -- Result: $1000
-- ... time passes, another txn withdraws $500 ...
WITHDRAW 100;  -- Succeeds
COMMIT;

-- Result: Someone might have low balance (non-repeatable read)
-- But this is OK for most applications!


-- For inventory: need stronger isolation
SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;

BEGIN TRAN;
SELECT AvailableStock FROM Products WHERE Id = 'LAPTOP';
-- No other txn can modify this row until we commit
IF AvailableStock >= @quantity
    UPDATE Products SET AvailableStock -= @quantity;
COMMIT;

-- Result: No overselling possible!
```

---

## 4.4 Indexes: The Performance Multiplier

### Index Basics

An **index** is a sorted data structure (B-tree) that speeds up lookups:

```
Without Index: Table Scan
┌─────────────────────────────┐
│ Row 1: CustomerId = 205     │
│ Row 2: CustomerId = 101     │  ← Linear scan through
│ Row 3: CustomerId = 303     │     all 1M rows!
│ ...                         │
│ Row 1,000,000: CustomerId = 442 │
└─────────────────────────────┘
Time: ~4 seconds for 1M rows


With Index: B-Tree Lookup
                    [100-500]
                   /          \
            [100-250]        [250-500]
             /      \        /       \
         [101-150] ... [301-350] ...
            │
            Row 2: CustomerId = 101 ✓ Found!
            
Time: ~5ms (binary search, ~20 comparisons)
```

### Types of Indexes

```csharp
// 1. Single Column Index (Most Common)
// Used for: WHERE clause, JOINs, ORDER BY
CREATE INDEX idx_customers_email ON Customers(Email);
// Now this is fast: SELECT * FROM Customers WHERE Email = 'john@email.com'

// 2. Composite Index (Multiple Columns)
// Used for: WHERE col1 AND col2 AND col3
CREATE INDEX idx_orders_customer_date ON Orders(CustomerId, PlacedOn);
// Optimizes: WHERE CustomerId = 101 AND PlacedOn > '2024-01-01'

// 3. Covering Index (Includes Extra Columns)
// Used for: SELECT without table lookup
CREATE INDEX idx_orders_covering ON Orders(CustomerId) INCLUDE (Total, Status);
// Now SELECT Total, Status doesn't need to lookup table again!

// 4. Unique Index (Enforces Uniqueness)
// Used for: Business rules (emails unique, product SKU unique)
CREATE UNIQUE INDEX idx_products_sku ON Products(SKU);
// Prevents: INSERT same SKU twice

// 5. Filtered Index (Partial Index)
// Used for: WHERE only active/recent rows
CREATE INDEX idx_orders_recent ON Orders(CustomerId) WHERE PlacedOn > '2024-01-01';
// Smaller index = faster inserts, faster scans of recent orders
```

### Index Maintenance

```sql
-- Check index fragmentation
SELECT 
    index_name = i.name,
    fragmentation_pct = ps.avg_fragmentation_in_percent,
    action = CASE 
        WHEN ps.avg_fragmentation_in_percent < 5 THEN 'None'
        WHEN ps.avg_fragmentation_in_percent < 30 THEN 'REORGANIZE'
        ELSE 'REBUILD'
    END
FROM sys.dm_db_index_physical_stats(DB_ID(), NULL, NULL, NULL, 'LIMITED') ps
JOIN sys.indexes i ON ps.object_id = i.object_id AND ps.index_id = i.index_id
WHERE ps.avg_fragmentation_in_percent > 5;

-- Rebuild fragmented index
ALTER INDEX idx_customers_email ON Customers REBUILD;  -- Online rebuild

-- Reorganize (less intensive, doesn't lock)
ALTER INDEX idx_orders_date ON Orders REORGANIZE;

-- Update statistics
UPDATE STATISTICS Customers;  -- Query optimizer uses stats to choose indexes
```

---

## 4.5 Transactions in Practice

### A Complete Example: Order Checkout

```csharp
public class CheckoutService
{
    private readonly OrderContext _db;
    
    public async Task<Order> CheckoutAsync(CheckoutRequest request)
    {
        using var activity = _activity.StartActivity("Checkout");
        activity?.SetTag("customer.id", request.CustomerId);
        activity?.SetTag("cart.items", request.Items.Count);
        
        await using var txn = await _db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
        
        try
        {
            // 1. Reserve inventory (prevent overselling)
            var order = new Order { CustomerId = request.CustomerId, Total = 0 };
            
            foreach (var item in request.Items)
            {
                // Lock product row for update
                var product = await _db.Products
                    .FromSqlRaw("SELECT * FROM Products WHERE Id = @id FOR UPDATE", 
                        new SqlParameter("@id", item.ProductId))
                    .FirstOrDefaultAsync();
                
                if (product?.AvailableStock < item.Quantity)
                    throw new OutOfStockException($"Only {product?.AvailableStock} left");
                
                product.AvailableStock -= item.Quantity;
                
                var orderItem = new OrderItem 
                { 
                    Order = order,
                    ProductId = item.ProductId,
                    Quantity = item.Quantity,
                    UnitPrice = product.Price
                };
                order.Items.Add(orderItem);
                order.Total += orderItem.Quantity * orderItem.UnitPrice;
            }
            
            // 2. Create order in database
            _db.Orders.Add(order);
            await _db.SaveChangesAsync();  // Inventory reserved, Order created
            
            // 3. Publish event (outbox pattern)
            var @event = new OrderCreatedEvent { OrderId = order.Id };
            _db.Outbox.Add(@event);
            await _db.SaveChangesAsync();
            
            // 4. Commit all changes atomically
            await txn.CommitAsync();
            
            activity?.SetStatus(ActivityStatusCode.Ok);
            return order;
        }
        catch (Exception ex)
        {
            // All changes automatically rolled back
            await txn.RollbackAsync();
            activity?.SetStatus(ActivityStatusCode.Error);
            activity?.RecordException(ex);
            throw;
        }
    }
}
```

---

## 4.6 Data Migration: Expand → Migrate → Contract

Databases in production can't have downtime. Here's the pattern:

**Scenario: Add `CreatedBy` column to track who created each order**

### Phase 1: Expand (Add New Schema)

```sql
-- Week 1: Add new column (backwards compatible)
ALTER TABLE Orders
ADD CreatedBy NVARCHAR(255) NULL;

-- ✅ Existing code still works (CreatedBy is NULL)
-- ✅ No locks on table
```

**Code:** Update application to write `CreatedBy` on new orders:
```csharp
var order = new Order 
{ 
    CreatedBy = User.Identity.Name,  // New field
    ...
};
await _db.SaveChangesAsync();
```

### Phase 2: Migrate (Backfill Data)

```sql
-- Week 2: Backfill historical data asynchronously
DECLARE @batchSize = 1000;
DECLARE @totalRows = (SELECT COUNT(*) FROM Orders WHERE CreatedBy IS NULL);

WHILE @totalRows > 0
BEGIN
    UPDATE TOP(@batchSize) Orders
    SET CreatedBy = 'system'  -- Default for old records
    WHERE CreatedBy IS NULL
    AND Id IN (SELECT TOP(@batchSize) Id FROM Orders WHERE CreatedBy IS NULL);
    
    WAITFOR DELAY '00:00:01';  -- Don't hammer the database
    SET @totalRows = @@ROWCOUNT;
    
    -- Log progress in monitoring system
    PRINT CONCAT('Backfilled ', @batchSize, ' rows. Remaining: ', @totalRows);
END

-- Once backfill complete: Add constraint
ALTER TABLE Orders
ALTER COLUMN CreatedBy NVARCHAR(255) NOT NULL;
```

### Phase 3: Contract (Cleanup)

```sql
-- Week 3: Remove old column (if replacing legacy field)
-- After verifying all code reads from CreatedBy
ALTER TABLE Orders
DROP COLUMN OldUserIdColumn;
```

**Timeline:**
```
Before: 0% apps use CreatedBy
Week 1: 100% apps write CreatedBy (expand)
Week 2: Backfill historical data (migrate)
Week 3: Remove legacy column (contract)
After: 100% apps use CreatedBy
```

---

## 4.7 Replication & Failover

### Primary-Replica Architecture

```mermaid
graph LR
    A[Application] --> |All writes| B["Primary<br/>SQL Server"]
    A --> |Read-only queries| C["Replica<br/>Read-only copy"]
    B --> |Stream changes<br/>WAL| C
    
    D["Monitoring<br/>Health checks"] --> |Detect failure| B
    D --> |Trigger failover| E["Failover<br/>Promote replica"]
    
    E --> |Point app to<br/>new primary| A
```

**Benefits:**
- ✅ **Read scaling:** Distribute reads across replicas
- ✅ **HA (High Availability):** Automatic failover if primary dies
- ✅ **RPO (Recovery Point Objective):** Replication lag determines data loss risk

**Monitoring Replica Lag:**

```csharp
public async Task<TimeSpan> GetReplicationLagAsync()
{
    var result = await _db.Database.SqlQueryRaw<int>(
        "SELECT ABS(DATEDIFF(SECOND, MAX(commit_time), SYSUTCDATETIME())) FROM sys.dm_tran_commit_table"
    ).FirstOrDefaultAsync();
    
    return TimeSpan.FromSeconds(result);
}

// Alert if lag > 30 seconds
if (replicationLag > TimeSpan.FromSeconds(30))
    _alerting.SendAlert("High replication lag!");
```

---

## Deep-Dive Topics

### Aggregate & Boundary Decisions
- Group data that changes together (Order + OrderLines, Customer + Addresses) so write operations can stay inside a single ACID boundary.
- Use **bounded contexts** to separate hot transactional tables from slower-moving reference data; communicate via change events or materialized views.
- Document invariants (`Order.Total = SUM(OrderLines.Total)`) and enforce them at the database level (constraints, computed columns) rather than relying solely on application logic.

### Multi-Model Strategy
- Mix storage engines deliberately: relational core for money flows, columnar warehouses (Synapse, Snowflake) for BI, search indexes (Elastic, Azure Cognitive Search) for free-text queries.
- When denormalizing into analytical stores, stamp every row with `source_version` and `sync_status` to trace lineage during audits.
- Apply cache hierarchy rules: Redis for hot keys (<5 min TTL), CDN/edge caches for read-only public data, and per-request in-memory caching for expensive calculation reuse.

### Migration & Deployment Choreography
- **Expand → Migrate → Contract**: add new columns/tables, backfill asynchronously, switch writers, then remove obsolete schema after verification.
- Feature flags should steer reads/writes toward the new schema while allowing instant rollback.
- Automate verification by comparing row counts, checksums, or query results between old and new structures before promoting changes.

## Data Flow Reference Architecture

```mermaid
flowchart LR
    Client[Web/API Client] --> API["API Layer (.NET)"]
    API --> Cache[(Redis Cache)]
    Cache -- miss --> Primary[(Primary Database)]
    Primary --> Replica[(Read Replica)]
    Replica --> Analytics[Analytics/BI]
    Primary --> ChangeFeed[Change Feed]
    ChangeFeed --> Search[Search Index]
    ChangeFeed --> Bus[Event Bus]
    Bus --> Workers[Background Workers]
```

- Keep transactional writes on the primary; offload read-only dashboards to replicas or analytical stores.
- A cache-hit-first strategy protects the database from thundering herds and gives sub-millisecond responses for hot keys.
- Change feeds (CDC, Debezium, SQL Stream) power downstream search indices or queues without poll-based jobs.

## Consistency, Availability, and Workload Patterns

1. **Bimodal workloads.** OLTP paths (checkout, profile updates) demand ACID guarantees; analytics can tolerate replicas with slight lag.
2. **Consistency spectrum.** Understand vendor defaults: SQL Server = read committed, PostgreSQL = MVCC with statement-level snapshots, Cosmos DB = tunable.
3. **Latency budgets.** Every additional cross-region hop adds ~80 ms. Use local replicas and stale reads for user dashboards.
4. **Hot partitions.** UUIDv7, snowflake IDs, or hash-based sharding prevent sequential keys from crushing a single page.
5. **Schema drift.** Migrations must be backward compatible; always deploy additive changes (new columns, views) before destructive ones.

## Practical Implementation Playbook

1. **Start with a contract.** Model aggregates (Order + OrderLines) to reduce distributed transactions.
2. **Normalize, then denormalize intentionally.** Keep OLTP core in 3NF; add materialized views for read-heavy UX.
3. **Version your schema.** Use EF Core migrations or Flyway; never apply ad-hoc `ALTER TABLE` in production.
4. **Protect writes with transactions.** Keep command handlers under 200 ms to avoid lock escalation.
5. **Instrument everything.** Track `deadlocks/sec`, `connection pool saturation`, and replica lag in Prometheus + Grafana.

```sql
BEGIN TRANSACTION;
UPDATE inventory
SET quantity = quantity - @reserved
WHERE sku = @sku
  AND quantity >= @reserved;

IF @@ROWCOUNT = 0
BEGIN
    ROLLBACK;
    RAISERROR ('Insufficient stock', 16, 1);
END
ELSE
BEGIN
    INSERT INTO inventory_audit(sku, reserved, correlation_id)
    VALUES(@sku, @reserved, @correlationId);
    COMMIT;
END;
```

```csharp
await using var activity = _activity.StartActivity("ReserveInventory");
await _dbContext.Database.CreateExecutionStrategy().ExecuteAsync(async () =>
{
    await using var txn = await _dbContext.Database.BeginTransactionAsync();

    var rows = await _dbContext.Database.ExecuteSqlRawAsync(
        "EXEC ReserveInventory @p0, @p1, @p2",
        sku, reservedQty, correlationId);

    if (rows == 0)
    {
        await txn.RollbackAsync();
        throw new InvalidOperationException("Insufficient stock");
    }

    await txn.CommitAsync();
});
```

## Write + Replication Timeline

```mermaid
sequenceDiagram
    participant API
    participant Pool as Connection Pool
    participant Primary
    participant Replica
    API->>Pool: Request connection
    Pool-->>API: Handle
    API->>Primary: Begin tx, insert order and audit row
    Primary-->>API: COMMIT OK
    Primary->>Replica: Stream WAL/CDC
    Replica-->>API: Replication status metrics
    API-->>Pool: Release connection
```

- Connection pools eliminate per-request TCP handshakes; monitor pool exhaustion under traffic spikes.
- WAL/CDC shipping should stay <2 seconds; beyond that, fail-over plans no longer meet RPO objectives.
- Surface replication lag via `/readyz` so read-only APIs can degrade gracefully.

## Hands-On Playbook

| Scenario | Steps | Validation |
|----------|-------|------------|
| Blue/green database deployment | 1) Create read replica, 2) Promote replica behind feature flag, 3) Drain writes from old primary | Compare checksum, monitor replication delay, run smoke tests |
| Hot partition mitigation | 1) Enable hash-based sharding or UUIDv7 keys, 2) Rebuild clustered index, 3) Update ORM key generation | Observe even page splits, verify latency drop in P95 metrics |
| Hybrid transactional/analytical processing (HTAP) | 1) Enable change feed (CDC/Debezium), 2) Stream to Kafka/Event Hubs, 3) Build materialized views/search index | Ensure downstream lag < SLA, reconcile counts nightly |

## Operational Checklist

- [ ] Enforce connection limits per service; otherwise noisy neighbors starve business-critical paths.
- [ ] Automate daily backups plus point-in-time recovery; store artifacts in a different region/storage account.
- [ ] Audit indexes quarterly. Drop unused ones, add covering indexes for top 10 slow queries.
- [ ] Configure query timeouts (`SqlCommand.CommandTimeout`, `DbContextOptionsBuilder.UseQueryTrackingBehavior`).
- [ ] Test failover: promote replica, re-point connection strings, verify data fidelity.

## Interesting Question Spotlight

- **Why can over-normalization hurt read performance?** From [`interesting-questions/ch04-interesting.md`](../../interesting-questions/ch04-interesting.md): extra JOINs multiply I/O and lock contention. Prefer denormalized projections (materialized views) for read-heavy dashboards.
- **What breaks if you remove a UNIQUE constraint?** Duplicate natural keys make reconciliation impossible and invalidate caching assumptions. Keep uniqueness enforced both in DB and code.

## Interview Alignment

- Use [`interviews/20-system-design-questions.md`](../../interviews/20-system-design-questions.md) question set to whiteboard replication + failover strategies; focus on RPO/RTO trade-offs.
- Practice “database fundamentals” portion of [`interviews/00-quick-reference-100-questions.md`](../../interviews/00-quick-reference-100-questions.md) to tighten terminology (ACID, isolation levels, indexing).
- Pair the change-management checklist above with scenario prompts in [`interviews/03-deployment-infrastructure.md`](../../interviews/03-deployment-infrastructure.md) to explain rollout sequencing.

## Labs & Further Practice

- [`labs/lab-09-monitoring/README.md`](../../labs/lab-09-monitoring/README.md) – extend dashboards with DB-specific KPIs (queue depth, replica lag, deadlocks per minute) and alert thresholds.
- [`labs/lab-06-full-production-deployment/README.md`](../../labs/lab-06-full-production-deployment/README.md) – implement blue/green deployment for Kestrel + nginx and verify database failover + migration choreography end-to-end.
- [`labs/lab-08-api-gateway/README.md`](../../labs/lab-08-api-gateway/README.md) – route read vs write traffic to different backend pools using gateway policies.

## Key Takeaways

- Treat data contracts as code; migrations, backups, and connection policies belong in version control.
- Split workloads by intent: transactional writes on primaries, read-heavy reporting on replicas or caches.
- Observability, not hope, proves that replication, failover, and retention targets are actually being met.

---

## 📝 Interview Prep

### Common Database Questions

| Question | Key Concept |
|----------|------------|
| **Explain normalization vs denormalization** | Trade-off: consistency vs performance |
| **Design the schema for an e-commerce platform** | Orders, OrderItems, Customers, Products with relationships |
| **Why would a query suddenly become slow?** | Missing index, stale statistics, or bad execution plan |
| **How do you handle concurrent updates safely?** | Transactions, locks, isolation levels |
| **What's the difference between COMMIT and ROLLBACK?** | ACID atomicity guarantee |
| **How would you scale read traffic?** | Read replicas, caching (Redis), materialized views |

---

### Detailed Answers

#### Q1: Explain Normalization vs Denormalization

**Answer:**

Normalization eliminates data duplication by breaking tables into smaller, related tables. Denormalization intentionally reintroduces redundancy for performance.

**Normalization (3NF):**
- ✅ Each fact stored once (single source of truth)
- ✅ Minimal storage
- ✅ Easy to maintain consistency
- ❌ Requires JOINs (slower for some queries)

**Denormalization:**
- ✅ Fast reads (no JOINs needed)
- ✅ Single table lookup
- ❌ Duplication requires manual consistency
- ❌ Updates are complex (must update multiple places)

**When to Use:**
- **Normalize:** Transactional systems (Orders, Customers) where consistency matters
- **Denormalize:** Analytics dashboards where speed matters and updates are infrequent

**STAR Example:**
> **Situation:** Customer dashboard was loading in 8 seconds despite powerful servers.
>
> **Task:** Reduce load time to <2 seconds without changing application architecture.
>
> **Action:** 
> - Analyzed query: 5 JOINs across Customers, Orders, OrderItems, Products tables
> - Created materialized view `CustomerMetrics` denormalizing frequently accessed fields
> - Scheduled nightly refresh from normalized tables
> - Added caching layer on top
>
> **Result:** Dashboard loads in <500ms, reduced database load by 60%, maintained data consistency through one-way sync.

---

#### Q2: Design an E-Commerce Database Schema

**Answer:**

Focus on core entities and relationships for Orders, Products, and Customers:

```sql
-- Core entities
CREATE TABLE Customers (
    Id INT PRIMARY KEY,
    Email NVARCHAR(255) UNIQUE NOT NULL,
    Name NVARCHAR(255) NOT NULL,
    CreatedOn DATETIME NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE Products (
    Id INT PRIMARY KEY,
    SKU NVARCHAR(50) UNIQUE NOT NULL,
    Name NVARCHAR(255) NOT NULL,
    Price DECIMAL(10,2) NOT NULL,
    AvailableStock INT NOT NULL,
    LastModified DATETIME NOT NULL DEFAULT SYSUTCDATETIME()
);

-- Orders aggregate
CREATE TABLE Orders (
    Id INT PRIMARY KEY IDENTITY,
    CustomerId INT NOT NULL FOREIGN KEY REFERENCES Customers(Id),
    PlacedOn DATETIME NOT NULL DEFAULT SYSUTCDATETIME(),
    Status NVARCHAR(50) NOT NULL DEFAULT 'Pending', -- Pending, Paid, Shipped
    Total DECIMAL(10,2) NOT NULL,
    
    -- Indexes for common queries
    INDEX idx_customer_date (CustomerId, PlacedOn),
    INDEX idx_status (Status)
);

CREATE TABLE OrderItems (
    Id INT PRIMARY KEY IDENTITY,
    OrderId INT NOT NULL FOREIGN KEY REFERENCES Orders(Id) ON DELETE CASCADE,
    ProductId INT NOT NULL FOREIGN KEY REFERENCES Products(Id),
    Quantity INT NOT NULL CHECK (Quantity > 0),
    UnitPrice DECIMAL(10,2) NOT NULL,
    
    INDEX idx_order (OrderId)
);

-- Audit trail
CREATE TABLE OrderAudit (
    Id INT PRIMARY KEY IDENTITY,
    OrderId INT NOT NULL,
    Status NVARCHAR(50) NOT NULL,
    ChangedOn DATETIME NOT NULL DEFAULT SYSUTCDATETIME(),
    ChangedBy NVARCHAR(255) NOT NULL
);

-- Key Constraints & Checks
ALTER TABLE Orders ADD CHECK (Total >= 0);
ALTER TABLE OrderItems ADD UNIQUE (OrderId, ProductId); -- Can't order same product twice
```

**Important Design Decisions:**
- `Order` aggregates `OrderItems` (one Order has many Items)
- ON DELETE CASCADE ensures orphaned items are deleted
- Indexes on frequently queried columns (customer, date, status)
- Audit trail for compliance

---

#### Q3: Why Did This Query Suddenly Get Slow?

**Answer:**

Several common causes:

**1. Missing or Broken Index**
```sql
-- Query: SELECT * FROM Orders WHERE Status = 'Pending'

-- Before: Query plan shows Table Scan (slow)
-- Add index:
CREATE INDEX idx_orders_status ON Orders(Status);

-- After: Query plan shows Index Seek (fast)
```

**2. Stale Statistics**
```sql
-- Query optimizer uses outdated row counts
-- Fix: Refresh statistics
UPDATE STATISTICS Orders;

-- In .NET:
using (var cmd = db.Database.GetDbConnection().CreateCommand())
{
    cmd.CommandText = "EXEC sp_updatestats";
    await cmd.ExecuteNonQueryAsync();
}
```

**3. Parameter Sniffing (SQL Server)**
```sql
-- Query: SELECT * FROM Orders WHERE CustomerId = @customerId

-- SQL Server compiles optimal plan for first parameter
-- If first call: @customerId = 1 (1 order) → uses index seek
-- Second call: @customerId = 999 (1M orders) → still uses index seek = SLOW!

-- Fix: Recompile hint
SELECT * FROM Orders WHERE CustomerId = @customerId OPTION (RECOMPILE);

-- Or disable parameter sniffing temporarily
ALTER DATABASE MyDb SET QUERY_STORE = ON;
ALTER DATABASE MyDb SET QUERY_STORE (OPERATION_MODE = READ_WRITE);
```

**4. Too Many Concurrent Queries (Connection Pool Exhaustion)**
```csharp
// All connections in use → new requests wait
// Fix: Monitor connection pool
var stats = _db.Database.GetConnectionPool();
var poolSize = stats.Count; // Current connections

// Increase pool size if needed:
optionsBuilder.UseSqlServer(
    connectionString,
    options => options.CommandTimeout(30)
);
```

**Diagnostic Workflow:**
1. **Capture the slow query** from logs
2. **Run EXPLAIN/execution plan** to see operations
3. **Check index fragmentation** (> 30% = rebuild)
4. **Refresh statistics** and retest
5. **Monitor metrics** (connection count, wait types, deadlocks)

---

#### Q4: How Do You Handle Concurrent Updates Safely?

**Answer:**

Use transactions with appropriate isolation levels:

```csharp
public async Task UpdateInventoryAsync(int productId, int reserved)
{
    // Start transaction with highest isolation needed
    using var txn = await _db.Database.BeginTransactionAsync(
        IsolationLevel.Serializable);  // Prevent overselling
    
    try
    {
        // Lock the product row until transaction ends
        var product = await _db.Products
            .FromSqlRaw("SELECT * FROM Products WHERE Id = @id", 
                new SqlParameter("id", productId))
            .FirstOrDefaultAsync();
        
        if (product.AvailableStock < reserved)
            throw new OutOfStockException();
        
        product.AvailableStock -= reserved;
        await _db.SaveChangesAsync();
        await txn.CommitAsync();
    }
    catch
    {
        await txn.RollbackAsync();
        throw;
    }
}

// Result: No race conditions, inventory always consistent
```

**Isolation Levels:**
- **Read Committed** (default): Prevent dirty reads (good for most apps)
- **Serializable**: Prevent all anomalies (needed for money/inventory)

---

#### Q5: How Would You Scale Read Traffic?

**Answer:**

Multiple layers of caching:

```csharp
// Layer 1: Redis Cache
var cachedProduct = await _cache.GetAsync<Product>($"product:{id}");
if (cachedProduct == null)
{
    // Cache miss: fall through to database
    var product = await _db.Products.FirstAsync(p => p.Id == id);
    await _cache.SetAsync($"product:{id}", product, TimeSpan.FromHours(1));
    return product;
}
return cachedProduct;

// Layer 2: Read Replicas
var replica = GetRandomReplica();
var orders = await replica.Orders.ToListAsync();  // Read from replica

// Layer 3: Materialized Views (for dashboards)
CREATE MATERIALIZED VIEW CustomerSummary AS
SELECT CustomerId, COUNT(*) as OrderCount, SUM(Total) as LifetimeValue
FROM Orders
GROUP BY CustomerId;

// Scheduled refresh (nightly):
REFRESH MATERIALIZED VIEW CustomerSummary;

// Layer 4: Columnar Indexes (SQL Server)
CREATE COLUMNSTORE INDEX ix_orders_cs ON Orders
WHERE PlacedOn > DATEADD(MONTH, -12, SYSUTCDATETIME());
// Analytics queries 100x faster!
```

---

### STAR Interview Template

**Situation:** Describe a real or hypothetical problem
- Example: "Our order processing took 30 seconds during holiday peak traffic"

**Task:** What goal did you have?
- Example: "Reduce to <5 seconds while maintaining data consistency"

**Action:** What specific steps did you take?
- Example: "Added Serializable isolation, created covering index on OrderId, implemented circuit breaker to downstream payment service"

**Result:** What measurable outcome?
- Example: "Processed 5x more orders, reduced order timeout errors from 3% to <0.1%, maintained ACID guarantees"

---

## ⚠️ Common Pitfalls

### Pitfall 1: Missing Indexes on Foreign Keys

```sql
-- ❌ Bad: Orders joins to Customers on CustomerId, but no index
CREATE TABLE Orders (
    Id INT PRIMARY KEY,
    CustomerId INT,  -- No index!
    ...
);

-- Every JOIN scans all order rows → O(n) = slow!

-- ✅ Good: Index on foreign key
CREATE INDEX idx_orders_customer ON Orders(CustomerId);

-- Now JOIN is fast: O(log n) with index seek
```

---

### Pitfall 2: Long-Running Transactions

```csharp
// ❌ Bad: Transaction holds locks for 10 seconds
using var txn = await _db.Database.BeginTransactionAsync();
var order = await _db.Orders.FirstAsync(o => o.Id == id);

// ... 10 seconds of user input / API calls ...
await _externalPaymentService.ChargeAsync(order.Total);

// ... meanwhile, other txns wait for lock on Orders row ...

await _db.SaveChangesAsync();
await txn.CommitAsync();  // Finally released

// ✅ Good: Minimal lock duration
var order = await _db.Orders.FirstAsync(o => o.Id == id);

// Lock released here (outside txn)

await using var txn = await _db.Database.BeginTransactionAsync();
// ... short operation ...
order.Status = "Charged";
await _db.SaveChangesAsync();
await txn.CommitAsync();
```

**Rule:** Keep transactions <200ms to avoid lock escalation and deadlocks.

---

### Pitfall 3: No Backup & Recovery Plan

```sql
-- ❌ Bad: No backups
-- Database crashes → Data lost forever

-- ✅ Good: Automated backups with PITR
-- Daily full backup + hourly transaction log backups
-- Can restore to any point in last 30 days

-- Verification: Test restore weekly!
RESTORE DATABASE Orders_Test FROM DISK = 'backup_orders_20240101.bak';
```

---

### Pitfall 4: Ignoring Replication Lag

```csharp
// ❌ Bad: Write and immediately read from replica
await _db.Orders.AddAsync(order);
await _db.SaveChangesAsync();  // Commit to primary

var confirmedOrder = await _readReplica.Orders
    .FirstAsync(o => o.Id == order.Id);  // Replica may not have it yet!

// ✅ Good: Read from primary after write
await _db.Orders.AddAsync(order);
await _db.SaveChangesAsync();  // Commit to primary

var confirmedOrder = await _db.Orders  // Read from primary
    .FirstAsync(o => o.Id == order.Id);
```

---

## 🧪 Hands-On Practice

### Lab: Database Performance Tuning

**Location:** `labs/lab-11-database-observability/`

**What you'll do:**
1. Create normalized schema for e-commerce
2. Run slow query without indexes (observe 4-second latency)
3. Add covering index (drops to 5ms)
4. Monitor replication lag and failover
5. Backfill data safely without downtime

**Time:** 90 minutes | **Difficulty:** 🟡 Intermediate

---

## ➡️ Next Steps

**Chapter 5: REST API Principles**

You now understand the data tier. Next, we'll design the API contracts and protocols that expose this data safely and efficiently.

**What's coming:**
- ✅ HTTP methods and idempotency
- ✅ Status codes and error handling  
- ✅ API versioning and breaking changes
- ✅ Gateway patterns and rate limiting

📂 [Continue to Chapter 5 →](./ch05-rest-api-principles.md)
