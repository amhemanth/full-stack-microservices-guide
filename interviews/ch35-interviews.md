# Interviews – Chapter 35: Advanced SQL for Web Applications

## How to Use This File
- 8 detailed questions on window functions, execution plans, and optimization
- Practical examples of identifying and fixing slow queries
- Rapid-fire reference section for quick preparation

## Questions & Answers

### Q1. Explain window functions - how are they different from GROUP BY?

**Answer:** Window functions compute aggregates WITHOUT grouping detail rows. GROUP BY: groups rows, returns one row per group. Example: show each order with cumulative sales (window function); or total sales per month (GROUP BY). Window functions let you keep detail.

**Code Example:**
```sql
-- GROUP BY: loses detail rows (total only)
SELECT 
  OrderMonth = MONTH(OrderDate),
  TotalSales = SUM(Amount)
FROM Orders
GROUP BY MONTH(OrderDate);

-- Result: one row per month
-- Month | TotalSales
-- 1     | 50000
-- 2     | 60000

-- Window function: keeps detail rows
SELECT 
  OrderId,
  Amount,
  CumulativeSales = SUM(Amount) OVER (ORDER BY OrderDate)
FROM Orders;

-- Result: every order with running total
-- OrderId | Amount | CumulativeSales
-- 1       | 100    | 100
-- 2       | 200    | 300
-- 3       | 150    | 450

-- Use window: detail + aggregate
-- Use GROUP BY: aggregate only
```

### Q2. How would you use CTEs (WITH clauses) to simplify complex queries?

**Answer:** CTEs: break complex query into named steps; each step references previous. Benefits: readable, reusable in same query, recursive CTEs for hierarchies.

**Code Example:**
```sql
-- Without CTE: one big query (hard to read)
SELECT o.*, c.Name, p.ProductName, p.Price
FROM Orders o
INNER JOIN Customers c ON o.CustomerId = c.Id
INNER JOIN OrderItems oi ON o.Id = oi.OrderId
INNER JOIN Products p ON oi.ProductId = p.Id
WHERE o.Amount > (SELECT AVG(Amount) FROM Orders)
  AND p.Category = 'Electronics';

-- With CTE: break into steps
WITH HighValueOrders AS (
  SELECT *
  FROM Orders
  WHERE Amount > (SELECT AVG(Amount) FROM Orders)
),
CustomerOrders AS (
  SELECT 
    o.Id,
    o.Amount,
    c.Name,
    oi.ProductId
  FROM HighValueOrders o
  INNER JOIN Customers c ON o.CustomerId = c.Id
  INNER JOIN OrderItems oi ON o.Id = oi.OrderId
),
ElectronicsOrders AS (
  SELECT 
    co.*,
    p.ProductName,
    p.Price
  FROM CustomerOrders co
  INNER JOIN Products p ON co.ProductId = p.Id
  WHERE p.Category = 'Electronics'
)
SELECT *
FROM ElectronicsOrders;

-- Much more readable; each CTE is a logical step
```

### Q3. Walk me through reading and interpreting an execution plan.

**Answer:** Execution plan: SQL Server's strategy for executing query. Key metrics: Estimated vs Actual (difference = query estimates off), Operator Cost (which operation is expensive), Scans vs Seeks (seek = fast; scan = slow), Table Spools (expensive; rework).

**Code Example:**
```sql
-- Generate execution plan
SET STATISTICS IO ON;
SET STATISTICS TIME ON;

SELECT 
  o.*,
  c.Name
FROM Orders o
INNER JOIN Customers c ON o.CustomerId = c.Id
WHERE o.Amount > 1000;

-- Execution plan shows:
-- Operations:
--   1. Index Seek on Orders.IX_Amount (fast; using index)
--   2. Nested Loop Join
--   3. Index Seek on Customers.PK (fast)

-- Metrics:
-- Estimated rows: 100 | Actual rows: 50 (estimates off; update stats)
-- Operator costs:
--   1. Index Seek: 5%
--   2. Join: 85% (most expensive)
--   3. Index Seek: 10%

-- Interpretation: Join is bottleneck; maybe add index on CustomerId?

-- Slow plan (bad):
-- Clustered Index Scan on Orders (scans all rows; slow!)
-- Then join to Customers (n+1 problem)

-- Good plan (fast):
-- Index Seek on Orders.IX_Amount (fast)
-- Hash Join with Customers (efficient)
```

### Q4. How would you identify and fix a slow query?

**Answer:** Identification: Query Store (built-in performance tracking), execution plans (see what's slow), wait statistics (CPU vs I/O). Fixes: add indexes, rewrite query, partition table, archive old data.

**Code Example:**
```sql
-- Identify slow queries with Query Store
SELECT 
  q.query_id,
  qt.query_sql_text,
  rs.avg_duration / 1000.0 AS AvgDurationMs,
  rs.execution_count
FROM sys.query_store_query q
INNER JOIN sys.query_store_query_text qt ON q.query_text_id = qt.query_text_id
INNER JOIN sys.query_store_runtime_stats rs ON q.query_id = rs.query_id
WHERE rs.avg_duration > 5000 -- Queries over 5 seconds
ORDER BY rs.avg_duration DESC;

-- Example slow query:
SELECT COUNT(*)
FROM Orders o
INNER JOIN OrderItems oi ON o.Id = oi.OrderId
INNER JOIN Products p ON oi.ProductId = p.Id
WHERE p.Category = 'Electronics'
  AND o.OrderDate > '2023-01-01';

-- Execution plan shows: Table Scan on Orders (scanning all 10M rows!)
-- Fix 1: Add index on OrderDate
CREATE INDEX IX_Orders_OrderDate ON Orders(OrderDate);

-- Fix 2: Rewrite to filter early
SELECT COUNT(*)
FROM Orders o
WHERE o.OrderDate > '2023-01-01'
  AND EXISTS (
    SELECT 1
    FROM OrderItems oi
    INNER JOIN Products p ON oi.ProductId = p.Id
    WHERE oi.OrderId = o.Id
      AND p.Category = 'Electronics'
  );

-- Fix 3: Partition by date (for very large tables)
-- This cuts search space; 10M → 1M rows scanned

-- After fix: execution plan shows Index Seek (fast!)
-- Duration: 5000ms → 100ms (50x faster)
```

### Q5. Explain table partitioning - how does it improve performance?

**Answer:** Partitioning: split large table by column (e.g., by date). Benefits: queries scan only relevant partition (faster), maintenance easier (rebuild one partition), archiving easier (drop old partition).

**Code Example:**
```sql
-- Create partitioned table
CREATE PARTITION FUNCTION PF_OrderDate (DATETIME)
AS RANGE LEFT
FOR VALUES (
  '2023-01-01', '2024-01-01', '2025-01-01'
);

CREATE PARTITION SCHEME PS_OrderDate
AS PARTITION PF_OrderDate TO (
  [FG1], [FG2], [FG3], [FG4]
);

CREATE TABLE Orders_Partitioned (
  OrderId INT PRIMARY KEY,
  OrderDate DATETIME,
  Amount DECIMAL(10,2),
  CustomerId INT
) ON PS_OrderDate(OrderDate);

-- Query benefits from partitioning
-- Query: orders from 2024
SELECT *
FROM Orders_Partitioned
WHERE OrderDate BETWEEN '2024-01-01' AND '2024-12-31';

-- Execution plan: Partition Elimination
-- Scans only partition for 2024 (1M rows)
-- NOT all 10M rows (9M rows skipped)
-- Result: 10x faster

-- Maintenance benefits
-- Rebuild index on 2024 only (not entire table)
ALTER INDEX ALL ON Orders_Partitioned
REBUILD PARTITION = 2;

-- Archive benefits
-- Delete old partition (all 2022 data deleted at once)
ALTER TABLE Orders_Partitioned
DROP CONSTRAINT ... -- cleanup constraints
ALTER TABLE Orders_Partitioned SWITCH PARTITION 1 TO Orders_Archive PARTITION 1;
-- Drops 2022 data in seconds (no row-by-row delete)
```

### Q6. What causes deadlocks and how do you prevent them?

**Answer:** Deadlocks: two transactions waiting for each other. Example: Transaction A locks Order; Transaction B locks Customer; Transaction A needs Customer; Transaction B needs Order (deadlock). Prevention: consistent access order, shorter transactions, appropriate isolation level.

**Code Example:**
```sql
-- Deadlock example (BAD):
-- Transaction 1:
BEGIN TRANSACTION;
UPDATE Orders SET Amount = 100 WHERE OrderId = 1;
-- ... sometime later ...
UPDATE Customers SET Balance = 5000 WHERE CustomerId = 1;
COMMIT;

-- Transaction 2 (at same time):
BEGIN TRANSACTION;
UPDATE Customers SET Balance = 6000 WHERE CustomerId = 1;
-- ... sometime later ...
UPDATE Orders SET Amount = 200 WHERE OrderId = 1;
COMMIT;

-- Timeline:
-- T1 locks Order 1
-- T2 locks Customer 1
-- T1 waits for Customer 1 (locked by T2)
-- T2 waits for Order 1 (locked by T1)
-- DEADLOCK! Both wait forever

-- Prevention 1: Consistent access order (GOOD):
-- Transaction 1:
BEGIN TRANSACTION;
UPDATE Orders SET Amount = 100 WHERE OrderId = 1;
UPDATE Customers SET Balance = 5000 WHERE CustomerId = 1;
COMMIT;

-- Transaction 2:
BEGIN TRANSACTION;
UPDATE Orders SET Amount = 200 WHERE OrderId = 1;
UPDATE Customers SET Balance = 6000 WHERE CustomerId = 1;
COMMIT;

-- Both access Order first; no deadlock

-- Prevention 2: Shorter transactions
-- Split into multiple small transactions
-- Less time holding locks; lower deadlock chance

-- Prevention 3: Isolation level
-- SERIALIZABLE: most strict (most locks; higher deadlock)
-- READ COMMITTED: fewer locks; lower deadlock risk
SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
BEGIN TRANSACTION;
-- ... do work ...
COMMIT;
```

### Q7. How would you implement pagination efficiently for large result sets?

**Answer:** Pagination: return results in chunks (page 1 = rows 1-20, page 2 = rows 21-40). Inefficient: OFFSET 1000000 ROWS (scans first 1M rows). Efficient: WHERE Id > LastSeenId (skip scanned rows via index seek).

**Code Example:**
```sql
-- Inefficient: OFFSET/FETCH
-- Page 1 (rows 1-20)
SELECT *
FROM Orders
ORDER BY OrderId
OFFSET 0 ROWS FETCH NEXT 20 ROWS ONLY;

-- Page 50 (rows 981-1000)
SELECT *
FROM Orders
ORDER BY OrderId
OFFSET 980 ROWS FETCH NEXT 20 ROWS ONLY;
-- Scans rows 1-1000; returns 20 (very wasteful)

-- Efficient: WHERE with last ID
-- Page 1 (first 20)
SELECT TOP 20 *
FROM Orders
WHERE OrderId > 0 -- First page: start at 0
ORDER BY OrderId;

-- Page 2 (next 20)
-- Client remembers last OrderId from page 1 (e.g., 37)
SELECT TOP 20 *
FROM Orders
WHERE OrderId > 37 -- Start from where page 1 ended
ORDER BY OrderId;

-- Page 50
-- Start from last OrderId of page 49 (e.g., 1037)
SELECT TOP 20 *
FROM Orders
WHERE OrderId > 1037
ORDER BY OrderId;

-- Execution plan: Index Seek (seek directly to OrderId=1037)
-- Scans only 20 rows (not 1000)
-- MUCH faster

-- Problem: need to return "previous" button
-- Solution: encode cursor (last ID) in pagination token
-- Client sends: pageToken = "1037"
-- Server decodes: WHERE OrderId > 1037
```

### Q8. What's the difference between SNAPSHOT and READ COMMITTED isolation?

**Answer:** Isolation levels prevent anomalies (dirty read, phantom read). **READ COMMITTED:** no dirty reads; can have phantom reads (rows added between two reads). **SNAPSHOT:** no dirty/phantom reads; each transaction sees snapshot (as of start); slow (more memory).

**Code Example:**
```sql
-- READ COMMITTED (default)
SET TRANSACTION ISOLATION LEVEL READ COMMITTED;

-- Transaction 1
BEGIN TRANSACTION;
SELECT * FROM Orders WHERE Amount > 1000; -- Returns 5 orders
-- ... sometime later ...
SELECT * FROM Orders WHERE Amount > 1000; -- Returns 7 orders (2 new!)
-- Phantom read: rows appeared between reads
COMMIT;

-- Transaction 2 (at same time):
BEGIN TRANSACTION;
INSERT INTO Orders (OrderId, Amount) VALUES (1001, 1500);
INSERT INTO Orders (OrderId, Amount) VALUES (1002, 1600);
COMMIT;

-- SNAPSHOT isolation (prevents phantom)
SET TRANSACTION ISOLATION LEVEL SNAPSHOT;

-- Transaction 1
BEGIN TRANSACTION;
SELECT * FROM Orders WHERE Amount > 1000; -- Returns 5 orders (as of T0)
-- ... sometime later ...
SELECT * FROM Orders WHERE Amount > 1000; -- Still returns 5 orders!
-- Sees snapshot from start; no phantom reads
-- Even if Transaction 2 adds rows, T1 doesn't see them
COMMIT;

-- Trade-offs:
-- READ COMMITTED: more concurrency (fewer locks), phantom reads possible
-- SNAPSHOT: less concurrency (more memory), no phantom reads

-- Costs:
-- READ COMMITTED: blocking (transaction B waits for A)
-- SNAPSHOT: version store (track all versions; memory overhead)

-- Choose based on:
-- High concurrency: READ COMMITTED
-- Absolute consistency: SNAPSHOT (pay memory cost)
```

## Rapid-Fire Checks

**Definitions:**
- **Window function:** Aggregate without grouping; keeps detail rows
- **CTE:** WITH clause; break complex query into named steps
- **Execution plan:** SQL Server's strategy for executing query
- **Table scan:** Read all rows (slow); index seek: jump to specific rows (fast)
- **Deadlock:** Two transactions waiting for each other
- **Partition:** Split table by column (e.g., date); query scans relevant partition
- **Offset/Fetch:** Pagination using OFFSET/FETCH (inefficient at large offsets)
- **Isolation level:** Control concurrency (stronger = more locks; weaker = more anomalies)

**Trade-offs:**
- **Window vs GROUP BY:** Window keeps detail; GROUP BY aggregates only
- **Offset/Fetch vs WHERE:** Offset scans many rows; WHERE seeks via index
- **Read Committed vs Snapshot:** Concurrency vs consistency; memory overhead

**Pitfalls:**
1. GROUP BY when you need detail → lose information
2. No index on WHERE clause → table scan (slow)
3. Wrong execution plan → misestimated rows
4. Deadlock prone access order → reorder access
5. Inefficient pagination → OFFSET at large values
6. SNAPSHOT mode with very old snapshots → version store bloat
7. Indexes hurt performance → maintain stats
8. Not using CTEs → complex query; hard to maintain

## Cross-Links
- **Related chapters:** `ch06-sql-foundations.md`, `ch04-database-fundamentals.md`
- **Related tools:** SQL Server Execution Plan analyzer, Query Store
