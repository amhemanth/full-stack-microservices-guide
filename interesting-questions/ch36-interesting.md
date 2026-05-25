# Interesting Questions – Chapter 36: Caching with Redis and Distributed Caching

## Guidance
Caching dramatically improves performance by serving frequently accessed data from memory instead of databases. Redis provides flexible caching patterns suited to different scenarios. Understanding when each pattern works prevents common pitfalls like cache stampedes and invalidation nightmares.

## Questions & Answers

### Q1. When would you use cache-aside vs write-through vs write-behind patterns?

**Cache-aside:** app checks cache; if miss, fetch from DB and update cache. Best: read-heavy. **Write-through:** app writes to both cache and DB (sync). Best: strong consistency required. **Write-behind:** app writes to cache; async update DB. Best: high write volume; can tolerate brief DB delay.

### Q2. How do you prevent cache stampedes when cache expires?

Stampede: many requests hit expired cache simultaneously; all query DB (overwhelming it). Prevention: cache warming (refresh before expiry), probabilistic expiration (each request slightly refreshes if close to expiry), mutex (first request refreshes; others wait).

### Q3. Why is cache invalidation one of the hardest problems?

Challenge: when to invalidate? Too early = extra DB load; too late = stale data. Solutions: TTL (simple but coarse), event-driven (invalidate on change), explicit (invalidate on commands).

### Q4. What patterns handle distributed caching across instances?

Patterns: Redis cluster (shared instance), local + distributed (local cache + Redis sync), consistent hashing (distribute keys across nodes predictably). Challenge: keeping caches in sync.

### Q5. How do you monitor cache hit rates and optimize accordingly?

Monitor: hit ratio = hits / (hits + misses). Low ratio: reconsider TTL, cache more data, or different pattern. Use Redis STATS, APM tools.

### Q6. When should you use Redis over in-memory caching?

Redis: distributed, persistent, shared across services. In-memory: faster (same process), simpler. Choose Redis if multiple services share cache or persistence needed.

### Q7. How do you implement cache warming strategically?

Cache warming: preload popular data on startup or periodically. Benefits: avoid cache misses on startup; serve warm cache immediately. Risks: wastes memory if warming wrong data.

### Q8. What makes session storage in Redis valuable?

Session storage: web sessions in Redis (not memory) enable horizontal scaling (any server can handle request). In-memory sessions: sessions lost when server restarts or scaled.

## Key Points
- Cache-aside: best for read-heavy, flexible
- Write-through: strong consistency, slow writes
- Write-behind: fast writes, eventual consistency
- Cache stampedes: prevent with warming, mutex, probabilistic TTL
- Invalidation: balance TTL simplicity vs event-driven precision
- Distribution: Redis cluster or local + Redis sync
- Hit rate monitoring: guide caching strategy
- Session storage: Redis enables scalability

## References
- Redis documentation and patterns
- "Scaling Memcache at Facebook" (NSDI 2013)
- Cache invalidation trade-offs and strategies
