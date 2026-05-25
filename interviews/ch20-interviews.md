# Interviews – Chapter 20: Entity Framework Core & Data Access Choices

## How to Use This File
- 8 detailed questions on Entity Framework Core and database optimization
- Practical examples with LINQ and query patterns
- Rapid-fire reference section for quick preparation

## Questions & Answers

### Q1. Explain tracking vs. no-tracking queries. When do you use each?

**Answer:** Tracking: EF watches entity; SaveChanges updates database. No-tracking: EF doesn't watch; read-only, faster. Use tracking for writes (create, update); no-tracking for reads (reports, display).

**Code Example:**
```csharp
// Tracking (default): monitors changes
var user = dbContext.Users.FirstOrDefault(u => u.Id == 1);
user.Name = "Bob";
dbContext.SaveChanges(); // Updates database

// No-tracking: read-only, faster
var report = dbContext.Users
  .AsNoTracking()
  .Where(u => u.Active)
  .ToList(); // Loads; no tracking overhead

// Performance impact: 1000 entities
// Tracking: 1000 entities in memory; slow
// No-tracking: entities forgotten after mapping; fast (10x faster)

// Load related entities
var userWithOrders = dbContext.Users
  .Include(u => u.Orders) // Tracking by default
  .FirstOrDefault(u => u.Id == 1);
userWithOrders.Orders.Add(new Order()); // Can modify
dbContext.SaveChanges();

// No-tracking for read-only displays
var userReadOnly = dbContext.Users
  .AsNoTracking()
  .Include(u => u.Orders)
  .FirstOrDefault(u => u.Id == 1);
userReadOnly.Orders.Add(new Order()); // Change not tracked; won't save
```

### Q2. Explain the N+1 problem and how eager loading solves it.

**Answer:** N+1: load users (1 query), loop users, load orders each (N queries). Total: 1+N queries. Eager loading: `Include()` joins in single query. Result: 1 query instead of 1+N.

**Code Example:**
```csharp
// ❌ N+1 problem: 101 queries
var users = dbContext.Users.ToList(); // 1 query
foreach (var user in users) {
  var orders = user.Orders.ToList(); // 100 queries (lazy loading)
  Console.WriteLine($"{user.Name}: {orders.Count} orders");
}

// ✓ Eager loading: 1 query with join
var users = dbContext.Users
  .Include(u => u.Orders) // Join users and orders
  .ToList();
foreach (var user in users) {
  Console.WriteLine($"{user.Name}: {user.Orders.Count} orders");
}

// Multiple includes
var users = dbContext.Users
  .Include(u => u.Orders)      // Orders
  .ThenInclude(o => o.Items)   // Items in each order
  .Include(u => u.Addresses)   // Addresses
  .ToList();

// Projection: also avoids N+1, minimal data
var report = dbContext.Users
  .Select(u => new {
    u.Name,
    OrderCount = u.Orders.Count,
    TotalAmount = u.Orders.Sum(o => o.Total)
  })
  .ToList();
```

### Q3. Why are migrations important? How do you use them?

**Answer:** Migrations: version control for database schema. Record changes (add column, rename table). Reproducible (new environment runs all migrations), reversible (rollback if mistake), tracked (git history).

**Code Example:**
```csharp
// 1. Add property to model
public class User {
  public string Phone { get; set; } // New field
}

// 2. Create migration
// dotnet ef migrations add AddPhoneToUser

// 3. Generated migration file
public partial class AddPhoneToUser : Migration {
  protected override void Up(MigrationBuilder migrationBuilder) {
    migrationBuilder.AddColumn<string>(
      "Phone", "Users",
      maxLength: 20,
      nullable: true
    );
  }
  
  protected override void Down(MigrationBuilder migrationBuilder) {
    migrationBuilder.DropColumn("Phone", "Users");
  }
}

// 4. Apply migration
// dotnet ef database update

// Rollback if mistake
// dotnet ef migrations remove // Removes last migration
// dotnet ef database update AddPhoneToUser // Rollback to specific migration

// View pending migrations
// dotnet ef migrations list
```

### Q4. How do you implement optimistic concurrency control?

**Answer:** Concurrency: two users edit same row; last save wins. Optimistic control: version column; on update, check version matches. If version changed, reject update (user must reload).

**Code Example:**
```csharp
// Model with version
public class User {
  public int Id { get; set; }
  public string Name { get; set; }
  public string Title { get; set; }
  public byte[] Version { get; set; } // Concurrency token (RowVersion)
}

// Configure in DbContext
protected override void OnModelCreating(ModelBuilder modelBuilder) {
  modelBuilder.Entity<User>()
    .Property(u => u.Version)
    .IsRowVersion(); // SQL Server RowVersion type
}

// Usage: two users editing simultaneously
// User A loads user (version=1)
// User B loads user (version=1)
// User B updates name → version=2
// User A updates title → version still 1 (outdated!) → concurrency exception

try {
  var user = dbContext.Users.FirstOrDefault(u => u.Id == 1);
  user.Title = "Manager";
  dbContext.SaveChanges(); // Checks version; if mismatch, throws
} catch (DbUpdateConcurrencyException ex) {
  // Someone else updated the record
  // Show user: "Record changed; refresh and try again"
  var entry = ex.Entries.Single();
  var currentValues = entry.CurrentValues;
  var databaseValues = entry.GetDatabaseValues();
  // Merge changes or ask user which to keep
}
```

### Q5. How do you prevent lazy-loading pitfalls?

**Answer:** Lazy loading: accessing unloaded property triggers query (transparent, convenient). Dangerous: N+1 queries, slow unexpected queries, queries after SaveChanges fail. Pattern: disable lazy loading; use eager loading explicitly.

**Code Example:**
```csharp
// Disable lazy loading
protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder) {
  optionsBuilder
    .UseLazyLoadingProxies(false) // Disabled; must eager load
    .UseSqlServer(connectionString);
}

// Now must eager load
var user = dbContext.Users
  .Include(u => u.Orders)    // Explicit; prevents surprises
  .FirstOrDefault(u => u.Id == 1);

// If you forget Include, accessing Orders throws
var user = dbContext.Users.FirstOrDefault(u => u.Id == 1);
var orders = user.Orders; // InvalidOperationException: navigation not loaded

// Forces developer to think about queries upfront
```

### Q6. How do you handle complex queries that LINQ can't express?

**Answer:** LINQ translates to SQL; some queries impossible (window functions, CTEs, recursive queries). Solution: write SQL directly using `FromSqlInterpolated`, or load data and LINQ in-memory.

**Code Example:**
```csharp
// LINQ can't express window function
// SELECT *, ROW_NUMBER() OVER (ORDER BY OrderCount DESC) as Rank FROM Users

// Solution 1: SQL directly
var users = dbContext.Users
  .FromSqlInterpolated($@"
    SELECT UserId = Id, *, ROW_NUMBER() OVER (ORDER BY OrderCount DESC) as Rank
    FROM Users
  ")
  .ToList();

// Solution 2: SQL then LINQ in-memory
var rawData = dbContext.Users
  .FromSqlRaw("SELECT * FROM Users")
  .ToList(); // Execute in database

// Then compute in LINQ
var rankedUsers = rawData
  .OrderByDescending(u => u.OrderCount)
  .Select((u, index) => new { u, Rank = index + 1 })
  .ToList();

// Beware: performance difference
// - SQL computation: efficient (database does it)
// - LINQ in-memory: all data loaded; slower for large datasets
```

### Q7. Why is connection pooling critical for scalability?

**Answer:** Connection pooling: reuse database connections (expensive to create). Without: create connection per query → overhead. With: maintain pool; borrow, use, return → efficient.

**Code Example:**
```csharp
// Configure connection pool
optionsBuilder.UseSqlServer(
  connectionString,
  options => {
    options.MaxPoolSize = 20;      // Max connections in pool
    options.MinPoolSize = 5;       // Min connections always available
  }
);

// Behavior:
// 100 concurrent requests share 20 connections
// Request 1 borrows connection, executes query, returns
// Request 2 reuses same connection (already open, authenticated)
// Result: efficient; no connection creation overhead

// Without pooling:
// 100 concurrent requests = 100 connections (memory, network overhead)

// Default pool size: 100; adjust based on concurrency
// High-traffic API: increase MaxPoolSize
// Low-traffic app: decrease to save memory
```

### Q8. How do you analyze slow queries using execution plans?

**Answer:** Execution plan: how database executes query (which indexes, how many rows scanned). Slow query: table scan (all rows); fast query: index seek (specific rows). Use SQL Server Management Studio to view plan; look for table scans, missing indexes.

**Code Example:**
```sql
-- Slow query: table scan
SELECT * FROM Users WHERE Email = 'alice@example.com';
-- Execution Plan: Table Scan (1M rows scanned)

-- Add index
CREATE INDEX IX_Users_Email ON Users(Email);

-- Fast query: index seek
SELECT * FROM Users WHERE Email = 'alice@example.com';
-- Execution Plan: Index Seek (1 row)

-- Composite index for multiple columns
CREATE INDEX IX_Users_Email_Active ON Users(Email) INCLUDE (Active, Name);
-- WHERE Email = 'x' AND Active = 1 → uses index

-- Missing index identified by SQL
-- IF missing_index_impact > 10 THEN CREATE INDEX;
```

**In EF Core:**
```csharp
// View SQL and execution plan
var sql = users.ToQueryString(); // Get SQL text
// var plan = dbContext.Database.ExecuteSqlRaw("SET STATISTICS IO ON;"); // SQL Server

// Optimization: use projection instead of loading full entities
var report = dbContext.Users
  .Where(u => u.Active)
  .Select(u => new { u.Name, u.Email }) // Only needed columns
  .ToList(); // Smaller result set, faster
```

## Rapid-Fire Checks

**Definitions:**
- **Tracking:** EF monitors changes; SaveChanges updates
- **No-tracking:** Read-only; EF doesn't monitor
- **Eager loading:** Include related entities in single query
- **Lazy loading:** Load related entity on access
- **N+1 problem:** 1 query + N queries for related entities
- **Migration:** Database schema change version control
- **Optimistic concurrency:** Version column prevents conflicts
- **Execution plan:** How database executes query

**Trade-offs:**
- **Tracking vs. no-tracking:** Tracking safer (explicit SaveChanges); no-tracking faster (read-only)
- **Eager loading vs. lazy loading:** Eager loading explicit and performant; lazy loading convenient but risky

**Pitfalls:**
1. N+1 queries → forget Include() → 100x slower
2. Lazy loading in production → unexpected queries, slow
3. Wrong tracking state → changes lost or incorrectly saved
4. No indexes → table scans, slow queries
5. Optimistic concurrency exceptions unhandled → app crashes

## Cross-Links
- **Related chapters:** `ch04-database-fundamentals.md` (database theory), `ch24-backend-testing.md` (testing data access)
- **Related labs:** `lab-11-database-observability/` (monitoring queries)
