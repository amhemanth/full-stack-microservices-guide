# Exercise 17.06: Structured Logging

**Difficulty:** 🟢 Basic

## 🎯 Goal
Use `ILogger` to write structured logs that can be queried later.

## 📋 Scenario
You are debugging an issue where a specific Order ID failed. If you log "Order failed", you can't find it. You need to log "Order {OrderId} failed".

## 📝 Requirements
1.  Inject `ILogger<MyController>` into a controller.
2.  Log an Information message with a parameter: `LogInformation("Processing order {OrderId}", orderId)`.
3.  Log an Error with an exception.
4.  Configure `appsettings.json` to show only Warnings for "Microsoft".

## 🚀 Instructions
1.  Modify `WeatherForecastController`.
2.  Add logs.
3.  Run and check the console.

## ✅ Verification
- Console shows: `info: MyController[0] Processing order 123`.
- The `{OrderId}` is preserved as structured data (not just a string).

## 💡 Hints & Code Snippets
```csharp
_logger.LogInformation("User {UserId} logged in at {Time}", userId, DateTime.UtcNow);
```

