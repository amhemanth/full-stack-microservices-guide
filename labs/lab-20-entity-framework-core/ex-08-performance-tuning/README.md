# Exercise 20.08: Performance Tuning

**Difficulty:** 🔴 Expert

## 🎯 Goal
Apply advanced performance techniques: NoTracking, Compiled Queries, and Batching.

## 📋 Scenario
Your "Dashboard" page loads 10,000 read-only records and is too slow.

## 📝 Requirements
1.  **NoTracking**: Use `.AsNoTracking()` for read-only queries. Measure memory usage.
2.  **Compiled Query**: Pre-compile a query that is run frequently (e.g., GetBlogById).
3.  **Batching**: Insert 1000 records. Verify EF Core batches them (check SQL logs).

## 🚀 Instructions
1.  `context.Blogs.AsNoTracking().ToList()`.
2.  `EF.CompileQuery(...)`.

## ✅ Verification
- NoTracking should be faster and use less memory (since ChangeTracker is empty).
- Batching should show `INSERT INTO ... VALUES (...), (...), (...)` (one command).

## 💡 Hints & Code Snippets
```csharp
// Compiled Query
private static readonly Func<BloggingContext, int, Blog> _getBlogById =
    EF.CompileQuery((BloggingContext ctx, int id) =>
        ctx.Blogs.FirstOrDefault(b => b.BlogId == id));
```

