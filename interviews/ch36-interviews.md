# Interviews – Chapter 36: Caching with Redis and Distributed Caching

## How to Use This File
- 8 detailed questions on caching patterns (cache-aside, write-through, write-behind)
- Practical examples of cache stampedes, hit rates, and distributed caching
- Rapid-fire reference section for quick preparation

## Questions & Answers

### Q1. Compare cache-aside vs write-through vs write-behind strategies.

**Answer:** **Cache-aside:** check cache; if miss, fetch from DB and cache. **Write-through:** write to cache AND DB (sync). **Write-behind:** write to cache; async update DB. Trade-offs: aside = async; through = sync (slow); behind = fast writes (risky).

**Code Example:**
```csharp
// Cache-aside pattern
public async Task<User> GetUserAsync(int userId) {
  var key = $"user:{userId}";
  
  // Try cache
  var cached = await _cache.GetStringAsync(key);
  if (cached != null) {
    return JsonConvert.DeserializeObject<User>(cached);
  }
  
  // Cache miss: fetch from DB
  var user = await _db.Users.FindAsync(userId);
  
  // Store in cache
  await _cache.SetStringAsync(key, JsonConvert.SerializeObject(user));
  
  return user;
}

// Write-through pattern
public async Task UpdateUserAsync(int userId, UserUpdate update) {
  var user = await _db.Users.FindAsync(userId);
  user.Name = update.Name;
  
  // Write to DB (sync)
  await _db.SaveChangesAsync();
  
  // Write to cache (sync)
  var key = $"user:{userId}";
  await _cache.SetStringAsync(key, JsonConvert.SerializeObject(user));
  
  // Both operations complete; consistency guaranteed
}

// Write-behind pattern
public async Task UpdateUserAsync(int userId, UserUpdate update) {
  var key = $"user:{userId}";
  
  // Write to cache (fast)
  var user = new User { Id = userId, Name = update.Name };
  await _cache.SetStringAsync(key, JsonConvert.SerializeObject(user));
  
  // Queue DB write (async)
  _queue.Enqueue(new UpdateUserTask { UserId = userId, Update = update });
  
  // Return immediately (cache updated; DB update in-flight)
}

// Background worker processes queue
public async Task ProcessQueueAsync() {
  while (true) {
    var task = _queue.Dequeue();
    if (task != null) {
      var user = await _db.Users.FindAsync(task.UserId);
      user.Name = task.Update.Name;
      await _db.SaveChangesAsync();
    }
  }
}

// Trade-offs:
// Cache-aside: flexibility, miss penalty
// Write-through: consistency (slow writes)
// Write-behind: speed (risk of data loss if cache crashes)
```

### Q2. How would you prevent cache stampedes when cache expires?

**Answer:** Stampede: many requests hit expired cache; all query DB. Prevention: cache warming (refresh before expiry), probabilistic expiration (refresh if near expiry), mutex (first request refreshes; others wait).

**Code Example:**
```csharp
// Cache stampede problem
// 1000 requests hit expired cache simultaneously
// All 1000 query DB (overwhelming it)

// Solution 1: Cache warming (preload before expiry)
public class CacheWarmingService : IHostedService {
  private Timer _timer;
  
  public Task StartAsync(CancellationToken cancellationToken) {
    _timer = new Timer(async _ => {
      var popularUsers = await _db.Users
        .OrderByDescending(u => u.LoginCount)
        .Take(100)
        .ToListAsync();
      
      foreach (var user in popularUsers) {
        var key = $"user:{user.Id}";
        await _cache.SetStringAsync(
          key,
          JsonConvert.SerializeObject(user),
          new DistributedCacheEntryOptions { 
            AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(1) 
          }
        );
      }
    }, null, TimeSpan.Zero, TimeSpan.FromMinutes(50)); // Refresh every 50 min (TTL=60 min)
    
    return Task.CompletedTask;
  }
}

// Solution 2: Probabilistic expiration
public async Task<User> GetUserAsync(int userId) {
  var key = $"user:{userId}";
  var cached = await _cache.GetAsync<User>(key);
  
  if (cached != null) {
    var metadata = await _cache.GetAsync<CacheMetadata>($"{key}:meta");
    var ageSeconds = (DateTime.UtcNow - metadata.CreatedAt).TotalSeconds;
    var ttlSeconds = 3600;
    
    // Refresh if > 80% expired (50% chance if very close to expiry)
    if (ageSeconds > ttlSeconds * 0.8) {
      if (Random.Shared.Next(0, 100) < 50) {
        // Refresh in background
        _ = RefreshUserCacheAsync(userId);
      }
    }
    
    return cached;
  }
  
  // Cache miss: fetch from DB
  var user = await _db.Users.FindAsync(userId);
  await _cache.SetAsync(key, user, TTL=3600);
  
  return user;
}

// Solution 3: Mutex (lock-based refresh)
private SemaphoreSlim _refreshLock = new(1);

public async Task<User> GetUserAsync(int userId) {
  var key = $"user:{userId}";
  var cached = await _cache.GetAsync<User>(key);
  
  if (cached != null) {
    return cached;
  }
  
  // Cache miss: acquire lock (only one request refreshes)
  await _refreshLock.WaitAsync();
  try {
    // Check again (in case another request just refreshed)
    cached = await _cache.GetAsync<User>(key);
    if (cached != null) {
      return cached;
    }
    
    // Fetch from DB
    var user = await _db.Users.FindAsync(userId);
    await _cache.SetAsync(key, user);
    
    return user;
  } finally {
    _refreshLock.Release();
  }
}
```

### Q3. Walk me through implementing distributed caching across instances.

**Answer:** Distributed caching: multiple instances share same cache (Redis). Benefits: instances see same data; scales reads. Challenge: keeping caches in sync. Solutions: shared instance (Redis), cache invalidation events, eventual consistency.

**Code Example:**
```csharp
// Instance 1 and Instance 2 both use Redis (shared)
public class DistributedCachingService {
  private IDistributedCache _cache; // Redis (shared)
  private IMessageBus _messageBus; // Event bus
  
  public async Task<User> GetUserAsync(int userId) {
    var key = $"user:{userId}";
    var cached = await _cache.GetStringAsync(key);
    
    if (cached != null) {
      return JsonConvert.DeserializeObject<User>(cached);
    }
    
    // Cache miss: fetch and cache (both instances see this)
    var user = await _db.Users.FindAsync(userId);
    await _cache.SetStringAsync(key, JsonConvert.SerializeObject(user));
    
    return user;
  }
  
  public async Task UpdateUserAsync(int userId, UserUpdate update) {
    var user = await _db.Users.FindAsync(userId);
    user.Name = update.Name;
    await _db.SaveChangesAsync();
    
    // Update cache
    var key = $"user:{userId}";
    await _cache.SetStringAsync(key, JsonConvert.SerializeObject(user));
    
    // Broadcast invalidation (all instances remove cache)
    await _messageBus.PublishAsync(new UserUpdatedEvent { UserId = userId });
  }
}

// Event handler on all instances
public class UserUpdatedEventHandler {
  public async Task Handle(UserUpdatedEvent @event) {
    var key = $"user:{@event.UserId}";
    await _cache.RemoveAsync(key);
    // Next read from DB; updated value cached
  }
}

// Scenario: 3 instances
// Instance 1 reads User 123 → cache miss → fetches from DB → caches in Redis
// Instance 2 reads User 123 → cache hit (same Redis) → returns cached
// Instance 3 reads User 123 → cache hit (same Redis) → returns cached

// Instance 1 updates User 123:
// - Updates DB
// - Invalidates Redis (all instances lose cache)
// - Publishes event to other instances (they remove their local copies)

// Next read from any instance: cache miss → fetches updated from DB
```

### Q4. What patterns help detect and fix stale cache issues?

**Answer:** Stale cache: outdated data in cache. Detection: version numbers (cache version ≠ DB version), health checks (compare cache vs DB samples). Fix: invalidation (remove stale), warming (refresh), TTL reduction.

**Code Example:**
```csharp
// Pattern 1: Version-based detection
public class VersionedCache {
  public async Task<User> GetUserAsync(int userId) {
    var key = $"user:{userId}";
    var cached = await _cache.GetAsync<CachedUser>(key);
    
    if (cached != null) {
      // Get version from DB
      var dbVersion = await _db.Users
        .Where(u => u.Id == userId)
        .Select(u => u.Version) // Tracked on DB
        .FirstOrDefaultAsync();
      
      if (cached.Version == dbVersion) {
        return cached.Data; // Cache is fresh
      }
    }
    
    // Cache stale or miss: fetch from DB
    var user = await _db.Users.FindAsync(userId);
    await _cache.SetAsync(key, new CachedUser { Data = user, Version = user.Version });
    
    return user;
  }
}

// Pattern 2: Health check
public class CacheHealthService : IHostedService {
  public async Task StartAsync(CancellationToken cancellationToken) {
    // Periodically check cache vs DB
    var timer = new Timer(async _ => {
      var sampleUserIds = await _db.Users
        .OrderByDescending(u => u.Id)
        .Take(10)
        .Select(u => u.Id)
        .ToListAsync();
      
      var staleness = 0;
      foreach (var userId in sampleUserIds) {
        var key = $"user:{userId}";
        var cached = await _cache.GetAsync<User>(key);
        var dbUser = await _db.Users.FindAsync(userId);
        
        if (cached != null && cached.Name != dbUser.Name) {
          staleness++; // Stale
        }
      }
      
      var staleRatio = staleness / (double)sampleUserIds.Count;
      _logger.LogWarning($"Cache staleness: {staleRatio:P}");
      
      if (staleRatio > 0.1) { // > 10% stale
        // Refresh cache
        foreach (var userId in sampleUserIds) {
          await RefreshUserCacheAsync(userId);
        }
      }
    }, null, TimeSpan.FromHours(1), TimeSpan.FromHours(1));
  }
}

// Pattern 3: Reduce TTL (simpler but costs more DB hits)
public async Task<User> GetUserAsync(int userId) {
  var key = $"user:{userId}";
  var cached = await _cache.GetStringAsync(key);
  
  if (cached != null) {
    return JsonConvert.DeserializeObject<User>(cached);
  }
  
  var user = await _db.Users.FindAsync(userId);
  
  // TTL: 5 minutes (instead of 1 hour)
  // Less stale data; more DB hits
  await _cache.SetStringAsync(
    key,
    JsonConvert.SerializeObject(user),
    new DistributedCacheEntryOptions { 
      AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5) 
    }
  );
  
  return user;
}
```

### Q5. How would you implement cache warming for frequently accessed data?

**Answer:** Cache warming: preload popular data on startup or periodically. Benefits: avoid misses on startup; serve warm cache immediately. Risks: wastes memory if warming wrong data.

**Code Example:**
```csharp
// Startup warming
public class CacheWarmingService : IHostedService {
  public async Task StartAsync(CancellationToken cancellationToken) {
    _logger.LogInformation("Starting cache warming...");
    
    // Load top 1000 users (most frequently accessed)
    var topUsers = await _db.Users
      .OrderByDescending(u => u.LoginCount)
      .Take(1000)
      .ToListAsync();
    
    foreach (var user in topUsers) {
      var key = $"user:{user.Id}";
      await _cache.SetStringAsync(
        key,
        JsonConvert.SerializeObject(user),
        new DistributedCacheEntryOptions { 
          SlidingExpiration = TimeSpan.FromHours(1) 
        }
      );
    }
    
    _logger.LogInformation($"Cache warmed with {topUsers.Count} users");
  }
  
  public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;
}

// Periodic warming
public class PeriodicCacheWarmingService : IHostedService {
  private Timer _timer;
  
  public Task StartAsync(CancellationToken cancellationToken) {
    _timer = new Timer(async _ => {
      var staticData = await _db.Products
        .Where(p => p.IsPopular)
        .ToListAsync();
      
      foreach (var product in staticData) {
        var key = $"product:{product.Id}";
        await _cache.SetStringAsync(key, JsonConvert.SerializeObject(product));
      }
    }, null, TimeSpan.Zero, TimeSpan.FromHours(1));
    
    return Task.CompletedTask;
  }
  
  public Task StopAsync(CancellationToken cancellationToken) {
    _timer?.Dispose();
    return Task.CompletedTask;
  }
}

// Smart warming: based on usage patterns
public async Task AnalyzeAndWarmAsync() {
  // Query access logs: which users accessed in last hour?
  var recentlyAccessedUserIds = await _db.AccessLogs
    .Where(l => l.Timestamp > DateTime.UtcNow.AddHours(-1))
    .GroupBy(l => l.UserId)
    .OrderByDescending(g => g.Count())
    .Take(500)
    .Select(g => g.Key)
    .ToListAsync();
  
  // Warm these users
  var users = await _db.Users
    .Where(u => recentlyAccessedUserIds.Contains(u.Id))
    .ToListAsync();
  
  foreach (var user in users) {
    var key = $"user:{user.Id}";
    await _cache.SetStringAsync(key, JsonConvert.SerializeObject(user));
  }
}
```

### Q6. When would you use Redis vs in-memory caching in ASP.NET?

**Answer:** **Redis:** distributed (multiple services share), persistent (survives restart), shared state (can scale horizontally). **In-memory:** faster (same process), simpler (local only). Choose Redis if: multiple services, need persistence, scale horizontally. Choose in-memory if: single service, speed critical.

**Code Example:**
```csharp
// In-memory caching
public class InMemoryCacheService {
  private IMemoryCache _cache; // In-process memory
  
  public User GetUser(int userId) {
    var key = $"user:{userId}";
    
    if (_cache.TryGetValue(key, out User cached)) {
      return cached;
    }
    
    var user = _db.Users.Find(userId);
    _cache.Set(key, user, TimeSpan.FromHours(1));
    
    return user;
  }
}

// Problem: scales horizontally
// Instance 1 caches User 123 in its memory
// Instance 2 makes request; doesn't see cached User 123 (different memory)
// Load balancer: instance 1 → user cached; instance 2 → cache miss
// Result: inconsistent behavior; doesn't benefit from caching

// Solution: Redis (distributed)
public class RedisCacheService {
  private IDistributedCache _cache; // Redis (shared)
  
  public async Task<User> GetUserAsync(int userId) {
    var key = $"user:{userId}";
    var cached = await _cache.GetStringAsync(key);
    
    if (cached != null) {
      return JsonConvert.DeserializeObject<User>(cached);
    }
    
    var user = await _db.Users.FindAsync(userId);
    await _cache.SetStringAsync(key, JsonConvert.SerializeObject(user));
    
    return user;
  }
}

// Scales horizontally:
// Instance 1 caches in Redis
// Instance 2 reads same Redis
// Instance 3 reads same Redis
// All see same cached data

// Trade-offs:
// In-memory: faster (0.1ms), local only
// Redis: slower (5ms), distributed, shared state

// Use in-memory: single instance, speed critical
// Use Redis: multiple instances, need shared state
```

### Q7. How do you monitor cache performance and optimize hit rates?

**Answer:** Monitor: hit ratio = hits / (hits + misses). Low ratio: adjust TTL, cache more data, or different pattern. Tools: Redis info (STATS), Application Insights metrics, custom metrics.

**Code Example:**
```csharp
// Track cache metrics
public class MonitoredCacheService {
  private long _hits = 0;
  private long _misses = 0;
  
  public async Task<User> GetUserAsync(int userId) {
    var key = $"user:{userId}";
    var cached = await _cache.GetStringAsync(key);
    
    if (cached != null) {
      Interlocked.Increment(ref _hits);
      return JsonConvert.DeserializeObject<User>(cached);
    }
    
    Interlocked.Increment(ref _misses);
    var user = await _db.Users.FindAsync(userId);
    await _cache.SetStringAsync(key, JsonConvert.SerializeObject(user));
    
    return user;
  }
  
  public double GetHitRatio() {
    var total = _hits + _misses;
    return total == 0 ? 0 : _hits / (double)total;
  }
}

// Application Insights integration
public class MetricsService {
  public async Task<User> GetUserAsync(int userId) {
    var stopwatch = Stopwatch.StartNew();
    var cached = await _cache.GetStringAsync($"user:{userId}");
    
    if (cached != null) {
      _telemetryClient.TrackMetric("cache.hit", 1);
      _telemetryClient.TrackMetric("cache.latency", stopwatch.ElapsedMilliseconds);
      return JsonConvert.DeserializeObject<User>(cached);
    }
    
    _telemetryClient.TrackMetric("cache.miss", 1);
    var user = await _db.Users.FindAsync(userId);
    await _cache.SetStringAsync($"user:{userId}", JsonConvert.SerializeObject(user));
    
    return user;
  }
}

// Analysis: hit ratio = 85% (good)
// If 40%, investigate:
// 1. TTL too short? Increase to 1 hour
// 2. Wrong data cached? Cache more relevant data
// 3. Too much variance? Warm frequently accessed data

// Optimization:
// Check top misses: which keys most frequently missed?
// Cache those keys more aggressively
```

### Q8. What makes session storage in Redis valuable vs in-memory?

**Answer:** Session storage: web sessions in Redis (not memory) enable horizontal scaling (any server can handle request). In-memory: sessions lost on restart/scale; doesn't work with multiple instances.

**Code Example:**
```csharp
// In-memory session (BAD for scaling)
public class InMemorySessionService {
  private Dictionary<string, SessionData> _sessions = new();
  
  public void SetSession(string sessionId, SessionData data) {
    _sessions[sessionId] = data;
  }
  
  public SessionData GetSession(string sessionId) {
    _sessions.TryGetValue(sessionId, out var data);
    return data;
  }
}

// Problem: horizontal scaling
// Client logs in: Instance 1 stores session in memory
// Client refreshes: Load balancer routes to Instance 2
// Instance 2 doesn't have session (different memory)
// Session lost! Client logged out

// Solution: Redis session (GOOD for scaling)
public class RedisSessionService {
  private IDistributedCache _cache;
  
  public async Task SetSessionAsync(string sessionId, SessionData data) {
    var json = JsonConvert.SerializeObject(data);
    await _cache.SetStringAsync(sessionId, json, TimeSpan.FromHours(1));
  }
  
  public async Task<SessionData> GetSessionAsync(string sessionId) {
    var json = await _cache.GetStringAsync(sessionId);
    return json != null ? JsonConvert.DeserializeObject<SessionData>(json) : null;
  }
}

// Scaling scenario:
// Client logs in: Instance 1 stores session in Redis
// Client refreshes: Load balancer routes to Instance 2
// Instance 2 reads same Redis: session found
// Client still logged in! Consistent behavior

// Aspiration:
// - 3 instances: all see same Redis session
// - Autoscale to 10 instances: still same session
// - Instance 1 crashes: client routed to Instance 2 (session still there)

// In-memory: can't do any of this
```

## Rapid-Fire Checks

**Definitions:**
- **Cache-aside:** Check cache; miss → fetch from DB, cache result
- **Write-through:** Write to cache AND DB simultaneously
- **Write-behind:** Write to cache; async update DB
- **Cache stampede:** Multiple requests hit expired cache simultaneously
- **Hit ratio:** Hits / (Hits + Misses); higher is better
- **Distributed caching:** Multiple instances share same cache (Redis)
- **TTL:** Time-to-live; when cached item expires

**Trade-offs:**
- **Aside vs Through:** Aside = async miss penalty; Through = sync (slow)
- **In-memory vs Redis:** In-memory faster; Redis distributed
- **TTL:** Short = frequent refreshes; Long = stale data

**Pitfalls:**
1. Cache stampede → lock-based refresh
2. No hit rate monitoring → can't optimize
3. Stale cache → version numbers, health checks
4. Cache not warmed → misses on startup
5. In-memory for multiple instances → sessions lost
6. No invalidation → stale data
7. Cache too big → memory waste, slowdown
8. Wrong pattern → write-through for high-write (slow)

## Cross-Links
- **Related chapters:** `ch33-caching-redis.md`, `ch35-database-patterns.md`
- **Related tools:** Redis monitoring, Application Insights metrics
