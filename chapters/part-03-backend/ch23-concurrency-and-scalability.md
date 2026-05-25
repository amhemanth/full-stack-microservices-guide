# Chapter 23: Concurrency & Scalability

[← Chapter 22: Authentication & Authorization](ch22-auth-dotnet.md) · [Chapter 24: API Documentation →](ch24-api-documentation.md)

**Time Estimate:** 5-6 hours  
**Difficulty:** 🔴 Advanced  
**Prerequisites:** Chapter 22 (Authentication & Authorization)

## 🎯 Learning Objectives

After this chapter, you'll understand:
- How web servers handle thousands of concurrent requests
- Database transactions and ACID properties
- Optimistic vs pessimistic locking strategies
- Connection pooling and thread safety
- Race conditions and how to prevent them
- Horizontal vs vertical scaling

---

## 📊 The Problem: Multiple Users, One Database

### Scenario: E-Commerce Flash Sale

**10,000 users** simultaneously click "Buy" on a product with **only 100 items** in stock.

**What happens without proper concurrency control?**

```
User 1 reads: Stock = 100 → Proceeds to checkout
User 2 reads: Stock = 100 → Proceeds to checkout
User 3 reads: Stock = 100 → Proceeds to checkout
...
User 150 reads: Stock = 100 → Proceeds to checkout

All 150 users decrement stock by 1
Final stock = -50 ❌ (OVERSOLD!)
```

---

## 🔄 How ASP.NET Core Handles Concurrent Requests

### Request Processing Architecture

```mermaid
graph TB
    subgraph "Incoming Requests"
        R1[Request 1]
        R2[Request 2]
        R3[Request 3]
        R100[Request 100]
    end
    
    subgraph "Kestrel Web Server"
        TP[Thread Pool<br/>Default: 100-1000 threads]
        Q[Request Queue]
    end
    
    subgraph "Application Layer"
        MW[Middleware Pipeline]
        C1[Controller Instance 1]
        C2[Controller Instance 2]
        C3[Controller Instance 3]
    end
    
    subgraph "Data Layer"
        CP[Connection Pool<br/>Default: 100 connections]
        DB[(Database)]
    end
    
    R1 --> Q
    R2 --> Q
    R3 --> Q
    R100 --> Q
    
    Q --> TP
    TP --> MW
    MW --> C1
    MW --> C2
    MW --> C3
    
    C1 --> CP
    C2 --> CP
    C3 --> CP
    CP --> DB
```

### Key Concepts

#### 1. **Thread Pool**
ASP.NET Core uses a thread pool to handle multiple requests concurrently.

```csharp
// appsettings.json - Configure Kestrel
{
  "Kestrel": {
    "Limits": {
      "MaxConcurrentConnections": 1000,
      "MaxConcurrentUpgradedConnections": 1000
    }
  }
}
```

#### 2. **Controllers are Created Per Request**
Each request gets its **own controller instance** (transient scope).

```csharp
// ✅ SAFE: Each request has its own instance
public class ProductController : ControllerBase
{
    private readonly IProductService _service; // Injected, safe
    
    // ❌ DANGEROUS: Static fields are shared across all requests!
    private static int _counter = 0;
    
    [HttpGet("{id}")]
    public async Task<IActionResult> GetProduct(int id)
    {
        _counter++; // ❌ RACE CONDITION!
        return Ok(await _service.GetProductAsync(id));
    }
}
```

#### 3. **Connection Pooling**
Database connections are expensive. Connection pools reuse connections.

```csharp
// Connection string with pooling (default is ON)
"Server=localhost;Database=ECommerce;User Id=sa;Password=Pass;
 Min Pool Size=10;Max Pool Size=100;Pooling=true"
```

**What happens:**
1. Request 1 asks for a connection → Pool creates new connection
2. Request 2 asks for a connection → Pool creates new connection
3. Request 1 completes → Connection returned to pool
4. Request 3 asks for a connection → Reuses connection from Request 1

---

## 🔒 Database Transactions and ACID

### ACID Properties

| Property | Meaning | Example |
|----------|---------|---------|
| **Atomicity** | All or nothing | Transfer $100: Debit A AND Credit B, or neither |
| **Consistency** | Valid state before and after | Balance never goes negative |
| **Isolation** | Transactions don't interfere | User A and B reading same account see consistent data |
| **Durability** | Changes survive crashes | Once committed, data is permanent |

### Transaction Isolation Levels

```csharp
// Configure isolation level in Program.cs
builder.Services.AddDbContext<AppDbContext>(options =>
{
    options.UseSqlServer(connectionString,
        sqlOptions => sqlOptions.CommandTimeout(30));
});
```

#### Isolation Level Comparison

| Level | Dirty Read | Non-Repeatable Read | Phantom Read | Performance |
|-------|-----------|---------------------|--------------|-------------|
| **Read Uncommitted** | ✅ Yes | ✅ Yes | ✅ Yes | ⚡⚡⚡ Fastest |
| **Read Committed** (Default) | ❌ No | ✅ Yes | ✅ Yes | ⚡⚡ Fast |
| **Repeatable Read** | ❌ No | ❌ No | ✅ Yes | ⚡ Slower |
| **Serializable** | ❌ No | ❌ No | ❌ No | 🐌 Slowest |
| **Snapshot** | ❌ No | ❌ No | ❌ No | ⚡⚡ Fast (uses row versioning) |

#### Dirty Read Example

```sql
-- Transaction 1
BEGIN TRANSACTION
UPDATE Products SET Stock = Stock - 1 WHERE Id = 1;
-- Not yet committed

-- Transaction 2 (with READ UNCOMMITTED)
SELECT Stock FROM Products WHERE Id = 1; -- Sees uncommitted value!

-- Transaction 1
ROLLBACK; -- Oops, changes reverted
```

#### Setting Isolation Level in .NET

```csharp
// Method 1: Per transaction
using var transaction = await _context.Database.BeginTransactionAsync(
    System.Data.IsolationLevel.RepeatableRead);
try
{
    // Your operations
    await transaction.CommitAsync();
}
catch
{
    await transaction.RollbackAsync();
    throw;
}

// Method 2: Configure default in SQL Server
ALTER DATABASE ECommerce
SET READ_COMMITTED_SNAPSHOT ON;
```

---

## 🏁 Race Conditions and Solutions

### Race Condition Example: Inventory Deduction

#### ❌ **Problem Code (Race Condition)**

```csharp
[HttpPost("purchase/{productId}")]
public async Task<IActionResult> PurchaseProduct(int productId, int quantity)
{
    // Step 1: Read current stock
    var product = await _context.Products.FindAsync(productId);
    
    if (product.Stock < quantity)
        return BadRequest("Insufficient stock");
    
    // ⏱️ TIME PASSES - Another request can modify stock here!
    
    // Step 2: Decrement stock
    product.Stock -= quantity;
    await _context.SaveChangesAsync();
    
    return Ok();
}
```

**Problem Timeline:**
```
Time | User A Thread          | User B Thread          | Stock Value
-----|------------------------|------------------------|------------
T0   | Read stock = 10        |                        | 10
T1   |                        | Read stock = 10        | 10
T2   | Check: 10 >= 5 ✅      |                        | 10
T3   |                        | Check: 10 >= 8 ✅      | 10
T4   | Decrement: 10 - 5 = 5  |                        | 5 (in memory)
T5   |                        | Decrement: 10 - 8 = 2  | 2 (in memory)
T6   | Save: Stock = 5        |                        | 5 (DB)
T7   |                        | Save: Stock = 2        | 2 (DB)

Result: Sold 13 items, but stock only decreased by 8! ❌
```

---

## 🛡️ Solution 1: Optimistic Concurrency Control

**Philosophy:** Assume conflicts are rare. Detect conflicts at save time and retry.

### Using RowVersion/Timestamp

```csharp
// Entity with concurrency token
public class Product
{
    public int Id { get; set; }
    public string Name { get; set; }
    public int Stock { get; set; }
    
    [Timestamp] // Automatically managed by EF Core
    public byte[] RowVersion { get; set; }
}
```

### Implementation

```csharp
[HttpPost("purchase/{productId}")]
public async Task<IActionResult> PurchaseProduct(int productId, int quantity)
{
    const int maxRetries = 3;
    
    for (int attempt = 0; attempt < maxRetries; attempt++)
    {
        try
        {
            var product = await _context.Products.FindAsync(productId);
            
            if (product.Stock < quantity)
                return BadRequest("Insufficient stock");
            
            product.Stock -= quantity;
            await _context.SaveChangesAsync();
            
            return Ok("Purchase successful");
        }
        catch (DbUpdateConcurrencyException)
        {
            if (attempt == maxRetries - 1)
                return StatusCode(409, "Conflict: Please retry");
            
            // Refresh entity and retry
            await Task.Delay(100 * (attempt + 1)); // Exponential backoff
        }
    }
    
    return StatusCode(500, "Unexpected error");
}
```

**When to use:**
- ✅ Low contention scenarios (few users modifying same data)
- ✅ Web applications (users can retry)
- ❌ High contention (flash sales, inventory)

---

## 🔐 Solution 2: Pessimistic Locking

**Philosophy:** Lock the row immediately, preventing others from reading/modifying.

### Row-Level Locking with SQL

```csharp
[HttpPost("purchase/{productId}")]
public async Task<IActionResult> PurchaseProduct(int productId, int quantity)
{
    using var transaction = await _context.Database.BeginTransactionAsync(
        System.Data.IsolationLevel.RepeatableRead);
    
    try
    {
        // Lock the row with UPDLOCK and ROWLOCK
        var product = await _context.Products
            .FromSqlInterpolated($@"
                SELECT * FROM Products WITH (UPDLOCK, ROWLOCK)
                WHERE Id = {productId}
            ")
            .FirstOrDefaultAsync();
        
        if (product == null)
            return NotFound();
        
        if (product.Stock < quantity)
        {
            await transaction.RollbackAsync();
            return BadRequest("Insufficient stock");
        }
        
        product.Stock -= quantity;
        await _context.SaveChangesAsync();
        await transaction.CommitAsync();
        
        return Ok("Purchase successful");
    }
    catch
    {
        await transaction.RollbackAsync();
        throw;
    }
}
```

**Lock Hints:**
- `UPDLOCK`: Prevents others from taking update locks
- `ROWLOCK`: Lock at row level (not table)
- `XLOCK`: Exclusive lock (no reads or writes)
- `HOLDLOCK`: Hold lock until transaction ends

**When to use:**
- ✅ High contention scenarios (flash sales)
- ✅ Financial transactions (money transfer)
- ❌ Read-heavy workloads (causes blocking)

---

## ⚙️ Solution 3: Atomic SQL Operations

**Philosophy:** Let the database handle the race condition with a single atomic statement.

```csharp
[HttpPost("purchase/{productId}")]
public async Task<IActionResult> PurchaseProduct(int productId, int quantity)
{
    var rowsAffected = await _context.Database.ExecuteSqlInterpolatedAsync($@"
        UPDATE Products
        SET Stock = Stock - {quantity}
        WHERE Id = {productId} AND Stock >= {quantity}
    ");
    
    if (rowsAffected == 0)
        return BadRequest("Insufficient stock or product not found");
    
    return Ok("Purchase successful");
}
```

**Advantages:**
- ✅ Single database round-trip
- ✅ No explicit locking needed
- ✅ Database handles concurrency
- ✅ Best performance

**When to use:**
- ✅ Always prefer this for simple operations!
- ✅ Stock updates, counters, balances

---

## 📊 Comparison: Concurrency Strategies

| Strategy | Complexity | Performance | Contention Handling | Best For |
|----------|-----------|-------------|---------------------|----------|
| **Optimistic (RowVersion)** | Medium | ⚡⚡⚡ High | Retry on conflict | Low contention, CRUD apps |
| **Pessimistic (Locking)** | High | ⚡ Low | Blocks other transactions | Financial, inventory reservations |
| **Atomic SQL** | Low | ⚡⚡⚡ High | No conflicts | Counters, stock updates |
| **Distributed Lock (Redis)** | Very High | ⚡⚡ Medium | Prevents conflicts | Microservices, distributed systems |

---

## 🌐 Distributed Locking (Microservices)

When services run on multiple servers, in-memory locking doesn't work.

### Using Redis for Distributed Locks

```csharp
public class RedisDistributedLockService
{
    private readonly IConnectionMultiplexer _redis;
    
    public async Task<bool> AcquireLockAsync(string resource, string lockId, TimeSpan expiry)
    {
        var db = _redis.GetDatabase();
        return await db.StringSetAsync(
            key: $"lock:{resource}",
            value: lockId,
            expiry: expiry,
            when: When.NotExists // Only set if key doesn't exist
        );
    }
    
    public async Task<bool> ReleaseLockAsync(string resource, string lockId)
    {
        var db = _redis.GetDatabase();
        var script = @"
            if redis.call('get', KEYS[1]) == ARGV[1] then
                return redis.call('del', KEYS[1])
            else
                return 0
            end
        ";
        
        var result = await db.ScriptEvaluateAsync(script,
            keys: new RedisKey[] { $"lock:{resource}" },
            values: new RedisValue[] { lockId }
        );
        
        return (int)result == 1;
    }
}

// Usage
[HttpPost("purchase/{productId}")]
public async Task<IActionResult> PurchaseProduct(int productId, int quantity)
{
    var lockId = Guid.NewGuid().ToString();
    var acquired = await _lockService.AcquireLockAsync(
        $"product:{productId}",
        lockId,
        TimeSpan.FromSeconds(10)
    );
    
    if (!acquired)
        return StatusCode(429, "Too many requests, please retry");
    
    try
    {
        // Perform purchase
        return Ok();
    }
    finally
    {
        await _lockService.ReleaseLockAsync($"product:{productId}", lockId);
    }
}
```

---

## 🚀 Horizontal Scaling Considerations

### Stateless Services

```csharp
// ❌ BAD: Stateful (breaks when scaled)
public class ProductController : ControllerBase
{
    private static Dictionary<int, Product> _cache = new(); // Shared state!
    
    [HttpGet("{id}")]
    public IActionResult GetProduct(int id)
    {
        return Ok(_cache[id]); // Different servers have different caches!
    }
}

// ✅ GOOD: Stateless (uses distributed cache)
public class ProductController : ControllerBase
{
    private readonly IDistributedCache _cache;
    
    public ProductController(IDistributedCache cache)
    {
        _cache = cache;
    }
    
    [HttpGet("{id}")]
    public async Task<IActionResult> GetProduct(int id)
    {
        var cached = await _cache.GetStringAsync($"product:{id}");
        if (cached != null)
            return Ok(JsonSerializer.Deserialize<Product>(cached));
        
        // Load from DB and cache
        return Ok(product);
    }
}
```

---

## 🎯 Lab 16A: Concurrent Inventory System

### Objective
Build an inventory system that correctly handles 1000 concurrent purchase requests.

### Requirements
1. Create `Product` table with stock tracking
2. Implement three purchase endpoints:
   - `/api/products/purchase-naive` (race condition)
   - `/api/products/purchase-optimistic` (with RowVersion)
   - `/api/products/purchase-atomic` (atomic SQL)
3. Load test with 1000 concurrent requests
4. Compare results and performance

### Starter Code

```csharp
// Product.cs
public class Product
{
    public int Id { get; set; }
    public string Name { get; set; }
    public int Stock { get; set; }
    [Timestamp]
    public byte[] RowVersion { get; set; }
}

// Load Test Script (using k6)
import http from 'k6/http';

export let options = {
    vus: 100, // 100 virtual users
    duration: '10s',
};

export default function() {
    http.post('http://localhost:5000/api/products/purchase-atomic/1', 
        JSON.stringify({ quantity: 1 }),
        { headers: { 'Content-Type': 'application/json' } }
    );
}
```

### Expected Results
| Endpoint | Initial Stock | Requests | Expected Final Stock | Actual Final Stock |
|----------|--------------|----------|---------------------|-------------------|
| Naive | 1000 | 1000 | 0 | **50-200** ❌ |
| Optimistic | 1000 | 1000 | 0 | **0** ✅ (with retries) |
| Atomic | 1000 | 1000 | 0 | **0** ✅ |

---

## 📝 Common Errors

### 1. Forgetting to Use Transactions

```csharp
// ❌ WRONG: Two separate DB calls
var order = new Order { /* ... */ };
_context.Orders.Add(order);
await _context.SaveChangesAsync(); // ← If this succeeds...

foreach (var item in order.Items)
{
    var product = await _context.Products.FindAsync(item.ProductId);
    product.Stock -= item.Quantity;
}
await _context.SaveChangesAsync(); // ← ...but this fails, order exists without stock update!

// ✅ CORRECT: Use transaction
using var transaction = await _context.Database.BeginTransactionAsync();
try
{
    _context.Orders.Add(order);
    await _context.SaveChangesAsync();
    
    foreach (var item in order.Items)
    {
        var product = await _context.Products.FindAsync(item.ProductId);
        product.Stock -= item.Quantity;
    }
    await _context.SaveChangesAsync();
    
    await transaction.CommitAsync();
}
catch
{
    await transaction.RollbackAsync();
    throw;
}
```

### 2. Ignoring DbUpdateConcurrencyException

```csharp
// ❌ WRONG: Exception is swallowed
try
{
    await _context.SaveChangesAsync();
}
catch (DbUpdateConcurrencyException)
{
    // Silently ignore - data corruption!
}

// ✅ CORRECT: Retry with reload
catch (DbUpdateConcurrencyException ex)
{
    await ex.Entries.Single().ReloadAsync();
    await _context.SaveChangesAsync(); // Retry
}
```

### 3. Long-Running Transactions

```csharp
// ❌ WRONG: Transaction held during external API call
using var transaction = await _context.Database.BeginTransactionAsync();
{
    // Update database
    await _context.SaveChangesAsync();
    
    // External call (takes 2-5 seconds) - holding DB locks!
    await _paymentGateway.ChargeCardAsync(order);
    
    await transaction.CommitAsync();
}

// ✅ CORRECT: External calls outside transaction
// Update database
await _context.SaveChangesAsync();

// External call (no transaction)
await _paymentGateway.ChargeCardAsync(order);
```

---

## 🎤 Interview Questions

### Q1: How does ASP.NET Core handle 1000 simultaneous requests?

**Answer:**
ASP.NET Core uses **Kestrel web server** with a **thread pool** (default 100-1000 threads). Incoming requests are queued and processed by available threads. Each request gets its own controller instance (transient scope), ensuring isolation. Database connections are managed by a **connection pool** (default max 100), which reuses connections efficiently. The async/await pattern allows threads to be released during I/O operations, enabling high concurrency.

### Q2: What is the difference between optimistic and pessimistic locking?

**Answer:**
- **Optimistic locking** assumes conflicts are rare. It detects conflicts at save time using a RowVersion/Timestamp column. If another transaction modified the data, `DbUpdateConcurrencyException` is thrown, and the operation can be retried. Best for low-contention scenarios.
- **Pessimistic locking** assumes conflicts are common. It locks rows immediately (using `UPDLOCK`) preventing others from modifying data until the transaction completes. Best for high-contention scenarios like financial transactions, but can cause blocking and reduce throughput.

### Q3: Explain a race condition you've encountered and how you fixed it.

**STAR Answer:**

**Situation:** In an e-commerce flash sale, we had 100 items but sold 150 due to a race condition in the checkout flow.

**Task:** Fix the inventory deduction logic to prevent overselling while maintaining performance.

**Action:** 
1. Identified the issue: `Read stock → Check → Decrement → Save` had a time gap where multiple requests read the same stock value.
2. Implemented an atomic SQL update: `UPDATE Products SET Stock = Stock - @quantity WHERE Id = @id AND Stock >= @quantity`.
3. This single statement ensured the check and decrement happened atomically.
4. Added integration tests with 1000 concurrent requests to verify correctness.

**Result:** Zero overselling incidents in subsequent sales. Performance improved by 40% (single round-trip vs read-modify-write).

### Q4: How do you handle concurrency in a distributed system with multiple service instances?

**Answer:**
In distributed systems, in-memory locking doesn't work across instances. We use:
1. **Distributed locks** with Redis (`SET key value NX EX 10`)
2. **Optimistic concurrency** with event sourcing (each event has a version number)
3. **Idempotent operations** with unique request IDs to prevent duplicate processing
4. **Saga pattern** for distributed transactions with compensating actions

The key is **designing for eventual consistency** and handling conflicts gracefully rather than trying to achieve strong consistency.

### Q5: What is connection pooling and why is it important?

**Answer:**
Connection pooling reuses database connections instead of creating new ones for each request. Creating a connection is expensive (TCP handshake, authentication, session setup takes 50-100ms). A connection pool maintains a pool of open connections (default 10 min, 100 max in ADO.NET).

**Benefits:**
- Reduces latency (reusing a connection takes <1ms)
- Prevents connection exhaustion (database has limited connections, e.g., SQL Server default 32767)
- Improves throughput (handles more concurrent requests)

**Configuration:**
```
Min Pool Size=10;Max Pool Size=100;Connection Lifetime=300
```

---

## 📚 Summary

**How Multiple Users Access the Same API:**
1. **Web Server (Kestrel)** uses thread pool to handle concurrent requests
2. **Controllers** are created per request (transient scope)
3. **Connection Pool** reuses database connections
4. **Transactions** ensure ACID properties
5. **Concurrency Control** (optimistic/pessimistic/atomic) prevents race conditions
6. **Stateless Design** enables horizontal scaling

**Key Takeaways:**
- ✅ Use **atomic SQL operations** for simple updates
- ✅ Add **[Timestamp]** for optimistic concurrency
- ✅ Use **transactions** for multi-step operations
- ✅ Avoid **static state** in controllers
- ✅ Keep transactions **short** (no external API calls inside)
- ✅ Use **distributed locks** in microservices

**Next Chapter:** [Chapter 17: Repository & Unit of Work Patterns](../part-03-backend/ch17-repository-pattern.md)

---

## 📖 Further Reading

- [Entity Framework Concurrency Tokens](https://learn.microsoft.com/en-us/ef/core/modeling/concurrency)
- [SQL Server Isolation Levels](https://learn.microsoft.com/en-us/sql/t-sql/statements/set-transaction-isolation-level-transact-sql)
- [Connection Pooling in ADO.NET](https://learn.microsoft.com/en-us/dotnet/framework/data/adonet/sql-server-connection-pooling)
- [Distributed Locks with Redis](https://redis.io/docs/manual/patterns/distributed-locks/)

---

## 🧪 Hands-On Practice

### Lab 23: Concurrency & Scalability
**Location:** `labs/lab-23-concurrency-and-scalability/`  
**Time:** 5-6 hours | **Difficulty:** 🔴 Advanced

This lab suite challenges you to build high-performance systems that can handle concurrent users and scale horizontally.

| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [Thread Safety](../../labs/lab-23-concurrency-and-scalability/ex-01-thread-safety/README.md) | Demonstrate race conditions and fix them using locks. |
| **Ex 02** | [Async Best Practices](../../labs/lab-23-concurrency-and-scalability/ex-02-async-best-practices/README.md) | Avoid deadlocks and thread pool starvation. |
| **Ex 03** | [Channels](../../labs/lab-23-concurrency-and-scalability/ex-03-channels/README.md) | Implement a producer-consumer pattern using `System.Threading.Channels`. |
| **Ex 04** | [Background Services](../../labs/lab-23-concurrency-and-scalability/ex-04-background-services/README.md) | Create a hosted service for periodic background tasks. |
| **Ex 05** | [Distributed Caching](../../labs/lab-23-concurrency-and-scalability/ex-05-distributed-caching/README.md) | Use `IDistributedCache` with Redis to share state across instances. |
| **Ex 06** | [Rate Limiting](../../labs/lab-23-concurrency-and-scalability/ex-06-rate-limiting/README.md) | Implement rate limiting middleware to protect the API. |
| **Ex 07** | [Bulkhead Pattern](../../labs/lab-23-concurrency-and-scalability/ex-07-bulkhead-pattern/README.md) | Isolate resources to prevent cascading failures. |
| **Ex 08** | [Load Testing](../../labs/lab-23-concurrency-and-scalability/ex-08-load-testing/README.md) | Simulate high load using k6 or Bombardier and analyze performance. |

**Prerequisites:**
- Lab 22 (Auth) completed
- Redis installed (via Docker)

**Learning Outcomes:**
- Ability to write thread-safe code
- Understanding of distributed system patterns
- Proficiency in optimizing application performance

---

## ➡️ Next Steps

Now that your application is scalable and secure, you need to document it for other developers. In **Chapter 24: API Documentation**, you'll learn how to generate interactive documentation using Swagger and OpenAPI.


---

## 🧠 Interesting Questions
[Read Chapter 23 Interesting Questions](../../interesting-questions/ch23-interesting.md)

## 🎤 Interview Prep
[Read Chapter 23 Interview Questions](../../interviews/ch23-interviews.md)



## 💻 Coding Drills
[Start Chapter 23 Coding Drills](../../coding-drills/ch23-coding-drills.md)
