# Chapter 50: Performance Testing & Profiling

**Time to Read:** 4-5 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 45 (Metrics)

---

## Learning Objectives

By the end of this chapter, you will be able to:

1. **Design** performance test strategies
2. **Implement** load testing with k6 and Apache JMeter
3. **Explain** different load testing scenarios
4. **Troubleshoot** performance bottlenecks
5. **Optimize** application performance based on test results
6. **Apply** profiling techniques to find slow code

---

## Load Testing Scenarios

**Smoke Test:** Minimal load, sanity check
```
1 user, 1 minute
```

**Load Test:** Expected traffic
```
100 users, 10 minutes
```

**Stress Test:** Beyond expected traffic
```
500 users, until failure
```

**Spike Test:** Sudden traffic surge
```
10 users → 100 users instantly
```

**Soak Test:** Sustained traffic over long period
```
50 users, 8 hours (check for memory leaks)
```

---

## k6 Load Testing

JavaScript-based load testing tool:

### Basic Script

```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 20 },    // Ramp-up
    { duration: '1m30s', target: 100 }, // Stay at 100
    { duration: '20s', target: 0 },     // Ramp-down
  ],
};

export default function () {
  const res = http.get('http://myapp:5000/api/orders');
  
  check(res, {
    'status is 200': (r) => r.status === 200,
    'response time < 500ms': (r) => r.timings.duration < 500,
  });
  
  sleep(1);
}
```

### Run Load Test

```bash
# Install k6
brew install k6  # macOS

# Run test
k6 run script.js

# With output to file
k6 run script.js --out csv=results.csv

# With remote monitoring
k6 run script.js --loki http://loki:3100
```

### Advanced Script

```javascript
import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');
const getDuration = new Trend('get_duration');
const postDuration = new Trend('post_duration');

export const options = {
  stages: [
    { duration: '1m', target: 50 },
    { duration: '3m', target: 100 },
    { duration: '1m', target: 0 },
  ],
  thresholds: {
    'http_req_duration': ['p(95)<500'],      // p95 < 500ms
    'http_req_failed': ['rate<0.1'],         // <10% errors
  },
};

export default function () {
  group('Orders API', () => {
    // GET request
    const getRes = http.get('http://myapp:5000/api/orders');
    getDuration.add(getRes.timings.duration);
    errorRate.add(getRes.status !== 200);

    check(getRes, {
      'GET status 200': (r) => r.status === 200,
    });

    sleep(1);

    // POST request
    const postRes = http.post(
      'http://myapp:5000/api/orders',
      JSON.stringify({
        customerId: 123,
        amount: 99.99,
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
    postDuration.add(postRes.timings.duration);
    errorRate.add(postRes.status !== 201);

    check(postRes, {
      'POST status 201': (r) => r.status === 201,
    });

    sleep(2);
  });
}
```

---

## Profiling

Find slow code in your application:

### CPU Profiling (.NET)

```csharp
using System.Diagnostics;

var sw = Stopwatch.StartNew();

// Code to profile
for (int i = 0; i < 1000000; i++)
{
    ExpensiveOperation();
}

sw.Stop();
Console.WriteLine($"Elapsed: {sw.ElapsedMilliseconds}ms");
```

### Using dotnet-trace

```bash
# Capture trace
dotnet trace collect --process-id <PID> --duration 00:00:10

# Analyze with Perfview (Windows)
# Or convert to speedscope (cross-platform)
dotnet trace convert nettrace_file --format speedscope
```

### Memory Profiling

```csharp
// Track allocations
private List<byte[]> allocations = new();

for (int i = 0; i < 1000; i++)
{
    allocations.Add(new byte[1024 * 1024]);  // 1MB each
}

// Memory increases! Check for leaks.
allocations.Clear();
// Should be garbage collected
```

### Using dotnet-dump

```bash
# Collect dump
dotnet dump collect --process-id <PID>

# Analyze
dotnet dump analyze dump_file
> dumpheap -stat  # See object counts
> dumpheap System.String  # Examine specific type
```

---

## Performance Optimization Techniques

### Caching

```csharp
app.Use(async (context, next) =>
{
    var cacheKey = context.Request.Path;
    if (context.Items.TryGetValue(cacheKey, out var cachedResponse))
    {
        await context.Response.WriteAsJsonAsync(cachedResponse);
        return;
    }

    await next();
    
    context.Items[cacheKey] = context.Response.Body;
});
```

### Query Optimization

```csharp
// BAD: N+1 query problem
var orders = db.Orders.ToList();
foreach (var order in orders)
{
    var customer = db.Customers.Find(order.CustomerId);
    Console.WriteLine(customer.Name);
}

// GOOD: Join or Include
var orders = db.Orders
    .Include(o => o.Customer)
    .ToList();
```

### Async/Parallel Operations

```csharp
// Parallel processing
var results = orders
    .AsParallel()
    .Select(ProcessOrder)
    .ToList();

// Async wait all
var tasks = orders.Select(ProcessOrderAsync);
await Task.WhenAll(tasks);
```

---

## Load Testing Best Practices

✅ Test in environment similar to production  
✅ Establish baseline before optimization  
✅ Test different scenarios (load, stress, spike)  
✅ Monitor system metrics (CPU, memory, network)  
✅ Identify bottleneck before optimizing  
✅ Verify optimization with new test  

---

## Common Pitfalls

### ❌ Single-Threaded Load Test

```javascript
// BAD: Only 1 user
export const options = {
  vus: 1,
  duration: '10s',
};
```

**✅ Fix:** Use realistic load

```javascript
// GOOD: Ramp-up pattern
export const options = {
  stages: [
    { duration: '1m', target: 100 },
    { duration: '5m', target: 100 },
    { duration: '1m', target: 0 },
  ],
};
```

### ❌ Optimizing Wrong Bottleneck

```
Without profiling:
Optimize database → only 5% improvement
Actually, slow serialization → 80% improvement!
```

**✅ Fix:** Profile first

1. Run load test
2. Identify slow operations
3. Optimize the slowest
4. Repeat

---

## Interview Q&A

**Q: How would you identify what's causing slow API responses?**

A: Use APM (Application Performance Monitoring):
1. Get trace ID from slow request
2. Query distributed traces for that ID
3. Look at individual spans - find slow one
4. Go to that service's logs
5. Profile if needed

**Q: What's the difference between load testing and stress testing?**

A: Load testing checks if system handles expected traffic. Stress testing finds breaking point by exceeding expected traffic. Both important.

**Q: How would you handle database as bottleneck?**

A: Options:
1. Add indexes
2. Optimize query
3. Add caching
4. Read replicas
5. Partition/shard data
6. Scale vertically

---

## Key Takeaways

- Five load testing scenarios: smoke, load, stress, spike, soak
- k6 for easy JavaScript-based load testing
- Profile to find actual bottlenecks
- dotnet-trace for CPU profiling
- dotnet-dump for memory analysis
- Caching most impactful optimization
- Query optimization (N+1 queries)
- Async/parallel for throughput
- Test in production-like environment
- Always establish baseline before optimizing

---

**Ready for Chapter 51: Disaster Recovery!**
