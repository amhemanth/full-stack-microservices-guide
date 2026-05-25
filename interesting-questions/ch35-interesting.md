# Interesting Questions – Chapter 35: Advanced SQL for Web Applications

## Guidance
Advanced SQL queries power sophisticated data analysis without rebuilding aggregates manually. Window functions and execution plans bridge the gap between basic CRUD operations and complex analytical queries. This chapter explores patterns that handle high-concurrency scenarios and prevent the common gotchas that trip up developers moving into performance optimization.

## Questions & Answers

### Q1. How do window functions enable analytical queries without grouping?

Window functions compute aggregate values over rows while keeping detail rows. Example: show each order with cumulative sales (no GROUP BY). Benefits: detail preserved; multiple aggregates in single query.

### Q2. Why are common table expressions (CTEs) useful for complex queries?

CTEs (WITH clauses) break complex queries into logical steps. Benefits: readability (named steps), reusable in same query, recursive CTEs for hierarchies.

### Q3. How does partitioning improve query performance on large tables?

Partitioning splits table by column (e.g., by date); queries only scan relevant partition. Example: million-row table split to 12 partitions by month; query for May scans 1 partition (~83K rows). Result: faster queries; easier maintenance.

### Q4. What makes execution plans essential for optimization?

Execution plans show SQL Server's strategy (scan vs seek, join order, cost estimates). Benefits: identify inefficient operations (table scans instead of index seeks), understand why query is slow, guide optimization.

### Q5. How do you prevent deadlocks in high-concurrency scenarios?

Deadlocks: two transactions waiting for each other. Prevention: access tables in same order, use shorter transactions, consider isolation level (read uncommitted = no locks).

### Q6. Why are indexes critical but can also hurt performance?

Indexes speed reads (seek instead of scan) but slow writes (maintain index on INSERT/UPDATE/DELETE). Trade-off: fewer indexes = faster writes, slower reads; many indexes = slower writes, faster reads. Choose based on workload.

### Q7. How do you identify and fix slow queries in production?

Identification: query store (tracks query performance), wait statistics (I/O vs CPU), execution plans. Fixes: add indexes, rewrite query, partition table, archivearchive old data.

### Q8. What patterns prevent data anomalies with transaction isolation levels?

Isolation levels (READ UNCOMMITTED, READ COMMITTED, REPEATABLE READ, SERIALIZABLE) prevent anomalies (dirty reads, phantom reads). Higher isolation = more consistent but slower (more locks). Choose based on requirements.

## Key Points
- Window functions: keep detail rows while computing aggregates
- CTEs: improve readability and enable recursive queries
- Partitioning: divide large tables; query only relevant partitions
- Execution plans: guide optimization decisions
- Deadlock prevention: consistent access order, short transactions
- Index trade-offs: optimize for primary workload (OLTP vs OLAP)
- Slow query fixes: add indexes, rewrite, partition, archive
- Isolation levels: balance consistency vs performance

## References
- SQL Server Execution Plans (Redgate)
- Query Performance Tuning (Grant Fritchey)
- Microsoft SQL Server documentation on indexes and statistics
