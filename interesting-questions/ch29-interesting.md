# Interesting Questions – Chapter 29: Distributed Transactions and Saga Pattern

## Guidance
Traditional ACID transactions don't work across microservices because coordination is too expensive. This chapter explores saga patterns (choreography and orchestration), compensating transactions, and ensuring eventual consistency. Understanding distributed transaction patterns is essential for data integrity in loosely-coupled systems.

## Questions & Answers

### Q1. Why can't you use traditional ACID transactions across microservices?

**ACID across services:** Requires all services to coordinate (2-phase commit). Problem: one service down blocks all; network latency kills performance. Microservices design: accept eventual consistency instead; avoid distributed locks.

### Q2. How do saga patterns handle distributed transactions?

**Saga:** Multi-step transaction split across services. Example: Order saga = Create order → Reserve inventory → Charge payment → Confirm shipment. Each step a local transaction. If step 3 (payment) fails, steps 1-2 are compensated (reversed).

### Q3. What's the difference between orchestration and choreography?

**Orchestration:** Central coordinator tells services what to do. Example: Order service coordinates Payment → Inventory → Shipping. Simple logic, central point of failure.

**Choreography:** Services publish events; others subscribe and act. Example: OrderCreated → PaymentService listens and charges → ShippingService listens and arranges. Decoupled, harder to debug flow.

### Q4. How do you handle compensating transactions on failure?

**Compensating transactions:** Reverse a step if later step fails. Example: If payment fails, compensating txn cancels inventory reservation, refunds deposit. Must be idempotent; must handle partial failures.

### Q5. What patterns ensure eventual consistency?

**Patterns:** Event sourcing (store all events), outbox pattern (write event to local DB, async process publishes), dead-letter queue (retry failed events). Ensures: every service eventually sees every event.

### Q6. How do you debug failed sagas across multiple services?

**Debugging:** Distributed tracing (trace saga steps), saga state store (track saga progress), logs (each step logs entry/exit). Example: Saga X failed at step 3; trace shows payment service timed out; can retry from step 3.

### Q7. Why is idempotency critical in distributed transactions?

**Idempotent:** Calling step twice = calling once. Example: Charge payment twice = charges once. Necessary: if service doesn't see confirmation, it retries; without idempotency, duplicate charges.

### Q8. What makes dead-letter queues important for failure handling?

**Dead-letter queue:** Events that fail processing go here; manual retry/investigation. Example: Malformed event can't be processed; goes to DLQ; operator reviews and reprocesses. Prevents infinite retries; enables manual recovery.

## Key Points
- ACID transactions impossible across services; use sagas instead
- Saga: multi-step transaction with local transactions and compensations
- Orchestration (central coordinator) vs. Choreography (event-driven); each has trade-offs
- Compensating transactions reverse failed steps
- Event sourcing and outbox pattern ensure reliable event delivery
- Dead-letter queues enable manual recovery for failed events
- Idempotency essential for safe retries

## References
- Chris Richardson: Microservices Patterns (microservices.io/patterns)
- Event Sourcing (Event Store documentation)
- Related chapters: `ch28-event-driven-architecture.md`, `ch30-resilience-patterns.md`
