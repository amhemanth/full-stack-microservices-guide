# Chapter 33: Caching with Redis and Distributed Caching

**Time to Read:** 4-5 hours  
**Difficulty:** 🔴 Advanced  
**Prerequisites:** Ch 32  
**Labs:** Lab 40 | Estimated Time: 5-6 hours

---

## Chapter Overview

10ms database query is slow when you can cache for 1ms. Redis is in-memory caching that serves thousands of requests per second. This chapter covers cache strategies, invalidation patterns, and distributed caching across multiple servers.

---

## Learning Objectives

1. **Design** caching architectures and cache-aside patterns
2. **Implement** Redis operations and distributed caching
3. **Apply** cache invalidation strategies
4. **Explain** when caching helps vs hurts
5. **Troubleshoot** cache invalidation and consistency issues
6. **Optimize** cache hit rates and memory usage

---

## Core Topics

### 1. Cache Strategies

```csharp
// Cache-Aside (lazy loading)
public async Task<Customer> GetCustomerAsync(int id) {
    // Try cache first
    var cachedCustomer = await _redis.GetAsync<Customer>($"customer:{id}");
    
    if (cachedCustomer != null) {
        return cachedCustomer;  // Cache hit
    }
    
    // Cache miss - load from database
    var customer = await _context.Customers.FindAsync(id);
    
    if (customer != null) {
        // Store in cache for next time (30 minute expiry)
        await _redis.SetAsync($"customer:{id}", customer, TimeSpan.FromMinutes(30));
    }
    
    return customer;
}

// Read-Through Cache (cache loads itself)
public async Task<Customer> GetCustomerAsync(int id) {
    // Redis calls delegate if key missing
    return await _redis.GetAsync(
        key: $"customer:{id}",
        loader: async () => await _context.Customers.FindAsync(id),
        expiry: TimeSpan.FromMinutes(30)
    );
}

// Write-Through (write to cache and database)
public async Task UpdateCustomerAsync(Customer customer) {
    // Write to database first
    _context.Customers.Update(customer);
    await _context.SaveChangesAsync();
    
    // Then update cache
    await _redis.SetAsync($"customer:{customer.Id}", customer, TimeSpan.FromMinutes(30));
}

// Write-Behind (write to cache first, database later)
public async Task UpdateCustomerAsync(Customer customer) {
    // Write to cache immediately (fast)
    await _redis.SetAsync($"customer:{customer.Id}", customer, TimeSpan.FromMinutes(30));
    
    // Write to database asynchronously
    _ = Task.Run(async () => {
        await Task.Delay(TimeSpan.FromSeconds(1));  // Batch writes
        _context.Customers.Update(customer);
        await _context.SaveChangesAsync();
    });
    
    // Risk: Cache and database might diverge on crash
}
```

### 2. Redis Operations

```csharp
// String operations (simple key-value)
await redis.SetAsync("user:123:name", "John Doe");
var name = await redis.GetAsync("user:123:name");
await redis.DeleteAsync("user:123:name");

// Hash operations (object-like)
var user = new { Id = 123, Name = "John", Email = "john@example.com" };
await redis.HSetAsync("user:123", new Dictionary<string, string> {
    { "Id", "123" },
    { "Name", "John" },
    { "Email", "john@example.com" }
});

var email = await redis.HGetAsync("user:123", "Email");
var allFields = await redis.HGetAllAsync("user:123");

// List operations (ordered, duplicates allowed)
await redis.LPushAsync("orders:queue", "order-1");  // Add to front
await redis.LPushAsync("orders:queue", "order-2");
await redis.RPushAsync("orders:queue", "order-3");  // Add to back

var order = await redis.LPopAsync("orders:queue");  // Remove and return front

// Set operations (unique, unordered)
await redis.SAddAsync("user:123:tags", "vip");
await redis.SAddAsync("user:123:tags", "premium");
var hasTag = await redis.SContainsAsync("user:123:tags", "vip");
var allTags = await redis.SMembersAsync("user:123:tags");

// Sorted set (ranked)
await redis.ZAddAsync("leaderboard", 100, "player-1");  // Score 100
await redis.ZAddAsync("leaderboard", 150, "player-2");  // Score 150
var topPlayers = await redis.ZRangeAsync("leaderboard", 0, 9);  // Top 10
```

### 3. Cache Invalidation

```csharp
// Problem: How to invalidate cache when data changes?

// Strategy 1: TTL (Time-To-Live)
// Cache expires automatically after time
await _redis.SetAsync("customer:123", customer, TimeSpan.FromMinutes(30));

// Problem: Stale data for 30 minutes

// Strategy 2: Explicit Invalidation
public async Task UpdateCustomerAsync(Customer customer) {
    _context.Customers.Update(customer);
    await _context.SaveChangesAsync();
    
    // Invalidate cache
    await _redis.DeleteAsync($"customer:{customer.Id}");
}

// Problem: What if service crashes between update and cache invalidation?

// Strategy 3: Event-based Invalidation
public async Task UpdateCustomerAsync(Customer customer) {
    _context.Customers.Update(customer);
    await _context.SaveChangesAsync();
    
    // Publish event
    await _messageBus.PublishAsync(new CustomerUpdatedEvent {
        CustomerId = customer.Id,
        UpdatedAt = DateTime.UtcNow
    });
}

// Subscriber invalidates cache
public class CacheInvalidationHandler : IEventHandler<CustomerUpdatedEvent> {
    public async Task HandleAsync(CustomerUpdatedEvent @event) {
        await _redis.DeleteAsync($"customer:{@event.CustomerId}");
    }
}

// Strategy 4: Cache Stampede Prevention
// Problem: Cache expires, 1000 requests hit database simultaneously
// Solution: Use "cache warming" - refresh before expiry

public async Task<Customer> GetCustomerAsync(int id) {
    var key = $"customer:{id}";
    var cachedCustomer = await _redis.GetAsync<Customer>(key);
    
    if (cachedCustomer != null) {
        // Check TTL
        var ttl = await _redis.GetTTLAsync(key);
        
        if (ttl < TimeSpan.FromMinutes(5)) {
            // Refresh cache before expiry (background)
            _ = Task.Run(async () => {
                var customer = await _context.Customers.FindAsync(id);
                await _redis.SetAsync(key, customer, TimeSpan.FromMinutes(30));
            });
        }
        
        return cachedCustomer;
    }
    
    // Cache miss - load fresh
    var freshCustomer = await _context.Customers.FindAsync(id);
    await _redis.SetAsync(key, freshCustomer, TimeSpan.FromMinutes(30));
    return freshCustomer;
}
```

### 4. Distributed Caching

```csharp
// Multiple services sharing cache

// Redis (centralized)
public class RedisCacheService : ICacheService {
    private readonly IConnectionMultiplexer _redis;
    
    public async Task SetAsync<T>(string key, T value, TimeSpan? expiry = null) {
        var json = JsonConvert.SerializeObject(value);
        await _redis.GetDatabase()
            .StringSetAsync(key, json, expiry);
    }
    
    public async Task<T> GetAsync<T>(string key) {
        var value = await _redis.GetDatabase()
            .StringGetAsync(key);
        
        return value.IsNull 
            ? null 
            : JsonConvert.DeserializeObject<T>(value.ToString());
    }
}

// Distributed cache with fallback
public class DistributedCacheService : ICacheService {
    private readonly IDistributedCache _redis;
    private readonly IMemoryCache _local;
    
    public async Task SetAsync<T>(string key, T value, TimeSpan? expiry = null) {
        var json = JsonConvert.SerializeObject(value);
        
        // Write to Redis (all services share)
        await _redis.SetAsync(key, Encoding.UTF8.GetBytes(json), 
            new DistributedCacheEntryOptions { AbsoluteExpirationRelativeToNow = expiry });
        
        // Also store locally for faster access
        _local.Set(key, value, expiry ?? TimeSpan.FromMinutes(5));
    }
    
    public async Task<T> GetAsync<T>(string key) {
        // Try local cache first
        if (_local.TryGetValue(key, out T localValue)) {
            return localValue;
        }
        
        // Try Redis
        var bytes = await _redis.GetAsync(key);
        if (bytes != null) {
            var value = JsonConvert.DeserializeObject<T>(Encoding.UTF8.GetString(bytes));
            _local.Set(key, value, TimeSpan.FromMinutes(5));  // Cache locally
            return value;
        }
        
        return null;
    }
}
```

### 5. Caching Anti-Patterns

```csharp
// ❌ Anti-Pattern 1: Cache Everything
public async Task<List<Order>> GetAllOrdersAsync() {
    var key = "all-orders";
    var cached = await _redis.GetAsync<List<Order>>(key);
    
    if (cached != null) return cached;
    
    var orders = await _context.Orders.ToListAsync();  // 1M rows!
    await _redis.SetAsync(key, orders);  // Too much memory
    return orders;
}

// ✅ Better: Cache aggregates, not raw data
public async Task<OrderSummary> GetOrderSummaryAsync() {
    var key = "order-summary";
    var cached = await _redis.GetAsync<OrderSummary>(key);
    
    if (cached != null) return cached;
    
    var summary = new OrderSummary {
        TotalOrders = await _context.Orders.CountAsync(),
        TotalRevenue = await _context.Orders.SumAsync(o => o.Amount),
        AverageOrderValue = await _context.Orders.AverageAsync(o => o.Amount)
    };
    
    await _redis.SetAsync(key, summary, TimeSpan.FromHours(1));
    return summary;
}

// ❌ Anti-Pattern 2: Cache mutable objects (causes data corruption)
var customer = await GetCustomerAsync(123);
customer.Email = "newemail@example.com";  // Modifies cache!

// ✅ Better: Cache immutable or defensive copy
public class CachedCustomer {
    public int Id { get; private set; }
    public string Email { get; private set; }
    
    public static CachedCustomer From(Customer customer) => new CachedCustomer {
        Id = customer.Id,
        Email = customer.Email
    };
}

// ❌ Anti-Pattern 3: Serializing Entity Framework objects
var order = await _context.Orders.FindAsync(123);
await _redis.SetAsync("order:123", order);  // Includes navigation properties!

// ✅ Better: Cache DTOs
var orderDto = await _context.Orders
    .Where(o => o.Id == 123)
    .Select(o => new OrderDto {
        Id = o.Id,
        Amount = o.Amount
    })
    .FirstAsync();

await _redis.SetAsync("order:123", orderDto);
```

---

## Interview Questions

### Q1: When is caching helpful vs harmful?

**STAR Answer:**

**Situation:** Cached rarely-changed master data (product list). Hit rate 99%, problem solved.

**Task:** But what about hot data?

**Action:**
- Helpful: Frequently accessed, slowly changing data (products, categories)
- Harmful: Rarely accessed or frequently changing data (user preferences updated every request)
- Invalidation nightmare: User-specific data invalidated on every action

**Result:** Used caching strategically. Product cache (hot, stable). Skipped user cache (hot, volatile).

---

### Q2: How do you handle cache invalidation?

**STAR Answer:**

**Situation:** User updated profile. Cache outdated for 30 minutes.

**Task:** Ensure consistency.

**Action:**
- TTL: Guaranteed freshness, eventual consistency
- Event-based: Delete cache on update event
- Version-based: Include version in cache key

**Result:** Chose event-based for critical data, TTL for non-critical.

---

## Key Takeaways

1. **Cache-aside** (lazy loading) most common pattern
2. **Invalidation** is hard problem (TTL vs explicit vs events)
3. **Redis** operations: strings, hashes, lists, sets, sorted sets
4. **Distributed caching** with Redis for multi-service systems
5. **Cache stampede** prevention through warming
6. **Immutable objects** safer for caching
7. **Measure hit rates** to justify cache
8. **Cache misses** on most frequently used items are worst

---

**Ready for Chapter 34: Message Queues!**
