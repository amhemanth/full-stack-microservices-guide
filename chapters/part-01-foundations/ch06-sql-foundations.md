# Chapter 6: SQL Foundations – Query Performance & Transaction Safety

Navigation: [← Prev: Chapter 5: REST API Principles](./ch05-rest-api-principles.md) · [Next → Chapter 7: Backend Fundamentals](./ch07-backend-fundamentals.md)

**Time Estimate:** 4–5 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 4 (Database Fundamentals), Chapter 1 (Environment Setup)

---

## 🎯 Learning Objectives

By the end of this chapter, you will:

1. ✅ Write SQL queries that execute efficiently with proper WHERE/GROUP BY ordering
2. ✅ Read execution plans and identify index-based optimizations
3. ✅ Apply transaction isolation levels appropriately for consistency vs performance
4. ✅ Debug deadlocks and lock contention using SQL Server DMVs
5. ✅ Implement pagination strategies that scale (keyset vs offset)
6. ✅ Monitor slow queries and maintain indexes proactively

> 💡 Quick Tip: SQL execution order matters: WHERE filters before GROUP BY, GROUP BY before HAVING, and indexes only work on sargable predicates.

---

## 🤔 Fun Conceptual Questions

### Q1: Why does `WHERE LOWER(Email) = @email` kill index performance?

**The Scenario:**

```sql
-- ❌ BAD: Using function on column
SELECT * FROM Users WHERE LOWER(Email) = 'john@example.com';

-- Query plan: Table Scan (reads all rows)
-- Why? Index on Email can't use this predicate!
-- SQL must first apply LOWER() to every row, then compare
-- Result: ~4 seconds for 1M rows
```

**Visual Explanation:**

```
Index on Email: [a@, b@, c@, d@, ... z@] (sorted alphabetically)
                 ↓
Predicate: LOWER(Email) = 'john@example.com'
           └─ Can't use index (must compute LOWER() first)
           └─ Falls back to Table Scan
           └─ Check LOWER(Email) on every 1M rows
```

**The Fix: Normalize at Entry**

```sql
-- ✅ GOOD: Normalize the input, not the column
SELECT * FROM Users WHERE Email = 'john@example.com';
--                                ↑ Already lowercase

-- Now: Index can do direct comparison
-- Result: ~5ms (index seek on Email)
```

**Why?** 

The term is **"sargable"** = Search ARGument ABLE

```
Sargable:     WHERE Email = @email          ✅ Can use index
Not sargable: WHERE LOWER(Email) = @email   ❌ Can't use index
Not sargable: WHERE Email LIKE '%test%'     ❌ Can't use index (leading wildcard)
Sargable:     WHERE Email LIKE 'test%'      ✅ Can use index (no leading wildcard!)
```

---

### Q2: What happens if you add `GROUP BY` in the wrong order?

**Scenario:**

```sql
-- ❌ BAD: Filtering after GROUP BY (expensive!)
SELECT ProductId, SUM(Quantity) as TotalQty
FROM OrderItems
GROUP BY ProductId
HAVING SUM(Quantity) > 100;

-- Execution:
-- 1. Read all OrderItems rows
-- 2. Group into 1000 product buckets
-- 3. Compute SUM for each bucket
-- 4. Check condition (SUM > 100)
-- Cost: Must read ALL rows, compute all sums, then filter


-- ✅ GOOD: Filter before GROUP BY (fast!)
SELECT ProductId, SUM(Quantity) as TotalQty
FROM OrderItems
WHERE Quantity > 0  -- Filter early!
GROUP BY ProductId
HAVING SUM(Quantity) > 100;

-- Execution:
-- 1. Filter rows where Quantity > 0 (skip bad data)
-- 2. Group remaining rows
-- 3. Compute SUM per group
-- 4. Check condition
-- Cost: Read fewer rows, faster aggregation
```

**Execution Order (Always):**

```
Step 1: FROM
Step 2: JOIN
Step 3: WHERE ← Filter rows FIRST
Step 4: GROUP BY ← Then aggregate
Step 5: HAVING ← Then filter aggregates
Step 6: SELECT
Step 7: ORDER BY
Step 8: LIMIT/OFFSET
```

---

SQL is still the beating heart of transactional systems. Mastering execution order, indexing, and isolation levels unlocks predictable performance under load.

## Deep-Dive Topics

### Isolation Levels & Use Cases
- **Read Committed** (default): readers can see committed data only; writers still block readers. Good for general CRUD.
- **Repeatable Read / Snapshot**: avoids non-repeatable reads by giving every statement a snapshot; requires extra tempdb/wal usage. Ideal for long analytical reads that must be consistent.
- **Serializable**: highest isolation; enforces predicate locks. Reserve for financial transfers or inventory reservations when business rules demand strict ordering.
- Document which services run at which isolation and expose metrics for deadlocks/wait types to validate assumptions.

### Query Troubleshooting Workflow
1. Capture slow query from logs/Profiler/pg_stat_statements.
2. Run `EXPLAIN (ANALYZE, BUFFERS)` to inspect plan shape, estimated vs actual rows, and buffer hits.
3. Check statistics age; stale stats cause misestimates. Refresh stats or create filtered indexes.
4. Apply fixes iteratively: rewrite predicates, add indexes, or rework pagination strategy. Retest with same workload to confirm improvement.

### Schema & Data Lifecycle
- Classify tables as **hot** (OLTP, frequent writes), **warm** (operational reporting), **cold** (archives). Tailor index strategy and retention for each.
- Automate partition management: sliding windows for time-series tables, compression for historical partitions, and partition pruning hints in ORMs.
- Establish migration SLAs (deploy window, rollback plan) and practice them with production-sized data snapshots.

## Query Lifecycle Overview

```mermaid
flowchart TD
    A[Client Query] --> B[Parse & Bind]
    B --> C[Optimize / Plan]
    C --> D[Executor]
    D --> E[Buffer Pool]
    E --> F[Storage Engine]
    D --> Metrics[Telemetry: duration, rows, IO]
```

- The optimizer chooses between index seek, scan, hash join, or nested loops based on statistics. Keeping stats fresh is half the battle.
- Buffer pools absorb most reads; cold pages cause physical IO and latency spikes.
- Execution plans are cached. Parameterized SQL prevents plan cache bloat and SQL injection alike.

## Writing Predictable SQL

1. **Explicit columns.** Never `SELECT *` outside quick debugging. Name the needed columns so covering indexes become possible.
2. **Sargable predicates.** `WHERE LOWER(email) = LOWER(@email)` kills indexes. Normalize data or store computed columns.
3. **Pagination.** Offset pagination is O(n). Prefer keyset pagination: `WHERE Id > @lastId ORDER BY Id`.
4. **Window functions.** Use `ROW_NUMBER`, `LAG`, `SUM() OVER(PARTITION BY ...)` for analytics without collapsing rows.
5. **Aggregation hygiene.** `GROUP BY` after `WHERE`, before `HAVING`. Put filters as early as possible.

```sql
SELECT o.Id,
       o.CustomerId,
       SUM(oi.LineTotal) AS OrderTotal,
       ROW_NUMBER() OVER(PARTITION BY o.CustomerId ORDER BY o.PlacedOn DESC) AS RankPerCustomer
FROM Orders o
JOIN OrderItems oi ON oi.OrderId = o.Id
WHERE o.PlacedOn >= DATEADD(day, -30, SYSUTCDATETIME())
GROUP BY o.Id, o.CustomerId, o.PlacedOn
HAVING SUM(oi.LineTotal) > 0
ORDER BY o.PlacedOn DESC;
```

## Transaction & Lock Timeline

```mermaid
sequenceDiagram
    participant API
    participant DB as SQL Database
    participant Lock as Lock Manager
    API->>DB: BEGIN TRAN
    DB->>Lock: Acquire row locks (orders)
    API->>DB: UPDATE orders SET status='Paid'
    DB->>Lock: Escalate to page lock?
    Lock-->>DB: Granted if threshold
    API->>DB: INSERT payment_audit
    DB-->>API: COMMIT OK
    DB->>Lock: Release locks
```

- Keep transactions short (< 500 ms). Long-running transactions escalate locks and block unrelated queries.
- Use the lowest isolation level that satisfies correctness. Snapshot isolation eliminates reader/writer blocking at the cost of tempdb usage.
- Retry transient failures using exponential backoff plus jitter; SQL Azure throttles produce error 40501.

## Hands-On Playbook

| Scenario | Steps | Validation |
|----------|-------|------------|
| Investigate slow query | 1) Pull SQL + plan hash, 2) Run EXPLAIN with actuals, 3) Add covering index or rewrite predicate | Compare baseline vs optimized duration, confirm plan change |
| Tune isolation levels | 1) Enable snapshot isolation, 2) Update ORM connection string, 3) Monitor tempdb, deadlocks, and version store usage | Ensure wait stats drop and resource usage stays within budget |
| Partition archival workflow | 1) Create monthly partitions, 2) Switch old partition to archive table, 3) Compress + move to cheaper storage | Validate partition switch time and query performance over remaining data |

## Index Strategy

| Pattern | Recommended Index |
|---------|-------------------|
| Equality lookups (`WHERE email = @email`) | Non-clustered index on `email` + INCLUDE frequently selected columns |
| Range scans (`WHERE created BETWEEN @start AND @end`) | Clustered index on `created` or composite `(created, id)` |
| Covering queries | Include columns to avoid lookups (`INCLUDE (total, status)`) |
| High-churn tables | Filtered indexes for hot subset, or disable noncritical indexes during bulk loads |

Maintenance tasks:
- Refresh statistics weekly or after 20% row change.
- Rebuild indexes when fragmentation > 30%; reorganize between 5–30%.
- Monitor missing/unused index DMVs to avoid redundant indexes.

## Practical Guardrails

- Enforce query timeouts from the application (30–60 seconds max) to prevent hung connections.
- Enable deadlock tracing (extended events, `trace flag 1222`) and capture query plans for top offenders.
- Use connection resiliency + retries (EF Core `EnableRetryOnFailure`).
- Always test migrations against production-like datasets. Pure schema diffs on empty DBs lie.
- Store long-running reports in separate workloads (read replicas, data warehouse, materialized views).

## Interesting Question Spotlight

- **Why does WHERE filter before GROUP BY, but HAVING filters after?** As highlighted in [`interesting-questions/ch06-interesting.md`](../../interesting-questions/ch06-interesting.md), SQL execution order matters: rows are filtered first, then grouped, then group filters run. Use this knowledge to push predicates earlier.
- **When would LEFT JOIN return duplicate rows?** One-to-many relationships (orders ↔ order_lines) naturally fan out; aggregate or DISTINCT post-join if you need unique parents.

## Interview Alignment

- Rehearse query tuning prompts from [`interviews/21-coding-challenges.md`](../../interviews/21-coding-challenges.md) by walking through the troubleshooting workflow above.
- Use the replication + partitioning notes when answering system design DB questions in [`interviews/20-system-design-questions.md`](../../interviews/20-system-design-questions.md).
- Keep the execution-order cheat sheet handy for quick-fire questions from [`interviews/00-quick-reference-100-questions.md`](../../interviews/00-quick-reference-100-questions.md).

## Labs & Further Practice

- [`labs/lab-09-monitoring/README.md`](../../labs/lab-09-monitoring/README.md) – add SQL metrics (deadlocks, DTU/IO) into dashboards, configure alerts, and rehearse failover drills.
- [`labs/lab-01-hello-world/README.md`](../../labs/lab-01-hello-world/README.md) – extend starter API with parameterized queries, isolation-level toggles, and connection resiliency drills.
- [`labs/lab-03-ssl-certificates/README.md`](../../labs/lab-03-ssl-certificates/README.md) – secure SQL transport with TLS certificates to understand connectivity hardening.

## Key Takeaways

- Parameterization, sargable predicates, and targeted indexes deliver most performance wins.
- Observe lock waits, deadlocks, and execution plans continuously; what you don't measure will degrade silently.
- Practice migrations and long-running queries in labs before touching production datasets.

---

## 📝 Interview Prep

### Common SQL Questions

| Question | Key Concept |
|----------|------------|
| **Optimize a slow query** | Read execution plan, add indexes, rewrite predicates |
| **What's a covering index?** | Includes needed columns so table lookup not needed |
| **Explain isolation levels** | Trade-off between consistency and performance |
| **Design pagination** | Offset-based (slow) vs keyset (fast) for large datasets |
| **Debug deadlock** | Circular lock waits, solved by lock ordering |
| **Compare 1NF vs 3NF** | Normalization levels: each removes different redundancy |

### Detailed Answers

#### Q1: How do you optimize a slow query?

**Answer:**

1. **Capture the slow query** from logs or `sp_whoisactive`
2. **Run EXPLAIN/execution plan** with actual execution statistics
3. **Identify expensive operations**: 
   - Table Scan (bad) vs Index Seek (good)?
   - Estimated rows vs Actual rows (stale statistics)?
   - Which operator takes 80% of time?
4. **Check indexes:**
   ```sql
   -- Missing index suggestions
   SELECT * FROM sys.dm_db_missing_index_groups;
   ```
5. **Fix the predicate** (make it sargable):
   ```sql
   -- ❌ Bad
   WHERE YEAR(OrderDate) = 2024
   
   -- ✅ Good
   WHERE OrderDate >= '2024-01-01' AND OrderDate < '2025-01-01'
   ```
6. **Rebuild fragmented indexes:**
   ```sql
   ALTER INDEX idx_orders ON Orders REBUILD;
   ```
7. **Refresh statistics:**
   ```sql
   UPDATE STATISTICS Orders;
   ```

**STAR Example:**
> **Situation:** Customer dashboard queries taking 30 seconds, timing out before results returned.
>
> **Task:** Reduce query time to <2 seconds without rewriting application.
>
> **Action:** 
> - Captured slow query: JOIN Orders + OrderItems + Products
> - Ran execution plan: 78% time on table scan of OrderItems (1M rows)
> - Added covering index: `CREATE INDEX idx_orderitems ON OrderItems(OrderId) INCLUDE (ProductId, Quantity, Total)`
> - Refreshed statistics which were 2 months stale
> - Rewrote predicate from `WHERE YEAR(PlacedOn) = 2024` to `WHERE PlacedOn >= '2024-01-01'`
>
> **Result:** Query time dropped from 30s to 200ms (150x faster), dashboard loads instantly.

---

#### Q2: When should you use keyset pagination instead of OFFSET?

**Answer:**

**OFFSET Pagination (Bad for large datasets):**
```sql
-- Get page 10000 of 10000 rows per page
SELECT * FROM Orders 
ORDER BY Id 
OFFSET 100000 ROWS FETCH NEXT 100 ROWS ONLY;

-- Execution: Read rows 1-100,099, skip them, return rows 100,100-100,199
-- Time: O(n) where n = offset value = 100,000 rows read just to skip!
-- Result: ~2 seconds even with index
```

**Keyset Pagination (Good for large datasets):**
```sql
-- Remember last ID from previous page = 100099
SELECT * FROM Orders 
WHERE Id > 100099  -- Only read forward
ORDER BY Id 
FETCH NEXT 100 ROWS ONLY;

-- Execution: Seek to row 100100, return next 100
-- Time: O(log n) = ~5ms regardless of how many pages before
// Result: Fast regardless of page number
```

**Why the difference?**
- OFFSET reads X rows then discards them (waste)
- Keyset only reads the rows you need (efficient)

---

#### Q3: What's the difference between READ COMMITTED and SERIALIZABLE?

**Answer:**

| Aspect | READ COMMITTED | SERIALIZABLE |
|--------|---|---|
| **Lock Duration** | Only while reading | Until transaction ends |
| **Consistency** | See committed data only | Highest isolation (no anomalies) |
| **Performance** | Fast (less locking) | Slow (predicate locks) |
| **Use Case** | Most apps (CRUD) | Financial/inventory (critical correctness) |

**Example:**

```sql
-- Account has $100

-- READ COMMITTED
BEGIN TRAN;
SELECT Balance FROM Accounts;      -- See $100
-- ... other transaction withdraws $50 ...
SELECT Balance FROM Accounts;      -- Now see $50 (non-repeatable read!)
COMMIT;


-- SERIALIZABLE
BEGIN TRAN;
SELECT Balance FROM Accounts;      -- See $100, lock this row
-- ... other transaction tries to withdraw -> WAIT (row locked) ...
SELECT Balance FROM Accounts;      -- Still $100 (repeatable read) ✓
COMMIT;  -- Release lock
```

---

## ⚠️ Common Pitfalls

### Pitfall 1: Using SELECT * in production

```sql
-- ❌ Bad
SELECT * FROM Customers;
-- Fetches 50 columns even if you need only 2
-- Uses more bandwidth, less likely to fit in cache

-- ✅ Good
SELECT Id, Email FROM Customers;
-- Fetch only what you need
-- Can use covering index more effectively
```

---

### Pitfall 2: Not indexing foreign keys

```sql
-- ❌ Bad
CREATE TABLE Orders (
    Id INT PRIMARY KEY,
    CustomerId INT,  -- No index!
    ...
);

-- JOIN Orders o JOIN Customers c ON o.CustomerId = c.Id
-- Table scans all 1M orders to find matches = slow!


-- ✅ Good
CREATE INDEX idx_orders_customer ON Orders(CustomerId);

-- Now JOIN uses index seek = fast!
```

---

## 🧪 Hands-On Practice

### Lab: SQL Query Tuning & Monitoring

**Location:** `labs/lab-13-sql-tuning/`

**Goal:** Diagnose and optimize slow queries using real-world data volumes

**Time:** 90 minutes | **Difficulty:** 🟡 Intermediate

---

## ➡️ Next Steps

**Chapter 7: Backend Fundamentals**

You now understand query performance and transactions. Next, we'll build the service layer that applies these patterns safely and reliably.

**What's coming:**
- Dependency injection and layering
- Resilience patterns (retry, circuit breaker)
- Caching strategies
- Event-driven architecture
- Observability and monitoring

📂 [Continue to Chapter 7 →](./ch07-backend-fundamentals.md)
