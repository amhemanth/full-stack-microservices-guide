# Interviews – Chapter 33: API Gateway & BFF

## How to Use This File
- 8 detailed questions on API gateway responsibilities and BFF pattern
- Practical examples of rate limiting, routing, and client-specific APIs
- Rapid-fire reference section for quick preparation

## Questions & Answers

### Q1. Explain the purpose of an API gateway in microservices.

**Answer:** API Gateway: single entry point for all clients. Responsibilities: authentication, rate limiting, request routing, response caching, logging. Benefits: centralized security, simplifies client code (one endpoint), enables consistent policies.

**Code Example:**
```
Architecture without gateway:
Client → Payment Service
      → Order Service
      → Inventory Service
      → Notification Service
      
Problem: Client handles 4 connections; authentication replicated

Architecture with gateway:
Client → API Gateway → Payment Service
                    → Order Service
                    → Inventory Service
                    → Notification Service

Gateway responsibilities:
- Authentication: validate JWT once
- Rate limiting: enforce quotas
- Routing: forward /payments to Payment service
- Caching: cache GET /products
- Logging: log all requests
- Error handling: standardize error responses
```

### Q2. Explain the Backend-for-Frontend (BFF) pattern.

**Answer:** BFF: separate API for each client type. Example: Web BFF returns full data; Mobile BFF returns minimal data (mobile bandwidth). Benefits: optimized for each client; no over-fetching; cleaner client code.

**Code Example:**
```csharp
// Web BFF: returns full data
[HttpGet("products")]
public async Task<List<ProductDto>> GetProductsWeb() {
  return await _db.Products
    .Include(p => p.Reviews)
    .Include(p => p.RelatedProducts)
    .Select(p => new ProductDto {
      Id = p.Id,
      Name = p.Name,
      Description = p.Description,
      Price = p.Price,
      Images = p.Images, // All images
      Reviews = p.Reviews, // Full reviews with author details
      Recommendations = p.RelatedProducts // Related products
    })
    .ToListAsync();
}

// Mobile BFF: returns minimal data (bandwidth optimization)
[HttpGet("products")]
public async Task<List<ProductMobileDto>> GetProductsMobile() {
  return await _db.Products
    .Select(p => new ProductMobileDto {
      Id = p.Id,
      Name = p.Name,
      Price = p.Price,
      Image = p.Images.FirstOrDefault() // Only main image
      // No reviews, recommendations (too much data)
    })
    .ToListAsync();
}

// Desktop BFF: different structure
[HttpGet("products")]
public async Task<PagedResult<ProductDesktopDto>> GetProductsDesktop(int page = 1) {
  return await _db.Products
    .Skip((page - 1) * 20)
    .Take(20)
    .Select(p => new ProductDesktopDto {
      // Pagination for desktop (larger screen)
      // Full details for desktop exploration
    })
    .ToPagedResultAsync();
}

// Benefits:
// - Web doesn't waste data on mobile optimization
// - Mobile doesn't download unnecessary data
// - Each client gets what it needs
// - APIs evolve independently
```

### Q3. What responsibilities should an API gateway have vs what should it NOT have?

**Answer:** Gateway should have: authentication, rate limiting, routing, logging, caching. Gateway should NOT have: business logic, database access, complex transformations. Keep gateway thin; push logic to backend services.

**Code Example:**
```csharp
// ✓ Good: thin gateway
public class ApiGateway {
  [Authorize]
  [RateLimit("100 requests/minute")]
  [HttpPost("orders")]
  public async Task<IActionResult> CreateOrder([FromBody] CreateOrderRequest request) {
    // Minimal logic: just routing and security
    return await _orderService.CreateAsync(request);
  }
}

// ❌ Bad: gateway with business logic
public class ApiGatewayWithLogic {
  [HttpPost("orders")]
  public async Task<IActionResult> CreateOrder([FromBody] CreateOrderRequest request) {
    // Business logic in gateway (wrong!)
    var discount = request.Amount > 1000 ? 0.1 : 0;
    var finalAmount = request.Amount * (1 - discount);
    
    // Database access in gateway (wrong!)
    var customer = await _db.Customers.FindAsync(request.CustomerId);
    
    // Complex transformation in gateway (wrong!)
    var order = new Order {
      Amount = finalAmount,
      DiscountApplied = discount > 0,
      CustomerName = customer.Name,
      Status = customer.IsVip ? "VIP" : "Regular"
    };
    
    // Push to service
    return await _orderService.CreateAsync(order);
  }
}

// Why gateway should stay thin:
// - Easier to scale (stateless)
// - Easier to maintain (focused)
// - Easier to test (less logic)
// - Business logic centralized in services
// - Services can be reused by other clients
```

### Q4. Why is authentication/authorization at the gateway a single point of failure?

**Answer:** Risk: if gateway down, no access. Mitigation: gateway should be stateless (scale horizontally), use fast auth (cache tokens), have fallback. Example: If auth service slow, cache tokens locally in gateway.

**Code Example:**
```csharp
// Single point of failure: centralized auth
public class SinglePointOfFailure {
  [HttpGet("orders")]
  [Authorize]
  public async Task<IActionResult> GetOrders() {
    // If auth service down: all requests denied
    // If gateway down: all requests fail
  }
}

// Mitigation 1: Stateless gateway (horizontal scaling)
// Multiple gateway instances; load balanced
// If one gateway down, others handle requests

// Mitigation 2: Cache tokens locally
public class CachedAuthGateway {
  private IDistributedCache _cache; // Redis
  
  [HttpGet("orders")]
  public async Task<IActionResult> GetOrders([FromHeader(Name = "Authorization")] string token) {
    var key = $"token:{token}";
    
    // Try cache first (fast)
    var cached = await _cache.GetStringAsync(key);
    if (cached != null) {
      return await GetOrdersInternal();
    }
    
    try {
      // Validate token with auth service
      var claims = await _authService.ValidateTokenAsync(token);
      
      // Cache for 1 minute
      await _cache.SetStringAsync(key, "valid", TimeSpan.FromMinutes(1));
      
      return await GetOrdersInternal();
    } catch {
      // Auth service down; check cache
      cached = await _cache.GetStringAsync(key);
      if (cached != null) {
        // Cache hit despite auth service down; allow request
        _logger.LogWarning("Auth service down; using cached token");
        return await GetOrdersInternal();
      }
      
      // No cache; deny
      return Unauthorized("Auth service unavailable");
    }
  }
}

// Mitigation 3: Fallback auth (local validation)
public class FallbackAuthGateway {
  public IActionResult ValidateToken(string token) {
    // Try primary: centralized auth service
    try {
      return _authService.ValidateTokenAsync(token).Result;
    } catch {
      // Fallback: validate locally using cached keys
      var publicKey = _cache.Get("auth-public-key");
      if (publicKey != null) {
        var claims = JwtTokenHandler.ValidateToken(token, publicKey);
        return claims; // Valid locally
      }
      
      // No fallback; deny
      throw;
    }
  }
}

// Architecture with redundancy
// Client → Gateway1 ─┐
//       → Gateway2 ─→ Auth Service (with failover)
//       → Gateway3 ─┘
```

### Q5. How do you implement rate limiting fairly across clients?

**Answer:** Challenge: some clients slow (take many requests); shouldn't starve others. Solutions: token bucket (each client has quota), sliding window (requests/minute), priority tiers (premium clients higher quota).

**Code Example:**
```csharp
// Token bucket algorithm
public class TokenBucketRateLimiter {
  private Dictionary<string, (int tokens, DateTime lastRefill)> _buckets = new();
  private readonly int _capacity = 100; // 100 requests per minute
  private readonly TimeSpan _refillRate = TimeSpan.FromMinutes(1);
  
  public bool AllowRequest(string clientId) {
    if (!_buckets.ContainsKey(clientId)) {
      _buckets[clientId] = (_capacity, DateTime.UtcNow);
    }
    
    var (tokens, lastRefill) = _buckets[clientId];
    var timeSinceRefill = DateTime.UtcNow - lastRefill;
    
    if (timeSinceRefill > _refillRate) {
      // Refill bucket
      tokens = _capacity;
      lastRefill = DateTime.UtcNow;
    }
    
    if (tokens > 0) {
      tokens--;
      _buckets[clientId] = (tokens, lastRefill);
      return true; // Allow
    }
    
    return false; // Reject (quota exceeded)
  }
}

// Sliding window
public class SlidingWindowRateLimiter {
  private Dictionary<string, Queue<DateTime>> _windows = new();
  private readonly int _requestLimit = 100;
  private readonly TimeSpan _windowSize = TimeSpan.FromMinutes(1);
  
  public bool AllowRequest(string clientId) {
    if (!_windows.ContainsKey(clientId)) {
      _windows[clientId] = new Queue<DateTime>();
    }
    
    var window = _windows[clientId];
    var now = DateTime.UtcNow;
    
    // Remove old requests outside window
    while (window.Count > 0 && now - window.Peek() > _windowSize) {
      window.Dequeue();
    }
    
    if (window.Count < _requestLimit) {
      window.Enqueue(now);
      return true; // Allow
    }
    
    return false; // Reject
  }
}

// Priority tiers
public class TieredRateLimiter {
  public bool AllowRequest(string clientId, ClientTier tier) {
    var quota = tier switch {
      ClientTier.Free => 100,
      ClientTier.Premium => 10000,
      ClientTier.Enterprise => 100000,
      _ => 0
    };
    
    return _tokenBucket.AllowRequest(clientId, quota);
  }
}

// Usage in gateway
[HttpGet("orders")]
public async Task<IActionResult> GetOrders([FromHeader(Name = "X-Client-Id")] string clientId) {
  var clientTier = await _clientService.GetTierAsync(clientId);
  
  if (!_rateLimiter.AllowRequest(clientId, clientTier)) {
    return StatusCode(429, new { error = "Rate limit exceeded" });
  }
  
  return await _orderService.GetOrdersAsync();
}
```

### Q6. What patterns handle response transformations for different clients?

**Answer:** Patterns: response shaping (include/exclude fields), pagination adaptation (web = 20 items; mobile = 5 items), format adaptation (JSON vs XML). Example: API returns full user object; gateway shapes for mobile (name, email only).

**Code Example:**
```csharp
// Response shaping: include/exclude fields
public class ResponseShaping {
  [HttpGet("users/{id}")]
  public async Task<IActionResult> GetUser(int id, [FromQuery] string fields = "") {
    var user = await _db.Users.FindAsync(id);
    
    if (string.IsNullOrEmpty(fields)) {
      // Full response
      return Ok(new UserDto { Id = user.Id, Name = user.Name, Email = user.Email });
    }
    
    // Partial response (client specifies fields)
    var fieldList = fields.Split(',');
    var dto = new ExpandoObject();
    var expandoDict = (IDictionary<string, object>)dto;
    
    foreach (var field in fieldList) {
      switch (field.ToLower()) {
        case "name":
          expandoDict["name"] = user.Name;
          break;
        case "email":
          expandoDict["email"] = user.Email;
          break;
      }
    }
    
    return Ok(dto);
  }
  
  // Usage
  // GET /users/1 → full response
  // GET /users/1?fields=name,email → partial response
}

// Pagination adaptation
public class PaginationAdaptation {
  [HttpGet("products")]
  public async Task<IActionResult> GetProducts([FromQuery] string client = "web") {
    var pageSize = client switch {
      "mobile" => 5,   // Mobile: small pages
      "web" => 20,     // Web: medium pages
      "desktop" => 50, // Desktop: large pages
      _ => 20
    };
    
    var page = HttpContext.Request.Query.TryGetValue("page", out var p) 
      ? int.Parse(p) : 1;
    
    var products = await _db.Products
      .Skip((page - 1) * pageSize)
      .Take(pageSize)
      .ToListAsync();
    
    return Ok(new { products, pageSize, page });
  }
}

// Format adaptation
public class FormatAdaptation {
  [HttpGet("orders")]
  [Produces("application/json", "application/xml")]
  public async Task<IActionResult> GetOrders([FromHeader(Name = "Accept")] string accept) {
    var orders = await _db.Orders.ToListAsync();
    
    if (accept.Contains("xml")) {
      return Ok(XmlConvert.SerializeToXml(orders));
    }
    
    return Ok(orders); // Default JSON
  }
}
```

### Q7. Why is caching at the gateway beneficial?

**Answer:** Benefit: cache popular responses; reduce backend load. Example: Product list cached 60s; 100 requests/second; backend handles 1 request/second. Problem: cache invalidation (when to expire). Use: TTL, explicit invalidation, event-driven.

**Code Example:**
```csharp
// Gateway caching with TTL
public class CachingGateway {
  private IDistributedCache _cache; // Redis
  
  [HttpGet("products")]
  public async Task<IActionResult> GetProducts() {
    const string cacheKey = "products:list";
    
    // Try cache
    var cached = await _cache.GetStringAsync(cacheKey);
    if (cached != null) {
      return Ok(JsonSerializer.Deserialize<List<ProductDto>>(cached));
    }
    
    // Cache miss: fetch from backend
    var products = await _productService.GetProductsAsync();
    
    // Cache for 60 seconds
    await _cache.SetStringAsync(
      cacheKey,
      JsonSerializer.Serialize(products),
      new DistributedCacheEntryOptions { AbsoluteExpirationRelativeToNow = TimeSpan.FromSeconds(60) }
    );
    
    return Ok(products);
  }
}

// Explicit invalidation
[HttpPost("products")]
public async Task<IActionResult> CreateProduct([FromBody] CreateProductRequest request) {
  var product = await _productService.CreateAsync(request);
  
  // Invalidate cache
  await _cache.RemoveAsync("products:list");
  
  return CreatedAtAction(nameof(GetProducts), product);
}

// Event-driven invalidation
public class EventDrivenCacheInvalidation {
  public void OnProductCreated(ProductCreatedEvent @event) {
    _cache.Remove("products:list"); // Invalidate on event
  }
  
  public void OnProductUpdated(ProductUpdatedEvent @event) {
    _cache.Remove("products:list"); // Invalidate on event
    _cache.Remove($"product:{@event.ProductId}");
  }
}

// Cache warming: preload popular data
public class CacheWarming : IHostedService {
  public async Task StartAsync(CancellationToken cancellationToken) {
    var products = await _productService.GetPopularProductsAsync();
    await _cache.SetStringAsync(
      "products:popular",
      JsonSerializer.Serialize(products),
      new DistributedCacheEntryOptions { AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(1) }
    );
  }
}

// Performance impact:
// Without cache: 100 requests/s → backend 100 requests/s
// With cache: 100 requests/s → 95% hits (backend 5 requests/s)
// Result: 20x reduction in backend load; 95% faster response (cached)
```

### Q8. How do you route requests efficiently to multiple backends?

**Answer:** Routing: load balancing (distribute across instances), routing rules (by path/host), service discovery (find backend address dynamically). Example: /orders/* → Order service; /payments/* → Payment service. Discovery: resolve "order-service" to current pod IPs.

**Code Example:**
```csharp
// Gateway routing configuration
public class GatewayRouting {
  private readonly IEnumerable<RouteConfig> _routes = new[] {
    new RouteConfig {
      Path = "/orders",
      Service = "order-service",
      Port = 8080,
      Prefix = "/api"
    },
    new RouteConfig {
      Path = "/payments",
      Service = "payment-service",
      Port = 8080,
      Prefix = "/api"
    },
    new RouteConfig {
      Path = "/inventory",
      Service = "inventory-service",
      Port = 8080,
      Prefix = "/api"
    }
  };
  
  public async Task<HttpResponseMessage> RouteRequestAsync(HttpContext context) {
    var route = _routes.FirstOrDefault(r => context.Request.Path.StartsWithSegments(r.Path));
    
    if (route == null) {
      return new HttpResponseMessage(HttpStatusCode.NotFound);
    }
    
    // Discover service address
    var address = await _serviceDiscovery.ResolveAsync(route.Service);
    
    // Load balance across instances
    var instance = _loadBalancer.ChooseInstance(address.Instances);
    
    // Forward request
    var targetUrl = $"http://{instance.Host}:{instance.Port}{route.Prefix}{context.Request.Path.Value}";
    var forwardedRequest = new HttpRequestMessage(
      new HttpMethod(context.Request.Method),
      targetUrl
    );
    
    // Copy headers and body
    CopyHeaders(context.Request, forwardedRequest);
    forwardedRequest.Content = new StreamContent(context.Request.Body);
    
    return await _httpClient.SendAsync(forwardedRequest);
  }
}

// Service discovery (Kubernetes DNS)
public class KubernetesServiceDiscovery {
  public async Task<ServiceAddress> ResolveAsync(string serviceName) {
    // Resolve "order-service" to pod IPs
    // order-service.default.svc.cluster.local → 10.0.0.1, 10.0.0.2, 10.0.0.3
    var addresses = await Dns.GetHostAddressesAsync($"{serviceName}.default.svc.cluster.local");
    
    return new ServiceAddress {
      Instances = addresses.Select(ip => new ServiceInstance { Host = ip.ToString() }).ToList()
    };
  }
}

// Load balancing
public class RoundRobinLoadBalancer {
  private int _currentIndex = 0;
  
  public ServiceInstance ChooseInstance(List<ServiceInstance> instances) {
    var instance = instances[_currentIndex % instances.Count];
    _currentIndex++;
    return instance;
  }
}

// Usage
// Client: GET /orders/123 → Gateway routes to Order service
// Client: GET /payments/123 → Gateway routes to Payment service
// If Order service scales to 3 pods, discovery returns 3 instances
// Gateway load balances across all 3 pods
```

## Rapid-Fire Checks

**Definitions:**
- **API Gateway:** Single entry point; handles auth, routing, rate limiting, caching
- **BFF:** Backend-for-Frontend; separate API for each client type
- **Rate limiting:** Quota system; prevent abuse; fair-share across clients
- **Routing:** Forward requests to correct backend service
- **Service discovery:** Find service address dynamically (DNS, registry)
- **Load balancing:** Distribute requests across instances
- **Caching:** Store responses; reduce backend load
- **Fallback:** Use cached/default if primary fails

**Trade-offs:**
- **Central gateway:** Single point of failure (mitigate with redundancy, caching)
- **BFF:** More flexibility (more complexity, more APIs to maintain)
- **Caching:** Performance (invalidation complexity)
- **Thin vs. thick gateway:** Thin better (less complexity, easier to scale)

**Pitfalls:**
1. Gateway with business logic → tight coupling to backends
2. No rate limiting → abusive clients starve others
3. No caching → high backend load
4. Single gateway instance → single point of failure
5. Cache never invalidated → stale data
6. No service discovery → hardcoded IPs break on scale
7. Gateway timeout too long → slow failure detection
8. No monitoring → can't diagnose gateway issues

## Cross-Links
- **Related chapters:** `ch25-microservices-architecture.md`, `ch26-service-communication.md`
- **Related tools:** Kong, AWS API Gateway, Azure API Management, Ocelot (.NET)
