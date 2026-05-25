# Chapter 54: Performance Testing with k6

**Time to Read:** 45 minutes
**Difficulty:** 🟡 Intermediate
**Prerequisites:** Chapter 49 (Metrics)
**Labs:** Lab 54

---

## Chapter Overview

Will your site crash on Black Friday? You shouldn't wait until Black Friday to find out.

In this chapter, we will use **k6**, a modern load testing tool, to simulate thousands of users hitting our API. We will learn how to identify bottlenecks and define performance budgets (e.g., "95% of requests must be under 500ms").

---

## 🔬 Lab 54: Performance Testing with k6

In this lab, you will stress test your application.

| Step | Description | Est. Time |
| :--- | :--- | :--- |
| **1** | **k6 Setup** | Install k6 and write your first test script. | 10 min |
| **2** | **Load Test** | Simulate normal traffic (e.g., 50 concurrent users). | 15 min |
| **3** | **Stress Test** | Push the system until it breaks to find the limit. | 15 min |
| **4** | **Spike Test** | Simulate a sudden surge in traffic. | 10 min |
| **5** | **Analysis** | Analyze the results and identify the slowest endpoints. | 15 min |

> **[Open Lab 54 Instructions](../../labs/lab-54-performance-testing/README.md)**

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

## Algorithms & Data Structures in This Chapter

- **Queues and load generators:**
  - Load testing tools (k6, JMeter) conceptually push requests into a queue that your system must drain.
  - If your internal queues/backlogs grow faster than they drain, latency and error rates spike.
- **Sampling and aggregation:**
  - Percentiles (p95, p99) and histograms rely on summarizing large data streams into efficient aggregates.
- **Concurrency primitives:**
  - Thread pools, connection pools, and async schedulers internally manage work queues and worker counts.

### Practice Program

Write a tiny **in-memory load tester + queue visualizer**:

1. Implement a simple worker that processes jobs from a queue with random processing times.
2. Generate jobs at different rates (e.g., 5/sec, 20/sec, 100/sec).
3. Track and print:
   - Current queue length,
   - Average and p95 processing time,
   - Number of dropped/rejected jobs if queue exceeds a max size.
4. Experiment with:
   - Number of workers (concurrency),
   - Max queue size.
5. Reflect:
   - How do changes in concurrency and queue size mirror the results you see from k6/JMeter?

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


---

## 🧠 Interesting Questions
[Read Chapter 54 Interesting Questions](../../interesting-questions/ch54-interesting.md)

## 🎤 Interview Prep
[Read Chapter 54 Interview Questions](../../interviews/ch54-interviews.md)


---

## Review & Practice

### Deep Dive Questions

## Guidance
Performance testing ensures your application can handle expected load and doesn't crash under pressure.

## Questions & Answers

### Q1. What is the difference between Load Testing and Stress Testing?
*   **Load Testing:** Verifying the system performs well under *expected* load (e.g., 1000 concurrent users).
*   **Stress Testing:** Pushing the system *beyond* its limits to find the breaking point and see how it recovers (e.g., 10,000 users).

### Q2. What is k6?
A modern, developer-centric load testing tool written in Go. You write test scripts in JavaScript. It is CLI-based and integrates easily into CI/CD pipelines.

### Q3. What is the "Little's Law"?
A theorem in queuing theory: L = λW.
*   **L:** Average number of items in the system (Concurrency).
*   **λ:** Average arrival rate (Throughput).
*   **W:** Average time in the system (Latency).
*   *Implication:* If latency increases and throughput stays the same, concurrency must increase (consuming more memory).

### Q4. What is Soak Testing?
Running a load test for a long duration (e.g., 24 hours) to detect memory leaks or resource exhaustion that only appears over time.

### Interview Preparation

## Questions & Answers

### Q1. How do you identify a bottleneck in a web application?
**Answer:**
1.  **Observe:** High latency or CPU usage.
2.  **Profile:** Use a profiler (DotTrace, Application Insights) to see where time is spent.
3.  **Analyze:** Is it DB queries (missing index)? External API calls? CPU-intensive logic? Lock contention?
4.  **Fix & Verify:** Optimize and re-run the load test.

### Q2. What is the "Thundering Herd" problem?
**Answer:**
When a large number of processes/users wake up or retry simultaneously, overwhelming the system.
*   *Example:* A cache expires, and 1000 requests hit the database at the exact same millisecond to refresh it.
*   *Fix:* Jitter (randomize retry intervals) or Cache Stampede protection (locking).

### Q3. Why is "Percentile" better than "Average" for latency?
**Answer:**
Averages hide outliers. If 99 requests take 10ms and 1 takes 10s, the average is ~100ms (looks okay), but 1% of users are furious. P99 (99th percentile) reveals the experience of the slowest users.

### Q4. How do you simulate realistic user behavior in a load test?
**Answer:**
Don't just hit the homepage. Use a "User Journey" model:
1.  Login.
2.  Browse items (Think time: 5s).
3.  Add to cart.
4.  Checkout.
Tools like k6 allow defining these steps and "think time" (pauses) to mimic real humans.



## 💻 Coding Drills
[Start Chapter 54 Coding Drills](../../coding-drills/ch54-coding-drills.md)
