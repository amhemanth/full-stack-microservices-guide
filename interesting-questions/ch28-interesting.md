# Interesting Questions – Chapter 28: Service Communication Patterns

## Guidance
Services communicate synchronously (request-response) or asynchronously (events). This chapter explores REST vs. gRPC, preventing failures in distributed systems, and handling communication challenges like timeouts and schema evolution. Choosing the right communication pattern is critical for reliability and performance.

## Questions & Answers

### Q1. When would you use synchronous (REST, gRPC) vs asynchronous (events) communication?

**Synchronous (REST, gRPC):** Request-response; caller waits for response. Use when: immediate response needed, strong consistency required. Example: GetUser (caller needs data now).

**Asynchronous (events):** Fire-and-forget; caller doesn't wait. Use when: eventual consistency OK, decoupling needed, background processing. Example: OrderCreated event; multiple services consume independently.

### Q2. How does gRPC improve upon REST for service-to-service communication?

**gRPC:** Binary protocol (Protobuf), multiplexing (multiple requests/connection), streaming. Pros: 10-50x faster than REST, lower bandwidth. Cons: less browser-friendly, requires gRPC libraries. Use gRPC for high-throughput service-to-service; REST for external APIs.

### Q3. What patterns prevent cascading failures between services?

**Patterns:** Circuit breaker (fail fast if service down), timeout (don't wait forever), bulkhead (isolate resources), fallback (graceful degradation). Example: If Payment unavailable, circuit breaker opens; Order service returns "payment pending"; user retries later.

### Q4. Why is eventual consistency important in distributed systems?

**Eventual consistency:** Data eventually syncs across services, not immediately. Necessary because: can't coordinate all services simultaneously without losing availability. Example: Inventory decremented; Order incremented; eventually consistent (temporary mismatch OK).

### Q5. How do you debug communication failures between multiple services?

**Debugging:** Distributed tracing (trace request through services), logging (correlation IDs), metrics (latency, errors). Example: User reports order failed; trace shows Payment service timeout; helps diagnose root cause.

### Q6. What makes idempotent operations critical for retries?

**Idempotent:** Same request twice = same result. Example: transfer $100 twice = $100 transferred once (not twice). Necessary for retries: if payment succeeds but network fails, client retries; without idempotency, double charges.

### Q7. How do you handle timeouts and back pressure gracefully?

**Timeouts:** Don't wait forever; fail fast. Back pressure: if service overloaded, reject new requests (queue full). Benefits: prevent cascading failures, protect overloaded service. Example: Payment times out after 5s; Order service retries later.

### Q8. Why is schema versioning important for service communication?

**Schema versioning:** Services evolve independently; request/response formats change. Versioning ensures old services work with new services during transition. Example: Order v1 sends {orderId, amount}; Payment v2 expects {orderId, amount, currency}. Versioning handles both.

## Key Points
- Synchronous (REST, gRPC) for immediate responses; asynchronous (events) for eventual consistency
- gRPC faster than REST for service-to-service communication
- Circuit breakers, timeouts, bulkheads prevent cascading failures
- Idempotent operations essential for retries
- Distributed tracing (correlation IDs) enables debugging
- Schema versioning allows independent service evolution
- Back pressure prevents overload cascades

## References
- Release It! (Michael Nygard) - patterns for resilient systems
- gRPC documentation: grpc.io
- Related chapters: `ch30-resilience-patterns.md`, `ch26-service-communication.md`
