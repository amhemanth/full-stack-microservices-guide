# Interviews – Chapter 54: Performance Testing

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
