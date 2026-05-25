# Exercise 36.02: Caching Patterns

##  Goal
Implement the **Cache-Aside** pattern.

##  Instructions

### 1. Define Service
`csharp
public async Task<Product> GetProductAsync(int id)
{
    string key = $"product:{id}";
    
    // 1. Check Cache
    var cached = await _cache.GetStringAsync(key);
    if (!string.IsNullOrEmpty(cached))
    {
        return JsonSerializer.Deserialize<Product>(cached);
    }

    // 2. Fetch from DB
    var product = await _repo.GetByIdAsync(id);

    // 3. Set Cache (with Expiry)
    var options = new DistributedCacheEntryOptions 
    { 
        AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5) 
    };
    await _cache.SetStringAsync(key, JsonSerializer.Serialize(product), options);

    return product;
}
`

##  Verification
- Call the method twice.
- First call: DB hit (slow).
- Second call: Cache hit (fast).
