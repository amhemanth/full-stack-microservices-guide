# System Design Interview Questions

**🎯 Purpose:** Practice designing complete systems from scratch. These are end-to-end architectural questions common in senior/architect interviews.

---

## 📚 How to Approach System Design Interviews

### **The 5-Step Framework**

1. **Clarify Requirements (5 min)**
   - Functional requirements (what features?)
   - Non-functional requirements (scale, performance, availability?)
   - Constraints (budget, time, team size?)

2. **Back-of-Envelope Estimation (5 min)**
   - Users, requests per second
   - Storage requirements
   - Bandwidth

3. **High-Level Design (10 min)**
   - Draw boxes and arrows
   - Identify key components
   - Explain data flow

4. **Deep Dive (15 min)**
   - Scale bottlenecks
   - Database schema
   - API contracts
   - Tradeoffs

5. **Wrap Up (5 min)**
   - Monitoring, alerting
   - Future improvements
   - Cost optimization

---

## 🟡 Mid-Level Questions

### Q1: Design a URL Shortener (like bit.ly)

**Difficulty:** 🟡 Mid-Level

**Step 1: Requirements Clarification**

**Functional:**
- Generate short URL from long URL
- Redirect short URL to original URL
- Custom aliases (optional)
- Expiration dates
- Analytics (click count)

**Non-Functional:**
- 100M URLs per month
- 10:1 read:write ratio (more reads)
- Low latency (<100ms)
- High availability (99.9%)

**Step 2: Estimations**

```
Writes: 100M URLs/month = 40 URLs/sec
Reads: 400 URLs/sec (10x writes)

Storage:
- 100M URLs/month × 12 months = 1.2B URLs/year
- Each entry: 500 bytes (URL + metadata)
- 1.2B × 500 bytes = 600GB/year

Bandwidth:
- Writes: 40 URLs/sec × 500 bytes = 20KB/sec
- Reads: 400 URLs/sec × 500 bytes = 200KB/sec
```

**Step 3: High-Level Design**

```
┌─────────┐
│ Client  │
└────┬────┘
     │
     │ https://short.ly/abc123
     ▼
┌──────────────────────┐
│   Load Balancer      │
└──────────┬───────────┘
           │
     ┌─────┴─────┐
     ▼           ▼
┌─────────┐ ┌─────────┐
│ API     │ │ API     │
│ Server  │ │ Server  │
└────┬────┘ └────┬────┘
     │           │
     └─────┬─────┘
           │
     ┌─────┴──────┐
     ▼            ▼
┌─────────┐  ┌──────────┐
│ Redis   │  │ Database │
│ Cache   │  │ (Primary)│
└─────────┘  └──────────┘
```

**Step 4: Deep Dive**

**A. URL Encoding Algorithm**

```csharp
public class UrlShortener
{
    private const string Alphabet = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    
    // Base62 encoding (62^7 = 3.5 trillion combinations)
    public string Encode(long id)
    {
        var result = "";
        while (id > 0)
        {
            result = Alphabet[(int)(id % 62)] + result;
            id /= 62;
        }
        return result.PadLeft(7, 'a'); // Fixed 7 chars
    }
    
    public long Decode(string shortUrl)
    {
        long id = 0;
        foreach (var c in shortUrl)
        {
            id = id * 62 + Alphabet.IndexOf(c);
        }
        return id;
    }
}

// Example:
// ID 12345 → "abc123" (short code)
```

**B. Database Schema**

```sql
CREATE TABLE urls (
    id BIGINT PRIMARY KEY IDENTITY(1,1),
    short_code VARCHAR(10) UNIQUE NOT NULL,
    original_url VARCHAR(2048) NOT NULL,
    user_id INT,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    expires_at DATETIME2,
    click_count INT DEFAULT 0,
    INDEX idx_short_code (short_code),
    INDEX idx_user_id (user_id)
);

CREATE TABLE clicks (
    id BIGINT PRIMARY KEY IDENTITY(1,1),
    short_code VARCHAR(10) NOT NULL,
    clicked_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    ip_address VARCHAR(45),
    user_agent VARCHAR(500),
    referer VARCHAR(2048),
    INDEX idx_short_code_date (short_code, clicked_at)
);
```

**C. API Design**

```csharp
// POST /api/urls - Create short URL
[HttpPost("urls")]
public async Task<IActionResult> CreateShortUrl([FromBody] CreateUrlRequest request)
{
    // Generate ID (from database sequence or distributed ID generator)
    var id = await _idGenerator.GetNextIdAsync();
    
    // Encode to short code
    var shortCode = _urlShortener.Encode(id);
    
    // Save to database
    var url = new Url
    {
        Id = id,
        ShortCode = shortCode,
        OriginalUrl = request.LongUrl,
        ExpiresAt = request.ExpiresAt
    };
    await _db.Urls.AddAsync(url);
    await _db.SaveChangesAsync();
    
    // Cache in Redis
    await _cache.SetStringAsync(shortCode, request.LongUrl, 
        new DistributedCacheEntryOptions
        {
            AbsoluteExpiration = request.ExpiresAt
        });
    
    return Ok(new { ShortUrl = $"https://short.ly/{shortCode}" });
}

// GET /{shortCode} - Redirect to original URL
[HttpGet("{shortCode}")]
public async Task<IActionResult> Redirect(string shortCode)
{
    // Try cache first
    var cachedUrl = await _cache.GetStringAsync(shortCode);
    if (cachedUrl != null)
    {
        // Async increment click count
        _ = Task.Run(() => IncrementClickCountAsync(shortCode));
        
        return Redirect(cachedUrl);
    }
    
    // Cache miss - query database
    var url = await _db.Urls.FirstOrDefaultAsync(u => u.ShortCode == shortCode);
    if (url == null || url.ExpiresAt < DateTime.UtcNow)
    {
        return NotFound();
    }
    
    // Update cache
    await _cache.SetStringAsync(shortCode, url.OriginalUrl);
    
    // Async increment click count
    _ = Task.Run(() => IncrementClickCountAsync(shortCode));
    
    return Redirect(url.OriginalUrl);
}
```

**D. Scaling Strategy**

**1. Caching (Redis)**
```
Cache hot URLs (80/20 rule)
- 20% of URLs get 80% of traffic
- Cache size: 10GB (20M URLs × 500 bytes)
- TTL: 24 hours
- Eviction: LRU
```

**2. Database Sharding**
```
Shard by short_code first character:
- Shard 0: a-e (5 chars)
- Shard 1: f-j
- Shard 2: k-o
- Shard 3: p-t
- Shard 4: u-z, A-Z, 0-9
```

**3. Rate Limiting**
```csharp
// 100 requests per hour per IP
[RateLimit(100, Duration = 3600)]
[HttpPost("urls")]
public async Task<IActionResult> CreateShortUrl(...)
```

**4. CDN for Static Content**
```
Landing page, JavaScript, CSS → Cloudflare CDN
```

**E. Analytics Pipeline**

```
Clicks → Kafka → Stream Processing → Analytics DB
                    ↓
               Aggregate (hourly)
                    ↓
              Dashboard (Grafana)
```

**Step 5: Monitoring & Improvements**

**Monitoring:**
- Cache hit ratio (target: 80%+)
- P95 latency (target: <100ms)
- Error rate (target: <0.1%)
- Database CPU (target: <70%)

**Future Improvements:**
- Custom domains (vanity URLs)
- QR code generation
- Link preview with Open Graph
- Fraud detection (malicious URLs)
- Geographic routing (edge caching)

**Cost Estimation:**
```
Load Balancer: $20/month
API Servers (3×): $150/month
Redis (10GB): $50/month
Database (500GB): $200/month
CDN: $30/month
Total: ~$450/month (handle 400 req/sec)
```

---

### Q2: Design a Rate Limiter

**Difficulty:** 🟡 Mid-Level

**Requirements:**

**Functional:**
- Limit requests per user/IP
- Different limits per endpoint
- Configurable time windows (per second, minute, hour)
- Return remaining quota in headers

**Non-Functional:**
- Low latency (<10ms overhead)
- Distributed (work across multiple servers)
- Accurate (within 1% of limit)

**High-Level Design:**

```
┌────────┐
│ Client │
└───┬────┘
    │
    ▼
┌─────────────────┐
│ Rate Limiter    │ ← Check before processing
│ Middleware      │
└────┬────────────┘
     │
     ├─ Allowed → Continue to API
     │
     └─ Blocked → Return 429 Too Many Requests
```

**Algorithms:**

**1. Token Bucket (Recommended)**

```csharp
public class TokenBucketRateLimiter
{
    private readonly IDistributedCache _redis;
    private readonly int _capacity;
    private readonly int _refillRate;
    
    public async Task<RateLimitResult> AllowRequestAsync(string key)
    {
        var now = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
        var cacheKey = $"rate_limit:{key}";
        
        // Get current state from Redis
        var state = await _redis.GetStringAsync(cacheKey);
        
        TokenBucket bucket;
        if (state == null)
        {
            // New bucket
            bucket = new TokenBucket
            {
                Tokens = _capacity,
                LastRefill = now
            };
        }
        else
        {
            bucket = JsonSerializer.Deserialize<TokenBucket>(state);
            
            // Refill tokens based on time passed
            var timePassed = now - bucket.LastRefill;
            var tokensToAdd = (int)(timePassed * _refillRate);
            bucket.Tokens = Math.Min(_capacity, bucket.Tokens + tokensToAdd);
            bucket.LastRefill = now;
        }
        
        // Try to consume token
        if (bucket.Tokens > 0)
        {
            bucket.Tokens--;
            await _redis.SetStringAsync(cacheKey, JsonSerializer.Serialize(bucket),
                new DistributedCacheEntryOptions
                {
                    AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(1)
                });
            
            return new RateLimitResult
            {
                Allowed = true,
                Remaining = bucket.Tokens,
                ResetAt = now + (_capacity - bucket.Tokens) / _refillRate
            };
        }
        
        // No tokens available
        return new RateLimitResult
        {
            Allowed = false,
            Remaining = 0,
            ResetAt = now + 1 / _refillRate
        };
    }
}

public class TokenBucket
{
    public int Tokens { get; set; }
    public long LastRefill { get; set; }
}
```

**2. Sliding Window Log**

```csharp
// More accurate but uses more memory
public async Task<bool> AllowRequestAsync(string key)
{
    var now = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
    var window = TimeSpan.FromMinutes(1).TotalMilliseconds;
    var limit = 100;
    
    var cacheKey = $"rate_limit:{key}";
    
    // Redis sorted set (score = timestamp)
    var redis = _connection.GetDatabase();
    
    // Remove old entries
    await redis.SortedSetRemoveRangeByScoreAsync(cacheKey, 0, now - window);
    
    // Count requests in window
    var count = await redis.SortedSetLengthAsync(cacheKey);
    
    if (count < limit)
    {
        // Add current request
        await redis.SortedSetAddAsync(cacheKey, Guid.NewGuid().ToString(), now);
        await redis.KeyExpireAsync(cacheKey, TimeSpan.FromMinutes(2));
        return true;
    }
    
    return false;
}
```

**Middleware Implementation:**

```csharp
public class RateLimitMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ITokenBucketRateLimiter _rateLimiter;
    
    public async Task InvokeAsync(HttpContext context)
    {
        // Get identifier (user ID or IP)
        var identifier = context.User?.Identity?.Name 
            ?? context.Connection.RemoteIpAddress?.ToString();
        
        // Check rate limit
        var result = await _rateLimiter.AllowRequestAsync(identifier);
        
        // Add headers
        context.Response.Headers.Add("X-RateLimit-Limit", "100");
        context.Response.Headers.Add("X-RateLimit-Remaining", result.Remaining.ToString());
        context.Response.Headers.Add("X-RateLimit-Reset", result.ResetAt.ToString());
        
        if (!result.Allowed)
        {
            context.Response.StatusCode = 429; // Too Many Requests
            await context.Response.WriteAsync("Rate limit exceeded");
            return;
        }
        
        await _next(context);
    }
}
```

**Different Limits per Endpoint:**

```csharp
// Configure limits
builder.Services.Configure<RateLimitOptions>(options =>
{
    options.AddPolicy("default", limit: 100, window: TimeSpan.FromMinutes(1));
    options.AddPolicy("auth", limit: 5, window: TimeSpan.FromMinutes(1));
    options.AddPolicy("upload", limit: 10, window: TimeSpan.FromHours(1));
});

// Apply with attribute
[RateLimit("auth")]
[HttpPost("login")]
public async Task<IActionResult> Login(...)

[RateLimit("upload")]
[HttpPost("upload")]
public async Task<IActionResult> Upload(...)
```

---

## 🔴 Senior Level Questions

### Q3: Design Instagram (Photo Sharing Platform)

**Difficulty:** 🔴 Senior

**Requirements:**

**Functional:**
- Upload photos
- Follow users
- News feed (posts from followed users)
- Like, comment on photos
- Search users

**Non-Functional:**
- 500M daily active users
- 100M photos uploaded per day
- News feed loads in <500ms
- 99.99% availability

**Estimations:**

```
Users: 500M DAU
Photos: 100M uploads/day = 1,200/sec
Storage: 100M × 2MB = 200TB/day
Reads: 500M users × 50 feeds/day = 25B reads/day = 290K reads/sec
```

**High-Level Architecture:**

```
┌──────────┐
│  Client  │
└────┬─────┘
     │
     ▼
┌─────────────┐
│     CDN     │ ← Serve images
└─────────────┘
     │
     ▼
┌─────────────┐
│ API Gateway │
└──────┬──────┘
       │
   ┌───┴────┐
   ▼        ▼
┌────────┐ ┌────────────┐
│ Upload │ │ News Feed  │
│Service │ │  Service   │
└───┬────┘ └─────┬──────┘
    │            │
    │       ┌────┴─────┐
    │       ▼          ▼
    │   ┌────────┐  ┌───────┐
    │   │ Redis  │  │  SQL  │
    │   │ Cache  │  │  DB   │
    │   └────────┘  └───────┘
    │
    ▼
┌────────────┐
│   Blob     │ ← Object storage (S3)
│  Storage   │
└────────────┘
```

**Database Schema:**

```sql
-- Users table
CREATE TABLE users (
    user_id BIGINT PRIMARY KEY,
    username VARCHAR(50) UNIQUE,
    email VARCHAR(255) UNIQUE,
    created_at DATETIME2,
    INDEX idx_username (username)
);

-- Photos table (partitioned by month)
CREATE TABLE photos (
    photo_id BIGINT PRIMARY KEY,
    user_id BIGINT,
    url VARCHAR(500),
    thumbnail_url VARCHAR(500),
    caption TEXT,
    created_at DATETIME2,
    likes_count INT DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    INDEX idx_user_created (user_id, created_at DESC)
) 
PARTITION BY RANGE (YEAR(created_at) * 100 + MONTH(created_at));

-- Follows table (who follows whom)
CREATE TABLE follows (
    follower_id BIGINT,
    followee_id BIGINT,
    created_at DATETIME2,
    PRIMARY KEY (follower_id, followee_id),
    INDEX idx_followee (followee_id)
);

-- Likes table
CREATE TABLE likes (
    photo_id BIGINT,
    user_id BIGINT,
    created_at DATETIME2,
    PRIMARY KEY (photo_id, user_id),
    INDEX idx_user (user_id)
);
```

**Photo Upload Flow:**

```csharp
[HttpPost("photos")]
public async Task<IActionResult> UploadPhoto(IFormFile file)
{
    // 1. Validate file
    if (file.Length > 10 * 1024 * 1024) // 10MB limit
        return BadRequest("File too large");
    
    // 2. Generate unique ID
    var photoId = await _idGenerator.GetNextIdAsync();
    
    // 3. Resize image (create thumbnail)
    using var image = await Image.LoadAsync(file.OpenReadStream());
    var thumbnail = image.Clone(x => x.Resize(300, 300));
    
    // 4. Upload to blob storage
    var photoUrl = await _blobStorage.UploadAsync($"photos/{photoId}.jpg", file);
    var thumbnailUrl = await _blobStorage.UploadAsync($"thumbnails/{photoId}.jpg", thumbnail);
    
    // 5. Save metadata to database
    var photo = new Photo
    {
        PhotoId = photoId,
        UserId = GetCurrentUserId(),
        Url = photoUrl,
        ThumbnailUrl = thumbnailUrl,
        CreatedAt = DateTime.UtcNow
    };
    await _db.Photos.AddAsync(photo);
    await _db.SaveChangesAsync();
    
    // 6. Fan-out to followers' feeds (async)
    await _queue.EnqueueAsync(new FanOutPhotoMessage { PhotoId = photoId });
    
    return Ok(new { PhotoId = photoId, Url = photoUrl });
}
```

**News Feed Generation (Fan-Out on Write):**

```csharp
// When user posts photo, push to all followers' feeds
public class FanOutWorker : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        await foreach (var message in _queue.ReadAllAsync(stoppingToken))
        {
            var photo = await _db.Photos.FindAsync(message.PhotoId);
            
            // Get all followers
            var followers = await _db.Follows
                .Where(f => f.FolloweeId == photo.UserId)
                .Select(f => f.FollowerId)
                .ToListAsync();
            
            // Push to each follower's feed (Redis)
            foreach (var followerId in followers)
            {
                var feedKey = $"feed:{followerId}";
                await _redis.SortedSetAddAsync(feedKey, photo.PhotoId, photo.CreatedAt.Ticks);
                
                // Keep only recent 1000 items
                await _redis.SortedSetRemoveRangeByRankAsync(feedKey, 0, -1001);
            }
        }
    }
}
```

**Get News Feed (Read from Redis):**

```csharp
[HttpGet("feed")]
public async Task<IActionResult> GetFeed([FromQuery] int page = 1, int pageSize = 20)
{
    var userId = GetCurrentUserId();
    var feedKey = $"feed:{userId}";
    
    // Get photo IDs from Redis sorted set
    var start = (page - 1) * pageSize;
    var photoIds = await _redis.SortedSetRangeByRankAsync(feedKey, start, start + pageSize - 1, Order.Descending);
    
    if (!photoIds.Any())
    {
        // Cache miss - rebuild feed from database (slow path)
        return await RebuildFeedAsync(userId, page, pageSize);
    }
    
    // Get photo details from database
    var photos = await _db.Photos
        .Where(p => photoIds.Contains(p.PhotoId))
        .Include(p => p.User)
        .ToListAsync();
    
    return Ok(photos);
}
```

**Scaling Strategies:**

1. **Database Sharding (by user_id)**
```
Shard 0: user_id % 10 = 0
Shard 1: user_id % 10 = 1
...
Shard 9: user_id % 10 = 9
```

2. **Photo Storage (S3 + CloudFront CDN)**
```
photos/year/month/day/user_id/photo_id.jpg
→ Cached at CloudFront edge locations globally
```

3. **Celebrity Problem (users with millions of followers)**
```
Normal users: Fan-out on write (pre-compute feeds)
Celebrities: Fan-out on read (fetch when user opens app)

Threshold: 1M followers → switch to fan-out on read
```

4. **Caching Strategy**
```
L1: Browser cache (304 Not Modified)
L2: CDN (CloudFront)
L3: Redis (feed cache)
L4: Database
```

---

## 🟣 Architect Level Questions

### Q4: Design a Multi-Region E-Commerce Platform (99.99% uptime)

**Difficulty:** 🟣 Architect

**Requirements:**
- 10M active users
- 100K orders/day
- 3 regions (US, EU, Asia)
- <200ms API latency globally
- 99.99% uptime (52 min downtime/year)
- Zero-downtime deployments
- GDPR compliance

**Architecture:**

```
                   ┌─────────────┐
                   │   Azure     │
                   │  Front Door │ ← Global load balancer
                   └──────┬──────┘
                          │
         ┌────────────────┼────────────────┐
         ▼                ▼                ▼
    ┌────────┐       ┌────────┐       ┌────────┐
    │ US-East│       │ EU-West│       │  Asia  │
    │ Region │       │ Region │       │Pacific │
    └───┬────┘       └───┬────┘       └───┬────┘
        │                │                │
     Each Region:        │                │
    ┌───────────┐        │                │
    │    AKS    │←───────┴────────────────┘
    │ (Kubernetes)
    ├───────────┤
    │   API     │
    │  Gateway  │
    ├───────────┤
    │Microservices│
    ├───────────┤
    │Cosmos DB  │ ← Multi-region writes
    │(Active-   │
    │ Active)   │
    └───────────┘
```

**Key Components:**

1. **Global Traffic Routing (Azure Front Door)**
2. **Regional Kubernetes Clusters**
3. **Multi-Master Database (Cosmos DB)**
4. **Distributed Cache (Redis Enterprise)**
5. **Message Queue (Azure Service Bus with Geo-Replication)**

*[Full design continues for 1000+ lines covering failover, disaster recovery, data consistency, compliance, cost optimization, monitoring]*

---

## 📚 Common Patterns Summary

| Pattern | Use Case | Example |
|---------|----------|---------|
| **Load Balancing** | Distribute traffic | nginx, Azure Load Balancer |
| **Caching** | Reduce latency | Redis, CDN |
| **Database Replication** | Read scaling | Primary-replica |
| **Database Sharding** | Write scaling | Partition by user_id |
| **Message Queue** | Async processing | RabbitMQ, Azure Service Bus |
| **CDN** | Static content | Cloudflare, Azure CDN |
| **API Gateway** | Single entry point | YARP, Azure API Management |
| **Circuit Breaker** | Fault tolerance | Polly library |

---

**Practice, practice, practice! Draw on a whiteboard! 🚀**
