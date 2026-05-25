# Chapter 35: Advanced SQL Optimization

> **"Data is the new oil, but only if you can refine it efficiently."**

In this chapter, we move beyond basic CRUD operations to explore advanced SQL techniques, performance optimization, and database design patterns that are critical for high-scale applications. We will focus on Microsoft SQL Server, but concepts apply to PostgreSQL and MySQL.

---

##  Chapter Overview

| Section | Description |
| :--- | :--- |
| **35.1 Internals & Indexing** | B-Trees, Pages, Extents, and Fragmentation. |
| **35.2 Execution Plans** | Reading plans, Seek vs. Scan, Key Lookups. |
| **35.3 Advanced Querying** | Window Functions, Recursive CTEs, and JSON. |
| **35.4 Concurrency** | Isolation Levels, Locking, Blocking, and Deadlocks. |
| **35.5 Programmability** | Stored Procedures, TVFs, and Triggers. |

---

## 35.1 Internals & Indexing

### How SQL Server Stores Data
- **Page:** The fundamental unit of storage (8KB).
- **Extent:** A collection of 8 pages (64KB).
- **Heap:** A table without a clustered index. Data is unordered.
- **B-Tree:** A balanced tree structure used for indexes.

### Indexing Strategies

#### 1. Clustered Index
- **Definition:** Sorts the actual data rows by the key.
- **Limit:** Only **one** per table (because data can only be sorted one way).
- **Best Practice:** Use a narrow, increasing key (e.g., Identity or CombGuid). Avoid random GUIDs (causes fragmentation).

#### 2. Non-Clustered Index
- **Definition:** A separate structure containing the index key and a pointer (Row Locator) to the data row.
- **Limit:** Many per table (999+).
- **Analogy:** The index at the back of a book.

#### 3. Covering Index (The "Silver Bullet")
A non-clustered index that includes *all* columns requested by a query.
`sql
-- Query
SELECT FirstName, LastName FROM Users WHERE Email = 'bob@example.com'

-- Index
CREATE INDEX IX_Users_Email ON Users(Email) INCLUDE (FirstName, LastName);
`
**Result:** The engine reads *only* the index pages, never touching the table heap/clustered index. This is incredibly fast.

---

## 35.2 Execution Plans

The **Execution Plan** is the map the query optimizer creates to fetch your data.

### Key Operators
1.  **Table Scan / Clustered Index Scan:**
    *   **What:** Reads every row in the table.
    *   **Verdict:**  **Bad** (unless table is tiny). Indicates missing index.
2.  **Index Seek:**
    *   **What:** Traverses the B-Tree to find specific rows.
    *   **Verdict:**  **Good**. Efficient.
3.  **Key Lookup (Bookmark Lookup):**
    *   **What:** Found the row in a non-clustered index but needs more columns, so it jumps to the clustered index.
    *   **Verdict:**  **Warning**. Expensive if many rows are returned. Fix with INCLUDE columns.

### SARGable Queries
**SARG** = **S**earch **ARG**ument **able**.
Queries that can use an index.

*    **Non-SARGable:** WHERE YEAR(OrderDate) = 2023 (Function on column prevents index use).
*    **SARGable:** WHERE OrderDate >= '2023-01-01' AND OrderDate < '2024-01-01' (Range scan).

---

## 35.3 Advanced Querying

### Window Functions
Perform calculations across a set of rows related to the current row.

#### Ranking
`sql
SELECT Name, Salary,
       RANK() OVER (ORDER BY Salary DESC) as Rank,
       DENSE_RANK() OVER (ORDER BY Salary DESC) as DenseRank,
       ROW_NUMBER() OVER (ORDER BY Salary DESC) as RowNum
FROM Employees;
`

#### Aggregates
`sql
SELECT OrderId, CustomerId, Total,
       SUM(Total) OVER (PARTITION BY CustomerId) as CustomerTotalSpend,
       AVG(Total) OVER (PARTITION BY CustomerId) as CustomerAvgSpend
FROM Orders;
`

#### Offset (Lead/Lag)
Great for comparing "this month vs last month".
`sql
SELECT Month, Revenue,
       LAG(Revenue, 1, 0) OVER (ORDER BY Month) as PreviousMonthRevenue
FROM MonthlySales;
`

### Common Table Expressions (CTEs)
#### Recursive CTEs
Useful for hierarchical data (Org Charts, Categories).
`sql
WITH OrgChart AS (
    SELECT EmployeeId, ManagerId, Name, 0 as Level
    FROM Employees WHERE ManagerId IS NULL
    UNION ALL
    SELECT e.EmployeeId, e.ManagerId, e.Name, o.Level + 1
    FROM Employees e
    INNER JOIN OrgChart o ON e.ManagerId = o.EmployeeId
)
SELECT * FROM OrgChart;
`

### JSON Support
SQL Server isn't just relational anymore.
`sql
-- Parse JSON
SELECT * FROM OPENJSON(@json) WITH (Name varchar(50), Age int);

-- Query JSON Column
SELECT JSON_VALUE(Info, '$.Address.City') FROM Users;
`

---

## 35.4 Concurrency & Transactions

### ACID
*   **Atomicity:** All or nothing.
*   **Consistency:** Database constraints are preserved.
*   **Isolation:** Transactions don't interfere.
*   **Durability:** Committed data survives power loss.

### Isolation Levels & Anomalies
| Level | Dirty Read | Non-Repeatable Read | Phantom Read | Performance |
| :--- | :---: | :---: | :---: | :--- |
| **Read Uncommitted** |  Yes |  Yes |  Yes |  Fastest (Dangerous) |
| **Read Committed** |  No |  Yes |  Yes |  Default |
| **Repeatable Read** |  No |  No |  Yes |  Slower (Locks held) |
| **Serializable** |  No |  No |  No |  Slowest (Range locks) |
| **Snapshot** |  No |  No |  No |  Fast (Uses Versioning) |

### Deadlocks
Occur when Process A holds Resource X and wants Y, while Process B holds Y and wants X.
**Fix:** Access resources in the same order. Keep transactions short.

---

## 35.5 Programmability

### Stored Procedures
*   **Pros:** Pre-compiled execution plans, security (permission control), reduced network traffic.
*   **Cons:** Business logic in DB is hard to test/version control.

### Table Valued Functions (TVF)
*   **Inline TVF:** Acts like a parameterized view. Very fast.
*   **Multi-Statement TVF:** Can be slow (treated as a black box by optimizer).

---

##  Hands-On Practice

### Lab 35: Advanced SQL
**Location:** labs/lab-35-advanced-sql/  
**Time:** 4-5 hours | **Difficulty:**  Intermediate

| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [Stored Procedures](../../labs/lab-35-advanced-sql/ex-01-stored-procedures/README.md) | Encapsulate logic and handle parameters. |
| **Ex 02** | [Indexing Strategies](../../labs/lab-35-advanced-sql/ex-02-indexing-strategies/README.md) | Fix slow queries using Clustered, Non-Clustered, and Covering indexes. |
| **Ex 03** | [Transactions & Locking](../../labs/lab-35-advanced-sql/ex-03-transactions-locking/README.md) | Simulate deadlocks and fix them with Isolation Levels. |
| **Ex 04** | [Window Functions](../../labs/lab-35-advanced-sql/ex-04-window-functions/README.md) | Build complex analytical reports using OVER, PARTITION BY. |
| **Ex 05** | [JSON Support](../../labs/lab-35-advanced-sql/ex-05-json-support/README.md) | Store, query, and index JSON data within SQL tables. |

---

##  Interesting Questions
[Read Chapter 35 Interesting Questions](../../interesting-questions/ch35-interesting.md)

##  Interview Prep
[Read Chapter 35 Interview Questions](../../interviews/ch35-interviews.md)


## 💻 Coding Drills
[Start Chapter 35 Coding Drills](../../coding-drills/ch35-coding-drills.md)
