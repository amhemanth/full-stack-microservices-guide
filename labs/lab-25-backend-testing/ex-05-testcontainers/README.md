# Exercise 25.05: TestContainers

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Run Integration Tests against a REAL database (PostgreSQL) running in Docker, instead of In-Memory.

## 📋 Scenario
In-Memory DB behaves differently than Postgres (e.g., case sensitivity, constraints). You want 100% confidence.

## 📝 Requirements
1.  Install `Testcontainers.PostgreSql`.
2.  In `IAsyncLifetime.InitializeAsync`, start the container.
3.  Configure DbContext to use the container's connection string.
4.  Run the test.
5.  In `DisposeAsync`, stop the container.

## 🚀 Instructions
1.  `_container = new PostgreSqlBuilder().Build();`.
2.  `await _container.StartAsync();`.
3.  `options.UseNpgsql(_container.GetConnectionString());`.

## ✅ Verification
- Tests pass against a real DB instance.
- No local Postgres installation required (just Docker).

## 💡 Hints & Code Snippets
```csharp
public class DbFixture : IAsyncLifetime
{
    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder().Build();
    public async Task InitializeAsync() => await _container.StartAsync();
    public async Task DisposeAsync() => await _container.DisposeAsync();
}
```

