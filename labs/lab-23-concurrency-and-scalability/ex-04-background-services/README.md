# Exercise 23.04: Background Services (PeriodicTimer)

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Run periodic tasks (e.g., database cleanup) using `BackgroundService` and `PeriodicTimer`.

## 📋 Scenario
Every 10 seconds, you need to check for expired sessions in the database and delete them.

## 📝 Requirements
1.  Create a class inheriting from `BackgroundService`.
2.  Use `PeriodicTimer` (introduced in .NET 6) for the loop.
3.  Inject `IServiceScopeFactory` to resolve Scoped services (DbContext) inside the Singleton background service.

## 🚀 Instructions
1.  Implement `ExecuteAsync`.
2.  Register with `AddHostedService`.
3.  Run the app.

## ✅ Verification
- Console prints "Cleaning up..." every 10 seconds.
- App remains responsive to HTTP requests.

## 💡 Hints & Code Snippets
```csharp
using var timer = new PeriodicTimer(TimeSpan.FromSeconds(10));
while (await timer.WaitForNextTickAsync(stoppingToken))
{
    using var scope = _scopeFactory.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    // Do work
}
```

