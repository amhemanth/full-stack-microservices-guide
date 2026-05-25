# Lab 36: Caching with Redis

## 🧐 Scenario
Every time a user views a product, we query the database.
If we have 10,000 users viewing the same "iPhone 15" page, that's 10,000 database queries.
This is slow and expensive.
Since product details don't change often, we can store them in a **Cache** (Redis).
*   **First Request:** Query DB -> Store in Cache -> Return.
*   **Subsequent Requests:** Return from Cache (Fast!).

## 🎯 Goal
By the end of this lab, you will:
1.  Run **Redis** in Docker.
2.  Implement the **Cache-Aside Pattern** in `Catalog.API`.
3.  Use `IDistributedCache` to store and retrieve data.

## 🏗️ Architecture

```mermaid
graph LR
    Client -->|GET /products/1| API[Catalog API]
    API -->|1. Check| Redis[(Redis Cache)]
    Redis -->>|Miss| API
    API -->|2. Query| DB[(Database)]
    DB -->>|Result| API
    API -->|3. Set| Redis
    API -->>|Return| Client
```

## ⏱️ Estimated Time: 45 Minutes

---

## 🚀 Step 1: Setup
1.  Copy the `solution` from Lab 31 (CQRS).
    *   *We are using the CQRS version because it's easy to decorate the Query Handler.*
2.  Ensure Docker is running.

## 💻 Step 2: Start Redis
Run the following command to start a Redis container:

```bash
docker run -d --name my-redis -p 6379:6379 redis
```

## 💻 Step 3: Install Redis Package
Run the following command in the `Catalog.API` folder:

```bash
dotnet add package Microsoft.Extensions.Caching.StackExchangeRedis
```

## 💻 Step 4: Register Redis (Program.cs)
Open `Catalog.API/Program.cs`.

```csharp
// Add Redis Cache
builder.Services.AddStackExchangeRedisCache(options =>
{
    options.Configuration = "localhost:6379";
    options.InstanceName = "Catalog_";
});
```

## 💻 Step 5: Implement Cache-Aside (Query Handler)
Open `Features/Products/Queries/GetProductById/GetProductById.cs`.
Inject `IDistributedCache` and modify the `Handle` method.

```csharp
public class GetProductByIdHandler : IRequestHandler<GetProductByIdQuery, Product?>
{
    private readonly ProductStore _store;
    private readonly IDistributedCache _cache; // <--- Inject this

    public GetProductByIdHandler(ProductStore store, IDistributedCache cache)
    {
        _store = store;
        _cache = cache;
    }

    public async Task<Product?> Handle(GetProductByIdQuery request, CancellationToken cancellationToken)
    {
        string key = $"product:{request.Id}";

        // 1. Check Cache
        var cachedData = await _cache.GetStringAsync(key, cancellationToken);
        if (!string.IsNullOrEmpty(cachedData))
        {
            // Cache Hit
            return JsonSerializer.Deserialize<Product>(cachedData);
        }

        // 2. Cache Miss - Fetch from DB
        var product = _store.Products.FirstOrDefault(p => p.Id == request.Id);

        // 3. Set Cache (if found)
        if (product is not null)
        {
            var options = new DistributedCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5) // Expire after 5 mins
            };
            await _cache.SetStringAsync(key, JsonSerializer.Serialize(product), options, cancellationToken);
        }

        return product;
    }
}
```

## ✅ Verification
1.  Run `Catalog.API`.
2.  **First Request (Cache Miss):**
    *   `GET /api/products/1`
    *   It hits the DB (you can add a log to verify).
3.  **Second Request (Cache Hit):**
    *   `GET /api/products/1`
    *   It returns instantly from Redis.
4.  **Verify in Redis:**
    *   `docker exec -it my-redis redis-cli`
    *   `KEYS *` -> You should see `Catalog_product:1`.

---

## 🏁 Conclusion
You have implemented **Distributed Caching**.
*   **Performance:** Reads are sub-millisecond.
*   **Scalability:** Database load is reduced.
*   **Next:** In Lab 37, we will look at **Azure Service Bus** for enterprise-grade messaging.
3.  **Step 3:** Use `solution/` if you get stuck.

## Validation
- CLI commands to verify endpoints or behavior
- Expected outputs and status codes

## Troubleshooting
- Common issues and quick fixes
- Links to deeper references if needed

## Related Labs
- lab-YY – related topic
- lab-ZZ – prerequisite or follow-up

