# Interviews – Chapter 3: Deployment Infrastructure – Web Servers & Reverse Proxies

**Chapter Reference:** [Chapter 3 - Deployment Infrastructure](../chapters/part-01-foundations/ch03-deployment-infrastructure.md)  
**Labs:** Lab 04-09 (Kestrel, nginx, Production Deployment, API Gateway, Monitoring)

---

## 📚 Topics Covered
- Web servers (Kestrel, IIS, nginx, Apache)
- Reverse proxy architecture
- SSL/TLS termination
- Load balancing strategies
- Production deployment patterns
- Zero-downtime deployments
- Monitoring and observability

---

## 🟢 Junior Level Questions

### Q1: What is Kestrel and when do you use it?

**Difficulty:** 🟢 Junior

**Answer:**
Kestrel is the built-in, cross-platform web server for ASP.NET Core applications. It's written in C# and runs on Windows, Linux, and macOS.

**When to use:**
- ✅ **Always** for running .NET Core applications (it's built-in)
- ✅ Development (fast inner loop with hot reload)
- ✅ Production (behind a reverse proxy like nginx)
- ✅ Docker containers (lightweight and containerization-friendly)
- ✅ Cloud deployments (Azure Container Apps, AWS ECS)

**Key Features:**
- Fast and lightweight
- HTTP/1.1, HTTP/2, HTTP/3 support
- WebSocket support
- Cross-platform

**Example:**
```csharp
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapGet("/", () => "Hello from Kestrel!");
app.Run(); // Kestrel starts listening
```

**Pro Tip:** While Kestrel CAN serve production traffic alone, it's best practice to put it behind nginx/IIS for SSL termination, load balancing, and static file serving.

---

### Q2: Why do we need a reverse proxy in front of Kestrel?

**Difficulty:** 🟢 Junior

**Answer:**
A reverse proxy (like nginx or IIS) provides critical features that Kestrel doesn't handle as efficiently:

**Key Reasons:**

| Feature | Without Reverse Proxy | With nginx/IIS |
|---------|----------------------|----------------|
| **SSL/TLS** | Manual cert management | Automated with Let's Encrypt |
| **Load Balancing** | Single instance | Distribute across multiple instances |
| **Static Files** | Kestrel serves (slower) | nginx serves 3x faster |
| **Security** | Backend exposed | Backend hidden, DDoS protection |
| **Zero Downtime** | Restarts cause downtime | Update instances one at a time |
| **Caching** | Must implement in code | Built-in response caching |

**Architecture:**
```
Internet → nginx (HTTPS :443) → Kestrel instances (HTTP :5000, :5001, :5002)
```

**STAR Example:**
> **Situation:** Our API was directly exposed to the internet without a reverse proxy.
> 
> **Task:** Improve security and add SSL without changing application code.
> 
> **Action:** 
> - Set up nginx as reverse proxy
> - Configured Let's Encrypt for SSL with auto-renewal
> - Load balanced across 3 Kestrel instances
> 
> **Result:** Achieved 99.9% uptime, automated SSL renewal, and improved response time by 30% with nginx caching.

---

### Q3: What's the difference between a web server and an application server?

**Difficulty:** 🟢 Junior

**Answer:**

| Aspect | Web Server | Application Server |
|--------|------------|-------------------|
| **Purpose** | Serve static files, proxy requests | Execute application code |
| **Examples** | nginx, Apache, IIS | Kestrel, Tomcat, Uvicorn |
| **Handles** | HTTP requests, static files | Business logic, database calls |
| **Runs Code?** | No (just forwards) | Yes (executes your app) |
| **Use Case** | Reverse proxy, load balancer | Run .NET/Java/Python apps |

**Key Insight:**
- **Kestrel** = Application server (runs your .NET code)
- **nginx** = Web server / Reverse proxy (forwards to Kestrel)

**In Production:**
```mermaid
graph LR
    A[Client] -->|HTTPS| B[nginx<br/>Web Server]
    B -->|HTTP| C[Kestrel<br/>Application Server]
    C -->|SQL| D[(Database)]
```

---

### Q4: How do you configure Kestrel to use HTTPS?

**Difficulty:** 🟢 Junior

**Answer:**

**Option 1: In appsettings.json**
```json
{
  "Kestrel": {
    "Endpoints": {
      "Http": {
        "Url": "http://0.0.0.0:5000"
      },
      "Https": {
        "Url": "https://0.0.0.0:5001",
        "Certificate": {
          "Path": "certificate.pfx",
          "Password": "your_password"
        }
      }
    }
  }
}
```

**Option 2: In Program.cs**
```csharp
builder.WebHost.ConfigureKestrel(options =>
{
    options.ListenAnyIP(5000); // HTTP
    options.ListenAnyIP(5001, listenOptions =>
    {
        listenOptions.UseHttps("certificate.pfx", "password");
    });
});
```

**Option 3: Use Development Certificate**
```bash
dotnet dev-certs https --trust
dotnet run --urls "https://localhost:5001"
```

**Common Mistake:** Forgetting to trust the certificate, leading to browser warnings.

---

## 🟡 Mid-Level Questions

### Q5: Explain the difference between InProcess and OutOfProcess hosting in IIS.

**Difficulty:** 🟡 Mid-Level

**Answer:**

| Aspect | InProcess | OutOfProcess |
|--------|-----------|--------------|
| **Process** | Runs inside IIS worker process (w3wp.exe) | Runs in separate Kestrel process |
| **Performance** | ⚡ Faster (no inter-process overhead) | Slightly slower (proxy overhead) |
| **Isolation** | Less isolated | More isolated |
| **Debugging** | Harder to attach debugger | Easier debugging |
| **Crash Impact** | Can affect other apps in same pool | Isolated crash |
| **Default** | Yes (recommended) | No |

**Configuration (web.config):**
```xml
<aspNetCore hostingModel="inprocess">  <!-- or "outofprocess" -->
  <processPath>dotnet</processPath>
  <arguments>.\MyApp.dll</arguments>
</aspNetCore>
```

**When to use OutOfProcess:**
- Development/debugging (easier to attach debugger)
- Running multiple .NET versions on same server
- Need process isolation for stability

**STAR Example:**
> **Situation:** Production app was crashing and taking down other apps in the same IIS app pool.
> 
> **Task:** Isolate the failing application without migrating off IIS.
> 
> **Action:** Changed hosting model from InProcess to OutOfProcess in web.config, giving the app its own Kestrel process.
> 
> **Result:** App crashes no longer affected other applications; easier to debug with process isolation.

---

### Q6: How do you achieve zero-downtime deployments?

**Difficulty:** 🟡 Mid-Level

**Answer:**

**Strategy 1: Rolling Deployment (with nginx)**
```bash
# Setup: nginx load balances [Instance1, Instance2, Instance3]

# Step 1: Deploy to Instance1
systemctl stop instance1
# Update code
systemctl start instance1
# nginx auto-detects Instance1 back online

# Step 2: Repeat for Instance2, Instance3
```

**nginx configuration:**
```nginx
upstream backend {
    server localhost:5000 max_fails=3 fail_timeout=30s;
    server localhost:5001 max_fails=3 fail_timeout=30s;
    server localhost:5002 max_fails=3 fail_timeout=30s;
}
```

**Strategy 2: Blue-Green Deployment**
```
Blue environment (v1.0):  Currently serving 100% traffic
Green environment (v1.1): New version deployed, tested

Switch traffic: Blue → Green (instant cutover)
Keep Blue as rollback: If issues, switch back
```

**Strategy 3: Canary Deployment**
```
Old version: 90% traffic
New version: 10% traffic (canary)

Monitor errors, latency
If good → Increase to 50%, then 100%
If bad → Rollback immediately
```

**Key Requirements:**
- Health check endpoints
- Load balancer health probes
- Graceful shutdown (finish in-flight requests)
- Database backward compatibility

**STAR Example:**
> **Situation:** Deployments required 5-minute downtime during business hours.
> 
> **Task:** Implement zero-downtime deployments.
> 
> **Action:**
> - Set up nginx with 3 Kestrel instances
> - Implemented health checks at `/health`
> - Created rolling deployment script
> - Added 30-second graceful shutdown
> 
> **Result:** Achieved zero-downtime deployments; updated production 3x/day with no customer impact.

---

### Q7: What are the different load balancing strategies in nginx?

**Difficulty:** 🟡 Mid-Level

**Answer:**

**1. Round-Robin (Default)**
```nginx
upstream backend {
    server localhost:5000;
    server localhost:5001;
    server localhost:5002;
}
# Request 1 → 5000, Request 2 → 5001, Request 3 → 5002, repeat
```
**Use when:** All servers have equal capacity

**2. Least Connections**
```nginx
upstream backend {
    least_conn;
    server localhost:5000;
    server localhost:5001;
    server localhost:5002;
}
# Routes to server with fewest active connections
```
**Use when:** Requests have varying processing times

**3. IP Hash (Sticky Sessions)**
```nginx
upstream backend {
    ip_hash;
    server localhost:5000;
    server localhost:5001;
    server localhost:5002;
}
# Same client IP always goes to same server
```
**Use when:** Session state is stored in-memory (not recommended for microservices)

**4. Weighted Round-Robin**
```nginx
upstream backend {
    server localhost:5000 weight=3;  # 60% traffic
    server localhost:5001 weight=2;  # 40% traffic
    server localhost:5002 weight=1;  # 20% traffic (backup)
}
```
**Use when:** Servers have different capacities

**5. Health Check with Backup**
```nginx
upstream backend {
    server localhost:5000 max_fails=3 fail_timeout=30s;
    server localhost:5001 max_fails=3 fail_timeout=30s;
    server localhost:5002 backup;  # Only used if others fail
}
```
**Use when:** You want automatic failover

**Comparison:**

| Strategy | Session Affinity | Good For | Cons |
|----------|-----------------|----------|------|
| Round-Robin | No | Stateless apps | Ignores server load |
| Least Conn | No | Long-running requests | Slight overhead |
| IP Hash | Yes | Legacy session state | No failover flexibility |
| Weighted | No | Mixed server sizes | Manual tuning |

---

### Q8: How do you serve an Angular SPA with nginx?

**Difficulty:** 🟡 Mid-Level

**Answer:**

**Challenge:** Angular uses client-side routing. If user navigates to `/products/123` and refreshes, nginx needs to serve `index.html`, not return 404.

**Solution: try_files with fallback**

```nginx
server {
    listen 443 ssl http2;
    server_name example.com;
    root /var/www/angular-app/dist;
    index index.html;

    # Client-side routing fallback
    location / {
        try_files $uri $uri/ /index.html;
        
        # Disable caching for index.html
        add_header Cache-Control "no-cache, must-revalidate";
    }

    # Cache static assets (JS, CSS, images)
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Enable gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml;
}
```

**Key Points:**
1. **try_files $uri $uri/ /index.html** - Try file, then directory, then fallback to index.html
2. **Cache assets for 1 year** - Bundle names have hashes (e.g., `main.abc123.js`)
3. **No-cache for index.html** - Always fetch latest (points to new bundle hashes)
4. **gzip compression** - Reduce file sizes by 70%

**Common Mistakes:**
- ❌ Caching index.html (users get old version)
- ❌ Not configuring try_files (404 on refresh)
- ❌ Not enabling gzip (slower page loads)

---

## 🔴 Senior Level Questions

### Q9: Your API is slow under load. Walk me through your debugging process.

**Difficulty:** 🔴 Senior

**Answer:**

**Step 1: Identify the Symptom**
```bash
# Check response times
curl -w "@curl-format.txt" -o /dev/null -s "https://api.com/products"

# Monitor with Application Insights
# Look for: P95 latency, error rate, throughput
```

**Step 2: Check Infrastructure**
```bash
# CPU, memory, disk I/O
top
htop
df -h

# Network latency
ping api.com
traceroute api.com

# Check load balancer
sudo systemctl status nginx
sudo tail -f /var/log/nginx/access.log
```

**Step 3: Profile the Application**
```csharp
// Add logging with timings
using var activity = Activity.StartActivity("GetProducts");
var stopwatch = Stopwatch.StartNew();

var products = await _db.Products.ToListAsync();
_logger.LogInformation("DB query took {ElapsedMs}ms", stopwatch.ElapsedMilliseconds);
```

**Step 4: Database Analysis**
```sql
-- Check for N+1 queries (Entity Framework)
SELECT * FROM Products;
SELECT * FROM Categories WHERE ProductId = 1;
SELECT * FROM Categories WHERE ProductId = 2;
-- Fix: Use .Include(p => p.Categories)

-- Check missing indexes
EXEC sp_BlitzIndex;
```

**Step 5: Common Culprits**

| Issue | Symptom | Solution |
|-------|---------|----------|
| **N+1 Queries** | Many small DB calls | Eager loading with `.Include()` |
| **Missing Indexes** | Full table scans | Add index on foreign keys |
| **Synchronous I/O** | Thread pool starvation | Use `async/await` everywhere |
| **Memory Leaks** | Increasing memory | Dispose `DbContext`, use `using` |
| **Large Responses** | Slow network transfer | Pagination, compression |
| **No Caching** | Repeated DB calls | Redis for read-heavy data |

**STAR Example:**
> **Situation:** API response time spiked from 200ms to 2 seconds during peak hours.
> 
> **Task:** Identify root cause and fix within 1 hour.
> 
> **Action:**
> 1. Checked Application Insights → Found `/products` endpoint slow
> 2. Enabled EF Core logging → Saw 100+ SELECT queries (N+1 problem)
> 3. Added `.Include(p => p.Category).Include(p => p.Reviews)`
> 4. Added Redis caching for product list (TTL: 5 minutes)
> 
> **Result:** Response time dropped to 150ms, database load reduced by 60%, handled 3x traffic.

---

### Q10: How do you implement rate limiting to prevent API abuse?

**Difficulty:** 🔴 Senior

**Answer:**

**Strategy 1: nginx Rate Limiting**
```nginx
# Define rate limit zone (10MB memory, 10 req/sec per IP)
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;

server {
    location /api/ {
        # Apply rate limit with burst
        limit_req zone=api_limit burst=20 nodelay;
        
        # Return 429 Too Many Requests if exceeded
        limit_req_status 429;
        
        proxy_pass http://backend;
    }
}
```

**Strategy 2: ASP.NET Core Middleware**
```csharp
builder.Services.AddRateLimiter(options =>
{
    options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(context =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: context.Request.Headers["X-Api-Key"].ToString(),
            factory: partition => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 100,
                Window = TimeSpan.FromMinutes(1),
                QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
                QueueLimit = 10
            }));
});

app.UseRateLimiter();
```

**Strategy 3: API Gateway (YARP)**
```json
{
  "ReverseProxy": {
    "Routes": {
      "api-route": {
        "RateLimitPolicy": "fixed-window"
      }
    }
  },
  "RateLimitPolicies": {
    "fixed-window": {
      "Window": "1m",
      "PermitLimit": 100
    }
  }
}
```

**Strategy 4: Distributed Rate Limiting (Redis)**
```csharp
public async Task<bool> IsAllowedAsync(string key, int limit, TimeSpan window)
{
    var redisKey = $"rate_limit:{key}";
    var count = await _redis.StringIncrementAsync(redisKey);
    
    if (count == 1)
    {
        await _redis.KeyExpireAsync(redisKey, window);
    }
    
    return count <= limit;
}
```

**Comparison:**

| Approach | Pros | Cons | Best For |
|----------|------|------|----------|
| **nginx** | Fast, no code changes | Limited flexibility | Simple per-IP limits |
| **.NET Middleware** | Flexible, custom rules | Per-instance (not distributed) | Single-server deployments |
| **API Gateway** | Centralized | Added latency | Microservices |
| **Redis** | Distributed, scalable | Requires Redis | Multi-instance, high scale |

**Response to Client:**
```json
HTTP/1.1 429 Too Many Requests
Retry-After: 60
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1638360000

{
  "error": "Rate limit exceeded",
  "message": "Try again in 60 seconds"
}
```

---

### Q11: Design a deployment strategy for a microservices architecture with 10 services.

**Difficulty:** 🔴 Senior / 🟣 Architect

**Answer:**

**Requirements Analysis:**
- 10 independent services
- Different release cycles
- Zero-downtime deployments
- Rollback capability
- Cost-effective

**Architecture:**

```
┌─────────────────────────────────────────────────┐
│            API Gateway / Ingress                │
│         (nginx / Azure App Gateway)             │
└──────────────┬──────────────────────────────────┘
               │
    ┌──────────┼──────────┬──────────┬────────────┐
    │          │          │          │            │
┌───▼───┐  ┌──▼───┐  ┌───▼───┐  ┌──▼───┐   ┌────▼────┐
│Service│  │Service│  │Service│  │Service│   │Service │
│  01   │  │  02   │  │  03   │  │  04   │   │   05   │
│ (3x)  │  │ (2x)  │  │ (2x)  │  │ (1x)  │   │  (3x)  │
└───┬───┘  └───┬──┘  └───┬───┘  └───┬──┘   └────┬────┘
    │          │          │          │            │
    └──────────┴──────────┴──────────┴────────────┘
                         │
                 ┌───────▼───────┐
                 │   Shared      │
                 │   Services    │
                 │ (DB, Cache)   │
                 └───────────────┘
```

**Deployment Strategy:**

**1. Containerization**
- Each service gets own Dockerfile
- Multi-stage builds for optimization
- Store images in Azure Container Registry

**2. Orchestration (Kubernetes or Azure Container Apps)**

**Option A: Kubernetes (AKS)**
```yaml
# per-service deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: product-service
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1        # Add 1 new pod first
      maxUnavailable: 0  # Keep all old pods until new ready
  template:
    spec:
      containers:
      - name: product-api
        image: acr.azurecr.io/product-service:v1.2.3
        livenessProbe:
          httpGet:
            path: /health
            port: 5000
        readinessProbe:
          httpGet:
            path: /ready
            port: 5000
```

**Option B: Azure Container Apps (Simpler)**
```bash
az containerapp create \
  --name product-service \
  --resource-group myapp-rg \
  --environment myapp-env \
  --image acr.azurecr.io/product-service:v1.2.3 \
  --min-replicas 2 \
  --max-replicas 10 \
  --cpu 0.5 --memory 1.0Gi
```

**3. CI/CD Pipeline (GitHub Actions)**

```yaml
# .github/workflows/product-service.yml
name: Product Service CD

on:
  push:
    branches: [main]
    paths:
      - 'services/product-service/**'

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Build Docker Image
        run: |
          docker build -t acr.azurecr.io/product-service:${{ github.sha }} \
            ./services/product-service
      
      - name: Push to ACR
        run: |
          az acr login --name myacr
          docker push acr.azurecr.io/product-service:${{ github.sha }}
      
      - name: Deploy to AKS (Rolling Update)
        run: |
          kubectl set image deployment/product-service \
            product-api=acr.azurecr.io/product-service:${{ github.sha }}
          kubectl rollout status deployment/product-service
      
      - name: Rollback on Failure
        if: failure()
        run: kubectl rollout undo deployment/product-service
```

**4. Deployment Order (Dependency Management)**
```
Phase 1: Deploy infrastructure services
  - Database migrations
  - Cache (Redis)
  
Phase 2: Deploy core services
  - Authentication Service
  - User Service
  
Phase 3: Deploy business services (parallel)
  - Product Service
  - Order Service
  - Inventory Service
  - Payment Service
  
Phase 4: Deploy edge services
  - API Gateway
  - Frontend SPA
```

**5. Monitoring & Validation**
```csharp
// Health check endpoint (every service)
app.MapHealthChecks("/health", new HealthCheckOptions
{
    ResponseWriter = async (context, report) =>
    {
        context.Response.ContentType = "application/json";
        var result = JsonSerializer.Serialize(new
        {
            status = report.Status.ToString(),
            checks = report.Entries.Select(e => new
            {
                name = e.Key,
                status = e.Value.Status.ToString(),
                duration = e.Value.Duration.TotalMilliseconds
            })
        });
        await context.Response.WriteAsync(result);
    }
});
```

**Key Decisions:**

| Decision | Choice | Rationale |
|----------|--------|-----------|
| **Orchestration** | AKS or Container Apps | Container Apps simpler for <20 services, AKS for complex |
| **Deployment** | Rolling update | Zero downtime, gradual rollout |
| **Rollback** | Automated on health check fail | Fast recovery |
| **Scaling** | Horizontal pod autoscaling | Handle traffic spikes |
| **Monitoring** | Application Insights + Prometheus | Unified observability |

---

## 🟣 Architect Level Questions

### Q12: Design a global, multi-region deployment architecture for high availability.

**Difficulty:** 🟣 Architect

**Answer:**

**Requirements:**
- 99.99% uptime (52 minutes downtime/year)
- Multi-region (US, EU, Asia)
- Active-active (traffic in all regions)
- Global load balancing
- Data consistency
- Disaster recovery

**Architecture:**

```
                    ┌─────────────────────┐
                    │   Azure Front Door  │
                    │  (Global CDN + LB)  │
                    └──────────┬──────────┘
                               │
          ┌────────────────────┼────────────────────┐
          │                    │                    │
┌─────────▼─────────┐  ┌──────▼──────┐  ┌─────────▼─────────┐
│   US East         │  │  EU West    │  │  Asia Pacific     │
│ (Primary Region)  │  │  (Region 2) │  │  (Region 3)       │
├───────────────────┤  ├─────────────┤  ├───────────────────┤
│ App Gateway       │  │ App Gateway │  │ App Gateway       │
│ AKS Cluster (3x)  │  │ AKS (2x)    │  │ AKS (2x)          │
│ Redis Cache       │  │ Redis Cache │  │ Redis Cache       │
│ SQL (Primary)     │  │ SQL (Replica)│ │ SQL (Replica)     │
│ Cosmos DB (R/W)   │  │ Cosmos (R/W)│  │ Cosmos (R/W)      │
└───────────────────┘  └─────────────┘  └───────────────────┘
         │                    │                    │
         └────────────────────┼────────────────────┘
                              │
                    ┌─────────▼─────────┐
                    │  Shared Services  │
                    │ - Traffic Manager │
                    │ - Key Vault (geo) │
                    │ - Log Analytics   │
                    └───────────────────┘
```

**Key Components:**

**1. Global Load Balancing**
- **Azure Front Door:** CDN + WAF + SSL offload + health-based routing
- Routes users to nearest healthy region
- Automatic failover if region down

**2. Regional Deployment**
```yaml
# Each region has identical infrastructure
- API Gateway (Azure App Gateway with WAF)
- AKS cluster (3+ nodes for HA)
- Redis Cache (Premium with geo-replication)
- Azure SQL (with read replicas in other regions)
- Cosmos DB (multi-region write enabled)
```

**3. Data Strategy**

**For SQL (relational data):**
- **Active-Passive:** Primary in US, read replicas in EU/Asia
- **Async replication:** <5 sec lag
- **Failover:** Azure SQL automatic failover groups

**For Cosmos DB (NoSQL):**
- **Active-Active:** Multi-region write
- **Strong consistency** for critical data (orders, payments)
- **Eventual consistency** for reads (product catalog)

**For Cache:**
- **Per-region cache:** Redis Premium with geo-replication
- **Cache-aside pattern:** Populate from database
- **TTL:** 5-15 minutes based on data type

**4. Deployment Process**

```
Step 1: Deploy to US East (canary 10%)
  ↓
Validation: Check error rate, latency
  ↓
Step 2: Roll out US East (100%)
  ↓
Step 3: Deploy EU West (canary 10%)
  ↓
Step 4: Deploy Asia Pacific (canary 10%)
  ↓
Final: All regions at 100%

Rollback: If errors, DNS change to previous version
```

**5. Disaster Recovery**

| Scenario | RTO | RPO | Recovery Plan |
|----------|-----|-----|---------------|
| **Region Outage** | <5 min | 0 | Front Door auto-routes to healthy region |
| **Database Failure** | <30 min | <5 sec | SQL failover group automatic |
| **AKS Cluster Down** | <2 min | 0 | Deploy to standby cluster |
| **Complete Region Loss** | <1 hour | <5 min | Manual failover + data restore |

**6. Cost Optimization**

| Resource | US East | EU West | Asia Pacific | Rationale |
|----------|---------|---------|--------------|-----------|
| **AKS Nodes** | 10 nodes | 6 nodes | 6 nodes | 50% of traffic in US |
| **SQL** | Business Critical | General Purpose | General Purpose | Primary in US, replicas elsewhere |
| **Redis** | Premium P3 | Premium P2 | Premium P2 | More cache in US |

**7. Monitoring & Observability**

```csharp
// Distributed tracing with correlation ID
app.Use(async (context, next) =>
{
    var correlationId = context.Request.Headers["X-Correlation-ID"].FirstOrDefault() 
        ?? Guid.NewGuid().ToString();
    
    context.Response.Headers.Add("X-Correlation-ID", correlationId);
    context.Response.Headers.Add("X-Region", Environment.GetEnvironmentVariable("REGION"));
    
    using (LogContext.PushProperty("CorrelationId", correlationId))
    using (LogContext.PushProperty("Region", Environment.GetEnvironmentVariable("REGION")))
    {
        await next();
    }
});
```

**Key Metrics:**
- **Latency by region:** P50, P95, P99
- **Error rate by region:** <0.1%
- **Traffic distribution:** US 50%, EU 30%, Asia 20%
- **Failover time:** <5 minutes
- **Data replication lag:** <5 seconds

**Cost Estimate (Monthly):**
- Compute (AKS): $5,000
- Database (SQL + Cosmos): $3,000
- Networking (Front Door, bandwidth): $2,000
- Cache (Redis): $1,000
- Monitoring (App Insights): $500
- **Total:** ~$11,500/month for global HA

**STAR Example:**
> **Situation:** Single-region deployment caused 4-hour outage when Azure datacenter had network issues.
> 
> **Task:** Design multi-region architecture with <99.99% uptime SLA.
> 
> **Action:**
> - Deployed to 3 regions (US, EU, Asia)
> - Used Azure Front Door for global load balancing
> - Configured SQL with automatic failover groups
> - Implemented Cosmos DB multi-region write
> - Set up regional health checks and auto-failover
> 
> **Result:** Achieved 99.995% uptime over 6 months; survived 2 regional outages with <2 min customer impact; reduced P95 latency by 40% for international users.

---

## 📚 Additional Topics to Study

- [ ] Certificate management (Let's Encrypt automation)
- [ ] API Gateway patterns (YARP, Ocelot)
- [ ] Container orchestration (Kubernetes, Docker Swarm)
- [ ] Service mesh (Istio, Linkerd, Dapr)
- [ ] Infrastructure as Code (Bicep, Terraform)
- [ ] Observability (OpenTelemetry, Grafana, Prometheus)
- [ ] Security (WAF, DDoS protection, secrets management)
- [ ] Performance testing (k6, JMeter, load testing)

---

## 🎯 Common Interview Mistakes to Avoid

1. ❌ **Not explaining trade-offs** - Always discuss pros/cons of decisions
2. ❌ **Skipping monitoring** - Show you think about production operations
3. ❌ **Over-engineering** - Start simple, explain when you'd add complexity
4. ❌ **Ignoring costs** - Mention cost implications of architecture choices
5. ❌ **No real examples** - Always have STAR stories ready

---

## ✅ Interview Preparation Checklist

- [ ] Read [Chapter 3 - Deployment Infrastructure](../chapters/part-01-foundations/ch03-deployment-infrastructure.md)
- [ ] Complete [Lab 04 - Kestrel Configuration](../labs/lab-04-kestrel-configuration/README.md)
- [ ] Complete [Lab 05 - nginx Reverse Proxy](../labs/lab-05-nginx-reverse-proxy/README.md)
- [ ] Complete [Lab 06 - Full Production Deployment](../labs/lab-06-full-production-deployment/README.md)
- [ ] Practice 3 STAR stories related to deployment issues
- [ ] Review nginx and Kestrel configuration files
- [ ] Understand load balancing strategies
- [ ] Practice whiteboarding deployment architectures

---

**Good luck with your interviews! 🚀**
