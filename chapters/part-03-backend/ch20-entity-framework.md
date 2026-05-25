# Chapter 20: Entity Framework and Data Access

**Time to Read:** 4-5 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Ch 1-9, Ch 17-19  
**Labs:** Lab 27 | Estimated Time: 5-6 hours

---

## Chapter Overview

Entity Framework (EF) is an Object-Relational Mapping (ORM) framework that lets you work with databases using C# objects instead of SQL. This chapter covers EF Core: defining data models, relationships, querying with LINQ, migrations, and performance patterns.

EF abstracts database complexity while remaining flexible for optimization. You'll learn when to use EF and when to fall back to raw SQL.

---

## Learning Objectives

1. **Design** database schemas using EF Core entities and relationships
2. **Implement** DbContext and configure data access patterns
3. **Apply** migrations to evolve database schemas
4. **Explain** eager loading, lazy loading, and N+1 query problems
5. **Troubleshoot** performance issues with query analysis
6. **Optimize** data access using projections, AsNoTracking, and compiled queries

---

## Fun Conceptual Questions

### Q1: Why does EF make N+1 query problems so easy to create?

**The Scenario:**
```csharp
// Load 100 orders
var orders = dbContext.Orders.ToList();

// For each order, load its customer (100 queries!)
foreach (var order in orders) {
    var customer = order.Customer.Name;  // N+1: 1 initial + N lazy loads
}

// Total: 101 queries! Only 1 second took database work, 99 seconds network latency.
```

**The Answer:**
EF's lazy loading is convenient but dangerous. Every access to a related entity triggers a database query. With 100 orders, you get 101 queries when you need just 1.

Solution: Eager loading:
```csharp
// Include relationships (1 query with JOIN)
var orders = dbContext.Orders
    .Include(o => o.Customer)  // Single query loads customers too
    .ToList();

foreach (var order in orders) {
    var customer = order.Customer.Name;  // Already loaded, no query
}
```

**Why This Matters:**
N+1 is the #1 performance problem in data-driven applications. Lazy loading feels convenient but creates subtle performance bugs. Eager loading is explicit and safe.

---

### Q2: Why are migrations important and what problems do they solve?

**The Scenario:**
You change the Order entity: add OrderNumber field. Developer A applies the change to their database manually. Developer B's schema doesn't match code. Database is out of sync with code.

**The Answer:**
Migrations solve version control for databases:

```csharp
// Your code changes
public class Order {
    public int Id { get; set; }
    public string OrderNumber { get; set; }  // New field
    public decimal Total { get; set; }
}

// Create migration (EF generates SQL)
dotnet ef migrations add AddOrderNumber

// Migration file (version control friendly)
public partial class AddOrderNumber : Migration {
    protected override void Up(MigrationBuilder mb) {
        mb.AddColumn<string>("OrderNumber", "Orders");
    }
    
    protected override void Down(MigrationBuilder mb) {
        mb.DropColumn("OrderNumber", "Orders");
    }
}

// Deploy to all environments
dotnet ef database update
```

**Why This Matters:**
Migrations ensure database schema matches code across all developers and environments. No manual SQL. No schema drift.

---

## Core Topics

### 1. DbContext and Entity Configuration

**Basic DbContext:**

```csharp
public class AppDbContext : DbContext {
    public DbSet<Order> Orders { get; set; }
    public DbSet<Customer> Customers { get; set; }
    public DbSet<Product> Products { get; set; }
    
    public AppDbContext(DbContextOptions<AppDbContext> options) 
        : base(options) {
    }
}

// Register in DI
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer("Server=localhost;Database=mydb")
);
```

**Entity Configuration:**

```csharp
public class Order {
    public int Id { get; set; }
    public string OrderNumber { get; set; }
    public decimal Total { get; set; }
    public DateTime CreatedAt { get; set; }
    
    // Relationships
    public int CustomerId { get; set; }
    public Customer Customer { get; set; }
    
    public List<OrderItem> Items { get; set; } = new();
}

public class Customer {
    public int Id { get; set; }
    public string Name { get; set; }
    public string Email { get; set; }
    
    // One-to-many relationship
    public List<Order> Orders { get; set; } = new();
}

public class OrderItem {
    public int Id { get; set; }
    public int OrderId { get; set; }
    public int ProductId { get; set; }
    public int Quantity { get; set; }
    public decimal Price { get; set; }
    
    // Foreign keys
    public Order Order { get; set; }
    public Product Product { get; set; }
}

// Fluent configuration (alternative to conventions)
protected override void OnModelCreating(ModelBuilder mb) {
    mb.Entity<Order>()
        .HasKey(o => o.Id);
    
    mb.Entity<Order>()
        .HasOne(o => o.Customer)
        .WithMany(c => c.Orders)
        .HasForeignKey(o => o.CustomerId)
        .OnDelete(DeleteBehavior.Cascade);
    
    mb.Entity<OrderItem>()
        .HasOne(oi => oi.Order)
        .WithMany(o => o.Items)
        .HasForeignKey(oi => oi.OrderId);
}
```

---

### 2. Querying with LINQ

**Basic Queries:**

```csharp
var dbContext = new AppDbContext();

// Single item
var order = dbContext.Orders.FirstOrDefault(o => o.Id == 5);

// Multiple items
var pendingOrders = dbContext.Orders
    .Where(o => o.Status == "Pending")
    .ToList();

// Ordering
var recentOrders = dbContext.Orders
    .OrderByDescending(o => o.CreatedAt)
    .Take(10)
    .ToList();

// Filtering and projection
var orderSummaries = dbContext.Orders
    .Where(o => o.Total > 100)
    .Select(o => new { o.Id, o.OrderNumber, o.Total })
    .ToList();
```

**Eager Loading (Avoid N+1):**

```csharp
// ❌ Bad: Lazy loading (N+1 problem)
var orders = dbContext.Orders.ToList();
foreach (var order in orders) {
    var customer = order.Customer.Name;  // New query per order!
}

// ✅ Good: Eager loading
var orders = dbContext.Orders
    .Include(o => o.Customer)
    .ToList();

// ✅ Good: Multiple related entities
var orders = dbContext.Orders
    .Include(o => o.Customer)
    .Include(o => o.Items)
        .ThenInclude(oi => oi.Product)
    .ToList();
```

---

### 3. Migrations

**Creating and Applying Migrations:**

```bash
# Create migration
dotnet ef migrations add AddOrderNumber

# Apply migration
dotnet ef database update

# Rollback migration
dotnet ef database update PreviousMigration

# Remove last migration (if not applied)
dotnet ef migrations remove
```

**Migration Files:**

```csharp
public partial class AddOrderNumber : Migration {
    protected override void Up(MigrationBuilder mb) {
        mb.AddColumn<string>(
            name: "OrderNumber",
            table: "Orders",
            type: "nvarchar(max)",
            nullable: false,
            defaultValue: "");
        
        mb.CreateIndex(
            name: "IX_Orders_OrderNumber",
            table: "Orders",
            column: "OrderNumber",
            unique: true);
    }
    
    protected override void Down(MigrationBuilder mb) {
        mb.DropIndex("IX_Orders_OrderNumber", table: "Orders");
        mb.DropColumn("OrderNumber", table: "Orders");
    }
}
```

---

### 4. Relationships

**One-to-Many:**

```csharp
public class Customer {
    public int Id { get; set; }
    public List<Order> Orders { get; set; }  // One customer has many orders
}

public class Order {
    public int Id { get; set; }
    public int CustomerId { get; set; }      // Foreign key
    public Customer Customer { get; set; }    // Reference
}

// Query
var customer = dbContext.Customers
    .Include(c => c.Orders)  // Load all orders
    .FirstOrDefault(c => c.Id == 1);
```

**Many-to-Many:**

```csharp
public class Product {
    public int Id { get; set; }
    public List<Category> Categories { get; set; }  // Many products in many categories
}

public class Category {
    public int Id { get; set; }
    public List<Product> Products { get; set; }
}

// EF automatically creates junction table
```

---

### 5. Performance Patterns

**AsNoTracking (Read-Only Queries):**

```csharp
// ❌ Default: EF tracks all entities (memory overhead)
var orders = dbContext.Orders.ToList();

// ✅ Better: AsNoTracking for read-only queries
var orders = dbContext.Orders
    .AsNoTracking()
    .ToList();

// Memory reduced, faster queries, no change tracking overhead
```

**Compiled Queries:**

```csharp
// Pre-compile query for reuse
private static readonly Func<AppDbContext, int, Task<Order>> GetOrderByIdCompiled =
    EF.CompileAsyncQuery((AppDbContext ctx, int id) =>
        ctx.Orders
            .Include(o => o.Customer)
            .FirstOrDefault(o => o.Id == id));

// Usage: No compilation overhead on repeated calls
var order = await GetOrderByIdCompiled(dbContext, 5);
```

**Batch Operations:**

```csharp
// ❌ Inefficient: Update one by one
foreach (var order in orders) {
    order.Status = "Shipped";
    dbContext.SaveChanges();  // 100 database calls!
}

// ✅ Efficient: Batch update
dbContext.Orders
    .Where(o => o.Status == "Pending")
    .ExecuteUpdate(s => s.SetProperty(o => o.Status, "Shipped"));
// Single database call!
```

---

## Interview Questions

### Q1: Explain the N+1 problem and how to avoid it.

**STAR Answer:**

**Situation:** API to list orders with customer names. Query returned 100 orders. API made 101 database queries (1 for orders + 100 for customers). Response time: 5 seconds.

**Task:** Reduce to single query.

**Action:**
- Added Include(o => o.Customer) to eager load customers
- Query became JOIN internally
- Single database query instead of 101

**Result:** Response time reduced to 100ms. Database load reduced 50x.

---

### Q2: What's the difference between SaveChanges and SaveChangesAsync?

**STAR Answer:**

**Situation:** Web API SaveChanges() blocked thread during database write. Under load, thread pool exhausted. API became unresponsive.

**Task:** Enable concurrent request handling.

**Action:**
- Changed SaveChanges() to SaveChangesAsync()
- Controller actions now async throughout
- Threads returned to pool while database writes

**Result:** Doubled concurrent capacity. No more thread pool starvation.

---

### Q3: How do migrations help with database version control?

**STAR Answer:**

**Situation:** Multiple developers, schema changes not tracked. Production schema different from dev. Deployments failed.

**Task:** Version control databases like code.

**Action:**
- Model changes generate migrations automatically
- Migrations stored in version control
- Each developer applies same migrations
- Production deployments apply missing migrations

**Result:** Schema synchronized across environments. No manual SQL. Migrations reversible.

---

### Q4: When would you use raw SQL instead of EF?

**STAR Answer:**

**Situation:** Complex reporting query with 5 JOINs, aggregations, window functions. LINQ translation was inefficient. Generated SQL was 100x slower than hand-written.

**Task:** Use database capabilities directly.

**Action:**
```csharp
// Complex query beyond LINQ capability
var results = dbContext.Orders
    .FromSqlInterpolated($@"
        SELECT o.Id, c.Name, SUM(o.Total) as Total
        FROM Orders o
        JOIN Customers c ON o.CustomerId = c.Id
        WHERE o.CreatedAt >= {startDate}
        GROUP BY o.Id, c.Name
        HAVING SUM(o.Total) > 1000
    ")
    .ToList();
```

**Result:** Query ran 10x faster. Used database strengths (aggregations, window functions) that LINQ doesn't translate well.

---

### Q5: Explain eager vs lazy loading and when each is appropriate.

**STAR Answer:**

**Situation:** List API returned 1000 order summaries. Each summary included customer name (lazy load). 1001 queries, 5 second response.

**Task:** Load only needed data.

**Action:**
- Changed to eager loading with Include(o => o.Customer)
- Single query with JOIN
- Response time: 100ms

**Result:** 50x faster. Database load reduced. N+1 problem eliminated.

---

### Q6: How would you design a repository pattern with EF?

**STAR Answer:**

**Situation:** EF DbContext usage scattered throughout application. Difficult to test. Tightly coupled to EF.

**Task:** Abstract data access.

**Action:**
```csharp
public interface IOrderRepository {
    Task<Order> GetByIdAsync(int id);
    Task<List<Order>> GetPendingAsync();
    Task AddAsync(Order order);
    Task SaveAsync();
}

public class OrderRepository : IOrderRepository {
    private readonly AppDbContext _db;
    
    public async Task<Order> GetByIdAsync(int id) {
        return await _db.Orders.Include(o => o.Customer).FirstOrDefaultAsync(o => o.Id == id);
    }
}

// Service depends on interface, not EF directly
public class OrderService {
    private readonly IOrderRepository _repo;
    
    public OrderService(IOrderRepository repo) {
        _repo = repo;
    }
    
    public async Task ProcessAsync(int orderId) {
        var order = await _repo.GetByIdAsync(orderId);
    }
}
```

**Result:** Testable. Can mock repository. Data access logic centralized.

---

## Common Pitfalls

### ❌ Pitfall 1: N+1 Queries (Lazy Loading)

```csharp
// ❌ Bad: Lazy loading N+1 queries
var orders = dbContext.Orders.ToList();
foreach (var order in orders) {
    var customer = order.Customer.Name;  // NEW QUERY PER ORDER
}

// ✅ Good: Eager loading single query
var orders = dbContext.Orders
    .Include(o => o.Customer)
    .ToList();
```

**Prevention:** Always use Include for related data. Disable lazy loading in DbContext.

---

### ❌ Pitfall 2: Tracking Too Much Data

```csharp
// ❌ Bad: Default tracking (memory bloat)
var orders = dbContext.Orders.Take(10000).ToList();  // Tracks all 10k

// ✅ Good: AsNoTracking for read-only
var orders = dbContext.Orders
    .AsNoTracking()
    .Take(10000)
    .ToList();  // No tracking, minimal memory
```

**Prevention:** Use AsNoTracking for queries that don't update.

---

### ❌ Pitfall 3: SaveChanges Outside of Transaction

```csharp
// ❌ Bad: Multiple SaveChanges can leave inconsistent state
var order = new Order { Total = 100 };
dbContext.Orders.Add(order);
dbContext.SaveChanges();  // First save

var item = new OrderItem { OrderId = order.Id };
dbContext.Items.Add(item);
dbContext.SaveChanges();  // Second save - might fail, leaving orphaned order

// ✅ Good: Single transaction
using (var transaction = dbContext.Database.BeginTransaction()) {
    try {
        dbContext.Orders.Add(order);
        dbContext.SaveChanges();
        
        item.OrderId = order.Id;
        dbContext.Items.Add(item);
        dbContext.SaveChanges();
        
        transaction.Commit();
    } catch {
        transaction.Rollback();
        throw;
    }
}
```

**Prevention:** Use transactions for related operations. EF handles this automatically within SaveChanges scope.

---

## Hands-On Practice

**Lab 27: Entity Framework and Data Access**

**Location:** `labs/lab-27-entity-framework/`

**Duration:** 5-6 hours | Difficulty: 🟡 Intermediate

**Objectives:**
1. Design database schema with proper relationships
2. Create migrations and apply to database
3. Write queries using LINQ with eager loading
4. Implement repository pattern for data access
5. Optimize queries using AsNoTracking and projections

**Deliverables:**
- DbContext with multiple entities
- Migrations for schema management
- LINQ queries avoiding N+1
- Repository pattern for data access

**Start Here:** `labs/lab-27-entity-framework/start/`

---

## Next Steps

With data persistence mastered, you're ready for **Clean Architecture** (Chapter 21), which organizes your application code into layers: Presentation, Application, Domain, and Infrastructure. You'll learn patterns for testable, maintainable backends.

---

## Key Takeaways

1. **DbContext** represents your database and manages entity state
2. **LINQ** queries translate to SQL, enabling type-safe data access
3. **Migrations** version control your database schema
4. **Eager loading** prevents N+1 by explicitly loading relationships
5. **Lazy loading** is convenient but creates performance bugs
6. **AsNoTracking** reduces memory for read-only queries
7. **Repository pattern** abstracts data access from business logic
8. **Raw SQL** sometimes beats LINQ for complex queries

---

**Chapter Complete!** You've mastered data persistence with EF Core. Ready to organize code with Clean Architecture (Chapter 21).

