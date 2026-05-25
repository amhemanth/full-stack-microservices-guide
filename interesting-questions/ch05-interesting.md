# Interesting Questions – Chapter 5: SQL Foundations – Query Performance & Transaction Safety

Reinforce planning, indexing, and transaction safety by working through these visual prompts. Pair them with the SQL tuning lab for hands-on practice.

## Visual Cheat-Sheets
- Execution order: WHERE → GROUP BY → HAVING
- One-to-many JOIN duplication
- Window functions vs GROUP BY
- Isolation level behaviors

### Diagram: WHERE vs HAVING
```mermaid
flowchart TD
	R[Rows] --> W[WHERE filter]
	W --> G[GROUP BY aggregate]
	G --> H[HAVING filter groups]
```

> 🤔 Why does WHERE filter before GROUP BY, but HAVING filters after?
Answer:
- SQL evaluation order dictates that WHERE prunes rows before aggregation.
- HAVING executes after groups are formed, letting you keep aggregates (SUM/COUNT) while tossing groups that fail criteria.

> 💡 When would LEFT JOIN return duplicate rows?
Answer:
- One-to-many relationships fan out results (1 order, 3 order_lines → 3 records).
- Aggregate (SUM) or DISTINCT after the join to collapse the duplication if you only need the parent row.

```mermaid
flowchart LR
	O[order id=1] --- L1[line qty=1]
	O --- L2[line qty=2]
	O --- L3[line qty=3]
	O ==> SUM[SUM qty = 6]
```

> 🤔 Why can adding an index make queries slower?
Answer:
- Low-selectivity indexes still require scanning large portions of the table, plus lookups back to heap/clustered pages.
- Maintenance overhead on writes may outweigh the read benefits; capture actual execution plans before and after adding indexes.

> 💡 What's the risk of using SELECT * in production?
Answer:
- Sends unused columns over the network, burning CPU/cache.
- Breaks when schemas evolve (new columns reorder indexes) and prevents covering index optimization.

> 🤔 Why does READ COMMITTED isolation allow non-repeatable reads?
Answer:
- Each statement reads the latest committed version, so a concurrent transaction can modify the row between reads.
- Use snapshot/repeatable-read when you must guarantee identical results across statements.

```mermaid
sequenceDiagram
	participant Tx1
	participant Tx2
	Tx1->>DB: SELECT balance (value=100)
	Tx2->>DB: UPDATE balance=50 COMMIT
	Tx1->>DB: SELECT balance again (value=50)
```

> 💡 When would you use a window function instead of GROUP BY?
Answer:
- Window functions keep each row visible while adding aggregates (running totals, rankings, percentiles).
- GROUP BY collapses rows, so you lose the original detail unless you rejoin.

```mermaid
flowchart TD
	Rows --> Win[Window fn: SUM() OVER(PARTITION BY ...)]
	Win --> Keep[Retains individual rows + totals]
```

> 🤔 Why does EXPLAIN show "Seq Scan" despite having an index?
Answer:
- For small tables or unselective predicates, scanning the heap is cheaper than bouncing between index + table lookups.
- Update statistics or rewrite predicates if you expect the index to be used.

> 💡 What breaks if you forget to commit a transaction?
Answer:
- Locks remain until the connection closes, blocking downstream workloads.
- Application restarts roll everything back, surprising users who thought operations succeeded.

> 🤔 Why should UPDATE with JOIN be avoided in large tables?
Answer:
- Cross-table joins inside an UPDATE can escalate locks to pages or tables.
- Prefer temp tables, batching, or stored procedures that chunk the work.

> 💡 When would you use a materialized view instead of a regular view?
Answer:
- When aggregations are expensive and the underlying data changes less frequently.
- Materialized views persist the results and refresh on schedule, making BI dashboards instantaneous.

## Fun Question: Isolation Level Mystery

> 🧩 Scenario: Users report fluctuating cart totals during checkout. The cart-service uses READ COMMITTED, but marketing jobs constantly update discount rows. What's happening?

```mermaid
sequenceDiagram
	participant CartAPI as Cart Service
	participant PromoJob as Marketing Job
	CartAPI->>DB: SELECT promo_price (returns 20)
	PromoJob->>DB: UPDATE promo_price=15 COMMIT
	CartAPI->>DB: SELECT promo_price again (returns 15)
```

**Answer:** Non-repeatable reads. Switch to snapshot isolation (if supported) or lock the row explicitly while recalculating totals to guarantee consistent pricing within a transaction.

## Lab Tie-In

- **`labs/lab-13-sql-tuning/`** – Reproduce the scenarios above: measure seq scan vs index seek, tweak isolation levels, and practice window functions using the included starter scripts and completed solution.

## Interview Quick Hitters

- Sketch the WHERE/GROUP BY/HAVING pipeline or the isolation timeline when asked to explain query behavior—it demonstrates mastery beyond memorized definitions.
