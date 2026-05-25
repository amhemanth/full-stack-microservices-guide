# Interviews – Chapter 2: Web Fundamentals

**Chapter Reference:** [Chapter 2 - Web Fundamentals](../chapters/part-01-foundations/ch02-web-fundamentals-part2.md)  
**Labs:** Lab 02 (HTTP Inspector), Lab 03 (SSL/TLS Certificates)

---

## 📚 Topics Covered
- HTTP/HTTPS protocols
- DNS and domain names
- Request/response lifecycle
- Status codes and headers
- SSL/TLS and certificates
- CORS and security
- Cookies and sessions

---

## 🟢 Junior Level Questions

### Q1: Explain how a browser loads a webpage when you type a URL.

**Difficulty:** 🟢 Junior

**Answer:**

**The Complete Flow:**

1. **DNS Lookup**
   ```
   User types: https://example.com
   Browser asks: "What is the IP address of example.com?"
   DNS Server responds: "93.184.216.34"
   ```

2. **TCP Connection**
   ```
   Browser establishes TCP connection to 93.184.216.34:443
   Three-way handshake: SYN → SYN-ACK → ACK
   ```

3. **TLS Handshake (HTTPS)**
   ```
   - Browser requests server's SSL certificate
   - Browser verifies certificate is valid and trusted
   - Both negotiate encryption algorithms
   - Establish encrypted connection
   ```

4. **HTTP Request**
   ```http
   GET / HTTP/1.1
   Host: example.com
   User-Agent: Mozilla/5.0
   Accept: text/html
   ```

5. **Server Processing**
   ```
   Server receives request → Routes to handler → Processes → Generates HTML
   ```

6. **HTTP Response**
   ```http
   HTTP/1.1 200 OK
   Content-Type: text/html
   Content-Length: 1234
   
   <!DOCTYPE html><html>...
   ```

7. **Browser Rendering**
   ```
   Parse HTML → Load CSS/JS → Render page → Execute JavaScript
   ```

**Timeline:**
```
DNS Lookup:     50-200ms
TCP Handshake:  30-100ms
TLS Handshake:  50-200ms
HTTP Request:   10-50ms
Server Process: 50-500ms
HTTP Response:  10-50ms
Browser Render: 100-1000ms
──────────────────────────
Total:          300-2100ms
```

**STAR Example:**
> **Situation:** Junior developer asked why their API calls were slow.
> 
> **Task:** Explain the network request flow and identify bottlenecks.
> 
> **Action:** Walked through DNS → TCP → TLS → HTTP → Response; used Chrome DevTools Network tab to show 200ms was DNS lookup.
> 
> **Result:** Implemented DNS prefetching (`<link rel="dns-prefetch">`), reduced load time by 15%.

---

### Q2: What are HTTP status codes? Give examples of each category.

**Difficulty:** 🟢 Junior

**Answer:**

**5 Categories:**

| Code | Category | Meaning | Examples |
|------|----------|---------|----------|
| **1xx** | Informational | Request received, continuing | 100 Continue, 101 Switching Protocols |
| **2xx** | Success | Request succeeded | 200 OK, 201 Created, 204 No Content |
| **3xx** | Redirection | Further action needed | 301 Moved Permanently, 302 Found, 304 Not Modified |
| **4xx** | Client Error | Client did something wrong | 400 Bad Request, 401 Unauthorized, 404 Not Found |
| **5xx** | Server Error | Server failed to fulfill request | 500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable |

**Common Status Codes:**

**✅ Success (2xx):**
- **200 OK** - Request succeeded, response has content
- **201 Created** - New resource created (POST/PUT)
- **204 No Content** - Success, but no response body (DELETE)

**🔀 Redirect (3xx):**
- **301 Moved Permanently** - URL changed forever (update bookmarks)
- **302 Found** - Temporary redirect
- **304 Not Modified** - Use cached version

**❌ Client Error (4xx):**
- **400 Bad Request** - Invalid syntax (malformed JSON)
- **401 Unauthorized** - Authentication required
- **403 Forbidden** - Authenticated but not authorized
- **404 Not Found** - Resource doesn't exist
- **429 Too Many Requests** - Rate limit exceeded

**🔥 Server Error (5xx):**
- **500 Internal Server Error** - Generic server error
- **502 Bad Gateway** - Upstream server error (nginx → Kestrel failed)
- **503 Service Unavailable** - Server overloaded or down

**Decision Tree:**
```
Is it the client's fault?
    Yes → 4xx
    No → Is it the server's fault?
        Yes → 5xx
        No → Did it succeed?
            Yes → 2xx
            No → Redirect → 3xx
```

**Common Mistakes:**
- ❌ Returning 200 with error message in body (should return 4xx/5xx)
- ❌ Using 500 for validation errors (should be 400)
- ❌ Using 401 when user lacks permission (should be 403)

---

### Q3: What is CORS and why do we need it?

**Difficulty:** 🟢 Junior

**Answer:**

**CORS (Cross-Origin Resource Sharing)** is a browser security feature that blocks JavaScript from making requests to a different origin than the page was loaded from.

**What is an Origin?**
```
Origin = Protocol + Domain + Port

Same origin:
https://example.com:443/page1 → https://example.com:443/api ✅

Different origins (CORS needed):
https://example.com → https://api.example.com ❌ (different subdomain)
https://example.com → http://example.com ❌ (different protocol)
https://example.com:443 → https://example.com:8080 ❌ (different port)
```

**Why CORS Exists:**
Without CORS, malicious websites could:
```
User visits evil.com
evil.com makes request to yourbank.com/transfer?to=hacker&amount=1000
Browser sends cookies automatically
Money stolen!
```

CORS prevents this by requiring server permission.

**How CORS Works:**

**Simple Request:**
```http
# Browser sends:
GET /api/products HTTP/1.1
Origin: https://myapp.com

# Server responds:
HTTP/1.1 200 OK
Access-Control-Allow-Origin: https://myapp.com
```

**Preflight Request (for POST, PUT, DELETE):**
```http
# Browser sends OPTIONS first:
OPTIONS /api/products HTTP/1.1
Origin: https://myapp.com
Access-Control-Request-Method: POST

# Server responds:
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: https://myapp.com
Access-Control-Allow-Methods: POST, PUT, DELETE
Access-Control-Allow-Headers: Content-Type, Authorization

# Then browser sends actual request
```

**Configure CORS in .NET:**
```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowMyApp", policy =>
    {
        policy.WithOrigins("https://myapp.com", "https://localhost:4200")
              .AllowAnyMethod()
              .AllowAnyHeader()
              .AllowCredentials(); // Allow cookies
    });
});

app.UseCors("AllowMyApp");
```

**Common CORS Errors:**
```
❌ "No 'Access-Control-Allow-Origin' header is present"
   → Server didn't configure CORS

❌ "CORS policy: Request header field authorization is not allowed"
   → Server didn't allow Authorization header

❌ "CORS policy: Credentials flag is true, but Access-Control-Allow-Origin is '*'"
   → Can't use wildcard with credentials
```

**Pro Tip:** CORS is browser-enforced. Postman/curl don't have CORS issues.

---

### Q4: What is the difference between cookies and localStorage?

**Difficulty:** 🟢 Junior

**Answer:**

| Feature | Cookies | localStorage | sessionStorage |
|---------|---------|--------------|----------------|
| **Capacity** | 4KB | 5-10MB | 5-10MB |
| **Expires** | Set expiration | Never (until cleared) | On tab close |
| **Sent to Server** | ✅ Every request | ❌ No | ❌ No |
| **Access** | Client & Server | Client only | Client only |
| **Scope** | Domain | Domain + Protocol + Port | Same as localStorage + Tab |
| **Security** | HttpOnly, Secure flags | JavaScript accessible | JavaScript accessible |

**When to Use Each:**

**Cookies:**
```javascript
// Authentication tokens (if using cookie-based auth)
document.cookie = "auth_token=abc123; Secure; HttpOnly; SameSite=Strict";

// User preferences that server needs
document.cookie = "language=en; expires=Fri, 31 Dec 2025 23:59:59 GMT";
```

**localStorage:**
```javascript
// User preferences (client-side only)
localStorage.setItem('theme', 'dark');
localStorage.setItem('sidebar_collapsed', 'true');

// Cached data
localStorage.setItem('products', JSON.stringify(products));

// Draft content
localStorage.setItem('draft_email', emailContent);
```

**sessionStorage:**
```javascript
// Wizard/multi-step form data
sessionStorage.setItem('step1_data', JSON.stringify(formData));

// Temporary UI state
sessionStorage.setItem('scroll_position', window.scrollY);
```

**Security Comparison:**

| Storage | XSS Vulnerable? | Best For |
|---------|----------------|----------|
| **Cookies (HttpOnly)** | ✅ No (server-only) | Auth tokens |
| **Cookies (JavaScript)** | ❌ Yes | User preferences |
| **localStorage** | ❌ Yes | Non-sensitive data |
| **sessionStorage** | ❌ Yes | Temporary data |

**Common Mistakes:**
- ❌ Storing JWT in localStorage (XSS risk) → Use HttpOnly cookies
- ❌ Using cookies for large data → Use localStorage
- ❌ Expecting sessionStorage to survive tab close → Use localStorage

---

## 🟡 Mid-Level Questions

### Q5: Explain SSL/TLS and the certificate validation process.

**Difficulty:** 🟡 Mid-Level

**Answer:**

**SSL (Secure Sockets Layer) / TLS (Transport Layer Security)** encrypts data between client and server.

**TLS Handshake Process:**

```
Client                                Server
  │                                     │
  ├─────── ClientHello ─────────────────>│
  │     (Supported TLS versions,        │
  │      cipher suites)                 │
  │                                     │
  │<────── ServerHello ──────────────────┤
  │     (Chosen TLS version, cipher)    │
  │                                     │
  │<────── Certificate ──────────────────┤
  │     (Server's SSL certificate)      │
  │                                     │
  ├─── Verify Certificate ──────────────>│
  │   1. Check signature (trusted CA?)  │
  │   2. Check domain name              │
  │   3. Check expiration date          │
  │                                     │
  ├─────── ClientKeyExchange ───────────>│
  │     (Encrypted pre-master secret)   │
  │                                     │
  ├─────── Finished ────────────────────>│
  │<────── Finished ──────────────────────┤
  │                                     │
  │<════ Encrypted Data Exchange ═══════>│
```

**Certificate Validation Steps:**

1. **Check Certificate Chain**
```
example.com (Server Certificate)
    ↓ signed by
Let's Encrypt Authority X3 (Intermediate CA)
    ↓ signed by
ISRG Root X1 (Root CA) ← Trusted by browser
```

2. **Verify Domain Name**
```
Certificate: CN=example.com
Request URL: https://example.com ✅

Certificate: CN=example.com
Request URL: https://api.example.com ❌ (unless SAN includes it)
```

3. **Check Expiration**
```
Valid From: 2025-01-01 00:00:00 UTC
Valid To:   2025-12-31 23:59:59 UTC
Current:    2025-06-15 12:00:00 UTC ✅
```

4. **Check Revocation (optional)**
- **OCSP (Online Certificate Status Protocol)** - Real-time check
- **CRL (Certificate Revocation List)** - Periodic download

**Types of Certificates:**

| Type | Validation | Trust Level | Cost | Use Case |
|------|-----------|-------------|------|----------|
| **Self-Signed** | None | ⚠️ Browser warning | Free | Dev/testing |
| **DV (Domain Validation)** | Domain ownership | ✅ Basic | Free (Let's Encrypt) | Most websites |
| **OV (Organization)** | Organization verified | ✅✅ Medium | $50-200/year | Business sites |
| **EV (Extended)** | Full legal verification | ✅✅✅ High | $200-1000/year | Banks, e-commerce |

**Generate Self-Signed Certificate:**
```bash
openssl req -x509 -newkey rsa:2048 -nodes \
  -keyout key.pem -out cert.pem -days 365 \
  -subj "/CN=localhost"
```

**Get Let's Encrypt Certificate:**
```bash
sudo certbot --nginx -d example.com -d www.example.com
# Automatically renews every 60 days
```

**Common SSL/TLS Errors:**

| Error | Cause | Fix |
|-------|-------|-----|
| **NET::ERR_CERT_AUTHORITY_INVALID** | Self-signed or unknown CA | Add to trusted store |
| **NET::ERR_CERT_COMMON_NAME_INVALID** | Domain mismatch | Get cert for correct domain |
| **NET::ERR_CERT_DATE_INVALID** | Expired certificate | Renew certificate |
| **SSL_ERROR_NO_CYPHER_OVERLAP** | No common cipher suite | Update TLS settings |

**STAR Example:**
> **Situation:** Users reported "Your connection is not private" warnings on our site.
> 
> **Task:** Diagnose and fix SSL certificate issues.
> 
> **Action:**
> - Checked certificate expiration → Expired 2 days ago
> - Set up automated Let's Encrypt renewal with certbot
> - Configured monitoring alert 30 days before expiry
> 
> **Result:** Certificate auto-renews; zero downtime; users trust site again.

---

### Q6: What are HTTP headers and why are they important? Give examples.

**Difficulty:** 🟡 Mid-Level

**Answer:**

**HTTP Headers** are metadata sent with requests and responses to provide additional information.

**Common Request Headers:**

```http
GET /api/products HTTP/1.1
Host: api.example.com                    # Required; specifies domain
User-Agent: Mozilla/5.0 (Windows NT)     # Browser/client info
Accept: application/json                 # Preferred response format
Accept-Language: en-US,en                # Preferred language
Authorization: Bearer eyJhbGc...         # Authentication token
Content-Type: application/json           # Request body format (for POST/PUT)
Cookie: session_id=abc123                # Session identifier
Origin: https://myapp.com                # CORS origin
Referer: https://myapp.com/products      # Previous page URL
If-None-Match: "abc123"                  # Conditional request (ETag)
```

**Common Response Headers:**

```http
HTTP/1.1 200 OK
Content-Type: application/json          # Response body format
Content-Length: 1234                    # Response size in bytes
Cache-Control: max-age=3600             # Cache for 1 hour
ETag: "abc123"                          # Resource version identifier
Set-Cookie: session_id=xyz; HttpOnly    # Set cookie in browser
Access-Control-Allow-Origin: *          # CORS allowed origins
X-RateLimit-Limit: 1000                 # Rate limit total
X-RateLimit-Remaining: 999              # Rate limit remaining
X-Request-ID: 550e8400-e29b-41d4        # Trace request
```

**Security Headers:**

```http
Strict-Transport-Security: max-age=31536000  # Force HTTPS for 1 year
X-Content-Type-Options: nosniff              # Prevent MIME sniffing
X-Frame-Options: SAMEORIGIN                  # Prevent clickjacking
X-XSS-Protection: 1; mode=block              # Enable XSS filter
Content-Security-Policy: default-src 'self'  # Restrict resource loading
```

**Configure Security Headers in .NET:**
```csharp
app.Use(async (context, next) =>
{
    context.Response.Headers.Add("X-Content-Type-Options", "nosniff");
    context.Response.Headers.Add("X-Frame-Options", "SAMEORIGIN");
    context.Response.Headers.Add("X-XSS-Protection", "1; mode=block");
    context.Response.Headers.Add("Strict-Transport-Security", "max-age=31536000");
    await next();
});
```

**Configure Security Headers in nginx:**
```nginx
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Strict-Transport-Security "max-age=31536000" always;
```

**Cache-Control Examples:**

```http
# Never cache (always fetch fresh)
Cache-Control: no-cache, no-store, must-revalidate

# Cache for 1 hour in browser only
Cache-Control: private, max-age=3600

# Cache for 1 year in CDN and browser (immutable assets)
Cache-Control: public, max-age=31536000, immutable

# Cache for 1 day, but revalidate with server
Cache-Control: max-age=86400, must-revalidate
```

**Custom Headers (Debugging):**

```csharp
// Add custom header to response
context.Response.Headers.Add("X-Correlation-ID", correlationId);
context.Response.Headers.Add("X-Server-ID", Environment.MachineName);
context.Response.Headers.Add("X-Response-Time", $"{elapsed}ms");
```

**Pro Tip:** Use browser DevTools Network tab to inspect all headers in real-time.

---

### Q7: Explain caching strategies in web applications.

**Difficulty:** 🟡 Mid-Level

**Answer:**

**Caching Levels:**

```
Browser Cache → CDN → Reverse Proxy (nginx) → App Cache → Database Cache
```

**1. Browser Cache (HTTP Cache Headers)**

```http
# Static assets (versioned files)
Cache-Control: public, max-age=31536000, immutable
# File: main.abc123.js (hash in filename)

# HTML pages
Cache-Control: no-cache, must-revalidate
# Always revalidate with server

# API responses
Cache-Control: private, max-age=300
# Cache for 5 minutes in browser only
```

**2. CDN (Content Delivery Network)**
```
User in Tokyo → Tokyo CDN Edge
User in London → London CDN Edge
Both serve same cached content from nearest location
```

**3. Reverse Proxy Cache (nginx)**

```nginx
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=api_cache:10m max_size=1g;

location /api/products {
    proxy_cache api_cache;
    proxy_cache_valid 200 5m;    # Cache 200 responses for 5 minutes
    proxy_cache_key "$request_uri";
    proxy_cache_bypass $http_cache_control;
    
    add_header X-Cache-Status $upstream_cache_status;
    proxy_pass http://backend;
}
```

**4. Application Cache (In-Memory)**

```csharp
// Memory Cache
builder.Services.AddMemoryCache();

public class ProductService
{
    private readonly IMemoryCache _cache;
    
    public async Task<Product> GetProductAsync(int id)
    {
        var cacheKey = $"product:{id}";
        
        if (!_cache.TryGetValue(cacheKey, out Product product))
        {
            product = await _db.Products.FindAsync(id);
            
            _cache.Set(cacheKey, product, new MemoryCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5),
                SlidingExpiration = TimeSpan.FromMinutes(2)
            });
        }
        
        return product;
    }
}
```

**5. Distributed Cache (Redis)**

```csharp
builder.Services.AddStackExchangeRedisCache(options =>
{
    options.Configuration = "localhost:6379";
});

public class ProductService
{
    private readonly IDistributedCache _cache;
    
    public async Task<Product> GetProductAsync(int id)
    {
        var cacheKey = $"product:{id}";
        var cached = await _cache.GetStringAsync(cacheKey);
        
        if (cached != null)
        {
            return JsonSerializer.Deserialize<Product>(cached);
        }
        
        var product = await _db.Products.FindAsync(id);
        
        await _cache.SetStringAsync(cacheKey, 
            JsonSerializer.Serialize(product),
            new DistributedCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5)
            });
        
        return product;
    }
}
```

**Caching Strategies:**

| Strategy | Description | Use Case |
|----------|-------------|----------|
| **Cache-Aside** | App checks cache, loads from DB on miss | General purpose |
| **Write-Through** | Write to cache and DB simultaneously | Strong consistency |
| **Write-Behind** | Write to cache, async write to DB | High write throughput |
| **Refresh-Ahead** | Proactively refresh before expiration | Predictable access patterns |

**Cache Invalidation:**

```csharp
// Invalidate on update
public async Task UpdateProductAsync(Product product)
{
    await _db.SaveChangesAsync();
    await _cache.RemoveAsync($"product:{product.Id}");
    await _cache.RemoveAsync("products:all"); // List cache
}

// Tag-based invalidation
_cache.Set("product:123", product, new MemoryCacheEntryOptions()
    .AddExpirationToken(new CancellationChangeToken(_cts.Token)));

// Invalidate all products
_cts.Cancel();
_cts = new CancellationTokenSource();
```

**Common Mistakes:**
- ❌ Caching user-specific data with wrong key (causes data leaks)
- ❌ Not invalidating cache on updates (stale data)
- ❌ Caching too aggressively (memory issues)
- ❌ Not handling cache misses (cache stampede)

**Pro Tip:** Monitor cache hit ratio. Aim for 80%+ hit rate.

---

## 🔴 Senior Level Questions

### Q8: You're experiencing intermittent 502 Bad Gateway errors. How do you diagnose and fix this?

**Difficulty:** 🔴 Senior

**Answer:**

**502 Bad Gateway** means the reverse proxy (nginx/App Gateway) can't reach the backend or got an invalid response.

**Diagnostic Process:**

**Step 1: Check nginx/Reverse Proxy Logs**
```bash
sudo tail -f /var/log/nginx/error.log

# Common errors:
# "upstream timed out (110: Connection timed out)"
# "connect() failed (111: Connection refused)"
# "no live upstreams while connecting to upstream"
```

**Step 2: Check Backend Health**
```bash
# Is Kestrel running?
systemctl status myapp

# Check process
ps aux | grep dotnet

# Check ports
netstat -tulpn | grep :5000

# Test backend directly
curl http://localhost:5000/health
```

**Step 3: Check nginx Configuration**
```nginx
upstream backend {
    server localhost:5000 max_fails=3 fail_timeout=30s;
    server localhost:5001 max_fails=3 fail_timeout=30s;
    
    # Health check (nginx Plus)
    health_check interval=5s fails=3 passes=2;
}

location /api/ {
    proxy_pass http://backend;
    
    # Increase timeouts
    proxy_connect_timeout 60s;
    proxy_send_timeout 60s;
    proxy_read_timeout 60s;
    
    # Better error handling
    proxy_next_upstream error timeout http_502 http_503 http_504;
}
```

**Step 4: Check Application**
```csharp
// Add health check endpoint
app.MapHealthChecks("/health", new HealthCheckOptions
{
    ResponseWriter = async (context, report) =>
    {
        var result = JsonSerializer.Serialize(new
        {
            status = report.Status.ToString(),
            duration = report.TotalDuration.TotalMilliseconds
        });
        await context.Response.WriteAsync(result);
    }
});

// Add startup delay logging
var logger = app.Services.GetRequiredService<ILogger<Program>>();
logger.LogInformation("Application started and ready to accept requests");
```

**Common Causes & Solutions:**

| Cause | Symptom | Solution |
|-------|---------|----------|
| **Backend crash** | 502 consistently | Check app logs, fix crash |
| **Slow startup** | 502 after deploy | Increase proxy_connect_timeout |
| **Timeout** | 502 on long requests | Increase proxy_read_timeout |
| **Port mismatch** | 502 always | Check nginx upstream ports |
| **Firewall** | 502 intermittent | Check iptables/security groups |
| **Out of memory** | 502 under load | Increase memory, fix leaks |
| **Connection pool** | 502 at peak | Increase Kestrel MaxConcurrentConnections |

**Advanced Debugging:**

```bash
# Check system resources
top              # CPU/Memory
df -h            # Disk space
dmesg           # Kernel messages (OOM killer?)

# Check network
ss -tunlp        # Listen ports
tcpdump -i any port 5000  # Packet capture

# Application Insights
# Query for 502 errors
requests
| where timestamp > ago(1h)
| where resultCode == "502"
| summarize count() by bin(timestamp, 1m)
```

**STAR Example:**
> **Situation:** Production API experiencing 502 errors during peak hours (5-10% of requests).
> 
> **Task:** Find root cause and prevent future occurrences.
> 
> **Action:**
> 1. Checked nginx logs → "upstream timed out"
> 2. Analyzed Application Insights → Slow database queries (8+ seconds)
> 3. Profiled queries → Missing index on Orders.CustomerId
> 4. Added index, reduced query to 50ms
> 5. Increased nginx proxy_read_timeout from 30s to 60s as safety net
> 
> **Result:** 502 errors dropped to 0%; P95 response time improved from 3s to 200ms.

---

### Q9: Design a caching strategy for an e-commerce product catalog with 1 million products.

**Difficulty:** 🔴 Senior / 🟣 Architect

**Answer:**

**Requirements Analysis:**
- 1 million products
- Read-heavy (1000:1 read:write ratio)
- Products rarely change (1% updated daily)
- Global users
- Sub-200ms response time

**Multi-Layer Caching Strategy:**

```
┌─────────────────────────────────────────────┐
│ Layer 1: Browser Cache (60 sec)             │
│ - Reduces server load for same user         │
└─────────────┬───────────────────────────────┘
              │
┌─────────────▼───────────────────────────────┐
│ Layer 2: CDN (5 min)                        │
│ - Cloudflare, Azure CDN                     │
│ - Serve from edge locations globally        │
└─────────────┬───────────────────────────────┘
              │
┌─────────────▼───────────────────────────────┐
│ Layer 3: nginx Cache (10 min)               │
│ - 1GB cache on reverse proxy                │
│ - Hot products stay in memory               │
└─────────────┬───────────────────────────────┘
              │
┌─────────────▼───────────────────────────────┐
│ Layer 4: Redis (30 min)                     │
│ - Distributed cache across API instances    │
│ - 10GB storage, eviction: LRU               │
└─────────────┬───────────────────────────────┘
              │
┌─────────────▼───────────────────────────────┐
│ Layer 5: Database (source of truth)         │
│ - Azure SQL with read replicas              │
└─────────────────────────────────────────────┘
```

**Cache Key Design:**

```csharp
// Product detail
"product:{id}:v{version}"          // product:123:v5
"product:123:v5" → evict when updated

// Product list (with filters)
"products:category:{cat}:page:{p}" // products:category:laptops:page:1
"products:search:{query}:page:{p}" // products:search:gaming:page:1

// Versioned catalog
"catalog:version" → 42
"catalog:v42:products:1-100"       // Batch cache
```

**Redis Implementation:**

```csharp
public class ProductCacheService
{
    private readonly IDistributedCache _redis;
    private readonly IDatabase _db;
    
    public async Task<Product> GetProductAsync(int id)
    {
        // Get catalog version
        var version = await _redis.GetStringAsync("catalog:version") ?? "1";
        var cacheKey = $"product:{id}:v{version}";
        
        var cached = await _redis.GetStringAsync(cacheKey);
        if (cached != null)
        {
            return JsonSerializer.Deserialize<Product>(cached);
        }
        
        var product = await _db.Products
            .Include(p => p.Category)
            .Include(p => p.Images)
            .FirstOrDefaultAsync(p => p.Id == id);
        
        if (product != null)
        {
            await _redis.SetStringAsync(cacheKey,
                JsonSerializer.Serialize(product),
                new DistributedCacheEntryOptions
                {
                    AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(30)
                });
        }
        
        return product;
    }
    
    // When product updated
    public async Task UpdateProductAsync(Product product)
    {
        await _db.SaveChangesAsync();
        
        // Invalidate cache by incrementing version
        var version = await _redis.StringIncrementAsync("catalog:version");
        
        // Optional: Also invalidate specific key
        await _redis.RemoveAsync($"product:{product.Id}:v{version-1}");
    }
}
```

**Cache Warming (Preload Hot Products):**

```csharp
public class CacheWarmupService : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            // Get top 1000 products by views
            var topProducts = await _db.Products
                .OrderByDescending(p => p.ViewCount)
                .Take(1000)
                .ToListAsync();
            
            foreach (var product in topProducts)
            {
                await _cache.SetStringAsync(
                    $"product:{product.Id}",
                    JsonSerializer.Serialize(product),
                    new DistributedCacheEntryOptions
                    {
                        AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(1)
                    });
            }
            
            // Warm every hour
            await Task.Delay(TimeSpan.FromHours(1), stoppingToken);
        }
    }
}
```

**HTTP Cache Headers:**

```csharp
app.MapGet("/api/products/{id}", async (int id, ProductService service) =>
{
    var product = await service.GetProductAsync(id);
    var etag = $"\"{product.Version}\"";
    
    // Check If-None-Match header
    if (context.Request.Headers["If-None-Match"] == etag)
    {
        return Results.StatusCode(304); // Not Modified
    }
    
    context.Response.Headers.Add("ETag", etag);
    context.Response.Headers.Add("Cache-Control", "private, max-age=60");
    
    return Results.Ok(product);
});
```

**nginx Configuration:**

```nginx
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=product_cache:100m max_size=1g;

location /api/products/ {
    proxy_cache product_cache;
    proxy_cache_valid 200 10m;
    proxy_cache_key "$request_uri";
    
    # Cache even if backend is slow
    proxy_cache_use_stale updating error timeout;
    
    # Add cache status to response
    add_header X-Cache-Status $upstream_cache_status;
    
    proxy_pass http://backend;
}
```

**Monitoring:**

```csharp
// Cache hit metrics
app.Use(async (context, next) =>
{
    var sw = Stopwatch.StartNew();
    await next();
    sw.Stop();
    
    _metrics.RecordValue("cache.response_time", sw.ElapsedMilliseconds);
    _metrics.Increment(context.Response.Headers.ContainsKey("X-Cache-Hit") 
        ? "cache.hits" 
        : "cache.misses");
});
```

**Performance Expectations:**

| Layer | Hit Rate | Response Time |
|-------|---------|---------------|
| Browser | 60% | 0ms (instant) |
| CDN | 80% | 20-50ms |
| nginx | 90% | 50-100ms |
| Redis | 95% | 100-150ms |
| Database | 5% | 150-300ms |

**Cost Optimization:**
- Redis: $200/month (Azure Cache Premium 10GB)
- CDN: $50/month (bandwidth)
- nginx: Free (included with VMs)
- **Total: $250/month to serve 1M products**

---

## 📚 Additional Resources

- [MDN Web Docs - HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP)
- [Chrome DevTools Network Tab](https://developer.chrome.com/docs/devtools/network/)
- [Let's Encrypt](https://letsencrypt.org/)
- [OWASP Secure Headers Project](https://owasp.org/www-project-secure-headers/)

---

**Good luck with your interviews! 🚀**
