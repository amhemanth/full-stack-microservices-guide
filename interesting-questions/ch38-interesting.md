# Interesting Questions – Chapter 38: Database Patterns and Optimization

## Guidance
Microservices demand different database strategies than monoliths. Database-per-service improves autonomy but complicates queries. Polyglot persistence leverages different database types for different jobs. Understanding when to split databases and how to maintain consistency is critical.

## Questions & Answers

### Q1. When would you use database-per-service vs shared database?

**Database-per-service:** each service owns data; scales independently, decouples schemas. Best: autonomous services. **Shared database:** all services access one DB; strong consistency but tight coupling. Use shared only if services truly shared data.

### Q2. How do you handle cross-service queries with separate databases?

Challenge: can't JOIN across databases. Solutions: data replication (replicate data needed), API aggregation (service A queries own DB, calls service B for its data), materialized views (precomputed joined data).

### Q3. Why is polyglot persistence valuable in microservices?

Polyglot: use different database types for different needs. Example: user service = relational (strong schema), product search = Elasticsearch (fast search), sessions = Redis (fast, expiring). Right tool for job = better performance, simpler code.

### Q4. How do you handle eventual consistency between databases?

Challenge: after update, replicas lag. Solutions: accept lag (most domains), event-driven sync (events trigger updates in other services), caching (mask lag).

### Q5. What patterns prevent data duplication across services?

Duplication risk: service A has User; service B caches User copy (for fast access). Pattern: DRY principle, one source of truth, cache only what needed. Example: Order service caches only Customer name (not entire customer).

### Q6. When should you use NoSQL vs relational databases?

**Relational:** strong schema, ACID, complex queries. Best: structured data, strong consistency. **NoSQL:** flexible schema, distributed, fast. Best: unstructured, fast writes, eventual consistency OK.

### Q7. How do sharding improve scalability and what are the tradeoffs?

Sharding: split data by key (e.g., user ID) across servers. Benefits: scale horizontally; each shard smaller. Tradeoffs: cross-shard queries hard (scatter-gather), resharding complex, operational complexity.

### Q8. What makes read replicas valuable for scaling read-heavy workloads?

Read replicas: copies of data for read-only queries. Benefit: spread read load across replicas. Tradeoff: eventual consistency (replicas lag behind primary), complexity.

## Key Points
- Database-per-service: autonomy, decoupling, but cross-service queries harder
- Shared database: strong consistency, tight coupling
- Polyglot persistence: different database types for different jobs
- Eventual consistency: accept lag or use event-driven sync
- Prevent duplication: one source of truth; cache strategically
- NoSQL: flexible schema, distributed, fast
- Sharding: scale horizontally; complex cross-shard queries
- Read replicas: scale reads; eventual consistency

## References
- Designing Data-Intensive Applications (Kleppmann)
- Database patterns in microservices architecture
- CAP theorem and eventual consistency
