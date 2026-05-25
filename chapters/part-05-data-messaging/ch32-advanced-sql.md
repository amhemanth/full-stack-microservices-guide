# Chapter 32: Advanced SQL and Query Optimization

**Time to Read:** 4-5 hours  
**Difficulty:** 🔴 Advanced  
**Prerequisites:** Ch 1-31  
**Labs:** Lab 39 | Estimated Time: 6-7 hours

---

## Chapter Overview

SQL is the bottleneck. 95% of performance issues stem from database queries. This chapter covers execution plans, indexing strategies, query optimization, and when to denormalize. Understanding these fundamentals prevents 90% of production database incidents.

---

## Learning Objectives

1. **Design** efficient database schemas with proper indexing
2. **Implement** optimized queries using execution plans
3. **Apply** query patterns for complex relationships
4. **Explain** when to denormalize vs normalize
5. **Troubleshoot** slow queries and deadlocks
6. **Optimize** query performance across scale

---

## Core Topics

### 1. Execution Plans

```sql
-- Execution plan shows how SQL Server executes query
-- Key: Table Scan = bad, Index Seek = good

-- Table Scan (slow - reads every row)
SELECT * FROM Orders WHERE CustomerId = 123;

-- Without index on CustomerId, SQL must scan entire table
-- Cost: 100,000 rows * read time = slow

-- Solution: Add index
CREATE INDEX IX_Orders_CustomerId ON Orders(CustomerId);

-- Now uses Index Seek (fast)
SELECT * FROM Orders WHERE CustomerId = 123;

-- C# equivalent
var orders = context.Orders
    .Where(o => o.CustomerId == 123)
    .ToList();

// Bad: EF generates table scan query if no index
var customer = context.Customers.Find(123);
var orders = customer.Orders;  // Lazy load, multiple queries

// Good: Explicit include
var customer = context.Customers
    .Include(c => c.Orders)
    .FirstOrDefault(c => c.Id == 123);
```

### 2. Query Optimization Patterns

```sql
-- Pattern 1: Aggregation with GROUP BY
-- Problem: Missing index on grouping column

-- Bad: Scans entire Orders table
SELECT CustomerId, COUNT(*) as OrderCount, SUM(Amount) as TotalAmount
FROM Orders
GROUP BY CustomerId;

-- Good: Index on CustomerId makes grouping fast
CREATE INDEX IX_Orders_CustomerId ON Orders(CustomerId);

-- With included columns for aggregation (covering index)
CREATE INDEX IX_Orders_CustomerId 
    ON Orders(CustomerId) 
    INCLUDE(Amount);  -- Amount included in index, no table lookup needed


-- Pattern 2: Pagination (large datasets)
-- Bad: Skips rows, scans entire table
SELECT * FROM Orders
ORDER BY Id
OFFSET 1000000 ROWS
FETCH NEXT 10 ROWS ONLY;

-- Better: Seek-based pagination (keyset pagination)
SELECT * FROM Orders
WHERE Id > @lastId  -- Last ID from previous page
ORDER BY Id
FETCH NEXT 10 ROWS ONLY;

// C# equivalent
public async Task<List<OrderDto>> GetOrdersAsync(int pageSize, int? afterId = null) {
    var query = context.Orders.AsQueryable();
    
    if (afterId.HasValue) {
        query = query.Where(o => o.Id > afterId.Value);
    }
    
    return await query
        .OrderBy(o => o.Id)
        .Take(pageSize)
        .ToListAsync();
}


-- Pattern 3: EXISTS for existence check
-- Bad: Returns all matching rows
SELECT CustomerId FROM Orders WHERE CustomerId IN (
    SELECT Id FROM Customers WHERE Status = 'Active'
);

-- Good: EXISTS stops at first match
SELECT CustomerId FROM Orders WHERE EXISTS (
    SELECT 1 FROM Customers WHERE Customers.Id = Orders.CustomerId 
        AND Status = 'Active'
);


-- Pattern 4: Window functions for ranking
-- Find top 3 orders per customer
SELECT CustomerId, OrderAmount, 
    ROW_NUMBER() OVER (PARTITION BY CustomerId ORDER BY OrderAmount DESC) as Rank
FROM Orders
WHERE OrderAmount > 100;

// C#
var topOrdersPerCustomer = context.Orders
    .Where(o => o.Amount > 100)
    .GroupBy(o => o.CustomerId)
    .SelectMany(g => g
        .OrderByDescending(o => o.Amount)
        .Take(3)
    )
    .ToList();
```

### 3. Index Strategies

```sql
-- Index types and when to use them

-- B-Tree index (default, best for range queries)
CREATE INDEX IX_Orders_CreatedAt ON Orders(CreatedAt);

-- Good for: 
-- - Range queries: WHERE CreatedAt >= @date
-- - Sorting: ORDER BY CreatedAt
-- - Grouping: GROUP BY CreatedAt

-- Covering index (include non-key columns)
CREATE INDEX IX_Orders_CustomerId_Amount 
    ON Orders(CustomerId) 
    INCLUDE(Amount, Status, CreatedAt);

-- Query can be served entirely from index (no table lookup)
SELECT CustomerId, SUM(Amount)
FROM Orders
GROUP BY CustomerId;

-- Composite index (multiple columns)
CREATE INDEX IX_Orders_Customer_Date 
    ON Orders(CustomerId, CreatedAt);

-- Good for WHERE CustomerId = X AND CreatedAt > Y
-- Order matters! Put most selective column first

-- Hash index (exact matches only)
CREATE INDEX IX_Orders_OrderNumber ON Orders(OrderNumber);

// C# indexes via EF
modelBuilder.Entity<Order>()
    .HasIndex(o => o.CustomerId)
    .HasName("IX_Orders_CustomerId");

modelBuilder.Entity<Order>()
    .HasIndex(o => new { o.CustomerId, o.CreatedAt })
    .HasName("IX_Orders_Customer_Date");

// Foreign key index (automatic, but verify)
modelBuilder.Entity<Order>()
    .HasOne(o => o.Customer)
    .WithMany(c => c.Orders)
    .HasForeignKey(o => o.CustomerId)
    .HasConstraintName("FK_Orders_Customers");
```

### 4. Denormalization Patterns

```sql
-- Problem: Complex joins slow down common queries
-- Solution: Denormalize (store redundantly)

-- Normalized
SELECT o.Id, o.Amount, c.Name, c.Email, p.ProductName
FROM Orders o
JOIN Customers c ON o.CustomerId = c.Id
JOIN Products p ON o.ProductId = p.Id
WHERE o.CreatedAt > @date;

-- Multiple joins on every query = slow

-- Denormalized approach
ALTER TABLE Orders ADD CustomerName NVARCHAR(100);
ALTER TABLE Orders ADD CustomerEmail NVARCHAR(100);
ALTER TABLE Orders ADD ProductName NVARCHAR(100);

-- Now: Single table query
SELECT Id, Amount, CustomerName, CustomerEmail, ProductName
FROM Orders
WHERE CreatedAt > @date;

-- Tradeoff: Faster reads, slower writes (maintain denormalized data)

// C# materialized view approach
public class OrderSummaryView {
    public int Id { get; set; }
    public decimal Amount { get; set; }
    public string CustomerName { get; set; }
    public string ProductName { get; set; }
}

// View updated on order write
context.Orders.Add(order);
await context.SaveChangesAsync();

// Update denormalized view
await UpdateOrderSummaryViewAsync(order);
```

### 5. Deadlock Prevention

```csharp
// Deadlock: Two transactions lock resources in opposite order
// Transaction A: Lock Order, then lock Customer
// Transaction B: Lock Customer, then lock Order
// Deadlock!

// Solution 1: Lock in same order
public async Task TransferOrdersAsync(int fromCustomerId, int toCustomerId) {
    using (var transaction = await context.Database.BeginTransactionAsync()) {
        try {
            // Always lock in same order (by ID)
            int firstId = Math.Min(fromCustomerId, toCustomerId);
            int secondId = Math.Max(fromCustomerId, toCustomerId);
            
            var customer1 = await context.Customers
                .Where(c => c.Id == firstId)
                .FirstAsync();
            
            var customer2 = await context.Customers
                .Where(c => c.Id == secondId)
                .FirstAsync();
            
            // Transfer orders
            var orders = await context.Orders
                .Where(o => o.CustomerId == fromCustomerId)
                .ToListAsync();
            
            foreach (var order in orders) {
                order.CustomerId = toCustomerId;
            }
            
            await context.SaveChangesAsync();
            await transaction.CommitAsync();
        } catch (DbUpdateException ex) when (ex.InnerException?.Message.Contains("deadlock") ?? false) {
            // Retry with exponential backoff
            await Task.Delay(Random.Shared.Next(1, 100));
            await TransferOrdersAsync(fromCustomerId, toCustomerId);
        }
    }
}

// Solution 2: Use snapshot isolation
context.Database.ExecuteSqlRaw("SET TRANSACTION ISOLATION LEVEL SNAPSHOT");

// Solution 3: Minimize transaction duration
// Don't hold locks while doing I/O or waiting for external services
```

### 6. Monitoring Query Performance

```csharp
// Measure query performance in application

using (var activity = new Activity("GetOrders").Start()) {
    var stopwatch = Stopwatch.StartNew();
    
    var orders = await context.Orders
        .Where(o => o.CustomerId == 123)
        .ToListAsync();
    
    stopwatch.Stop();
    
    activity.SetTag("duration_ms", stopwatch.ElapsedMilliseconds);
    activity.SetTag("row_count", orders.Count);
    
    if (stopwatch.ElapsedMilliseconds > 1000) {
        logger.LogWarning("Slow query: {Duration}ms, {RowCount} rows", 
            stopwatch.ElapsedMilliseconds, orders.Count);
    }
}

// Query execution time goals
// - Simple lookups (by ID): < 10ms
// - Filtered queries: < 100ms
// - Aggregations: < 500ms
// - Complex reports: < 5s
```

---

## Interview Questions

### Q1: How would you optimize a slow query?

**STAR Answer:**

**Situation:** Orders list took 5 seconds to load (product with 1M orders).

**Task:** Identify and fix bottleneck.

**Action:**
1. Ran execution plan - showed table scan
2. Added index on CustomerId (most selective column)
3. Added covering index with Amount for aggregations
4. Changed pagination to keyset pagination (ID > last)

**Result:** 5 seconds → 50ms (100x faster).

---

### Q2: When would you denormalize data?

**STAR Answer:**

**Situation:** Customer profile page needed customer name, email, total order count, average order value. Required 3 joins.

**Task:** Improve read performance.

**Action:**
- Denormalized: Added cached columns to Orders table
- Updated on order write (eventual consistency accepted)
- Single table query instead of 3 joins

**Result:** Page load 1.5s → 200ms.

---

## Key Takeaways

1. **Index on filtering columns** (WHERE clauses)
2. **Covering indexes** include non-key columns
3. **Composite indexes** for common filter combinations
4. **Execution plans** identify table scans
5. **Denormalization** trades write complexity for read speed
6. **Deadlocks** prevented by locking in consistent order
7. **Pagination** via keyset, not offset/fetch
8. **Monitor** query performance in production

---

**Ready for Chapter 33: Caching with Redis!**
