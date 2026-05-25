# Exercise 18.08: Response Caching

**Difficulty:** 🔴 Expert

## 🎯 Goal
Implement Server-Side Response Caching to reduce database load.

## 📋 Scenario
The "Get Categories" endpoint is called 100 times per second but changes only once a day.

## 📝 Requirements
1.  Add `AddResponseCaching()`.
2.  Add `UseResponseCaching()` middleware.
3.  Apply `[ResponseCache(Duration = 60)]` to the controller action.
4.  Verify headers.

## 🚀 Instructions
1.  Configure Program.cs.
2.  Add attribute to `GetCategories`.
3.  Call endpoint twice.

## ✅ Verification
- First call: 200 OK.
- Second call: 200 OK (but check `Age` header).
- Server logs should show only ONE execution of the controller logic.

## 💡 Hints & Code Snippets
```csharp
[ResponseCache(Duration = 60, Location = ResponseCacheLocation.Any, VaryByQueryKeys = new[] { "id" })]
public IActionResult Get() { ... }
```

