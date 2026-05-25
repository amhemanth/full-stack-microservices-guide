# Exercise 23.05: Distributed Caching (Redis)

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Scale your application by sharing cache state across multiple instances using Redis.

## 📋 Scenario
You have 2 instances of your API behind a load balancer. In-memory cache doesn't work because Instance A doesn't know what Instance B cached.

## 📝 Requirements
1.  Install `Microsoft.Extensions.Caching.StackExchangeRedis`.
2.  Configure `AddStackExchangeRedisCache`.
3.  Inject `IDistributedCache`.
4.  Implement `GetAsync` (check cache) and `SetAsync` (write cache).
5.  Use `DistributedCacheEntryOptions` to set expiration.

## 🚀 Instructions
1.  Start Redis (docker run -p 6379:6379 redis).
2.  Configure connection string.
3.  Cache a string value.

## ✅ Verification
- Set value in Instance A.
- Get value in Instance B (or restart the app).
- Value persists.

## 💡 Hints & Code Snippets
```csharp
await _cache.SetStringAsync("key", "value", new DistributedCacheEntryOptions
{
    AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5)
});
```

