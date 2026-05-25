# Interesting Questions – Chapter 30: Event-Driven Architecture and Event Sourcing

## Guidance
Event-driven architecture decouples services through events. This chapter explores domain events (OrderPlaced, PaymentProcessed), event sourcing (storing all events as truth), and patterns for reliable event delivery. Event-driven systems are flexible and scalable but require careful consistency management.

## Questions & Answers

### Q1. How do domain events decouple services while maintaining consistency?

**Domain events:** Something important happened. Example: UserCreated, OrderPlaced, PaymentProcessed. Services publish; others subscribe. Decoupling: each service independent; consistency: eventual (all services eventually see event).

### Q2. What's the difference between event sourcing and traditional CRUD?

**CRUD:** Update state; discard old state. Example: User name changed to "Bob"; old name lost. Advantage: simple.

**Event sourcing:** Store all events. Example: UserCreated(name="Alice") → NameChanged(name="Bob"). Advantage: full history (audit trail), can replay to any point in time; Disadvantage: complex.

### Q3. How does the outbox pattern guarantee event delivery?

**Outbox pattern:** Write entity and event to same local DB transaction. Example: (1) Insert User in Users table; (2) Insert UserCreated in Outbox table; (3) Async process publishes events from Outbox. Guarantees: if DB write succeeds, event will eventually publish (no lost events).

### Q4. Why is event versioning important as your system evolves?

**Events evolve:** Add fields, change structure. Example: OrderCreated v1 = {orderId, amount}; v2 adds {currency}. Versioning allows: old and new consumers coexist; consumers handle old/new events.

### Q5. How do you replay events for rebuilding state?

**Replay:** Reprocess all events from start. Example: Bug in Inventory calculation; replay all InventoryChanged events with fix; recalculate totals. Enables: recovery from bugs, rebuilding read models.

### Q6. What patterns prevent event handlers from becoming tightly coupled?

**Patterns:** Schema versioning (handle old/new event versions), weak typing (use event name, not class), filtering (subscribe to specific events). Example: Order service publishes OrderCreated v1 & v2; Payment service handles both; not tightly coupled to Order service internals.

### Q7. How do you handle event ordering in distributed systems?

**Ordering challenge:** Events arrive out of order across services. Solutions: partition by aggregate ID (same aggregate's events in order), version numbers, timestamps. Example: Account +100 then -50 must happen in order; partition by AccountId.

### Q8. What makes snapshots useful in event sourcing?

**Snapshots:** Periodically save state; don't replay all events. Example: Account has 10,000 transactions; snapshot after 5,000 lets replay last 5,000. Benefits: faster rebuild; downside: adds complexity.

## Key Points
- Domain events decouple services while maintaining eventual consistency
- Event sourcing stores all events; enables full history and replay
- Outbox pattern guarantees event delivery; prevents lost events
- Event versioning allows independent evolution
- Replaying events enables bug recovery and read model rebuild
- Partitioning by aggregate ID maintains event ordering
- Snapshots optimize event replay performance
- Event-driven systems are flexible but require eventual consistency mindset

## References
- Event Sourcing (Martin Fowler): martinfowler.com/eaaDev/EventSourcing.html
- Chris Richardson: Event Sourcing pattern (microservices.io)
- Related chapters: `ch21-clean-architecture.md`, `ch29-cqrs-implementation.md`
