# Exercise 25.04: Integration Tests (In-Memory)

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Test the interaction between EF Core and your Logic using the In-Memory provider.

## 📋 Scenario
Unit tests are fine, but does the query actually work? Does the data get saved?

## 📝 Requirements
1.  Install `Microsoft.EntityFrameworkCore.InMemory`.
2.  Create `DbContextOptions` using `UseInMemoryDatabase("TestDb")`.
3.  Seed the database with test data.
4.  Run the service method.
5.  Assert that the data in the database has changed.

## 🚀 Instructions
1.  Setup DbContext in the test constructor.
2.  `context.Database.EnsureCreated()`.
3.  Run test.
4.  `context.Database.EnsureDeleted()` (cleanup).

## ✅ Verification
- Test verifies that a record was inserted into the "database".

## 💡 Hints & Code Snippets
```csharp
var options = new DbContextOptionsBuilder<AppDbContext>()
    .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
    .Options;
```

