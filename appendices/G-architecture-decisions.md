# Appendix G: Architecture Decision Framework

**When to Use What: Comprehensive Comparison of Approaches, Patterns, and Technologies**

This appendix provides decision matrices and comparison frameworks to help you choose the right approach for different scenarios.

---

## 🏗️ Architecture Patterns

### Monolith vs Microservices

| Factor | Monolith | Microservices | Winner |
|--------|----------|---------------|--------|
| **Team Size** | 1-10 developers | 10+ developers | Monolith for small teams |
| **Initial Complexity** | Low | High | Monolith |
| **Scalability** | Vertical scaling | Horizontal per service | Microservices |
| **Deployment** | All-or-nothing | Independent | Microservices |
| **Technology Stack** | Single | Polyglot | Microservices |
| **Testing** | Easier (single process) | Complex (distributed) | Monolith |
| **Data Consistency** | ACID transactions | Eventual consistency | Monolith |
| **Debugging** | Simpler | Complex (distributed tracing needed) | Monolith |
| **Operational Overhead** | Lower | Higher (orchestration, monitoring) | Monolith |
| **Time to Market** | Faster (for MVP) | Slower (infrastructure setup) | Monolith |

**Decision Matrix:**

```
Choose Monolith If:
✅ Small team (< 10 developers)
✅ New product / MVP
✅ Uncertain requirements
✅ Limited ops experience
✅ Tight budget / timeline
✅ Strong consistency required

Choose Microservices If:
✅ Large organization (> 50 developers)
✅ Multiple independent products
✅ Different scaling needs per feature
✅ Polyglot requirements
✅ High availability critical
✅ Established DevOps culture
```

**Recommendation:** Start with a modular monolith, migrate to microservices when you have:
- At least 20-30 developers
- Clear bounded contexts
- Dedicated DevOps team
- Proven scalability bottlenecks

---

## 📝 Architecture Decision Records (ADR)

Documenting architectural decisions is crucial for long-term maintainability. Use this template to record significant choices.

### ADR Template

```markdown
# ADR-001: [Short Title of Decision]

**Status:** [Proposed | Accepted | Deprecated | Superseded]
**Date:** [YYYY-MM-DD]
**Deciders:** [List of people involved]

## Context and Problem Statement
[Describe the context and problem statement, e.g., "We need to choose a message broker for inter-service communication."]

## Decision Drivers
*   [Driver 1, e.g., High throughput required]
*   [Driver 2, e.g., Team familiarity with Azure]
*   [Driver 3, e.g., Cost constraints]

## Considered Options
*   [Option 1, e.g., RabbitMQ]
*   [Option 2, e.g., Azure Service Bus]
*   [Option 3, e.g., Kafka]

## Decision Outcome
Chosen option: **[Option 2: Azure Service Bus]**, because [justification].

### Positive Consequences
*   [Benefit 1, e.g., Managed service reduces ops overhead]
*   [Benefit 2, e.g., Native integration with Azure Functions]

### Negative Consequences
*   [Drawback 1, e.g., Vendor lock-in]
*   [Drawback 2, e.g., Cost scales with message volume]

## Pros and Cons of the Options

### [Option 1]
*   Good, because [argument a]
*   Bad, because [argument b]

### [Option 2]
*   Good, because [argument a]
*   Bad, because [argument b]

### [Option 3]
*   Good, because [argument a]
*   Bad, because [argument b]
```

### Example ADR: Choosing a Database for User Profiles

```markdown
# ADR-005: Use Cosmos DB for User Profiles

**Status:** Accepted
**Date:** 2025-12-04

## Context
We need a scalable database to store user profiles, which have a flexible schema and high read/write throughput requirements.

## Decision
We will use **Azure Cosmos DB (NoSQL API)**.

## Consequences
*   (+) Schema flexibility allows rapid iteration on profile fields.
*   (+) Global distribution enables low-latency access for users worldwide.
*   (-) Higher cost compared to Azure SQL for small datasets.
*   (-) Eventual consistency requires careful handling in the application layer.
```

---

### Layered vs Clean Architecture vs Hexagonal

| Aspect | Layered (N-Tier) | Clean Architecture | Hexagonal (Ports & Adapters) |
|--------|------------------|-------------------|------------------------------|
| **Complexity** | Low | Medium | Medium-High |
| **Testability** | Medium | High | Very High |
| **Dependency Direction** | Top-down | Inward (toward domain) | No framework coupling |
| **Learning Curve** | Easy | Medium | Steep |
| **Best For** | Simple CRUD apps | Domain-rich apps | Long-lived systems |
| **Use Case** | Admin panels, internal tools | E-commerce, booking systems | Enterprise systems |

**Layered Architecture:**
```
Presentation Layer → Business Logic → Data Access → Database
```

**Clean Architecture:**
```
Controllers → Use Cases → Domain Entities → Infrastructure
            (Dependency points inward)
```

**Hexagonal Architecture:**
```
        Ports (Interfaces)
           ↓        ↓
      Domain Core (Business Logic)
           ↑        ↑
    Adapters (Infrastructure)
```

**When to Use:**
- **Layered:** Prototypes, small apps, CRUD-heavy systems
- **Clean:** Medium-to-large business applications with complex logic
- **Hexagonal:** Mission-critical systems requiring high testability and flexibility

---

## 📡 Communication Patterns

### Synchronous vs Asynchronous

| Consideration | Synchronous (REST/gRPC) | Asynchronous (Messaging) |
|---------------|-------------------------|--------------------------|
| **Response Time** | Immediate | Delayed (eventual) |
| **Coupling** | Tight (caller waits) | Loose (fire-and-forget) |
| **Failure Handling** | Immediate error to caller | Retry mechanisms, DLQ |
| **Use Case** | User-facing operations | Background processing, events |
| **Complexity** | Lower | Higher (message broker needed) |
| **Scalability** | Limited by slowest service | High (queue buffering) |
| **Consistency** | Strong | Eventual |
| **Example** | Get product details | Send order confirmation email |

**Decision Tree:**

```
Does the user need immediate response?
├─ YES → Use Synchronous (REST/gRPC)
│   ├─ High throughput needed? → gRPC
│   └─ Simple CRUD? → REST
│
└─ NO → Use Asynchronous (Messaging)
    ├─ Event notification? → Pub/Sub (Topics)
    ├─ Command to single consumer? → Queue
    └─ Data synchronization? → Event Sourcing
```

**Examples:**

| Operation | Pattern | Reason |
|-----------|---------|--------|
| **Get Product Price** | Sync REST | User needs immediate answer |
| **Process Order** | Async Queue | Long-running, can retry |
| **Send Email** | Async Queue | Not user-blocking |
| **Update Inventory** | Sync REST (from UI) + Async Event (between services) | Hybrid approach |
| **Real-time Chat** | WebSocket/SignalR | Bidirectional, low latency |

---

### REST vs gRPC vs GraphQL vs WebSocket

| Feature | REST | gRPC | GraphQL | WebSocket |
|---------|------|------|---------|-----------|
| **Protocol** | HTTP/1.1 | HTTP/2 | HTTP | TCP (Upgrade from HTTP) |
| **Format** | JSON/XML | Protobuf (binary) | JSON | Binary/Text |
| **Performance** | Good | Excellent | Good | Excellent |
| **Browser Support** | Native | Limited (needs proxy) | Native | Native |
| **Streaming** | No (SSE workaround) | Yes (bidirectional) | Subscriptions | Yes (full duplex) |
| **Learning Curve** | Easy | Medium | Medium | Medium |
| **Tooling** | Excellent | Good | Good | Good |
| **Use Case** | Public APIs, CRUD | Internal microservices | Complex queries | Real-time apps |

**When to Use:**

**REST:**
- ✅ Public-facing APIs
- ✅ Simple CRUD operations
- ✅ Caching important
- ✅ Wide client support needed
- ✅ Human-readable responses

**gRPC:**
- ✅ Internal microservice communication
- ✅ High-performance requirements
- ✅ Strong typing needed
- ✅ Streaming data (logs, telemetry)
- ✅ Polyglot environments

**GraphQL:**
- ✅ Complex, nested data fetching
- ✅ Multiple clients with different needs (mobile, web, TV)
- ✅ Avoiding over-fetching
- ✅ Single endpoint for multiple resources

**WebSocket:**
- ✅ Real-time bidirectional communication
- ✅ Chat applications
- ✅ Live dashboards
- ✅ Collaborative editing
- ✅ Gaming

---

## 💾 Data Patterns

### Database per Service vs Shared Database

| Aspect | Database per Service | Shared Database |
|--------|---------------------|-----------------|
| **Autonomy** | High (services independent) | Low (tight coupling) |
| **Consistency** | Eventual | Strong (ACID transactions) |
| **Complexity** | High (saga patterns needed) | Low (simple queries) |
| **Scalability** | High (per service) | Limited (single DB bottleneck) |
| **Cross-service Queries** | Hard (API composition/CQRS) | Easy (JOINs) |
| **Schema Changes** | Independent | Coordinated (risky) |
| **Data Duplication** | Possible | None |
| **Best For** | True microservices | Modular monolith |

**Decision Matrix:**

```
Choose Database per Service If:
✅ True microservices architecture
✅ Independent deployment critical
✅ Different data needs (SQL, NoSQL mix)
✅ Team autonomy important
✅ Can handle eventual consistency

Choose Shared Database If:
✅ Modular monolith
✅ Strong consistency required
✅ Frequent cross-entity queries
✅ Simple reporting needs
✅ Limited ops resources
```

---

### SQL vs NoSQL

| Use Case | SQL (PostgreSQL, SQL Server) | NoSQL (MongoDB, Cosmos DB) |
|----------|------------------------------|----------------------------|
| **Structured data** | ✅ Excellent | ⚠️ Possible |
| **Complex queries** | ✅ JOINs, aggregations | ⚠️ Limited |
| **ACID transactions** | ✅ Full support | ⚠️ Limited (document-level) |
| **Horizontal scalability** | ⚠️ Complex (sharding) | ✅ Built-in |
| **Schema flexibility** | ⚠️ Migrations needed | ✅ Schema-less |
| **Hierarchical data** | ⚠️ Multiple tables | ✅ Nested documents |
| **Read-heavy workloads** | ✅ Indexes | ✅ Fast reads |
| **Write-heavy workloads** | ⚠️ Lock contention | ✅ High throughput |

**Product Catalog Example:**

```sql
-- SQL Approach (Normalized)
SELECT p.Name, p.Price, c.CategoryName
FROM Products p
INNER JOIN Categories c ON p.CategoryId = c.Id;
```

```javascript
// NoSQL Approach (Denormalized)
{
  "productId": "123",
  "name": "Laptop",
  "price": 999.99,
  "category": {
    "id": "456",
    "name": "Electronics"  // Duplicated for speed
  }
}
```

**Choose SQL When:**
- Relationships between entities are critical
- Need complex reporting (JOINs, aggregations)
- Strong consistency is non-negotiable
- Predictable query patterns

**Choose NoSQL When:**
- Massive scale (millions of writes/sec)
- Data model is hierarchical or graph-like
- Schema evolves frequently
- Geographical distribution needed

---

### Caching Strategies

| Pattern | Description | Use Case | Pros | Cons |
|---------|-------------|----------|------|------|
| **Cache-Aside** | App checks cache, loads from DB on miss | Read-heavy | Simple, lazy loading | Cache stampede risk |
| **Read-Through** | Cache automatically loads from DB | Read-heavy with consistent patterns | Transparent | Cache must handle loading |
| **Write-Through** | Write to cache and DB simultaneously | Strong consistency | Always consistent | Higher latency |
| **Write-Behind** | Write to cache, async write to DB | Write-heavy | Fast writes | Data loss risk |
| **Refresh-Ahead** | Proactively refresh before expiry | Predictable access | No cache miss penalty | Wasted refreshes |

**Example: Product Catalog**

```csharp
// Cache-Aside Pattern
public async Task<Product> GetProduct(int id)
{
    var cacheKey = $"product:{id}";
    
    // Try cache first
    var cached = await _cache.GetStringAsync(cacheKey);
    if (cached != null)
        return JsonSerializer.Deserialize<Product>(cached);
    
    // Cache miss - load from database
    var product = await _context.Products.FindAsync(id);
    
    // Store in cache
    await _cache.SetStringAsync(cacheKey, 
        JsonSerializer.Serialize(product),
        new DistributedCacheEntryOptions 
        { 
            AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(10) 
        });
    
    return product;
}
```

**Decision Matrix:**

| Cache Invalidation Scenario | Best Strategy |
|------------------------------|---------------|
| Rarely changing data (products) | Cache-Aside with long TTL |
| Frequently updated (inventory) | Write-Through or short TTL |
| High write volume (analytics) | Write-Behind |
| Predictable access (homepage) | Refresh-Ahead |

---

## 🔄 State Management (Frontend)

### Component State vs Service vs NgRx

| Scenario | Component State | Service (RxJS) | NgRx |
|----------|----------------|----------------|------|
| **Single component** | ✅ Perfect | ⚠️ Overkill | ❌ Overkill |
| **Parent-child components** | ✅ @Input/@Output | ⚠️ Consider service | ❌ Too complex |
| **Sibling components** | ❌ Difficult | ✅ Ideal | ⚠️ Consider |
| **Global state (auth)** | ❌ Not appropriate | ✅ Simple cases | ✅ Complex apps |
| **Time-travel debugging** | ❌ Not possible | ❌ Not possible | ✅ Redux DevTools |
| **Predictability** | Low | Medium | High |
| **Boilerplate** | None | Low | High |
| **Learning curve** | Easy | Easy | Steep |

**Decision Tree:**

```
Is state used in only one component?
├─ YES → Component State (private property)
│
└─ NO → Is it used by parent-child components?
    ├─ YES → @Input/@Output or Service
    │
    └─ NO → Is it global or complex?
        ├─ Simple (auth token) → Service with BehaviorSubject
        └─ Complex (e-commerce cart) → NgRx Store
```

**Examples:**

```typescript
// 1. Component State - Form input
@Component({...})
export class LoginComponent {
  username = '';  // Simple component state
  password = '';
}

// 2. Service State - Shopping cart
@Injectable()
export class CartService {
  private cartSubject = new BehaviorSubject<CartItem[]>([]);
  cart$ = this.cartSubject.asObservable();
  
  addItem(item: CartItem) {
    const current = this.cartSubject.value;
    this.cartSubject.next([...current, item]);
  }
}

// 3. NgRx - Complex app-wide state
// actions/cart.actions.ts
export const addToCart = createAction('[Cart] Add Item', props<{item: CartItem}>());

// reducers/cart.reducer.ts
export const cartReducer = createReducer(
  initialState,
  on(addToCart, (state, { item }) => ({
    ...state,
    items: [...state.items, item]
  }))
);
```

---

## 🔐 Authentication Patterns

### JWT vs Session Cookies vs OAuth2

| Aspect | JWT | Session Cookies | OAuth2 (with provider) |
|--------|-----|-----------------|------------------------|
| **Stateless** | ✅ Yes | ❌ No (server session) | ⚠️ Depends on implementation |
| **Scalability** | ✅ High | ⚠️ Sticky sessions needed | ✅ High |
| **Token Size** | ⚠️ Large (in every request) | ✅ Small (session ID) | ⚠️ Large |
| **Revocation** | ❌ Hard (need refresh tokens) | ✅ Easy (delete session) | ✅ Easy (revoke token) |
| **Cross-domain** | ✅ Works well | ⚠️ SameSite restrictions | ✅ Designed for it |
| **Mobile Apps** | ✅ Ideal | ❌ Not ideal | ✅ Standard approach |
| **Complexity** | Low | Low | High |
| **Use Case** | APIs, microservices | Traditional web apps | Third-party login |

**When to Use:**

**JWT:**
```csharp
// Stateless API authentication
app.UseAuthentication(); // Validates JWT on every request
// No database lookup needed for authorization
```
- ✅ Microservices (no shared session store)
- ✅ Mobile apps
- ✅ Server-to-server communication
- ❌ Don't use for long-lived sessions (can't revoke easily)

**Session Cookies:**
```csharp
// Stateful web app
builder.Services.AddSession();
app.UseSession();
// Session data stored in Redis or SQL Server
```
- ✅ Traditional server-rendered web apps
- ✅ Need immediate revocation
- ✅ Admin panels
- ❌ Don't use for microservices (requires shared session store)

**OAuth2:**
```csharp
// Third-party authentication
builder.Services.AddAuthentication()
    .AddGoogle(options => {...})
    .AddMicrosoft(options => {...});
```
- ✅ "Sign in with Google/Microsoft/GitHub"
- ✅ API access to third-party services
- ✅ Delegated authorization
- ❌ Don't use if you need full control over user data

---

## 🚀 Deployment Strategies

### Docker Compose vs Kubernetes vs Serverless

| Factor | Docker Compose | Kubernetes (AKS) | Serverless (Functions) |
|--------|----------------|------------------|------------------------|
| **Use Case** | Local dev, small deployments | Production microservices | Event-driven, sporadic workloads |
| **Complexity** | Low | High | Low |
| **Scaling** | Manual | Auto-scaling | Auto-scaling |
| **Cost** | Low (single VM) | Medium-High | Pay-per-use |
| **Monitoring** | Basic | Advanced (built-in) | Managed |
| **Orchestration** | None | Full (healing, rolling updates) | Managed |
| **Learning Curve** | Easy | Steep | Easy |

**Decision Matrix:**

```
What's your application profile?

Long-running services with persistent connections?
├─ Small scale (1-10 containers) → Docker Compose on VM
├─ Medium scale (10-100 containers) → Azure Container Apps
└─ Large scale (100+ containers) → Kubernetes (AKS)

Event-driven, short-lived tasks?
├─ < 5 min execution → Azure Functions (Serverless)
└─ > 5 min execution → Container Jobs (Azure Container Apps)

Scheduled batch jobs?
└─ Azure Functions with Timer Trigger or Azure Batch
```

---

## 📊 Summary Decision Matrix

| Question | Answer | Recommendation |
|----------|--------|----------------|
| New project? | Yes | **Start with modular monolith** |
| Team > 20 people? | Yes | **Consider microservices** |
| Need immediate response? | Yes | **Use sync (REST/gRPC)** |
| Background task? | Yes | **Use async (queues)** |
| Strong consistency? | Yes | **Use SQL + transactions** |
| Massive scale? | Yes | **Use NoSQL + eventual consistency** |
| Simple CRUD? | Yes | **Use layered architecture** |
| Complex business logic? | Yes | **Use clean architecture** |
| Public API? | Yes | **Use REST** |
| Internal services? | Yes | **Use gRPC** |
| Mobile app auth? | Yes | **Use JWT** |
| Admin panel auth? | Yes | **Use session cookies** |
| Local dev? | Yes | **Use Docker Compose** |
| Production at scale? | Yes | **Use Kubernetes** |

---

## 🎯 The Golden Rule

**"Choose the simplest solution that solves your current problem, with a path to scale when needed."**

Start simple:
1. Modular monolith with clean architecture
2. SQL database with proper indexes
3. Docker Compose for local development
4. Session-based auth for web, JWT for APIs
5. Synchronous communication (REST)

Scale when you have real problems:
1. Extract microservices when team grows or bottlenecks appear
2. Add caching when database becomes a bottleneck
3. Introduce messaging when async becomes critical
4. Move to Kubernetes when Docker Compose can't handle load
5. Consider NoSQL when SQL can't scale for specific use cases

---

**Remember:** Every architecture decision is a trade-off. There's no "best" solution, only "best for your context."
