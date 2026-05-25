# Appendix E5: Complete Database Concepts Reference

**Everything You Need to Know About Databases for Production Applications**

This appendix serves as a comprehensive database reference covering SQL fundamentals to advanced distributed database patterns.

---

## 📚 Table of Contents

1. [Relational Database Fundamentals](#relational-database-fundamentals)
2. [Normalization & Design](#normalization--design)
3. [Indexes & Performance](#indexes--performance)
4. [Transactions & ACID](#transactions--acid)
5. [Concurrency Control](#concurrency-control)
6. [Stored Procedures & Functions](#stored-procedures--functions)
7. [Triggers & Constraints](#triggers--constraints)
8. [Views & Materialized Views](#views--materialized-views)
9. [Advanced SQL Features](#advanced-sql-features)
10. [Database Patterns](#database-patterns)
11. [Scaling Strategies](#scaling-strategies)
12. [NoSQL Concepts](#nosql-concepts)

---

## 1. Relational Database Fundamentals

### Tables and Relationships

```sql
-- One-to-Many: User → Orders
CREATE TABLE Users (
    UserId INT PRIMARY KEY IDENTITY(1,1),
    Email NVARCHAR(255) NOT NULL UNIQUE,
    PasswordHash NVARCHAR(255) NOT NULL,
    CreatedAt DATETIME2 DEFAULT GETUTCDATE()
);

CREATE TABLE Orders (
    OrderId INT PRIMARY KEY IDENTITY(1,1),
    UserId INT NOT NULL,
    OrderDate DATETIME2 DEFAULT GETUTCDATE(),
    TotalAmount DECIMAL(18,2) NOT NULL,
    Status NVARCHAR(50) NOT NULL,
    FOREIGN KEY (UserId) REFERENCES Users(UserId)
);

-- Many-to-Many: Products ↔ Orders (via OrderItems)
CREATE TABLE Products (
    ProductId INT PRIMARY KEY IDENTITY(1,1),
    Name NVARCHAR(255) NOT NULL,
    Price DECIMAL(18,2) NOT NULL,
    Stock INT NOT NULL DEFAULT 0
);

CREATE TABLE OrderItems (
    OrderItemId INT PRIMARY KEY IDENTITY(1,1),
    OrderId INT NOT NULL,
    ProductId INT NOT NULL,
    Quantity INT NOT NULL,
    UnitPrice DECIMAL(18,2) NOT NULL,
    FOREIGN KEY (OrderId) REFERENCES Orders(OrderId),
    FOREIGN KEY (ProductId) REFERENCES Products(ProductId),
    CONSTRAINT UQ_OrderProduct UNIQUE(OrderId, ProductId)
);

-- One-to-One: User → UserProfile
CREATE TABLE UserProfiles (
    UserId INT PRIMARY KEY,
    FirstName NVARCHAR(100),
    LastName NVARCHAR(100),
    PhoneNumber NVARCHAR(20),
    Address NVARCHAR(500),
    FOREIGN KEY (UserId) REFERENCES Users(UserId)
);
```

### Cardinality Visualization

```
One-to-Many (1:N)
User (1) ──────< Orders (N)
  │
  └─ One user can have many orders

Many-to-Many (N:M)
Products (N) ──>< OrderItems >──< Orders (M)
              (junction table)

One-to-One (1:1)
User (1) ────── UserProfile (1)
```

---

## 2. Normalization & Design

### Normal Forms

#### **1NF (First Normal Form)**
- Each column contains atomic values
- Each row is unique (has primary key)

```sql
-- ❌ NOT 1NF: Phone numbers in single column
CREATE TABLE Contact (
    Id INT,
    Name NVARCHAR(100),
    PhoneNumbers NVARCHAR(500) -- '555-1234, 555-5678' ❌
);

-- ✅ 1NF: Each phone in separate row
CREATE TABLE Contact (
    Id INT,
    Name NVARCHAR(100)
);

CREATE TABLE ContactPhone (
    ContactId INT,
    PhoneNumber NVARCHAR(20),
    PhoneType NVARCHAR(20), -- 'Home', 'Work', 'Mobile'
    PRIMARY KEY (ContactId, PhoneNumber)
);
```

#### **2NF (Second Normal Form)**
- 1NF + No partial dependencies (all non-key columns depend on entire primary key)

```sql
-- ❌ NOT 2NF: ProductName depends only on ProductId, not (OrderId, ProductId)
CREATE TABLE OrderItems (
    OrderId INT,
    ProductId INT,
    ProductName NVARCHAR(255), -- ❌ Partial dependency
    Quantity INT,
    PRIMARY KEY (OrderId, ProductId)
);

-- ✅ 2NF: Move ProductName to Products table
CREATE TABLE Products (
    ProductId INT PRIMARY KEY,
    ProductName NVARCHAR(255)
);

CREATE TABLE OrderItems (
    OrderId INT,
    ProductId INT,
    Quantity INT,
    PRIMARY KEY (OrderId, ProductId)
);
```

#### **3NF (Third Normal Form)**
- 2NF + No transitive dependencies (non-key columns don't depend on other non-key columns)

```sql
-- ❌ NOT 3NF: City depends on ZipCode (transitive dependency)
CREATE TABLE Customer (
    CustomerId INT PRIMARY KEY,
    Name NVARCHAR(100),
    ZipCode NVARCHAR(10),
    City NVARCHAR(100) -- ❌ Depends on ZipCode, not CustomerId
);

-- ✅ 3NF: Separate City into ZipCode table
CREATE TABLE Customer (
    CustomerId INT PRIMARY KEY,
    Name NVARCHAR(100),
    ZipCode NVARCHAR(10)
);

CREATE TABLE ZipCodes (
    ZipCode NVARCHAR(10) PRIMARY KEY,
    City NVARCHAR(100),
    State NVARCHAR(50)
);
```

### When to Denormalize

**Denormalize for:**
- ✅ Read-heavy reporting queries
- ✅ Avoiding expensive joins
- ✅ Caching calculated values

```sql
-- Denormalized for performance
CREATE TABLE Orders (
    OrderId INT PRIMARY KEY,
    UserId INT,
    UserEmail NVARCHAR(255), -- Denormalized from Users
    TotalAmount DECIMAL(18,2), -- Calculated, stored
    ItemCount INT -- Calculated, stored
);

-- Update trigger to maintain consistency
CREATE TRIGGER trg_UpdateOrderTotals
ON OrderItems
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    UPDATE Orders
    SET 
        TotalAmount = (SELECT SUM(Quantity * UnitPrice) FROM OrderItems WHERE OrderId = Orders.OrderId),
        ItemCount = (SELECT COUNT(*) FROM OrderItems WHERE OrderId = Orders.OrderId)
    WHERE OrderId IN (SELECT DISTINCT OrderId FROM inserted UNION SELECT DISTINCT OrderId FROM deleted);
END;
```

---

## 3. Indexes & Performance

### Index Types

```sql
-- Clustered Index (only one per table, defines physical order)
CREATE CLUSTERED INDEX IX_Orders_OrderDate
ON Orders(OrderDate);

-- Non-Clustered Index (up to 999 per table)
CREATE NONCLUSTERED INDEX IX_Orders_UserId
ON Orders(UserId);

-- Composite Index (multiple columns)
CREATE NONCLUSTERED INDEX IX_Orders_UserId_OrderDate
ON Orders(UserId, OrderDate);

-- Covering Index (includes additional columns)
CREATE NONCLUSTERED INDEX IX_Orders_UserId_Cover
ON Orders(UserId)
INCLUDE (OrderDate, TotalAmount, Status);

-- Unique Index (enforces uniqueness)
CREATE UNIQUE NONCLUSTERED INDEX IX_Users_Email
ON Users(Email);

-- Filtered Index (index subset of rows)
CREATE NONCLUSTERED INDEX IX_Orders_ActiveOrders
ON Orders(OrderDate)
WHERE Status IN ('Pending', 'Processing');

-- Full-Text Index (for text search)
CREATE FULLTEXT INDEX ON Products(Name, Description)
KEY INDEX PK_Products;
```

### Index Design Guidelines

| Scenario | Index Type | Example |
|----------|-----------|---------|
| Primary key lookup | Clustered | `WHERE OrderId = 123` |
| Foreign key joins | Non-clustered | `WHERE UserId = 456` |
| Range queries | Clustered/Non-clustered | `WHERE OrderDate > '2023-01-01'` |
| Covering queries | Covering index | `SELECT UserId, OrderDate WHERE UserId = 1` |
| Unique constraint | Unique index | `Email` column |
| Partial data | Filtered index | Active orders only |

### Query Performance Analysis

```sql
-- Enable execution plan
SET STATISTICS IO ON;
SET STATISTICS TIME ON;

-- View execution plan
EXPLAIN SELECT * FROM Orders WHERE UserId = 1;

-- Index usage statistics
SELECT 
    OBJECT_NAME(s.object_id) AS TableName,
    i.name AS IndexName,
    s.user_seeks,
    s.user_scans,
    s.user_lookups,
    s.user_updates
FROM sys.dm_db_index_usage_stats s
JOIN sys.indexes i ON s.object_id = i.object_id AND s.index_id = i.index_id
WHERE OBJECT_NAME(s.object_id) = 'Orders';

-- Missing index recommendations
SELECT 
    d.statement AS TableName,
    d.equality_columns,
    d.inequality_columns,
    d.included_columns,
    s.avg_user_impact,
    s.user_seeks,
    s.user_scans
FROM sys.dm_db_missing_index_details d
JOIN sys.dm_db_missing_index_groups g ON d.index_handle = g.index_handle
JOIN sys.dm_db_missing_index_group_stats s ON g.index_group_handle = s.group_handle
ORDER BY s.avg_user_impact DESC;
```

---

## 4. Transactions & ACID

### ACID Properties Implementation

```sql
-- ATOMICITY: All or nothing
BEGIN TRANSACTION;
BEGIN TRY
    -- Debit account A
    UPDATE Accounts SET Balance = Balance - 100 WHERE AccountId = 1;
    
    -- Credit account B
    UPDATE Accounts SET Balance = Balance + 100 WHERE AccountId = 2;
    
    -- Both succeed or both fail
    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    ROLLBACK TRANSACTION;
    THROW;
END CATCH;

-- CONSISTENCY: Balance never negative
ALTER TABLE Accounts
ADD CONSTRAINT CK_Accounts_Balance CHECK (Balance >= 0);

-- ISOLATION: Read committed (default)
SET TRANSACTION ISOLATION LEVEL READ COMMITTED;

-- DURABILITY: Write-ahead logging (automatic in SQL Server)
```

### Savepoints

```sql
BEGIN TRANSACTION;

    -- Step 1
    INSERT INTO Orders (UserId, TotalAmount) VALUES (1, 100);
    SAVE TRANSACTION SavePoint1;
    
    -- Step 2
    INSERT INTO OrderItems (OrderId, ProductId, Quantity) VALUES (1, 10, 2);
    SAVE TRANSACTION SavePoint2;
    
    -- Step 3 fails
    INSERT INTO OrderItems (OrderId, ProductId, Quantity) VALUES (1, 999, 1); -- Error
    
    -- Rollback to SavePoint2, keep Steps 1-2
    ROLLBACK TRANSACTION SavePoint2;
    
COMMIT TRANSACTION;
```

---

## 5. Concurrency Control

### Isolation Levels in Detail

```sql
-- 1. READ UNCOMMITTED (Dirty reads allowed)
SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;
BEGIN TRANSACTION;
    SELECT * FROM Products WHERE ProductId = 1; -- Sees uncommitted changes
COMMIT;

-- 2. READ COMMITTED (Default, no dirty reads)
SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
BEGIN TRANSACTION;
    SELECT * FROM Products WHERE ProductId = 1; -- T1
    -- Another transaction updates ProductId = 1
    SELECT * FROM Products WHERE ProductId = 1; -- T2 (different value!)
COMMIT;

-- 3. REPEATABLE READ (No dirty/non-repeatable reads)
SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;
BEGIN TRANSACTION;
    SELECT * FROM Products WHERE ProductId = 1; -- T1
    -- Another transaction tries to update ProductId = 1 → BLOCKED
    SELECT * FROM Products WHERE ProductId = 1; -- T2 (same value)
COMMIT;

-- 4. SERIALIZABLE (No dirty/non-repeatable/phantom reads)
SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
BEGIN TRANSACTION;
    SELECT * FROM Products WHERE Price > 100; -- T1 (10 rows)
    -- Another transaction inserts new product with Price = 150 → BLOCKED
    SELECT * FROM Products WHERE Price > 100; -- T2 (still 10 rows)
COMMIT;

-- 5. SNAPSHOT (Uses row versioning, no blocking)
ALTER DATABASE ECommerce SET ALLOW_SNAPSHOT_ISOLATION ON;
SET TRANSACTION ISOLATION LEVEL SNAPSHOT;
BEGIN TRANSACTION;
    SELECT * FROM Products WHERE ProductId = 1; -- T1
    -- Another transaction updates and commits ProductId = 1
    SELECT * FROM Products WHERE ProductId = 1; -- T2 (sees old version)
COMMIT;
```

### Lock Hints

```sql
-- Shared lock (read lock)
SELECT * FROM Products WITH (HOLDLOCK) WHERE ProductId = 1;

-- Update lock (intent to update)
SELECT * FROM Products WITH (UPDLOCK) WHERE ProductId = 1;

-- Exclusive lock (no reads or writes)
SELECT * FROM Products WITH (XLOCK) WHERE ProductId = 1;

-- Table lock
SELECT * FROM Products WITH (TABLOCK);

-- No lock (read uncommitted)
SELECT * FROM Products WITH (NOLOCK);

-- Row-level lock
SELECT * FROM Products WITH (ROWLOCK, UPDLOCK) WHERE ProductId = 1;
```

### Deadlock Detection

```sql
-- Enable deadlock trace
DBCC TRACEON(1222, -1);

-- Query to find deadlocks
SELECT 
    event_data.value('(event/@timestamp)[1]', 'datetime') AS timestamp,
    event_data.value('(event/data[@name="deadlock_graph"]/value)[1]', 'nvarchar(max)') AS deadlock_graph
FROM (
    SELECT CAST(target_data AS XML) AS target_data
    FROM sys.dm_xe_session_targets
    WHERE event_session_address = (
        SELECT address FROM sys.dm_xe_sessions WHERE name = 'system_health'
    )
) AS t
CROSS APPLY target_data.nodes('//RingBufferTarget/event') AS x(event_data)
WHERE event_data.value('(event/@name)[1]', 'varchar(max)') = 'xml_deadlock_report';

-- Deadlock prevention strategies
-- 1. Access tables in same order
-- 2. Keep transactions short
-- 3. Use appropriate isolation level
-- 4. Use NOLOCK for read-only queries
```

---

## 6. Stored Procedures & Functions

### Stored Procedures

```sql
-- Simple stored procedure
CREATE PROCEDURE sp_GetOrdersByUser
    @UserId INT
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        o.OrderId,
        o.OrderDate,
        o.TotalAmount,
        COUNT(oi.OrderItemId) AS ItemCount
    FROM Orders o
    LEFT JOIN OrderItems oi ON o.OrderId = oi.OrderId
    WHERE o.UserId = @UserId
    GROUP BY o.OrderId, o.OrderDate, o.TotalAmount
    ORDER BY o.OrderDate DESC;
END;
GO

-- Execute
EXEC sp_GetOrdersByUser @UserId = 1;

-- With output parameter
CREATE PROCEDURE sp_CreateOrder
    @UserId INT,
    @TotalAmount DECIMAL(18,2),
    @OrderId INT OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRANSACTION;
    BEGIN TRY
        INSERT INTO Orders (UserId, TotalAmount, OrderDate, Status)
        VALUES (@UserId, @TotalAmount, GETUTCDATE(), 'Pending');
        
        SET @OrderId = SCOPE_IDENTITY();
        
        COMMIT TRANSACTION;
        RETURN 0; -- Success
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        RETURN -1; -- Error
    END CATCH;
END;
GO

-- Execute with output
DECLARE @NewOrderId INT;
EXEC sp_CreateOrder @UserId = 1, @TotalAmount = 99.99, @OrderId = @NewOrderId OUTPUT;
SELECT @NewOrderId AS CreatedOrderId;
```

### User-Defined Functions

```sql
-- Scalar function (returns single value)
CREATE FUNCTION fn_CalculateTax(@Amount DECIMAL(18,2))
RETURNS DECIMAL(18,2)
AS
BEGIN
    RETURN @Amount * 0.10; -- 10% tax
END;
GO

-- Usage
SELECT 
    OrderId,
    TotalAmount,
    dbo.fn_CalculateTax(TotalAmount) AS Tax,
    TotalAmount + dbo.fn_CalculateTax(TotalAmount) AS TotalWithTax
FROM Orders;

-- Table-valued function (returns table)
CREATE FUNCTION fn_GetOrderItems(@OrderId INT)
RETURNS TABLE
AS
RETURN (
    SELECT 
        oi.OrderItemId,
        p.Name AS ProductName,
        oi.Quantity,
        oi.UnitPrice,
        oi.Quantity * oi.UnitPrice AS LineTotal
    FROM OrderItems oi
    JOIN Products p ON oi.ProductId = p.ProductId
    WHERE oi.OrderId = @OrderId
);
GO

-- Usage
SELECT * FROM dbo.fn_GetOrderItems(123);
```

---

## 7. Triggers & Constraints

### Triggers

```sql
-- AFTER INSERT trigger (audit log)
CREATE TRIGGER trg_Orders_AfterInsert
ON Orders
AFTER INSERT
AS
BEGIN
    INSERT INTO OrderAudit (OrderId, Action, ActionDate, UserId)
    SELECT OrderId, 'INSERT', GETUTCDATE(), UserId
    FROM inserted;
END;
GO

-- INSTEAD OF DELETE trigger (soft delete)
CREATE TRIGGER trg_Products_InsteadOfDelete
ON Products
INSTEAD OF DELETE
AS
BEGIN
    UPDATE Products
    SET IsDeleted = 1, DeletedAt = GETUTCDATE()
    WHERE ProductId IN (SELECT ProductId FROM deleted);
END;
GO

-- AFTER UPDATE trigger (version control)
CREATE TRIGGER trg_Products_AfterUpdate
ON Products
AFTER UPDATE
AS
BEGIN
    IF UPDATE(Price) -- Only if Price changed
    BEGIN
        INSERT INTO ProductPriceHistory (ProductId, OldPrice, NewPrice, ChangeDate)
        SELECT 
            d.ProductId,
            d.Price AS OldPrice,
            i.Price AS NewPrice,
            GETUTCDATE()
        FROM deleted d
        JOIN inserted i ON d.ProductId = i.ProductId;
    END;
END;
GO
```

### Constraints

```sql
-- Primary Key Constraint
ALTER TABLE Products
ADD CONSTRAINT PK_Products PRIMARY KEY (ProductId);

-- Unique Constraint
ALTER TABLE Users
ADD CONSTRAINT UQ_Users_Email UNIQUE (Email);

-- Foreign Key Constraint
ALTER TABLE Orders
ADD CONSTRAINT FK_Orders_Users 
FOREIGN KEY (UserId) REFERENCES Users(UserId)
ON DELETE CASCADE -- Delete orders when user is deleted
ON UPDATE CASCADE; -- Update OrderId if UserId changes

-- Check Constraint
ALTER TABLE Products
ADD CONSTRAINT CK_Products_Stock CHECK (Stock >= 0);

ALTER TABLE Products
ADD CONSTRAINT CK_Products_Price CHECK (Price > 0);

-- Default Constraint
ALTER TABLE Orders
ADD CONSTRAINT DF_Orders_OrderDate DEFAULT GETUTCDATE() FOR OrderDate;

-- Composite constraints
ALTER TABLE OrderItems
ADD CONSTRAINT CK_OrderItems_Quantity CHECK (Quantity > 0 AND Quantity <= 1000);
```

---

## 8. Views & Materialized Views

### Views

```sql
-- Simple view
CREATE VIEW vw_ActiveOrders AS
SELECT 
    o.OrderId,
    o.OrderDate,
    u.Email AS UserEmail,
    o.TotalAmount,
    o.Status
FROM Orders o
JOIN Users u ON o.UserId = u.UserId
WHERE o.Status IN ('Pending', 'Processing');
GO

-- Usage
SELECT * FROM vw_ActiveOrders WHERE TotalAmount > 100;

-- Indexed view (materialized view in SQL Server)
CREATE VIEW vw_OrderSummary
WITH SCHEMABINDING
AS
SELECT 
    UserId,
    COUNT_BIG(*) AS OrderCount,
    SUM(TotalAmount) AS TotalSpent,
    AVG(TotalAmount) AS AvgOrderValue
FROM dbo.Orders
GROUP BY UserId;
GO

-- Create unique clustered index (materializes the view)
CREATE UNIQUE CLUSTERED INDEX IX_vw_OrderSummary
ON vw_OrderSummary(UserId);
GO

-- Now queries use the precomputed aggregates
SELECT * FROM vw_OrderSummary WHERE TotalSpent > 1000;
```

---

## 9. Advanced SQL Features

### Window Functions

```sql
-- ROW_NUMBER: Assign sequential number
SELECT 
    ProductId,
    Name,
    Price,
    ROW_NUMBER() OVER (ORDER BY Price DESC) AS PriceRank
FROM Products;

-- RANK: Ranking with gaps
SELECT 
    ProductId,
    Name,
    Price,
    RANK() OVER (ORDER BY Price DESC) AS PriceRank
FROM Products;

-- DENSE_RANK: Ranking without gaps
SELECT 
    ProductId,
    Name,
    CategoryId,
    Price,
    DENSE_RANK() OVER (PARTITION BY CategoryId ORDER BY Price DESC) AS CategoryRank
FROM Products;

-- LAG/LEAD: Access previous/next row
SELECT 
    OrderId,
    OrderDate,
    TotalAmount,
    LAG(TotalAmount) OVER (ORDER BY OrderDate) AS PreviousOrderAmount,
    LEAD(TotalAmount) OVER (ORDER BY OrderDate) AS NextOrderAmount
FROM Orders;

-- Running total
SELECT 
    OrderDate,
    TotalAmount,
    SUM(TotalAmount) OVER (ORDER BY OrderDate ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS RunningTotal
FROM Orders;
```

### Common Table Expressions (CTEs)

```sql
-- Simple CTE
WITH OrderTotals AS (
    SELECT 
        UserId,
        SUM(TotalAmount) AS TotalSpent
    FROM Orders
    GROUP BY UserId
)
SELECT 
    u.Email,
    ot.TotalSpent
FROM Users u
JOIN OrderTotals ot ON u.UserId = ot.UserId
WHERE ot.TotalSpent > 1000;

-- Recursive CTE (organizational hierarchy)
WITH OrgHierarchy AS (
    -- Anchor: Top-level employees
    SELECT EmployeeId, Name, ManagerId, 0 AS Level
    FROM Employees
    WHERE ManagerId IS NULL
    
    UNION ALL
    
    -- Recursive: Employees reporting to previous level
    SELECT e.EmployeeId, e.Name, e.ManagerId, oh.Level + 1
    FROM Employees e
    JOIN OrgHierarchy oh ON e.ManagerId = oh.EmployeeId
)
SELECT * FROM OrgHierarchy;
```

### Temporal Tables (Time Travel)

```sql
-- Create temporal table
CREATE TABLE Products (
    ProductId INT PRIMARY KEY,
    Name NVARCHAR(255),
    Price DECIMAL(18,2),
    ValidFrom DATETIME2 GENERATED ALWAYS AS ROW START HIDDEN,
    ValidTo DATETIME2 GENERATED ALWAYS AS ROW END HIDDEN,
    PERIOD FOR SYSTEM_TIME (ValidFrom, ValidTo)
)
WITH (SYSTEM_VERSIONING = ON (HISTORY_TABLE = dbo.ProductsHistory));

-- Query current data
SELECT * FROM Products;

-- Query historical data (time travel)
SELECT * FROM Products
FOR SYSTEM_TIME AS OF '2023-01-01';

-- Query all versions
SELECT * FROM Products
FOR SYSTEM_TIME ALL
WHERE ProductId = 1;
```

---

## 10. Database Patterns

### Repository Pattern

```csharp
// Interface
public interface IRepository<T> where T : class
{
    Task<T> GetByIdAsync(int id);
    Task<IEnumerable<T>> GetAllAsync();
    Task<T> AddAsync(T entity);
    Task UpdateAsync(T entity);
    Task DeleteAsync(int id);
}

// Implementation
public class Repository<T> : IRepository<T> where T : class
{
    private readonly AppDbContext _context;
    private readonly DbSet<T> _dbSet;
    
    public Repository(AppDbContext context)
    {
        _context = context;
        _dbSet = context.Set<T>();
    }
    
    public async Task<T> GetByIdAsync(int id)
    {
        return await _dbSet.FindAsync(id);
    }
    
    public async Task<IEnumerable<T>> GetAllAsync()
    {
        return await _dbSet.ToListAsync();
    }
    
    public async Task<T> AddAsync(T entity)
    {
        await _dbSet.AddAsync(entity);
        await _context.SaveChangesAsync();
        return entity;
    }
    
    public async Task UpdateAsync(T entity)
    {
        _dbSet.Update(entity);
        await _context.SaveChangesAsync();
    }
    
    public async Task DeleteAsync(int id)
    {
        var entity = await GetByIdAsync(id);
        if (entity != null)
        {
            _dbSet.Remove(entity);
            await _context.SaveChangesAsync();
        }
    }
}
```

### Unit of Work Pattern

```csharp
public interface IUnitOfWork : IDisposable
{
    IRepository<Product> Products { get; }
    IRepository<Order> Orders { get; }
    IRepository<User> Users { get; }
    Task<int> SaveChangesAsync();
    Task BeginTransactionAsync();
    Task CommitAsync();
    Task RollbackAsync();
}

public class UnitOfWork : IUnitOfWork
{
    private readonly AppDbContext _context;
    private IDbContextTransaction _transaction;
    
    public IRepository<Product> Products { get; }
    public IRepository<Order> Orders { get; }
    public IRepository<User> Users { get; }
    
    public UnitOfWork(AppDbContext context)
    {
        _context = context;
        Products = new Repository<Product>(context);
        Orders = new Repository<Order>(context);
        Users = new Repository<User>(context);
    }
    
    public async Task<int> SaveChangesAsync()
    {
        return await _context.SaveChangesAsync();
    }
    
    public async Task BeginTransactionAsync()
    {
        _transaction = await _context.Database.BeginTransactionAsync();
    }
    
    public async Task CommitAsync()
    {
        await _transaction.CommitAsync();
    }
    
    public async Task RollbackAsync()
    {
        await _transaction.RollbackAsync();
    }
    
    public void Dispose()
    {
        _context.Dispose();
        _transaction?.Dispose();
    }
}
```

### Outbox Pattern (Transactional Messaging)

```csharp
// Outbox table
CREATE TABLE OutboxMessages (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    EventType NVARCHAR(255) NOT NULL,
    Payload NVARCHAR(MAX) NOT NULL,
    CreatedAt DATETIME2 DEFAULT GETUTCDATE(),
    ProcessedAt DATETIME2 NULL
);

// Save order and outbox message in single transaction
using var transaction = await _context.Database.BeginTransactionAsync();
try
{
    // Business operation
    var order = new Order { UserId = 1, TotalAmount = 100 };
    _context.Orders.Add(order);
    await _context.SaveChangesAsync();
    
    // Outbox message
    var outboxMessage = new OutboxMessage
    {
        EventType = "OrderCreated",
        Payload = JsonSerializer.Serialize(new { order.OrderId, order.UserId })
    };
    _context.OutboxMessages.Add(outboxMessage);
    await _context.SaveChangesAsync();
    
    await transaction.CommitAsync();
}
catch
{
    await transaction.RollbackAsync();
    throw;
}

// Background worker processes outbox
while (true)
{
    var messages = await _context.OutboxMessages
        .Where(m => m.ProcessedAt == null)
        .Take(100)
        .ToListAsync();
    
    foreach (var message in messages)
    {
        await _messageBus.PublishAsync(message.EventType, message.Payload);
        message.ProcessedAt = DateTime.UtcNow;
    }
    
    await _context.SaveChangesAsync();
    await Task.Delay(1000);
}
```

---

## 11. Scaling Strategies

### Read Replicas

```
Primary (Write) ──┐
                  │
                  ├──> Replica 1 (Read)
                  ├──> Replica 2 (Read)
                  └──> Replica 3 (Read)
```

```csharp
// Connection string router
public class ConnectionStringProvider
{
    private readonly string _writeConnectionString;
    private readonly List<string> _readConnectionStrings;
    private int _roundRobinIndex = 0;
    
    public string GetWriteConnectionString() => _writeConnectionString;
    
    public string GetReadConnectionString()
    {
        var index = Interlocked.Increment(ref _roundRobinIndex) % _readConnectionStrings.Count;
        return _readConnectionStrings[index];
    }
}
```

### Sharding (Horizontal Partitioning)

```
Users 1-1000    ──> Shard 1
Users 1001-2000 ──> Shard 2
Users 2001-3000 ──> Shard 3
```

```csharp
public class ShardResolver
{
    private readonly Dictionary<int, string> _shardMap = new()
    {
        { 1, "Server=shard1;Database=Users_1" },
        { 2, "Server=shard2;Database=Users_2" },
        { 3, "Server=shard3;Database=Users_3" }
    };
    
    public string GetConnectionString(int userId)
    {
        var shardId = (userId % 3) + 1; // Simple hash
        return _shardMap[shardId];
    }
}
```

### Table Partitioning (Vertical Partitioning)

```sql
-- Partition by date range
CREATE PARTITION FUNCTION pf_OrderDate (DATETIME2)
AS RANGE RIGHT FOR VALUES 
    ('2023-01-01', '2023-04-01', '2023-07-01', '2023-10-01');

CREATE PARTITION SCHEME ps_OrderDate
AS PARTITION pf_OrderDate
ALL TO ([PRIMARY]);

CREATE TABLE Orders (
    OrderId INT PRIMARY KEY,
    OrderDate DATETIME2,
    UserId INT,
    TotalAmount DECIMAL(18,2)
) ON ps_OrderDate(OrderDate);
```

---

## 12. NoSQL Concepts

### When to Use NoSQL

| Use Case | SQL | NoSQL |
|----------|-----|-------|
| **Structured data with relationships** | ✅ | ❌ |
| **ACID transactions** | ✅ | ⚠️ |
| **Complex queries (JOINs)** | ✅ | ❌ |
| **Flexible schema** | ❌ | ✅ |
| **Horizontal scaling** | ⚠️ | ✅ |
| **High write throughput** | ⚠️ | ✅ |
| **Document/JSON storage** | ⚠️ | ✅ |

### Example: SQL vs Document DB

```sql
-- SQL (Normalized)
SELECT 
    o.OrderId,
    o.OrderDate,
    u.Email,
    p.Name,
    oi.Quantity
FROM Orders o
JOIN Users u ON o.UserId = u.UserId
JOIN OrderItems oi ON o.OrderId = oi.OrderId
JOIN Products p ON oi.ProductId = p.ProductId
WHERE o.OrderId = 123;
```

```json
// NoSQL (Denormalized Document)
{
  "orderId": 123,
  "orderDate": "2023-12-01",
  "user": {
    "email": "user@example.com"
  },
  "items": [
    {
      "productName": "Laptop",
      "quantity": 1,
      "price": 999.99
    }
  ]
}
```

---

## 📋 Checklist: Database Implementation

- [ ] **Design**: Normalized to 3NF (unless denormalizing for performance)
- [ ] **Indexes**: Primary keys, foreign keys, frequently queried columns
- [ ] **Constraints**: NOT NULL, UNIQUE, CHECK, FK with cascades
- [ ] **Transactions**: ACID compliance for critical operations
- [ ] **Concurrency**: RowVersion for optimistic locking
- [ ] **Performance**: Query plans analyzed, missing indexes added
- [ ] **Security**: Parameterized queries, least privilege access
- [ ] **Backup**: Automated backups, tested restore procedures
- [ ] **Monitoring**: Slow query logs, deadlock alerts
- [ ] **Scalability**: Read replicas or sharding plan

---

## 📚 Related Chapters

- **[Chapter 4: SQL Foundations](../chapters/part-01-foundations/ch04-sql-foundations.md)** — Basics
- **[Chapter 16: Entity Framework Core](../chapters/part-03-backend/ch16-entity-framework.md)** — ORM
- **[Chapter 16A: Concurrency & Scalability](../chapters/part-03-backend/ch16A-concurrency-and-scalability.md)** — Multiple users
- **[Chapter 28: Advanced SQL Server](../chapters/part-05-data/ch28-advanced-sql.md)** — Optimization
- **[Chapter 31: Database Patterns](../chapters/part-05-data/ch31-database-patterns.md)** — Sharding, CDC

---

## 🎯 Summary

**Database Concepts Covered:**
1. ✅ Relational model and relationships (1:1, 1:N, N:M)
2. ✅ Normalization (1NF, 2NF, 3NF) and denormalization trade-offs
3. ✅ Indexes (clustered, non-clustered, covering, filtered)
4. ✅ Transactions and ACID properties
5. ✅ Concurrency control (isolation levels, locking)
6. ✅ Stored procedures, functions, triggers
7. ✅ Views and materialized views
8. ✅ Advanced SQL (window functions, CTEs, temporal tables)
9. ✅ Database patterns (repository, unit of work, outbox)
10. ✅ Scaling strategies (replicas, sharding, partitioning)
11. ✅ NoSQL comparison and use cases

**You now have a complete database reference for production applications!**
