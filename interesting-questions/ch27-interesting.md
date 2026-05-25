# Interesting Questions – Chapter 27: Distributed Systems & Microservices

## Guidance
Microservices architecture breaks applications into independent services. This chapter explores the trade-offs between monolithic and distributed systems, how to define service boundaries using domain-driven design, and critical patterns for managing independent services. Understanding service architecture is crucial for scaling teams and systems.

## Questions & Answers

### Q1. What are the trade-offs between monoliths and microservices?

**Monolith:** Single codebase, one deployment, shared database. Pros: simple, fast local calls, transactional consistency. Cons: tight coupling, scaling entire app, one service failure breaks all.

**Microservices:** Independent services, separate deployments, separate databases. Pros: independent scaling, loose coupling, team autonomy. Cons: complex (distributed systems), eventual consistency, debugging harder.

**Choose monolith when:** Small team, simple domain, scaling not needed. **Choose microservices when:** Large team, complex domain, need independent scaling.

### Q2. How do bounded contexts from DDD help define service boundaries?

**Bounded contexts:** Logical domains with clear boundaries. Example: OrderContext, PaymentContext, ShippingContext. Each context owns its data and logic. Benefits: clear ownership, reduced coupling, easier to understand each service.

### Q3. Why is data isolation critical in microservices?

**Data isolation:** Each service owns its database; no direct database access across services. Benefits: independent scaling, technology choice, schema evolution without coordination. Enforces service boundaries; prevents tight coupling.

### Q4. What patterns prevent tight coupling between services?

**Patterns:** Async messaging (events), API contracts (versioning), circuit breakers (failure handling), bulkheads (isolation). Example: Order service publishes OrderCreated event; Payment service subscribes (loose coupling).

### Q5. How does Conway's Law influence microservice design?

**Conway's Law:** System structure mirrors organization structure. Implication: organize services around teams, not features. Example: TeamA owns UserService, TeamB owns OrderService. Result: clear ownership, fewer conflicts, easier coordination.

### Q6. Why is versioning important when services evolve independently?

**Services evolve:** Add fields, change behavior, deprecate endpoints. Versioning (v1, v2) ensures old clients still work during transition. Example: OrderService v1 returns order status; v2 includes estimated delivery. Both versions run simultaneously during rollout.

### Q7. What makes service discovery automatic and why is it necessary?

**Service discovery:** Find service address dynamically (don't hardcode IPs). Necessary because: services deploy/scale creating new instances, IPs change. Example: Kubernetes DNS resolves "payment-service" to current pod IPs. Enables auto-scaling without config changes.

### Q8. How do you handle transactions that span multiple services?

**Distributed transactions:** Traditional ACID impossible across services. Solutions: sagas (orchestration/choreography), eventual consistency. Example: Order + Payment + Inventory. If payment fails, compensate (cancel order).

## Key Points
- Monolith simpler initially; microservices needed for scale/complexity
- Bounded contexts (DDD) define clear service boundaries
- Each service owns data (no shared databases)
- Async communication (events) prevents tight coupling
- Service discovery (Kubernetes DNS, Consul) enables dynamic scaling
- Versioning and contract-first design manage evolution
- Sagas handle cross-service transactions with eventual consistency

## References
- Sam Newman: Building Microservices (book)
- Chris Richardson: Microservices Patterns (microservices.io)
- Related chapters: `ch07-backend-fundamentals.md`, `ch21-clean-architecture.md`
