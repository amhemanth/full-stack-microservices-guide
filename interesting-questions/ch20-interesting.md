# Interesting Questions – Chapter 20: Entity Framework Core & Data Access Choices

## Guidance
This chapter explores Entity Framework Core (EF Core): the ORM for .NET that maps objects to database tables. Proper use ensures scalability and performance; misuse causes N+1 queries, memory leaks, and slow applications. Key concepts: tracking, eager/lazy loading, migrations, concurrency, query optimization.

## Questions & Answers

### 1. What's the difference between tracking and no-tracking queries and when use each?

Tracking: EF Core watches for changes to entities (for `SaveChanges`). Example: load user, modify name, `SaveChanges` updates database. No-tracking: load entities, EF doesn't watch; changes not saved. Use tracking for commands (create, update); no-tracking for queries (read-only). No-tracking faster (less overhead); use for reports, readonly displays.

**Why it matters:** Tracking overhead. For 1000 read-only entities, tracking keeps all in memory. No-tracking releases them after mapping. Performance: no-tracking 10x faster for large reads.

**Example:**
```csharp
// Tracking (default): monitors changes
var user = dbContext.Users.FirstOrDefault(u => u.Id == 1);
user.Name = "Bob";
dbContext.SaveChanges(); // Updates database

// No-tracking: read-only, no monitoring
var report = dbContext.Users
  .AsNoTracking()
  .Where(u => u.Active)
  .ToList(); // Loads users, forgets after; no change tracking
```

### 2. How does eager loading (Include) prevent N+1 query problems?

N+1 problem: load users (1 query), loop users, load orders for each (N queries). Total: 1 + N queries. Eager loading: `Include(u => u.Orders)` joins users and orders in single query. Result: 1 query instead of 1 + N. Critical for performance.

**Why it matters:** Massive performance impact. N=100 users: 101 queries (slow) vs. 1 query (fast). Must use eager loading or projection.

**Example:**
```csharp
// ❌ N+1: Slow
var users = dbContext.Users.ToList(); // 1 query
foreach (var user in users) {
  var orders = user.Orders.ToList(); // N queries (lazy loading)
}

// ✓ Eager loading: Fast
var users = dbContext.Users
  .Include(u => u.Orders) // 1 query with join
  .ToList();

// ✓ Projection: Also fast, minimal data
var users = dbContext.Users
  .Select(u => new {
    u.Name,
    OrderCount = u.Orders.Count
  })
  .ToList();
```

### 3. Why do migrations matter for database schema evolution?

Migrations: record schema changes (add column, rename table). Version control for database. Example: add `Phone` column to Users → create migration → apply to database. Benefits: (1) reproducible (new environment runs all migrations), (2) reversible (rollback if mistake), (3) tracked (git history). Alternative (manual SQL) is error-prone and unreproducible.

**Why it matters:** Schema changes happen frequently. Without migrations: error-prone, hard to replicate across environments, can't rollback, git history lost.

**Example:**
```csharp
// EF Migrations
// 1. Add property to model
public class User {
  public string Phone { get; set; }
}

// 2. Create migration
// dotnet ef migrations add AddPhoneToUser

// 3. Migration file (auto-generated)
public partial class AddPhoneToUser : Migration {
  protected override void Up(MigrationBuilder migrationBuilder) {
    migrationBuilder.AddColumn<string>("Phone", "Users");
  }
  
  protected override void Down(MigrationBuilder migrationBuilder) {
    migrationBuilder.DropColumn("Phone", "Users");
  }
}

// 4. Apply
// dotnet ef database update
```

### 4. How do you implement optimistic concurrency control?

Concurrency: two users edit same row simultaneously; last save wins (overwrites previous). Optimistic concurrency: add version column; on update, check version matches (if version changed, reject; tell user to reload). Example: user loads version=1, another user saves (version becomes 2), first user's save rejected.

**Why it matters:** Prevents silent data loss. User A changes salary; User B simultaneously changes title; without concurrency control, one change lost (either salary or title).

**Example:**
```csharp
public class User {
  public int Id { get; set; }
  public string Name { get; set; }
  public string Title { get; set; }
  public byte[] Version { get; set; } // Concurrency token
}

// Configure in DbContext
protected override void OnModelCreating(ModelBuilder modelBuilder) {
  modelBuilder.Entity<User>()
    .Property(u => u.Version)
    .IsRowVersion(); // SQL Server RowVersion type
}

// On update
var user = dbContext.Users.FirstOrDefault(u => u.Id == 1);
user.Title = "Manager";
try {
  dbContext.SaveChanges();
} catch (DbUpdateConcurrencyException) {
  // Version mismatch; user's change lost; handle gracefully
  // Tell user: "Someone else updated this record; refresh and try again"
}
```

### 5. What patterns prevent lazy-loading pitfalls in production?

Lazy loading: access unloaded property → triggers query. Convenient in development (transparent). Dangerous in production: (1) N+1 queries (loop entities, lazy load each), (2) slow (unexpected queries), (3) queries after SaveChanges fail (DbContext disconnected). Pattern: disable lazy loading; use eager loading explicitly. Catches mistakes early.

**Why it matters:** Lazy loading hides performance bugs. Code looks clean (just access property); causes 100 queries in production. Must be explicit (eager load what you need).

**Example:**
```csharp
// ❌ Lazy loading enabled: convenient but dangerous
var user = dbContext.Users.FirstOrDefault();
var orders = user.Orders; // Lazy loads if not loaded; N+1 in loops

// ✓ Lazy loading disabled: explicit
protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder) {
  optionsBuilder.UseLazyLoadingProxies(false); // Disable
}

// Now must eager load
var user = dbContext.Users
  .Include(u => u.Orders)
  .FirstOrDefault();
var orders = user.Orders; // Already loaded
```

### 6. How do you handle complex queries that LINQ can't express?

LINQ translates to SQL; some queries it can't express (window functions, CTEs, recursive queries). Solution: write SQL directly (FromSqlInterpolated), or load data and LINQ in-memory. Example: rank users by order count (window function); write SQL with ROW_NUMBER(), map results.

**Why it matters:** LINQ limited; must be able to drop to SQL for complex queries. Hybrid approach works.

**Example:**
```csharp
// LINQ can't express this window function
// SELECT *, ROW_NUMBER() OVER (ORDER BY OrderCount DESC) as Rank FROM Users

// Solution: SQL directly
var users = dbContext.Users
  .FromSqlInterpolated($@"
    SELECT *, ROW_NUMBER() OVER (ORDER BY OrderCount DESC) as Rank
    FROM Users
  ")
  .ToList();
```

### 7. Why is connection pooling critical for scalability?

Connection pooling: reuse database connections (expensive to create). Without pooling: create connection for each query → network overhead → slow. With pooling: maintain pool of connections; borrow, use, return. Example: 10 concurrent requests share 5 connections → reused → fast.

**Why it matters:** Connections are expensive (network roundtrip). Pooling enables handling hundreds of concurrent requests with few connections. Default in EF Core; make sure pool size appropriate for concurrency level.

**Example:**
```csharp
// Configure connection pool
optionsBuilder.UseSqlServer(
  connectionString,
  options => {
    options.MaxPoolSize = 20; // Max connections in pool
  }
);

// Behavior:
// Request 1 borrows connection from pool, uses it, returns
// Request 2 reuses same connection (already open)
// Result: 100 requests share 20 connections (fast)
```

### 8. How do you optimize query performance using execution plans?

Execution plan: how database executes query (uses which indexes, how many rows scanned). Slow query: scan all 1M rows; fast query: use index → scan 10 rows. Tool: SQL Server Management Studio, show execution plan. Look for: (1) table scans (bad; use index), (2) missing indexes (SQL suggests), (3) excessive I/O.

**Why it matters:** Queries can be 100x slower without proper indexes. Execution plans show why; guide optimization.

**Example:**
```sql
-- Slow query (table scan)
SELECT * FROM Users WHERE Email = 'alice@example.com';
-- Execution Plan: Scan 1M rows (full table scan)

-- Add index
CREATE INDEX IX_Users_Email ON Users(Email);

-- Fast query (index seek)
SELECT * FROM Users WHERE Email = 'alice@example.com';
-- Execution Plan: Seek 1 row via index (fast)
```

## Key Points

- **Tracking vs. no-tracking:** Tracking for writes (monitor changes); no-tracking for reads (faster)
- **Eager loading:** Use `Include()` to prevent N+1 queries; critical for performance
- **Migrations:** Version control for schema; reproducible, reversible, tracked
- **Optimistic concurrency:** Version column prevents silent data loss when conflicts occur
- **Lazy loading:** Disable in production; use eager loading explicitly
- **Complex queries:** Drop to SQL for window functions, CTEs, advanced features
- **Connection pooling:** Reuse connections; enable scaling to hundreds of concurrent requests
- **Execution plans:** Analyze slow queries; add indexes as suggested

## References
- Entity Framework Core Documentation: https://docs.microsoft.com/en-us/ef/core/
- Query Performance Tuning: https://docs.microsoft.com/en-us/ef/core/performance/
- SQL Execution Plans: https://docs.microsoft.com/en-us/sql/relational-databases/performance/execution-plans
